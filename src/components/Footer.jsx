import { fullName } from "../data.js";
import { scrollToTarget } from "./smoothScroll.js";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <span>© {new Date().getFullYear()} {fullName}</span>
        <span>Built with React &amp; three.js, using generative AI (Claude)</span>
        <button className="to-top" onClick={() => scrollToTarget(0)}>Back to top ↑</button>
      </div>
    </footer>
  );
}
