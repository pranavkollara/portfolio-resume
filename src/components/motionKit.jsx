import { Fragment, useEffect, useRef, useState } from "react";
import { useInView, reduceMotion } from "../lib/fx.js";

/* Words slide up from behind a mask, one after another (pure CSS transitions).
   play: undefined → plays when scrolled into view; true/false → controlled (used in the hero). */
export function SplitWords({ text, className = "", wordClass = "", delay = 0, stagger = 0.06, play }) {
  const ref = useRef(null);
  const seen = useInView(ref, { margin: "0px 0px -10% 0px" });
  const on = play === undefined ? seen : play;
  const words = text.split(" ");
  return (
    <span ref={ref} className={`split ${on ? "in" : ""} ${className}`} aria-label={text}
      style={{ "--sd": `${delay}s`, "--ss": `${stagger}s` }}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word-mask" aria-hidden="true">
            <span className={`word ${wordClass}`} style={{ "--i": i }}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </span>
  );
}

/* Buttons that lean toward the cursor and spring back (CSS transition does the easing) */
export function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef(null);
  const off = useRef([0, 0]);
  const move = e => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const cx = r.left - off.current[0] + r.width / 2, cy = r.top - off.current[1] + r.height / 2;
    const x = (e.clientX - cx) * strength, y = (e.clientY - cy) * strength;
    off.current = [x, y];
    el.style.transition = "transform .25s cubic-bezier(.2,.8,.3,1)";
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const leave = () => {
    const el = ref.current;
    off.current = [0, 0];
    el.style.transition = "transform .7s cubic-bezier(.25,1.6,.45,1)";
    el.style.transform = "";
  };
  return <div ref={ref} className="magnetic" onPointerMove={move} onPointerLeave={leave}>{children}</div>;
}

const easeOut = t => 1 - Math.pow(1 - t, 4);

/* Numbers count up when they scroll into view: "9.0" → 0.0…9.0, "+25%" → +0%…+25% */
export function CountUp({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const m = String(value).match(/^([^\d]*)([\d.]+)(.*)$/);
  const [text, setText] = useState(m ? `${m[1]}0${m[3]}` : value);
  useEffect(() => {
    if (!inView || !m) return;
    const target = parseFloat(m[2]);
    const decimals = (m[2].split(".")[1] || "").length;
    if (reduceMotion) { setText(value); return; }
    let raf; const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 1800);
      setText(`${m[1]}${(target * easeOut(k)).toFixed(decimals)}${m[3]}`);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView]);
  return <b ref={ref}>{text}</b>;
}
