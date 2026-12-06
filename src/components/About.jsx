import Reveal from "./Reveal.jsx";
import SectionHead from "./SectionHead.jsx";
import { CountUp } from "./motionKit.jsx";
import { ME } from "../data.js";

export default function About() {
  return (
    <section id="about">
      <div className="wrap">
        <SectionHead index="01" label="About" title={ME.aboutTitle} />
        <div className="about-grid">
          <div className="about-text">
            {ME.about.map((p, i) => <Reveal as="p" key={p} delay={i * 0.1}>{p}</Reveal>)}
            <Reveal className="stats" delay={0.2}>
              {ME.stats.map(([n, l]) => <div className="stat" key={l}><CountUp value={n} /><small>{l}</small></div>)}
            </Reveal>
          </div>
          <ol className="interests">
            {ME.interests.map(([t, d], i) => (
              <Reveal as="li" className="interest" key={t} x={30} y={0} delay={i * 0.09}>
                <span className="interest-idx">{String(i + 1).padStart(2, "0")}</span>
                <div><h4>{t}</h4><p>{d}</p></div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
