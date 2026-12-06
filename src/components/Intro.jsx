import { useEffect, useRef, useState } from "react";
import { ME, fullName } from "../data.js";
import { perf } from "../lib/fx.js";

/*
  Particle intro: your name is drawn out of particles that drift in and assemble.
  Hold (mouse / touch / space) and they start to vibrate — harder the longer you hold —
  and split into rainbow fringes (chromatic aberration) like the holographic rims. Let go and they calm down. At 100% they spiral into the centre and the site opens.
  Moving the cursor through the name pushes particles aside.
*/
export default function Intro({ onDone }) {
  const [pct, setPct] = useState(0);
  const [holding, setHolding] = useState(false);
  const [entering, setEntering] = useState(false);
  const [gone, setGone] = useState(false);
  const canvasRef = useRef(null);
  const holdRef = useRef(false);
  const chargeRef = useRef(0);
  const enteringRef = useRef(false);
  const doneRef = useRef(false);

  const finish = (delay = 0) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setTimeout(() => { setGone(true); setTimeout(onDone, 700); }, delay);
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  /* ---------- charge: ~1.5s of holding to fill, drains when released ---------- */
  useEffect(() => {
    if (entering) return;
    let raf, last = performance.now(), p = 0;
    const loop = now => {
      const dt = Math.min(now - last, 100) / 1000; last = now;
      p = Math.max(0, Math.min(100, p + (holdRef.current ? 68 : -90) * dt));
      chargeRef.current = p;
      setPct(p);
      if (p >= 100) {
        enteringRef.current = true;
        setEntering(true);
        finish(1300);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [entering]);

  /* ---------- input ---------- */
  useEffect(() => {
    const set = v => { holdRef.current = v; setHolding(v); };
    const kd = e => {
      if (e.code === "Space") { e.preventDefault(); set(true); }
      if (e.code === "Escape") finish();
    };
    const ku = e => { if (e.code === "Space") set(false); };
    const up = () => set(false);
    addEventListener("keydown", kd); addEventListener("keyup", ku);
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => {
      removeEventListener("keydown", kd); removeEventListener("keyup", ku);
      removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
    };
  }, []);

  /* ---------- particle system ---------- */
  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -1e4, y: -1e4 };
    let w = 0, h = 0, dpr = 1, parts = [], raf, alive = true, enterT = 0;
    // slow machine? (lite tier, or this canvas itself averaging under ~35 fps) -> fewer, simpler particles
    let slow = perf.tier === 0, lastT = 0, acc = 0, nAcc = 0;

    const build = async () => {
      await document.fonts.ready;
      if (!alive) return;
      dpr = Math.min(devicePixelRatio || 1, slow ? 1 : 2);
      w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr;

      // Draw the name off-screen, then sample its pixels to get particle "homes"
      const off = document.createElement("canvas");
      off.width = w; off.height = h;
      const o = off.getContext("2d", { willReadFrequently: true });
      let fs = Math.min(w * 0.13, 160);
      const font = () => `600 ${fs}px "Space Grotesk", system-ui, sans-serif`;
      o.font = font();
      while (o.measureText(fullName).width > w * 0.86 && fs > 18) { fs -= 2; o.font = font(); }
      o.textAlign = "center"; o.textBaseline = "middle"; o.fillStyle = "#fff";
      o.fillText(fullName, w / 2, h * 0.42);

      const data = o.getImageData(0, 0, w, h).data;
      const gap = Math.max(slow ? 5 : 3, Math.round(fs / (slow ? 16 : 24)));
      const homes = [];
      for (let y = 0; y < h; y += gap)
        for (let x = 0; x < w; x += gap)
          if (data[(y * w + x) * 4 + 3] > 140) homes.push([x, y]);

      const size = Math.max(1.4, gap * 0.5);
      const old = parts.filter(p => !p.dust);
      parts = homes.map(([x, y], i) => {
        const prev = old[i];
        return {
          hx: x, hy: y,
          x: prev ? prev.x : Math.random() * w,
          y: prev ? prev.y : Math.random() * h,
          vx: 0, vy: 0,
          ph: Math.random() * Math.PI * 2,
          s: size * (0.75 + Math.random() * 0.5),
        };
      });
      // ambient dust around the name
      for (let i = 0; i < (slow ? 50 : 160); i++) {
        parts.push({
          dust: true, x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0,
          ph: Math.random() * Math.PI * 2, s: Math.random() * 1.2 + 0.4,
          dx: (Math.random() - 0.5) * 0.2, dy: (Math.random() - 0.5) * 0.2,
        });
      }
    };

    const frame = t => {
      if (!slow && lastT) {
        acc += t - lastT; nAcc++;
        if (nAcc === 60) { if (acc / nAcc > 28) { slow = true; build(); } acc = 0; nAcc = 0; }
      }
      lastT = t;
      const ch = chargeRef.current / 100;
      const ent = enteringRef.current;
      if (ent && !enterT) enterT = t;
      const cx = w / 2, cy = h * 0.42;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // core glow that builds with the charge
      if (ch > 0.02) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.45);
        g.addColorStop(0, `rgba(255,255,255,${0.12 * ch})`);
        g.addColorStop(0.4, `rgba(138,108,255,${0.06 * ch})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }

      const fade = ent ? Math.max(0, 1 - (t - enterT) / 1200) : 1;
      // vibration amplitude grows faster near the end
      const amp = reduce ? 0 : ch * 1.2 + Math.pow(ch, 2.2) * 7;

      for (const p of parts) {
        if (ent) {
          // spiral into the centre
          const dx = cx - p.x, dy = cy - p.y, d = Math.hypot(dx, dy) + 0.01;
          const pull = 1.4 + (t - enterT) / 250;
          p.vx += (dx / d) * pull - (dy / d) * 1.6;
          p.vy += (dy / d) * pull + (dx / d) * 1.6;
          p.vx *= 0.9; p.vy *= 0.9;
        } else if (p.dust) {
          p.vx = p.dx + Math.sin(t / 1800 + p.ph) * 0.12;
          p.vy = p.dy + Math.cos(t / 2100 + p.ph) * 0.12;
          if (p.x < 0) p.x += w; if (p.x > w) p.x -= w;
          if (p.y < 0) p.y += h; if (p.y > h) p.y -= h;
        } else {
          // spring toward home
          p.vx += (p.hx - p.x) * 0.055;
          p.vy += (p.hy - p.y) * 0.055;
          // cursor pushes particles aside
          const mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
          if (md < 8100) {
            const md1 = Math.sqrt(md) + 0.01, f = ((8100 - md) / 8100) * 3.2;
            p.vx += (mx / md1) * f; p.vy += (my / md1) * f;
          }
          p.vx *= 0.82; p.vy *= 0.82;
        }
        p.x += p.vx; p.y += p.vy;

        // vibration is a render offset, so particles never drift from their homes
        let ox = 0, oy = 0;
        if (amp && !ent) {
          const a = p.dust ? amp * 0.4 : amp;
          ox = (Math.sin(t * 0.08 + p.ph) * 0.6 + (Math.random() - 0.5)) * a;
          oy = (Math.cos(t * 0.09 + p.ph * 1.3) * 0.6 + (Math.random() - 0.5)) * a;
        }
        p.rx = p.x + ox; p.ry = p.y + oy;
      }

      // Chromatic aberration: warm and cyan ghosts split away from each particle as the charge builds
      const split = ch * 5 + (ent ? 4 : 0);
      if (split > 0.3 && !slow) {
        ctx.globalCompositeOperation = "lighter";
        const ghost = (color, dx, dy) => {
          ctx.fillStyle = color;
          ctx.globalAlpha = Math.min(1, ch + 0.2) * 0.75 * fade;
          for (const p of parts) if (!p.dust) ctx.fillRect(p.rx + dx, p.ry + dy, p.s, p.s);
        };
        ghost("#ff6a2a", -split, 0);
        ghost("#2ad8ff", split, split * 0.15);
        ghost("#a45cff", split * 0.3, -split * 0.5);
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.fillStyle = "#ffffff";
      for (const p of parts) {
        ctx.globalAlpha = (p.dust ? 0.35 : 0.95) * fade;
        ctx.fillRect(p.rx, p.ry, p.s, p.s);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const onMove = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = mouse.y = -1e4; };
    let rt;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(build, 150); };

    build().then(() => { if (alive) raf = requestAnimationFrame(frame); });
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    addEventListener("resize", onResize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf); clearTimeout(rt);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      removeEventListener("resize", onResize);
    };
  }, []);

  const hint = entering ? "Entering…" : holding ? "Keep holding" : "Press & hold to enter";

  return (
    <div id="intro" className={`${gone ? "gone" : ""} ${entering ? "entering" : ""}`} role="dialog"
      aria-label={`${fullName}, ${ME.role}. Press and hold to enter the site`}
      onPointerDown={e => { if (e.target.id !== "skip") { holdRef.current = true; setHolding(true); } }}>
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true" />
      <div className="intro-text">
        <p className="intro-role">{ME.role}</p>
        <div className="intro-progress" aria-hidden="true"><i style={{ width: pct + "%" }} /></div>
        <div className="intro-hint">{hint}</div>
        <div className="intro-keys">click · tap · <kbd>space</kbd></div>
      </div>
      <button id="skip" type="button" onClick={() => finish()}>Skip intro</button>
    </div>
  );
}
