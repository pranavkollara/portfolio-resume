import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { PROJECTS } from "../data.js";
import ProjectArt from "../components/ProjectArt.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import Icon from "../components/Icons.jsx";
import Reveal from "../components/Reveal.jsx";
import { SplitWords } from "../components/motionKit.jsx";
import { scrollToTarget } from "../components/smoothScroll.js";

export default function ProjectPage() {
  const { slug } = useParams();
  const i = PROJECTS.findIndex(p => p.slug === slug);
  const p = PROJECTS[i];
  useEffect(() => { scrollToTarget(0, { immediate: true }); }, [slug]);

  if (!p) {
    return (
      <main className="wrap case">
        <h1 className="case-title">Lost in space.</h1>
        <p className="lead">That project doesn't exist. <Link to="/" className="accent-link">Back home →</Link></p>
      </main>
    );
  }

  const cs = p.caseStudy || {};
  const next = PROJECTS[(i + 1) % PROJECTS.length];

  return (
    <main className="wrap case">
      <Link to="/" className="back">← All projects</Link>
      <div className="case-head">
        <div>
          <div className="sec-label"><span className="idx">{String(i + 1).padStart(2, "0")}</span><span className="rule" /><span>{p.kind} · {p.year}</span></div>
          <h1 className="case-title"><SplitWords text={p.title} delay={0.3} /></h1>
          <p className="lead">{p.desc}</p>
        </div>
        <dl className="case-facts">
          <div><dt>Type</dt><dd>{p.kind}</dd></div>
          <div><dt>Year</dt><dd>{p.year}</dd></div>
          <div><dt>Stack</dt><dd>{p.tags.join(", ")}</dd></div>
          <div className="btns">
            {p.live && <a className="btn primary btn-sm" href={p.live} target="_blank" rel="noopener">Live <Icon name="arrow" size={14} /></a>}
            {p.code && <a className="btn btn-sm" href={p.code} target="_blank" rel="noopener"><Icon name="github" size={14} /> Code</a>}
          </div>
        </dl>
      </div>
      <Reveal delay={0.2} y={60}><ProjectArt p={p} index={i} large /></Reveal>

      <Reveal className="case-grid">
        {cs.problem && <section className="case-block"><h4>Problem</h4><p>{cs.problem}</p></section>}
        {cs.approach && <section className="case-block"><h4>Approach</h4><ul>{cs.approach.map(a => <li key={a}>{a}</li>)}</ul></section>}
        {cs.result && <section className="case-block"><h4>Outcome</h4><p>{cs.result}</p></section>}
      </Reveal>

      <div className="sec-label next-label"><span className="rule" /><span>Next project</span></div>
      <div className="projects next"><ProjectCard p={next} /></div>
    </main>
  );
}
