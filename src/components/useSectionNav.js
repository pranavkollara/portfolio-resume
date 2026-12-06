import { useLocation, useNavigate } from "react-router-dom";
import { scrollToTarget } from "./smoothScroll.js";

/* HashRouter owns the URL hash, so in-page section links scroll with JS instead of href="#id". */
export function useSectionNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return id => {
    const go = () => scrollToTarget(document.getElementById(id));
    if (pathname === "/") go();
    else { navigate("/"); setTimeout(go, 650); } // wait for the page transition
  };
}
