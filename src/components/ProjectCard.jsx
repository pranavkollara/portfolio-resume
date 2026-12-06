import { useRef } from "react";
import { Link } from "react-router-dom";
import ProjectArt from "./ProjectArt.jsx";
import Icon from "./Icons.jsx";
import Reveal from "./Reveal.jsx";
import { useFrame, useDocBox, scroll, clamp01, setStyle } from "../lib/fx.js";
import { PROJECTS } from "../data.js";

export default function ProjectCard({ p, state = "", order = 0 }) {
  const index = PROJECTS.indexOf(p);
  const artRef = useRef(null), orbitRef = useRef(null), idxRef = useRef(null), tiltRef = useRef(null);
  const box = useDocBox(artRef);

  // Parallax inside the cover: orbit and number travel at different speeds as the card crosses the screen
  useFrame(() => {
    const { top, height } = box.current, vh = scroll.vh;
    if (scroll.y + vh < top - 50 || scroll.y > top + height + 50) return; // off-screen
    const sp = clamp01((scroll.y + vh - top) / (height + vh));
    const k = sp * 2 - 1; // -1 … 1
    setStyle(orbitRef.current, "transform", `translate3d(0, ${(k * 36).toFixed(1)}px, 0) rotate(${(k * 10).toFixed(2)}deg)`);
    setStyle(idxRef.current, "transform", `translate3d(0, ${(k * -26).toFixed(1)}px, 0)`);
  });

  // 3D tilt toward the cursor (CSS transition smooths it)
  const onMove = e => {
    const el = tiltRef.current, r = el.getBoundingClientRect();
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -10;
    el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };
  const onLeave = () => { tiltRef.current.style.transform = ""; };

  return (
    <Reveal className="card-wrap" y={60} delay={(order % 2) * 0.12}>
      <article className={`card ${state}`}>
        <div className="card-art-wrap" ref={tiltRef} onPointerMove={onMove} onPointerLeave={onLeave}>
          <Link to={`/projects/${p.slug}`} className="card-art" aria-label={`${p.title} case study`} ref={artRef}>
            <ProjectArt p={p} index={index} orbitRef={orbitRef} idxRef={idxRef} />
          </Link>
        </div>
        <div className="card-body">
          <div className="card-top"><span className="kind">{p.kind}</span><span className="year">{p.year}</span></div>
          <h4><Link to={`/projects/${p.slug}`}>{p.title}</Link></h4>
          <p>{p.desc}</p>
          <div className="chips">{p.tags.map(t => <span className="chip static" key={t}>{t}</span>)}</div>
          <div className="card-links">
            <Link to={`/projects/${p.slug}`} className="cs-link">Case study <Icon name="arrow" size={14} /></Link>
            {p.live && <a href={p.live} target="_blank" rel="noopener">Live <Icon name="arrow" size={14} /></a>}
            {p.code && <a href={p.code} target="_blank" rel="noopener"><Icon name="github" size={14} /> Code</a>}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
