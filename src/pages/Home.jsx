import { useState } from "react";
import Hero from "../components/Hero.jsx";
import Ticker from "../components/Ticker.jsx";
import About from "../components/About.jsx";
import Skills from "../components/Skills.jsx";
import Projects from "../components/Projects.jsx";
import Experience from "../components/Experience.jsx";
import Contact from "../components/Contact.jsx";
import { scrollToTarget } from "../components/smoothScroll.js";

export default function Home({ ready = true }) {
  const [activeSkill, setActiveSkill] = useState(null);
  const pick = skill => {
    const next = activeSkill === skill ? null : skill;
    setActiveSkill(next);
    if (next) scrollToTarget(document.getElementById("projects"));
  };
  return (
    <main>
      <Hero ready={ready} />
      <Ticker />
      <About />
      <Skills active={activeSkill} onPick={pick} />
      <Projects activeSkill={activeSkill} onClear={() => setActiveSkill(null)} />
      <Experience />
      <Contact />
    </main>
  );
}
