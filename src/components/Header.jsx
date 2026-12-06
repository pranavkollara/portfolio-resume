import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useFrame, scroll } from "../lib/fx.js";
import Icon from "./Icons.jsx";
import { ME } from "../data.js";
import { useSectionNav } from "./useSectionNav.js";
import { scrollToTarget } from "./smoothScroll.js";

const SECTIONS = [["about", "About"], ["skills", "Skills"], ["projects", "Work"], ["experience", "Experience"], ["contact", "Contact"]];

export default function Header({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const goTo = useSectionNav();
  const { pathname } = useLocation();
  const navRef = useRef(null), pillRef = useRef(null);
  const prevY = useRef(0), state = useRef({ scrolled: false, hidden: false });

  // Slide away when scrolling down, come back when scrolling up (only re-renders when the state flips)
  useFrame(() => {
    const y = scroll.y, prev = prevY.current;
    if (y === prev) return;
    prevY.current = y;
    const sc = y > 12, hid = y > prev ? y > 240 && !open : false;
    if (sc !== state.current.scrolled) { state.current.scrolled = sc; setScrolled(sc); }
    if (hid !== state.current.hidden) { state.current.hidden = hid; setHidden(hid); }
  });

  // One pill that glides to the active link (measured, then moved with a CSS transition)
  useLayoutEffect(() => {
    const pill = pillRef.current, nav = navRef.current;
    if (!pill || !nav) return;
    const place = () => {
      const a = active && nav.querySelector(`a[href="#${active}"]`);
      if (!a) { pill.style.opacity = "0"; return; }
      pill.style.opacity = "1";
      pill.style.width = a.offsetWidth + "px";
      pill.style.height = a.offsetHeight + "px";
      pill.style.transform = `translate3d(${a.offsetLeft}px, ${a.offsetTop}px, 0)`;
    };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [active, open]);

  useEffect(() => {
    setActive(null);
    if (pathname !== "/") return;
    const io = new IntersectionObserver(
      es => es.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    const t = setTimeout(() => document.querySelectorAll("section[id]").forEach(s => io.observe(s)), 700);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [pathname]);

  const initials = (ME.first[0] + ME.last[0]).toUpperCase();

  return (
    <header className={`${scrolled ? "scrolled" : ""} ${hidden ? "hide" : ""}`}>
      <div className="wrap">
        <Link to="/" className="logo" onClick={() => scrollToTarget(0)} aria-label="Home">
          <span className="mark">{initials}</span>
          <span className="logo-name">{ME.first} {ME.last}</span>
        </Link>
        <nav ref={navRef} className={open ? "open" : ""} aria-label="Sections" onClick={() => setOpen(false)}>
          <span ref={pillRef} className="nav-pill" aria-hidden="true" />
          {SECTIONS.map(([id, label], i) => (
            <a key={id} href={`#${id}`} className={active === id ? "active" : ""}
              onClick={e => { e.preventDefault(); goTo(id); }}>
              <span className="nav-idx">0{i + 1}</span>{label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-btn" onClick={onToggleTheme} aria-label={`Switch to ${theme === "night" ? "light" : "dark"} theme`}>
            <span key={theme} className="theme-ico">
              <Icon name={theme === "night" ? "sun" : "moon"} />
            </span>
          </button>
          <a className="btn btn-sm" href={ME.resume} target="_blank" rel="noopener">Résumé</a>
          <button className="icon-btn menu-btn" onClick={() => setOpen(o => !o)} aria-label="Open menu" aria-expanded={open}>
            <Icon name="menu" />
          </button>
        </div>
      </div>
    </header>
  );
}
