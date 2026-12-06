import { useEffect, useRef, useState } from "react";
import { useFrame, scroll, perf, onTier, hasWebGL, reduceMotion } from "../lib/fx.js";
import { LAND } from "../lib/landMask.js";

/*
  3D Earth for the hero (three.js, loaded on demand so the rest of the page never waits for it).
   - continents drawn as small dots lying on the sphere (from a tiny pre-generated land map)
   - lit from one side: a day side and a dim night side, a soft specular sheen on the ocean
   - a thin atmosphere glow around the edge
   - gold arcs from Mumbai to other cities, with pulses travelling along them like requests between servers
  Quality follows the site's performance tier; without WebGL a CSS globe is shown instead.
*/

const HOME = { name: "Mumbai", lat: 19.08, lon: 72.88 };
const CITIES = [
  { name: "London", lat: 51.51, lon: -0.13 },
  { name: "Frankfurt", lat: 50.11, lon: 8.68 },
  { name: "Dubai", lat: 25.2, lon: 55.27 },
  { name: "Singapore", lat: 1.35, lon: 103.82 },
  { name: "Tokyo", lat: 35.68, lon: 139.69 },
  { name: "Sydney", lat: -33.87, lon: 151.21 },
  { name: "New York", lat: 40.71, lon: -74.0 },
];
const ACCENT = 0xe9b26b;
const D2R = Math.PI / 180;

// lat/lon (degrees) -> point on the unit sphere; longitude 0 faces the camera (+z)
function toXYZ(lat, lon, r = 1) {
  const p = lat * D2R, l = lon * D2R;
  return [r * Math.cos(p) * Math.sin(l), r * Math.sin(p), r * Math.cos(p) * Math.cos(l)];
}

// land cells -> dot positions, thinning columns toward the poles so the dots stay evenly spaced
function landDots() {
  const bin = atob(LAND.bits);
  const isLand = i => (bin.charCodeAt(i >> 3) >> (i & 7)) & 1;
  const out = [];
  for (let r = 0; r < LAND.rows; r++) {
    const lat = 90 - (r + 0.5) * LAND.step;
    const every = Math.max(1, Math.round(1 / Math.max(Math.cos(lat * D2R), 0.05)));
    for (let c = 0; c < LAND.cols; c += every) {
      if (isLand(r * LAND.cols + c)) out.push([lat, -180 + (c + 0.5) * LAND.step]);
    }
  }
  return out;
}

export default function Earth() {
  const wrapRef = useRef(null);
  const sceneRef = useRef(null);        // everything the frame loop needs, once three.js has loaded
  const [failed, setFailed] = useState(!hasWebGL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (failed) return;
    let alive = true, cleanup = () => {};

    import("../lib/three-parts.js").then(THREE => {
      if (!alive) return;
      const host = wrapRef.current;
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: perf.tier === 2, powerPreference: "default" });
      } catch { setFailed(true); return; }
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);
      renderer.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); setFailed(true); });

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      camera.position.set(0, 0, 5.6);

      // light stays put relative to the camera: day side upper-left, night side lower-right
      const sun = new THREE.DirectionalLight(0xffffff, 2.4);
      sun.position.set(-3, 2, 3.2);
      scene.add(sun, new THREE.AmbientLight(0x8890a8, 0.35));

      const tilt = new THREE.Group();   // fixed tilt so the northern hemisphere leans toward us
      const spin = new THREE.Group();   // daily rotation
      tilt.rotation.x = 0.32;
      tilt.add(spin);
      scene.add(tilt);

      const disposables = [];
      const keep = (...xs) => { disposables.push(...xs); return xs[0]; };

      // ocean
      const ocean = new THREE.Mesh(
        keep(new THREE.SphereGeometry(1, 72, 72)),
        keep(new THREE.MeshPhongMaterial({ color: 0x0d1322, emissive: 0x03050b, specular: 0x2a3350, shininess: 18 })),
      );
      spin.add(ocean);

      // land dots: one instanced mesh of tiny discs lying flat on the surface
      const dots = landDots();
      const dotGeo = keep(new THREE.CircleGeometry(0.0072, 6));
      const dotMat = keep(new THREE.MeshLambertMaterial({ color: 0xdfe2ea, emissive: 0x23262f, side: THREE.DoubleSide }));
      const land = new THREE.InstancedMesh(dotGeo, dotMat, dots.length);
      const o = new THREE.Object3D();
      dots.forEach(([lat, lon], i) => {
        const [x, y, z] = toXYZ(lat, lon, 1.0015);
        o.position.set(x, y, z);
        o.lookAt(x * 2, y * 2, z * 2);
        o.updateMatrix();
        land.setMatrixAt(i, o.matrix);
      });
      spin.add(land);

      // atmosphere: a slightly larger back-facing shell that glows at the rim (fresnel)
      const atmo = new THREE.Mesh(
        keep(new THREE.SphereGeometry(1, 64, 64)),
        keep(new THREE.ShaderMaterial({
          vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
          fragmentShader: `varying vec3 vN; void main(){ float i = pow(max(0.0, 0.58 - dot(vN, vec3(0.0, 0.0, 1.0))), 4.0); gl_FragColor = vec4(0.6, 0.72, 1.0, 1.0) * i * 0.9; }`,
          side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
        })),
      );
      atmo.scale.setScalar(1.1);
      scene.add(atmo);

      // connection arcs from Mumbai: a faint gold line with a bright pulse travelling along it
      const home = new THREE.Vector3(...toXYZ(HOME.lat, HOME.lon));
      const arcMat = keep(new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(ACCENT) } },
        vertexShader: `attribute float aT; attribute float aHead; varying float vT; varying float vHead;
          void main(){ vT = aT; vHead = aHead; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform vec3 uColor; varying float vT; varying float vHead;
          void main(){ float d = vHead - vT; float p = (d < 0.0 || d > 0.22) ? 0.0 : 1.0 - d / 0.22;
            gl_FragColor = vec4(uColor * (0.75 + 0.6 * p), 0.38 + 0.62 * p); }`,
        transparent: true, depthWrite: false,
      }));
      const SEG = 64;
      const arcs = CITIES.map((c, k) => {
        const to = new THREE.Vector3(...toXYZ(c.lat, c.lon));
        const ang = home.angleTo(to), lift = 0.08 + 0.32 * (ang / Math.PI);
        const pos = new Float32Array((SEG + 1) * 3), ts = new Float32Array(SEG + 1), heads = new Float32Array(SEG + 1);
        const v = new THREE.Vector3();
        for (let i = 0; i <= SEG; i++) {
          const t = i / SEG;
          // great-circle path (slerp), lifted off the surface in the middle
          const s = Math.sin(ang);
          v.copy(home).multiplyScalar(Math.sin((1 - t) * ang) / s).addScaledVector(to, Math.sin(t * ang) / s);
          v.multiplyScalar(1.002 + lift * Math.sin(Math.PI * t));
          pos.set([v.x, v.y, v.z], i * 3);
          ts[i] = t;
        }
        const g = keep(new THREE.BufferGeometry());
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("aT", new THREE.BufferAttribute(ts, 1));
        g.setAttribute("aHead", new THREE.BufferAttribute(heads, 1));
        spin.add(new THREE.Line(g, arcMat));
        return { g, heads, offset: k * 0.37, speed: 0.32 + 0.05 * (k % 3) };
      });

      // city markers, and a pulsing ring on Mumbai
      const cityGeo = keep(new THREE.CircleGeometry(0.012, 12));
      const cityMat = keep(new THREE.MeshBasicMaterial({ color: ACCENT, side: THREE.DoubleSide }));
      [HOME, ...CITIES].forEach((c, i) => {
        const m = new THREE.Mesh(cityGeo, cityMat);
        const [x, y, z] = toXYZ(c.lat, c.lon, 1.003);
        m.position.set(x, y, z); m.lookAt(x * 2, y * 2, z * 2);
        if (i === 0) m.scale.setScalar(1.6);
        spin.add(m);
      });
      const ringMat = keep(new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      const ring = new THREE.Mesh(keep(new THREE.RingGeometry(0.022, 0.028, 32)), ringMat);
      ring.position.copy(home).multiplyScalar(1.004);
      ring.lookAt(home.clone().multiplyScalar(2));
      spin.add(ring);

      // start with Mumbai facing us
      const baseYaw = -HOME.lon * D2R;

      const resize = () => {
        const w = host.clientWidth, h = host.clientHeight;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, perf.tier === 2 ? 1.5 : 1));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      const offTier = onTier(resize);

      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      io.observe(host);

      const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      const onMove = e => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; };
      addEventListener("pointermove", onMove, { passive: true });

      const t0 = performance.now();
      let frameNo = 0;
      sceneRef.current = { render: (now, dt) => {
        if (!visible || document.hidden) return;
        // render every frame at full quality, every 2nd at reduced, every 3rd at lite
        if (frameNo++ % [3, 2, 1][perf.tier]) return;
        const t = reduceMotion ? 0 : (now - t0) / 1000;
        const k = 1 - Math.exp(-dt / 400);
        mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;
        spin.rotation.y = baseYaw + t * 0.05 + scroll.y * 0.0012 + mouse.x * 0.35;
        tilt.rotation.x = 0.32 + mouse.y * 0.18;
        arcs.forEach(a => {
          const head = ((t * a.speed + a.offset) % 1.8) * 1.0;    // >1.22 means the pulse has left: a pause
          a.heads.fill(head);
          a.g.attributes.aHead.needsUpdate = true;
        });
        const pulse = (t * 0.6) % 1;
        ring.scale.setScalar(1 + pulse * 2.2);
        ringMat.opacity = 0.9 * (1 - pulse);
        renderer.render(scene, camera);
      } };
      renderer.render(scene, camera);
      setReady(true);

      cleanup = () => {
        sceneRef.current = null;
        ro.disconnect(); io.disconnect(); offTier();
        removeEventListener("pointermove", onMove);
        land.dispose();
        disposables.forEach(d => d.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => alive && setFailed(true));

    return () => { alive = false; cleanup(); };
  }, [failed]);

  useFrame((now, dt) => sceneRef.current?.render(now, dt));

  if (failed) {
    return <div className="earth earth-fallback" aria-hidden="true"><i /></div>;
  }
  return <div className={`earth ${ready ? "is-ready" : ""}`} ref={wrapRef} aria-hidden="true" />;
}
