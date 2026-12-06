/* One place to scroll from, so Lenis smooth scrolling and plain fallback behave the same */
export function scrollToTarget(target, { immediate = false, offset = -72 } = {}) {
  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(target, { offset: typeof target === "number" ? 0 : offset, immediate, duration: 1.4 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" });
  else target?.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
}
