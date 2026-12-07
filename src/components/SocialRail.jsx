import Icon from "./Icons.jsx";
import { ME } from "../data.js";
import RocketTop from "./RocketTop.jsx";

/* Fixed icon rail on the left (desktop) and the email on the right; they rise in after the intro */
export default function SocialRail({ ready = true }) {
  return (
    <>
      <aside className={`rail rail-left rise ${ready ? "in" : ""}`} style={{ "--d": "1.2s" }} aria-label="Social links">
        {Object.entries(ME.links).map(([k, v]) => (
          <a key={k} href={v} target="_blank" rel="noopener" aria-label={k} title={k}><Icon name={k} /></a>
        ))}
        <a href={`mailto:${ME.email}`} aria-label="Email" title="Email"><Icon name="mail" /></a>
        <span className="rail-line" />
      </aside>
      <aside className={`rail rail-right rise ${ready ? "in" : ""}`} style={{ "--d": "1.35s" }}>
        <RocketTop variant="rail" />
        <a href={`mailto:${ME.email}`} className="rail-email">{ME.email}</a>
        <span className="rail-line" />
      </aside>
      <RocketTop variant="corner" />
    </>
  );
}
