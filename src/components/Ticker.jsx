import { useRef } from "react";
import { useFrame, scroll, reduceMotion } from "../lib/fx.js";
import { ME } from "../data.js";

const wrap = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min; };

/* Marquee that drifts on its own, speeds up with scroll speed and flips direction when you scroll up */
export default function Ticker({ baseVelocity = -1.2 }) {
  const trackRef = useRef(null);
  const st = useRef({ x: 0, v: 0, dir: 1 });

  useFrame((_, dt) => {
    if (reduceMotion) return;
    const s = st.current;
    s.v += (scroll.v - s.v) * (1 - Math.exp(-dt / 120));        // smoothed scroll velocity
    const factor = s.v / 200;                                     // 1000 px/s -> 5x
    if (factor < -0.01) s.dir = -1; else if (factor > 0.01) s.dir = 1;
    let move = s.dir * baseVelocity * (dt / 1000);
    move += s.dir * move * factor;
    s.x = wrap(-25, 0, s.x + move);
    trackRef.current.style.transform = `translate3d(${s.x.toFixed(3)}%, 0, 0)`;
  });

  const items = [...ME.ticker, ...ME.ticker, ...ME.ticker, ...ME.ticker]; // 4 copies; one copy = 25%
  return (
    <div className="ticker" role="status">
      <div className="ticker-track" ref={trackRef}>
        {items.map(([a, b], i) => <span key={i}><b>{a}</b> {b}<i>✦</i></span>)}
      </div>
    </div>
  );
}
