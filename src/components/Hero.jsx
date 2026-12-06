import { useEffect, useRef, useState } from "react";
import { useFrame, useDocBox, scroll, clamp01, setStyle, reduceMotion } from "../lib/fx.js";
import Earth from "./Earth.jsx";
import { SplitWords, Magnetic } from "./motionKit.jsx";
import { ME, fullName } from "../data.js";
import { useSectionNav } from "./useSectionNav.js";

function Typewriter({ lines }) {
  const [text, setText] = useState("");
  useEffect(() => {
    let i = 0, j = 0, del = false, t;
    const step = () => {
      const s = lines[i];
      setText(s.slice(0, j));
      if (!del && j === s.length) { del = true; t = setTimeout(step, 2200); return; }
      if (del && j === 0) { del = false; i = (i + 1) % lines.length; }
      j += del ? -1 : 1;
      t = setTimeout(step, del ? 25 : 55);
    };
    step();
    return () => clearTimeout(t);
  }, [lines]);
  return <span className="rotator">{text}</span>;
}

/* entrance: CSS transition, started when the intro has finished */
const fade = (ready, delay, extra = "") => ({ className: `fade-up ${ready ? "in" : ""} ${extra}`, style: { "--d": `${delay}s` } });

export default function Hero({ ready = true }) {
  const goTo = useSectionNav();
  const ref = useRef(null);
  const wrapRef = useRef(null), innerRef = useRef(null);
  const titleRef = useRef(null), leadRef = useRef(null), metaRef = useRef(null);
  const box = useDocBox(ref);
  const mouse = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const enterAt = useRef(0);
  useEffect(() => { if (ready && !enterAt.current) enterAt.current = performance.now(); }, [ready]);

  useEffect(() => {
    const on = e => { mouse.current.tx = e.clientX / innerWidth - 0.5; mouse.current.ty = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, []);

  // Runs every frame in the same tick as the smooth scroll, so the layers never trail behind it
  useFrame((now, dt) => {
    const b = box.current;
    const p = clamp01((scroll.y - b.top) / b.height); // 0 at the top, 1 once the hero has scrolled away
    const m = mouse.current;
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt / 220); // smooth cursor follow, frame-rate independent
    m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k;
    // entrance: the Earth drifts up and grows into place after the intro (expo-out over 2.2s)
    const e = !ready ? 0 : reduceMotion ? 1 : 1 - Math.pow(2, -10 * clamp01((now - enterAt.current - 100) / 2200));
    if (p >= 1 && b.__done && e >= 0.999) return; // off-screen and settled: nothing to update
    b.__done = p >= 1;

    // ONE moving layer for the globe: scroll parallax + cursor drift + entrance in a single transform.
    // It drifts down slower than the page (it's far away) and grows a little as you scroll.
    // (The globe also turns with the scroll and leans toward the cursor inside Earth.jsx.)
    const globe = wrapRef.current?.firstChild;
    const tx = m.x * -18, ty = m.y * -14 + p * 0.4 * scroll.vh + (1 - e) * 70;
    const sc = (1 + 0.18 * p) * (0.86 + 0.14 * e);
    setStyle(globe, "transform", `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`);
    setStyle(globe, "opacity", (clamp01(1 - p / 0.9) * e).toFixed(3));
    setStyle(innerRef.current, "transform", `translate3d(${(m.x * 8).toFixed(2)}px, 0, 0)`);
    setStyle(innerRef.current, "opacity", String(clamp01(1 - p / 0.6).toFixed(3)));
    setStyle(titleRef.current, "transform", `translate3d(0, ${(-220 * p).toFixed(1)}px, 0)`);
    setStyle(leadRef.current, "transform", `translate3d(0, ${(-140 * p).toFixed(1)}px, 0)`);
    setStyle(metaRef.current, "transform", `translate3d(0, ${(-80 * p).toFixed(1)}px, 0)`);
  });

  return (
    <div className="hero" ref={ref}>
      {/* static box; the globe inside is the one moving layer */}
      <div className="globe-wrap" ref={wrapRef}>
        <Earth />
      </div>

      <div className="wrap">
        <div className="hero-inner" ref={innerRef}>
          <div {...fade(ready, 0.05)}>
            <div className="status-pill"><span className="pulse" />{ME.available}</div>
          </div>
          <p {...fade(ready, 0.15, "hero-hello")}>Hi, I'm {fullName} — {ME.role}.</p>

          <h1 className="hero-title" ref={titleRef}>
            <SplitWords text={ME.headline.plain} play={ready} delay={0.25} />{" "}
            <SplitWords text={ME.headline.accent} wordClass="grad" play={ready} delay={0.25 + ME.headline.plain.split(" ").length * 0.06} />
          </h1>

          <div ref={leadRef}>
            <p {...fade(ready, 0.75, "lead")}>{ME.lead}</p>
            <div {...fade(ready, 0.9, "btns")}>
              <Magnetic><button className="btn primary" onClick={() => goTo("projects")}>View selected work</button></Magnetic>
              <Magnetic><button className="btn" onClick={() => goTo("contact")}>Get in touch</button></Magnetic>
            </div>
          </div>

          <div ref={metaRef}>
            <div {...fade(ready, 1.05)}>
              <div className="hero-meta">
                <span>{ME.meta[0]}</span><span className="dot" /><span>{ME.meta[1]}</span>
              </div>
              <div className="hero-now"><span className="mono-label">Focus</span><Typewriter lines={ME.rotating} /></div>
            </div>
          </div>
        </div>
      </div>

      <button {...fade(ready, 1.6, "scroll-cue")} onClick={() => goTo("about")} aria-label="Scroll to about">
        <span />
      </button>
    </div>
  );
}
