import { useRef } from "react";
import { useInView } from "../lib/fx.js";

/* Fades and lifts its children as they scroll into view (CSS transition, toggled once). */
export default function Reveal({ as: Tag = "div", className = "", delay = 0, y = 40, x = 0, style, children, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  return (
    <Tag ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`}
      style={{ "--d": `${delay}s`, "--ry": `${y}px`, "--rx": `${x}px`, ...style }} {...rest}>
      {children}
    </Tag>
  );
}
