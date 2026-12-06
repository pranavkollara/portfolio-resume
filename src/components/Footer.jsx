import { fullName } from "../data.js";
import { scrollToTarget } from "./smoothScroll.js";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <span>© {new Date().getFullYear()} {fullName}</span>
        <span>Designed &amp; built with React + Motion</span>
        <button className="to-top" onClick={() => scrollToTarget(0)}>Back to top ↑</button>
      </div>
    </footer>
  );
}
