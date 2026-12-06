/* Abstract cover art: project colours, an orbit motif and the project's index.
   orbitRef / idxRef let the card move those layers for parallax (the orbit's own hover tilt stays in CSS). */
export default function ProjectArt({ p, index, large = false, orbitRef, idxRef }) {
  return (
    <div className={`art ${large ? "art-lg" : ""}`} style={{ "--c1": p.color[0], "--c2": p.color[1] }}>
      <div className="art-par" ref={orbitRef}>
        <svg className="art-orbit" viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="100" rx="90" ry="28" transform="rotate(-18 100 100)" />
          <ellipse cx="100" cy="100" rx="62" ry="19" transform="rotate(-18 100 100)" />
          <circle cx="100" cy="100" r="13" />
        </svg>
      </div>
      <span className="art-idx" ref={idxRef}>{String(index + 1).padStart(2, "0")}</span>
      <span className="art-kind">{p.kind}</span>
    </div>
  );
}
