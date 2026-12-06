import { useState } from "react";
import Reveal from "./Reveal.jsx";
import Icon from "./Icons.jsx";
import { SplitWords, Magnetic } from "./motionKit.jsx";
import { ME } from "../data.js";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(ME.email); setCopied(true); setTimeout(() => setCopied(false), 1600); }
    catch { /* clipboard blocked: the address is still visible to select */ }
  };
  return (
    <section id="contact">
      <div className="wrap">
        <Reveal className="contact" y={60}>
          <div className="sec-label center"><span className="idx">05</span><span className="rule" /><span>Contact</span></div>
          <h3>
            <SplitWords text="Let's build something" delay={0.2} />{" "}
            <SplitWords text="out of this world." wordClass="grad" delay={0.4} />
          </h3>
          <p>Want to talk about backend systems, a role, or a project? The fastest way to reach me is email.</p>
          <div className="email-row">
            <a href={`mailto:${ME.email}`}>{ME.email}</a>
            <button type="button" onClick={copy} aria-label="Copy email address">
              <Icon name="copy" size={15} />
              <span key={copied ? "y" : "n"} className="swap-in">{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <div className="btns center">
            <Magnetic><a className="btn primary" href={`mailto:${ME.email}`}>Say hello</a></Magnetic>
            {Object.entries(ME.links).map(([k, v]) => (
              <Magnetic key={k}><a className="btn" href={v} target="_blank" rel="noopener"><Icon name={k} size={16} /> {k}</a></Magnetic>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
