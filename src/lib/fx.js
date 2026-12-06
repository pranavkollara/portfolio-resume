import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";

/*
  Tiny animation engine (replaces the Motion library).

  ONE requestAnimationFrame loop drives everything: Lenis advances the smooth scroll first, then every
  scroll-linked effect reads the fresh scroll position in the same frame and writes transforms straight to
  the DOM (no React re-renders). Because nothing runs a frame behind the scroll, parallax stays glued to it.
  Reveals and entrances are plain CSS transitions toggled by IntersectionObserver.
*/

export const reduceMotion = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
  Adaptive quality, so the site runs on any PC / browser.
    tier 2 = full      everything animated at full resolution
    tier 1 = reduced   no star twinkle, no sun-surface drift, no glow filters
    tier 0 = lite      one still star layer, no shooting stars (for software rendering / very weak machines)
  We start from what the browser reports (a software renderer goes straight to lite), then a frame-rate
  watcher in the main loop steps down a tier whenever the page can't keep up. It never steps back up within
  a visit (no flicker); the result is remembered for this GPU so the next visit starts at the right tier.
  Override with ?lite (0), ?reduced (1) or ?full (2, also turns the watcher off).
*/
const TIER_KEY = "perf-tier-v1";
const q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
const forced = q.has("lite") ? 0 : q.has("reduced") ? 1 : q.has("full") ? 2 : null;

function detectRenderer() {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return { id: "none", software: true, webgl: false };
    const d = gl.getExtension("WEBGL_debug_renderer_info");
    const id = String(d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { id, software: /swiftshader|basic render|llvmpipe|softpipe|software/i.test(id), webgl: true };
  } catch { return { id: "error", software: true, webgl: false }; }
}
const R = typeof document === "undefined" ? { id: "ssr", software: false, webgl: true }
  : q.has("nowebgl") ? { id: "forced-off", software: true, webgl: false }   // ?nowebgl simulates a browser without WebGL
  : detectRenderer();
export const hasWebGL = R.webgl;

function startTier() {
  if (forced !== null) return forced;
  if (R.software) return 0;
  try {
    const saved = JSON.parse(localStorage.getItem(TIER_KEY) || "null");
    if (saved && saved.r === R.id) return saved.t;
  } catch { /* storage blocked: fine */ }
  return 2;
}

const tierSubs = new Set();
export const perf = { tier: startTier() };
const applyTierClass = () => {
  const c = document.documentElement.classList;
  c.toggle("reduced", perf.tier <= 1);
  c.toggle("lite", perf.tier === 0);
};
if (typeof document !== "undefined") applyTierClass();

export function setTier(t) {
  if (t >= perf.tier || t < 0) return;
  perf.tier = t;
  applyTierClass();
  try { localStorage.setItem(TIER_KEY, JSON.stringify({ r: R.id, t })); } catch { /* ignore */ }
  tierSubs.forEach(fn => fn(t));
  if (q.has("fps")) console.info(`[perf] stepped down to tier ${t}`);
}
/* call fn(tier) whenever the tier changes; returns an unsubscribe function */
export function onTier(fn) { tierSubs.add(fn); return () => tierSubs.delete(fn); }
export function useTier() {
  const [t, setT] = useState(perf.tier);
  useEffect(() => onTier(setT), []);
  return t;
}

// frame-rate watcher: windows of 90 frames; two slow windows in a row -> step down one tier
const watch = { win: [], bad: 0, skip: 90 };
export function watchFrame(raw) {
  if (forced === 2 || perf.tier === 0 || document.hidden || window.__perfProbe) return;
  if (raw > 250) { watch.win.length = 0; return; }   // tab switch / breakpoint: not a real frame
  if (watch.skip > 0) { watch.skip--; return; }        // let things settle after load / a tier change
  watch.win.push(raw);
  if (watch.win.length < 90) return;
  const s = watch.win.sort((a, b) => a - b);
  const median = s[45], p90 = s[81];
  watch.win = [];
  if (median > 22 || p90 > 45) {                       // under ~45 fps, or frequent big hitches
    if (++watch.bad >= 2) { watch.bad = 0; watch.skip = 120; setTier(perf.tier - 1); }
  } else watch.bad = Math.max(0, watch.bad - 1);
}

export const scroll = { y: 0, v: 0, max: 1, vh: typeof innerHeight !== "undefined" ? innerHeight : 800 };

const subs = new Set();
let raf = 0, last = 0, lenis = null;

function tick(t) {
  raf = requestAnimationFrame(tick);
  const raw = last ? t - last : 16.7;
  const dt = Math.min(raw, 64);
  last = t;
  watchFrame(raw);
  lenis?.raf(t);
  const y = window.scrollY;
  scroll.v = ((y - scroll.y) / dt) * 1000; // px per second
  scroll.y = y;
  subs.forEach(fn => fn(t, dt));
}
function start() { if (!raf) { scroll.y = window.scrollY; raf = requestAnimationFrame(tick); } }

const measureDoc = () => {
  scroll.vh = innerHeight;
  scroll.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
};

export function initLenis() {
  measureDoc();
  const ro = new ResizeObserver(measureDoc);
  ro.observe(document.body);
  addEventListener("resize", measureDoc);
  if (!reduceMotion) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    window.__lenis = lenis;
  }
  start();
  return () => {
    ro.disconnect(); removeEventListener("resize", measureDoc);
    lenis?.destroy(); lenis = null; delete window.__lenis;
  };
}

/* Run fn(time, dt) every frame, right after the scroll position updates. */
export function useFrame(fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const f = (t, dt) => ref.current(t, dt);
    subs.add(f);
    start();
    return () => subs.delete(f);
  }, []);
}

/* Cached page position of an element: {top, height}. Re-measured on resize / layout change, never per frame. */
export function useDocBox(ref) {
  const box = useRef({ top: 0, height: 1 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const m = () => {
      const r = el.getBoundingClientRect();
      box.current = { top: r.top + window.scrollY, height: Math.max(1, r.height) };
    };
    m();
    const ro = new ResizeObserver(m);
    ro.observe(el); ro.observe(document.body);
    addEventListener("resize", m);
    const t = setTimeout(m, 800); // after fonts / entrance animations settle
    return () => { ro.disconnect(); removeEventListener("resize", m); clearTimeout(t); };
  }, []);
  return box;
}

/* true once the element scrolls into view */
export function useInView(ref, { once = true, margin = "0px 0px -8% 0px" } = {}) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setV(true); if (once) io.disconnect(); }
      else if (!once) setV(false);
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return v;
}

export const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;

/* Write a style only when it actually changed (avoids needless style recalcs). */
export function setStyle(el, prop, value) {
  if (!el) return;
  const k = "__" + prop;
  if (el[k] === value) return;
  el[k] = value;
  el.style[prop] = value;
}
