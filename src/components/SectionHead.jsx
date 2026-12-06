import { useRef } from "react";
import { SplitWords } from "./motionKit.jsx";
import { useInView } from "../lib/fx.js";

export default function SectionHead({ index, label, title, children }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  return (
    <div className={`sec-head ${inView ? "in" : ""}`} ref={ref}>
      <div className="sec-label">
        <span className="idx">{index}</span>
        <span className="rule" />
        <span className="lbl">{label}</span>
      </div>
      <h3><SplitWords text={title} delay={0.1} /></h3>
      {children && <p className="sec-sub">{children}</p>}
    </div>
  );
}
