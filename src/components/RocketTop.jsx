import { useRef } from "react";
import { useFrame, scroll, reduceMotion } from "../lib/fx.js";
import { scrollToTarget } from "./smoothScroll.js";

/*
  Scroll-to-top rocket. Appears once you've scrolled past the hero; on click it fires its engine and
  launches off the top of the screen while the page scrolls back up behind it.
  "rail" sits in the right-hand rail on wide screens, "corner" is the fixed button on smaller ones.
*/
export default function RocketTop({ variant = "corner" }) {
  const btn = useRef(null);
  const st = useRef({ show: false, launching: false, timer: 0 });

  useFrame(() => {
    const el = btn.current, s = st.current;
    if (!el) return;
    const show = scroll.y > scroll.vh * 0.8 && !s.launching;
    if (show !== s.show) { s.show = show; el.classList.toggle("show", show); }
  });

  const launch = () => {
    const el = btn.current, s = st.current;
    if (reduceMotion || !el) { scrollToTarget(0); return; }
    if (s.launching) return;
    s.launching = true;
    el.classList.add("launch");
    setTimeout(() => scrollToTarget(0), 180);           // a beat of ignition before lift-off
    clearTimeout(s.timer);
    s.timer = setTimeout(() => {                         // back on the pad, hidden, ready for next time
      el.classList.remove("launch", "show");
      s.show = false;
      s.launching = false;
    }, 1700);
  };

  return (
    <button ref={btn} className={`rocket-btn rocket-${variant}`} onClick={launch} aria-label="Back to top" title="Back to top">
      <svg viewBox="0 0 32 48" aria-hidden="true">
        <g className="rocket-flame">
          <path d="M12.6 34.5 Q16 50 19.4 34.5Z" fill="#e9b26b" />
          <path d="M14.4 34.5 Q16 43 17.6 34.5Z" fill="#fff4dc" />
        </g>
        <path d="M10 23.5 L4 33.5 L10.5 31.5Z" fill="var(--accent)" />
        <path d="M22 23.5 L28 33.5 L21.5 31.5Z" fill="var(--accent)" />
        <rect x="12" y="31" width="8" height="3.6" rx="1.2" fill="var(--muted)" />
        <path d="M16 2 C23 8.5 24.2 20 22 32 H10 C7.8 20 9 8.5 16 2Z" fill="currentColor" />
        <circle cx="16" cy="16.5" r="3.6" fill="var(--panel-solid)" stroke="var(--accent)" strokeWidth="1.6" />
      </svg>
    </button>
  );
}
