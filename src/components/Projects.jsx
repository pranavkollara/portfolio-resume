import { useLayoutEffect, useRef, useState } from "react";
import SectionHead from "./SectionHead.jsx";
import ProjectCard from "./ProjectCard.jsx";
import { PROJECTS } from "../data.js";

export default function Projects({ activeSkill, onClear }) {
  const kinds = ["All", ...new Set(PROJECTS.map(p => p.kind))];
  const [kind, setKind] = useState("All");
  const shown = PROJECTS.filter(p => kind === "All" || p.kind === kind);
  const barRef = useRef(null), pillRef = useRef(null);

  // the highlight pill glides to the selected filter
  useLayoutEffect(() => {
    const place = () => {
      const b = barRef.current?.querySelector("button.on"), pill = pillRef.current;
      if (!b || !pill) return;
      pill.style.width = b.offsetWidth + "px";
      pill.style.height = b.offsetHeight + "px";
      pill.style.transform = `translate3d(${b.offsetLeft}px, ${b.offsetTop}px, 0)`;
    };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [kind]);

  return (
    <section id="projects">
      <div className="wrap">
        <SectionHead index="03" label="Work" title="Selected projects" />
        <div className="filters-row">
          <div className="filters" role="tablist" ref={barRef}>
            <span className="filter-pill" ref={pillRef} aria-hidden="true" />
            {kinds.map(k => (
              <button key={k} role="tab" aria-selected={k === kind} className={k === kind ? "on" : ""} onClick={() => setKind(k)}>
                <span>{k}</span>
              </button>
            ))}
          </div>
          {activeSkill && (
            <button className="skill-filter pop-in" onClick={onClear}>
              Highlighting <b>{activeSkill}</b> ✕
            </button>
          )}
        </div>
        {/* keyed by filter so the cards replay their entrance when the filter changes */}
        <div className="projects" key={kind}>
          {shown.map((p, i) => {
            const state = !activeSkill ? "" : p.tags.includes(activeSkill) ? "lit" : "dim";
            return <ProjectCard key={p.slug} p={p} state={state} order={i} />;
          })}
        </div>
      </div>
    </section>
  );
}
