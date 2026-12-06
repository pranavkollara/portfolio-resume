import { useEffect, useRef } from "react";

/* Tiny frame-rate readout. Open the site with ?fps in the URL to show it (e.g. localhost:5174/?fps). */
export default function FpsMeter() {
  const ref = useRef(null);
  useEffect(() => {
    let raf, frames = 0, worst = 0, last = performance.now(), prev = last;
    const loop = now => {
      frames++; worst = Math.max(worst, now - prev); prev = now;
      if (now - last >= 1000) {
        if (ref.current) ref.current.textContent = `${Math.round((frames * 1000) / (now - last))} fps · worst ${worst.toFixed(0)}ms`;
        frames = 0; worst = 0; last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <div ref={ref} className="fps-meter">… fps</div>;
}
