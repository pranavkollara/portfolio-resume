import { useRef } from "react";
import SectionHead from "./SectionHead.jsx";
import { useInView } from "../lib/fx.js";
import { ME } from "../data.js";

function Module({ s, i, active, onPick }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  return (
    <div ref={ref} className={`module reveal ${inView ? "in" : ""}`} style={{ "--d": `${i * 0.12}s` }}>
      <h4>{s.title}</h4>
      <p>{s.desc}</p>
      <div className="chips">
        {s.items.map((item, j) => (
          <button key={item} className={`chip ${active === item ? "on" : ""}`} aria-pressed={active === item}
            style={{ "--j": j }} onClick={() => onPick(item)}>{item}</button>
        ))}
      </div>
    </div>
  );
}

export default function Skills({ active, onPick }) {
  return (
    <section id="skills">
      <div className="wrap">
        <SectionHead index="02" label="Skills" title="Tools I build with">
          Select a technology to highlight the projects that use it.
        </SectionHead>
        <div className="skills">
          {ME.skills.map((s, i) => <Module key={s.title} s={s} i={i} active={active} onPick={onPick} />)}
        </div>
      </div>
    </section>
  );
}
