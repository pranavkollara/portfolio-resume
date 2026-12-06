import { useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { initLenis } from "./lib/fx.js";
import Starfield from "./components/Starfield.jsx";
import Orbits from "./components/Orbits.jsx";
import Intro from "./components/Intro.jsx";
import Header from "./components/Header.jsx";
import SocialRail from "./components/SocialRail.jsx";
import Footer from "./components/Footer.jsx";
import FpsMeter from "./components/FpsMeter.jsx";
import PerfProbe from "./components/PerfProbe.jsx";

const SHOW_FPS = new URLSearchParams(location.search).has("fps");
const PERF_TEST = new URLSearchParams(location.search).has("perf");
import Home from "./pages/Home.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import { fullName } from "./data.js";

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "night");
  const location = useLocation();
  // Show the intro once per visit, and only when landing on the home page
  const [showIntro, setShowIntro] = useState(() => location.pathname === "/" && !sessionStorage.getItem("launched"));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => { document.title = `${fullName} · Portfolio`; }, []);

  // Lenis smooth scrolling + the single animation loop every scroll effect runs in
  useEffect(() => initLenis(), []);

  useEffect(() => {
    if (showIntro) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [showIntro]);

  const finishIntro = () => {
    sessionStorage.setItem("launched", "1");
    setShowIntro(false);
  };

  return (
    <>
      <Starfield />
      <div className="vignette" aria-hidden="true" />
      {location.pathname === "/" && !showIntro && <Orbits />}
      {showIntro && <Intro onDone={finishIntro} />}
      <Header theme={theme} onToggleTheme={() => setTheme(t => (t === "night" ? "dawn" : "night"))} />
      <SocialRail ready={!showIntro} />
      <div className="page" key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<Home ready={!showIntro} />} />
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="*" element={<Home ready={!showIntro} />} />
        </Routes>
      </div>
      <Footer />
      {SHOW_FPS && <FpsMeter />}
      {PERF_TEST && !showIntro && <PerfProbe />}
    </>
  );
}
