// Three.js ambient scene for the IPTV home screen — NO particles.
// A rotating wireframe emblem, floating wireframe polyhedra, mouse
// parallax — and the scene reacts to scrolling inside the .scroll
// container: the camera rises and the emblem spins as the list scrolls.
// Plain three.js (no fiber), DPR-capped, respects prefers-reduced-motion.
// No WebGL (headless browser, old device, GPU disabled) — fails soft:
// the app keeps working on the CSS gradient background.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const ACCENT = 0xe50914; // live red — the only colour in the monochrome scene
const WHITE = 0xffffff;
const DARK = 0x1a1a1a;

export default function Scene({ className = "" }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) {
      setFailed(true);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0a, 0.02);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // --- Central emblem: wireframe icosahedron + inner solid core ---
    const emblem = new THREE.Group();
    const icoGeo = new THREE.IcosahedronGeometry(1.55, 0);
    const icoMat = new THREE.MeshBasicMaterial({ color: WHITE, wireframe: true, transparent: true, opacity: 0.5 });
    const ico = new THREE.Mesh(icoGeo, icoMat);
    const coreGeo = new THREE.IcosahedronGeometry(0.85, 1);
    const coreMat = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.35, metalness: 0.55, flatShading: true });
    const core = new THREE.Mesh(coreGeo, coreMat);
    const ringGeo = new THREE.TorusGeometry(2.35, 0.012, 8, 120);
    const ringMat = new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.25 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.4;
    emblem.add(ico, core, ring);
    emblem.position.set(3.4, 0.4, -1.5);
    scene.add(emblem);

    // --- Floating polyhedra ---
    const floaters: THREE.Mesh[] = [];
    const floaterGeo = [
      new THREE.OctahedronGeometry(0.5, 0),
      new THREE.TetrahedronGeometry(0.55, 0),
      new THREE.IcosahedronGeometry(0.42, 0),
    ];
    for (let i = 0; i < 7; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? ACCENT : WHITE,
        wireframe: true,
        transparent: true,
        opacity: 0.3,
      });
      const side = Math.random() < 0.5 ? -1 : 1;
      const m = new THREE.Mesh(floaterGeo[i % floaterGeo.length], mat);
      m.position.set(side * (4.5 + Math.random() * 3.5), (Math.random() - 0.5) * 7, -2 - Math.random() * 4);
      m.userData = { rs: 0.15 + Math.random() * 0.4, bob: Math.random() * Math.PI * 2, bobSpeed: 0.25 + Math.random() * 0.4 };
      floaters.push(m);
      scene.add(m);
    }

    // --- Lights ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.2);
    key.position.set(5, 6, 4);
    scene.add(key);
    const rim = new THREE.PointLight(0xe50914, 10, 20);
    rim.position.set(-4, -2, 2);
    scene.add(rim);

    // --- Resize ---
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const onMouse = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
      mouseRef.current.y = -(((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1);
    };
    window.addEventListener("pointermove", onMouse, { passive: true });

    // --- Scroll progress: the list scrolls inside #scroll, not the window ---
    const scroller = document.getElementById("scroll");
    const onScroll = () => {
      const el = scroller as HTMLElement | null;
      scrollRef.current = el
        ? Math.min(el.scrollTop / Math.max(el.clientHeight, 1), 2)
        : Math.min(window.scrollY / Math.max(window.innerHeight, 1), 2);
    };
    onScroll();
    if (scroller) scroller.addEventListener("scroll", onScroll, { passive: true });
    else window.addEventListener("scroll", onScroll, { passive: true });

    // --- Loop ---
    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      const m = mouseRef.current;
      const s = reduced ? 0 : scrollRef.current;
      if (!reduced) {
        ico.rotation.y = t * 0.22 + s * 1.6;
        ico.rotation.x = t * 0.13;
        core.rotation.y = -t * 0.16;
        core.rotation.z = t * 0.1;
        ring.rotation.z = t * 0.08 + s * 0.8;
        emblem.position.y = 0.4 + Math.sin(t * 0.5) * 0.18;
        emblem.position.x = 3.4 - s * 1.2;
        emblem.rotation.y = s * 0.9;
        for (const f of floaters) {
          const boost = 1 + s * 0.8;
          f.rotation.x += (f.userData.rs as number) * 0.012 * boost;
          f.rotation.y += (f.userData.rs as number) * 0.016 * boost;
          f.position.y += Math.sin(t * (f.userData.bobSpeed as number) + (f.userData.bob as number)) * 0.0016;
        }
      }
      camera.position.x += (m.x * 0.55 - camera.position.x) * 0.04;
      camera.position.y += (m.y * 0.35 + s * 1.1 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMouse);
      if (scroller) scroller.removeEventListener("scroll", onScroll);
      else window.removeEventListener("scroll", onScroll);
      renderer.dispose();
      icoGeo.dispose();
      icoMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      for (const g of floaterGeo) g.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return failed ? null : <div ref={mountRef} className={className} aria-hidden="true" />;
}
