import { useEffect, useRef } from "react";
import * as THREE from "three";
import { usePrefs } from "@/context/PrefsContext";

const PARTICLE_COUNT = 2500;
const PALETTE = ["#a78bfa", "#c4b5fd", "#8b5cf6", "#7dd3fc"].map(
  (c) => new THREE.Color(c)
);

function makeSprite(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(
    size / 2, size / 2, 0,
    size / 2, size / 2, size / 2
  );
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const ParticleSwarm = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = usePrefs();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    camera.position.z = 50;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // visible area at z = 0 plane
    const halfH = Math.tan(THREE.MathUtils.degToRad(30)) * 50;
    const halfW = halfH * camera.aspect;

    const base = new Float32Array(PARTICLE_COUNT * 3);
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const phase = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      base[i3] = (Math.random() - 0.5) * halfW * 2.4;
      base[i3 + 1] = (Math.random() - 0.5) * halfH * 2.4;
      base[i3 + 2] = (Math.random() - 0.5) * 40;
      pos[i3] = base[i3];
      pos[i3 + 1] = base[i3 + 1];
      pos[i3 + 2] = base[i3 + 2];
      const c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
      phase[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.9,
      map: makeSprite(),
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const mouse = new THREE.Vector2(-10, -10);
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onMouseLeave = () => mouse.set(-10, -10);
    window.addEventListener("mousemove", onMouseMove);
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    const REPEL_RADIUS = 12;
    const REPEL_STRENGTH = 0.9;
    const SPRING = 0.012;
    const DAMPING = 0.92;

    let raf = 0;
    let t = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      t += 0.005;

      const mwX = mouse.x * halfW;
      const mwY = mouse.y * halfH;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;

        // gentle ambient drift
        vel[i3] += Math.sin(t + phase[i]) * 0.0015;
        vel[i3 + 1] += Math.cos(t * 0.8 + phase[i] * 1.3) * 0.0015;

        // spring back to base position
        vel[i3] += (base[i3] - pos[i3]) * SPRING;
        vel[i3 + 1] += (base[i3 + 1] - pos[i3 + 1]) * SPRING;
        vel[i3 + 2] += (base[i3 + 2] - pos[i3 + 2]) * SPRING;

        // cursor repulsion (compared at z≈0 plane)
        const dx = pos[i3] - mwX;
        const dy = pos[i3 + 1] - mwY;
        const distSq = dx * dx + dy * dy;
        if (distSq < REPEL_RADIUS * REPEL_RADIUS && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / REPEL_RADIUS) * REPEL_STRENGTH;
          vel[i3] += (dx / dist) * force;
          vel[i3 + 1] += (dy / dist) * force;
        }

        vel[i3] *= DAMPING;
        vel[i3 + 1] *= DAMPING;
        vel[i3 + 2] *= DAMPING;

        pos[i3] += vel[i3];
        pos[i3 + 1] += vel[i3 + 1];
        pos[i3 + 2] += vel[i3 + 2];
      }

      geometry.attributes.position.needsUpdate = true;
      points.rotation.y = Math.sin(t * 0.15) * 0.03;
      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouseMove);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.map?.dispose();
      material.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: -1,
        pointerEvents: "none",
      }}
      aria-hidden
    />
  );
};

export default ParticleSwarm;
