import { useEffect, useState } from "react";
import { perf } from "../lib/fx.js";

/*
  Built-in performance test: open the site with ?perf
  It scrolls through the hero by itself several times, timing every frame. Each run switches one
  ingredient off, so the run that suddenly gets smooth points at the culprit.
*/
const wait = ms => new Promise(r => setTimeout(r, ms));

function frames(ms) {
  return new Promise(res => {
    const iv = []; let last = performance.now(); const end = last + ms;
    const f = t => { iv.push(t - last); last = t; if (t < end) requestAnimationFrame(f); else res(iv); };
    requestAnimationFrame(f);
  });
}
function stats(iv, refresh) {
  const s = [...iv].sort((a, b) => a - b), n = s.length;
  const total = iv.reduce((a, b) => a + b, 0);
  return {
    fps: Math.round((n / total) * 1000),
    p95: s[Math.floor(n * 0.95)].toFixed(1),
    worst: s[n - 1].toFixed(0),
    dropped: Math.round((iv.filter(v => v > refresh * 1.5).length / n) * 100),
  };
}
const vis = (sel, on) => document.querySelectorAll(sel).forEach(e => (e.style.visibility = on ? "" : "hidden"));

const RUNS = [
  ["Everything on", () => {}, () => {}],
  ["Earth OFF", () => vis(".earth", false), () => vis(".earth", true)],
  ["Stars OFF", () => vis(".starfield", false), () => vis(".starfield", true)],
  ["Hero text OFF", () => vis(".hero .wrap", false), () => vis(".hero .wrap", true)],
  ["Planets OFF", () => vis(".orbits", false), () => vis(".orbits", true)],
  ["Vignette OFF", () => vis(".vignette", false), () => vis(".vignette", true)],
];

export default function PerfProbe() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("Starting in 2s… don't touch the mouse or scroll.");
  const [info, setInfo] = useState("");

  useEffect(() => {
    let alive = true;
    window.__perfProbe = true; // the auto quality watcher must not change things mid-test
    (async () => {
      await wait(2000);
      const idle = await frames(1000);
      const refresh = [...idle].sort((a, b) => a - b)[idle.length >> 1];
      let gpu = "unknown";
      try {
        const gl = document.createElement("canvas").getContext("webgl");
        const d = gl.getExtension("WEBGL_debug_renderer_info");
        gpu = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      } catch { /* ignore */ }
      setInfo(`Quality tier ${perf.tier} (2 full · 1 reduced · 0 lite) · Display ≈ ${Math.round(1000 / refresh)} Hz · ${innerWidth}×${innerHeight} @${devicePixelRatio}x · GPU: ${gpu}`);

      const lenis = window.__lenis;
      const out = [];
      for (const [name, on, off] of RUNS) {
        if (!alive) return;
        setStatus(`Running: ${name}`);
        on();
        lenis?.scrollTo(0, { immediate: true, force: true }); scrollTo(0, 0);
        await wait(400);
        const still = stats(await frames(1200), refresh);
        if (lenis) lenis.scrollTo(Math.round(innerHeight * 0.9), { duration: 1.8 }); else scrollTo({ top: innerHeight * 0.9, behavior: "smooth" });
        const moving = stats(await frames(1800), refresh);
        off();
        out.push({ name, still, moving });
        setRows([...out]);
      }
      lenis?.scrollTo(0, { immediate: true, force: true });
      window.__perfProbe = false;
      setStatus("Done. Screenshot this box (or copy the text) and send it to Claude.");
    })();
    return () => { alive = false; window.__perfProbe = false; };
  }, []);

  return (
    <div className="perf-probe">
      <b>Performance test</b>
      <div className="perf-info">{info}</div>
      <table>
        <thead><tr><th></th><th colSpan="3">Standing still</th><th colSpan="3">Scrolling the hero</th></tr>
          <tr><th>Run</th><th>fps</th><th>slow 5%</th><th>dropped</th><th>fps</th><th>slow 5%</th><th>dropped</th></tr></thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.name}>
              <td>{r.name}</td>
              <td>{r.still.fps}</td><td>{r.still.p95}ms</td><td>{r.still.dropped}%</td>
              <td>{r.moving.fps}</td><td>{r.moving.p95}ms</td><td>{r.moving.dropped}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="perf-status">{status}</div>
    </div>
  );
}
