import { useEffect, useRef } from "react";
import { perf, onTier } from "../lib/fx.js";

/*
  Star background with no per-frame drawing.
  Stars are painted ONCE into three depth layers (far / mid / near). On scroll we only move
  those layers with GPU transforms at different speeds (parallax), and they twinkle with CSS.
  Shooting stars are small CSS-animated elements, spawned every few seconds.
*/
const LAYERS = [
  { count: 110, size: [0.6, 1.1], alpha: [0.25, 0.55], speed: 0.06 },
  { count: 55, size: [1.0, 1.6], alpha: [0.45, 0.8], speed: 0.16 },
  { count: 18, size: [1.5, 2.3], alpha: [0.7, 1.0], speed: 0.32 },
];
const rand = (a, b) => a + Math.random() * (b - a);

export default function Starfield() {
  const rootRef = useRef(null);
  const layerRefs = useRef([]);

  useEffect(() => {
    const root = rootRef.current;
    let tileH = innerHeight, urls = [];

    const paint = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const color = getComputedStyle(document.documentElement).getPropertyValue("--star").trim() || "#fff";
      const w = innerWidth; tileH = innerHeight;
      urls.forEach(URL.revokeObjectURL); urls = [];
      // lite mode: every star goes into ONE still layer (no parallax, no twinkle) so the CPU has less to blend
      const lite = perf.tier === 0;
      let shared = null;
      LAYERS.forEach((L, i) => {
        if (lite && i > 0) {
          const ctx = shared.getContext("2d");
          for (let k = 0; k < L.count; k++) {
            const s = rand(...L.size) * dpr;
            ctx.globalAlpha = rand(...L.alpha);
            ctx.beginPath(); ctx.arc(Math.random() * shared.width, Math.random() * shared.height, s / 2, 0, 7); ctx.fill();
          }
          if (i === LAYERS.length - 1) shared.__flush();
          return;
        }
        const cv = document.createElement("canvas");
        cv.width = Math.round(w * dpr); cv.height = Math.round(tileH * dpr);
        const ctx = cv.getContext("2d");
        ctx.fillStyle = color;
        if (lite) shared = cv;
        for (let k = 0; k < L.count; k++) {
          const s = rand(...L.size) * dpr;
          ctx.globalAlpha = rand(...L.alpha);
          ctx.beginPath(); ctx.arc(Math.random() * cv.width, Math.random() * cv.height, s / 2, 0, 7); ctx.fill();
        }
        const flush = () => cv.toBlob(b => {
          const url = URL.createObjectURL(b); urls.push(url);
          const el = layerRefs.current[i];
          if (el) { el.style.backgroundImage = `url(${url})`; el.style.backgroundSize = `${w}px ${tileH}px`; }
        });
        if (lite) cv.__flush = flush; else flush();
      });
      update();
    };

    // Parallax: each layer moves at its own speed; wraps every screen-height so it never runs out
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = perf.tier === 0 ? 0 : scrollY; // lite: the single star layer stays still
      LAYERS.forEach((L, i) => {
        const el = layerRefs.current[i];
        if (el) el.style.transform = `translate3d(0, ${-((y * L.speed) % tileH)}px, 0)`;
      });
    };
    const onScroll = () => { if (perf.tier > 0 && !ticking) { ticking = true; requestAnimationFrame(update); } };

    // Shooting stars
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer;
    const shoot = () => {
      const s = document.createElement("span");
      s.className = "shooting-star";
      const dir = Math.random() < 0.5 ? 1 : -1;
      s.style.left = `${rand(10, 90)}vw`;
      s.style.top = `${rand(2, 40)}vh`;
      s.style.setProperty("--angle", `${dir === 1 ? rand(20, 35) : 180 - rand(20, 35)}deg`);
      s.style.setProperty("--dur", `${rand(0.7, 1.1)}s`);
      s.addEventListener("animationend", () => s.remove());
      if (perf.tier > 0) root.appendChild(s); // no shooting stars in lite mode
      timer = setTimeout(shoot, rand(2500, 6500));
    };
    if (!reduce) timer = setTimeout(shoot, 1500);

    paint();
    let rt;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(paint, 200); };
    const offTier = onTier(paint); // quality tier dropped: repaint (lite merges everything into one still layer)
    const mo = new MutationObserver(paint); // repaint in the new star colour when the theme changes
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer); clearTimeout(rt); mo.disconnect(); offTier();
      removeEventListener("scroll", onScroll); removeEventListener("resize", onResize);
      urls.forEach(URL.revokeObjectURL);
    };
  }, []);

  return (
    <div className="starfield" ref={rootRef} aria-hidden="true">
      {LAYERS.map((_, i) => (
        <div key={i} className={`star-layer star-layer-${i}`} ref={el => (layerRefs.current[i] = el)} />
      ))}
    </div>
  );
}
