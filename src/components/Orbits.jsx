import { useEffect, useRef, useState } from "react";
import { useFrame, scroll, clamp01, setStyle } from "../lib/fx.js";

/*
  Planets that travel along their orbits as you scroll.
  Each planet "owns" a slice of the page (range = fraction of total scroll). Inside that slice it
  sweeps along a tilted ellipse, grows as it swings toward you, and fades in/out at the edges.
  Everything moves with GPU transforms written once per frame; the planets themselves are pure CSS.
*/
const PLANETS = [
  {
    id: "giant", kind: "ringed", range: [0.08, 0.44],
    center: [88, 58], radius: [26, 24], tilt: -16, a0: -2.5, sweep: 2.3,
    size: "clamp(90px, 11vw, 180px)", colors: ["#ffe2b8", "#c4541f", "rgba(255,138,61,.45)"],
  },
  {
    id: "ice", kind: "moon", range: [0.3, 0.74],
    center: [7, 52], radius: [24, 22], tilt: 12, a0: -1.0, sweep: 2.1,
    size: "clamp(60px, 7vw, 115px)", colors: ["#e6fdff", "#3d5be0", "rgba(126,240,255,.45)"],
  },
  {
    id: "rose", kind: "plain", range: [0.6, 1.0],
    center: [90, 46], radius: [19, 17], tilt: -26, a0: 2.4, sweep: 2.5,
    size: "clamp(42px, 4.6vw, 72px)", colors: ["#ffd6f4", "#8e2a94", "rgba(255,90,216,.45)"],
  },
];

const toRad = d => (d * Math.PI) / 180;

function orbitPoint(cfg, a, W, H) {
  const ex = Math.cos(a) * (cfg.radius[0] * W) / 100;
  const ey = Math.sin(a) * (cfg.radius[1] * H) / 100;
  const t = toRad(cfg.tilt);
  return [
    (cfg.center[0] * W) / 100 + ex * Math.cos(t) - ey * Math.sin(t),
    (cfg.center[1] * H) / 100 + ex * Math.sin(t) + ey * Math.cos(t),
  ];
}

const smooth = (e0, e1, v) => clamp01((v - e0) / (e1 - e0));
// fade in over the first 5% of a planet's slice, out over the last 5%
const edgeFade = (p, [p0, p1], w) => Math.min(smooth(p0, p0 + w, p), 1 - smooth(p1 - w, p1, p));

export default function Orbits() {
  const [vw, setVw] = useState(() => ({ w: innerWidth, h: innerHeight }));
  const planetRefs = useRef([]), bodyRefs = useRef([]), pathRefs = useRef([]);

  useEffect(() => {
    let t;
    const on = () => { clearTimeout(t); t = setTimeout(() => setVw({ w: innerWidth, h: innerHeight }), 150); };
    addEventListener("resize", on);
    return () => { clearTimeout(t); removeEventListener("resize", on); };
  }, []);

  // Every frame, in sync with the smooth scroll: place each planet on its orbit
  useFrame(() => {
    const prog = clamp01(scroll.y / scroll.max);
    PLANETS.forEach((cfg, i) => {
      const [p0, p1] = cfg.range;
      const local = clamp01((prog - p0) / (p1 - p0));
      const a = cfg.a0 + cfg.sweep * local;
      const [x, y] = orbitPoint(cfg, a, vw.w, vw.h);
      const scale = 0.72 + 0.4 * ((Math.sin(a) + 1) / 2);            // nearer on the lower half of the orbit
      const op = edgeFade(prog, cfg.range, 0.05);
      const el = planetRefs.current[i];
      setStyle(el, "opacity", op.toFixed(3));
      if (op > 0) {
        setStyle(el, "transform", `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`);
        setStyle(bodyRefs.current[i], "transform", `rotate(${(local * 40).toFixed(2)}deg)`);
      }
      setStyle(pathRefs.current[i], "opacity", (edgeFade(prog, cfg.range, 0.06) * 0.55).toFixed(3));
    });
  });

  return (
    <div className="orbits" aria-hidden="true">
      <svg className="orbit-svg" width={vw.w} height={vw.h} viewBox={`0 0 ${vw.w} ${vw.h}`}>
        <defs>
          <linearGradient id="holo-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ff8a3d" />
            <stop offset=".3" stopColor="#ffd23f" />
            <stop offset=".5" stopColor="#ffffff" />
            <stop offset=".7" stopColor="#7ef0ff" />
            <stop offset="1" stopColor="#ff5ad8" />
          </linearGradient>
        </defs>
        {PLANETS.map((cfg, i) => {
          const cx = (cfg.center[0] * vw.w) / 100, cy = (cfg.center[1] * vw.h) / 100;
          return (
            <ellipse key={cfg.id} ref={el => (pathRefs.current[i] = el)} className="orbit-path" style={{ opacity: 0 }}
              cx={cx} cy={cy} rx={(cfg.radius[0] * vw.w) / 100} ry={(cfg.radius[1] * vw.h) / 100}
              transform={`rotate(${cfg.tilt} ${cx} ${cy})`} />
          );
        })}
      </svg>
      {PLANETS.map((cfg, i) => (
        <div key={cfg.id} ref={el => (planetRefs.current[i] = el)} className={`planet planet-${cfg.kind}`}
          style={{ opacity: 0, "--size": cfg.size, "--p1": cfg.colors[0], "--p2": cfg.colors[1], "--pglow": cfg.colors[2] }}>
          {cfg.kind === "ringed" && <div className="planet-ring back" />}
          <div className="planet-body" ref={el => (bodyRefs.current[i] = el)}>
            <div className="planet-bands" />
          </div>
          {cfg.kind === "ringed" && <div className="planet-ring front" />}
          {cfg.kind === "moon" && (
            <div className="moon-x"><div className="moon-y"><div className="moon" /></div></div>
          )}
        </div>
      ))}
    </div>
  );
}
