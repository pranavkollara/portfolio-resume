import { useRef } from "react";
import { useFrame, useDocBox, scroll, clamp01, setStyle } from "../lib/fx.js";
import Reveal from "./Reveal.jsx";
import SectionHead from "./SectionHead.jsx";
import { ME } from "../data.js";

export default function Experience() {
  const ref = useRef(null), fillRef = useRef(null);
  const box = useDocBox(ref);
  // The line down the left fills in as you scroll through the timeline
  // (starts when its top reaches 70% of the screen, full when its bottom reaches 55%)
  useFrame(() => {
    const { top, height } = box.current, vh = scroll.vh;
    const a = top - vh * 0.7, b = top + height - vh * 0.55;
    setStyle(fillRef.current, "transform", `scaleY(${clamp01((scroll.y - a) / (b - a)).toFixed(4)})`);
  });

  return (
    <section id="experience">
      <div className="wrap">
        <SectionHead index="04" label="Experience" title="Experience & education" />
        <div className="timeline" ref={ref}>
          <div className="timeline-track" aria-hidden="true"><div className="timeline-fill" ref={fillRef} /></div>
          {ME.timeline.map(t => {
            const [title, date] = t.role.split(" · ");
            return (
              <Reveal className="stop" key={t.org + t.role}>
                <span className="stop-dot" aria-hidden="true" />
                <div className="stop-date">{date}</div>
                <div className="stop-main">
                  <h4>{t.org}</h4>
                  <div className="role">{title}</div>
                  {t.bullets ? <ul>{t.bullets.map(b => <li key={b}>{b}</li>)}</ul> : <p>{t.text}</p>}
                </div>
                {t.score && <div className="score"><b>{t.score[0]}</b><small>{t.score[1]}</small></div>}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
