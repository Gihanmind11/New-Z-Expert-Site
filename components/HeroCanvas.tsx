"use client";

import { useEffect, useRef } from "react";
import type { Group, PerspectiveCamera, Points, Scene, WebGLRenderer } from "three";

/**
 * Lightweight Three.js hero background: drifting gold/blue particles with
 * gentle mouse parallax. Loaded lazily (dynamic
 * import) so it never blocks first paint, paused when the hero is off-screen
 * or the tab is hidden, and rendered as a single static frame for users who
 * prefer reduced motion.
 */
export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    let disposed = false;
    let dispose: (() => void) | undefined;

    (async () => {
      let THREE: typeof import("three");
      try {
        THREE = await import("three");
      } catch {
        return;
      }
      if (disposed) return;

      let renderer: WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: "low-power",
        });
      } catch {
        return; // WebGL unavailable — hero still looks fine without it
      }

      const scene: Scene = new THREE.Scene();
      const camera: PerspectiveCamera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
      camera.position.z = 8;

      const world: Group = new THREE.Group();
      scene.add(world);

      const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 820;
      const makeCloud = (count: number, color: number, size: number, opacity: number): Points => {
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          pos[i * 3] = (Math.random() - 0.5) * 22;
          pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
          pos[i * 3 + 2] = (Math.random() - 0.5) * 7;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        return new THREE.Points(
          geo,
          new THREE.PointsMaterial({
            color, size, transparent: true, opacity, depthWrite: false, sizeAttenuation: true,
          })
        );
      };

      const gold = makeCloud(coarse ? 450 : 1000, 0xf3bd55, 0.045, 0.65);
      const blue = makeCloud(coarse ? 250 : 550, 0x79a9ff, 0.032, 0.5);
      world.add(gold, blue);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));

      const resize = () => {
        const w = parent.clientWidth || 1;
        const h = parent.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener("resize", resize);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        renderer.render(scene, camera);
        canvas.dataset.ready = "1";
        canvas.dataset.points = String(coarse ? 700 : 1550);
        dispose = () => {
          window.removeEventListener("resize", resize);
          scene.traverse(obj => {
            const anyObj = obj as { geometry?: { dispose: () => void }; material?: { dispose: () => void } };
            anyObj.geometry?.dispose();
            anyObj.material?.dispose();
          });
          renderer.dispose();
        };
        return;
      }

      const clock = new THREE.Clock();
      let inView = true;
      const io = new IntersectionObserver(es => { inView = es[0]?.isIntersecting ?? true; }, { threshold: 0 });
      io.observe(parent);

      let tx = 0, ty = 0;
      const onMouse = (e: MouseEvent) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("mousemove", onMouse, { passive: true });

      let raf = 0;
      let first = true;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!inView || document.hidden) return;
        const t = clock.elapsedTime;
        gold.rotation.y += dt * 0.03;
        blue.rotation.y -= dt * 0.02;
        gold.position.y = Math.sin(t * 0.25) * 0.15;
        world.rotation.y += (tx * 0.14 - world.rotation.y) * 0.04;
        world.rotation.x += (ty * 0.08 - world.rotation.x) * 0.04;
        renderer.render(scene, camera);
        if (first) {
          first = false;
          canvas.dataset.ready = "1";
          canvas.dataset.points = String(coarse ? 700 : 1550);
        }
      };
      tick();

      dispose = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("mousemove", onMouse);
        io.disconnect();
        scene.traverse(obj => {
          const anyObj = obj as { geometry?: { dispose: () => void }; material?: { dispose: () => void } };
          anyObj.geometry?.dispose();
          anyObj.material?.dispose();
        });
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      dispose?.();
    };
  }, []);

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}
