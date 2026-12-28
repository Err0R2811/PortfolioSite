import React, { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";

interface AmbientBackdropProps {
  theme: "dark" | "light";
  reducedMotion?: boolean;
}

interface ElasticNode {
  bx: number; // normalized home x (0..1)
  by: number; // normalized home y (0..1)
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  r: number;
  init: boolean;
}

interface WebParticle {
  fromIdx: number;
  toIdx: number;
  t: number;
  speed: number;
  hopsLeft: number;
  gen: number; // branching generation (limits explosion size)
  trail: { x: number; y: number }[];
  size: number;
}

/**
 * F · Elastic Repulsion Web (high density) with continuous wave motion.
 * Hovering any node or edge fires radiating signal particles outward along
 * connected edges all the way toward the outer corners of the web.
 */
export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({
  theme,
  reducedMotion = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isLight = theme === "light";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let w = Math.max(1, window.innerWidth);
    let h = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const buildNodes = (vw: number, vh: number): ElasticNode[] => {
      // Density scales cleanly with viewport area (good lush web across desktop & mobile)
      const area = vw * vh;
      const target = Math.max(58, Math.min(132, Math.round(area / 12800)));
      // Stratified jittered grid guarantees even coverage (never leaves an empty center!)
      const aspect = vw / Math.max(1, vh);
      const cols = Math.max(6, Math.round(Math.sqrt(target * aspect)));
      const rows = Math.max(5, Math.round(target / cols));
      const list: ElasticNode[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const jx = (Math.random() - 0.5) * 0.72;
          const jy = (Math.random() - 0.5) * 0.72;
          list.push({
            bx: (c + 0.5 + jx) / cols,
            by: (r + 0.5 + jy) / rows,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            phase: Math.random() * Math.PI * 2,
            r: 1.3 + Math.random() * 0.9,
            init: false,
          });
        }
      }
      return list;
    };

    let nodes = buildNodes(w, h);
    let adjacency: number[][] = [];
    let particles: WebParticle[] = [];
    let lastTriggeredNode = -1;
    let lastTriggerTime = 0;
    let ambientPulseTimer = 0;
    const MAX_PARTICLES = w > 768 ? 58 : 30;

    // Pick outward-directed neighbors (biased away from origin toward corners)
    const pickOutwardNeighbors = (
      currIdx: number,
      prevIdx: number,
      originX: number,
      originY: number,
      limit: number
    ): number[] => {
      const neighbors = adjacency[currIdx] || [];
      const curr = nodes[currIdx];
      if (!curr || neighbors.length === 0) return [];
      const currDist = Math.hypot(curr.x - originX, curr.y - originY);
      const scored = neighbors
        .filter((idx) => idx !== prevIdx)
        .map((idx) => {
          const n = nodes[idx];
          const nextDist = Math.hypot(n.x - originX, n.y - originY);
          const outward = nextDist - currDist;
          return { idx, score: outward + (Math.random() - 0.35) * 45 };
        })
        .sort((a, b) => b.score - a.score);
      return scored.slice(0, limit).map((s) => s.idx);
    };

    const emitCascade = (originIdx: number, strength = 1) => {
      const origin = nodes[originIdx];
      if (!origin) return;
      const neighbors = adjacency[originIdx] || [];
      if (neighbors.length === 0) return;

      // Fire down all directly connected edges from the hovered node
      const maxInitial = Math.min(neighbors.length, strength > 1 ? 8 : 6);
      const shuffled = [...neighbors].sort(() => Math.random() - 0.5).slice(0, maxInitial);
      for (const nextIdx of shuffled) {
        if (particles.length >= MAX_PARTICLES) particles.shift();
        particles.push({
          fromIdx: originIdx,
          toIdx: nextIdx,
          t: 0,
          speed: (0.34 + Math.random() * 0.24) * (strength > 1 ? 1.15 : 1),
          hopsLeft: 5 + Math.floor(Math.random() * 3),
          gen: 0,
          trail: [{ x: origin.x, y: origin.y }],
          size: strength > 1 ? 2.8 : 2.3,
        });
      }
    };

    // Find closest node or edge midpoint to a viewport point
    const findNearestNode = (px: number, py: number, maxDist: number): number => {
      let bestIdx = -1;
      let bestD = maxDist;
      for (let i = 0; i < nodes.length; i++) {
        const d = Math.hypot(nodes[i].x - px, nodes[i].y - py);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
      // Also check edges so hovering straight over a connection line triggers it
      if (bestIdx === -1) {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          const nbrs = adjacency[i] || [];
          for (const j of nbrs) {
            if (j <= i) continue;
            const b = nodes[j];
            const mx = (a.x + b.x) * 0.5;
            const my = (a.y + b.y) * 0.5;
            const d = Math.hypot(mx - px, my - py);
            if (d < maxDist * 1.15 && d < bestD * 1.15) {
              bestD = d;
              bestIdx = Math.hypot(a.x - px, a.y - py) < Math.hypot(b.x - px, b.y - py) ? i : j;
            }
          }
        }
      }
      return bestIdx;
    };

    const resize = () => {
      const prevW = w;
      const prevH = h;
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (Math.abs(w - prevW) > 120 || Math.abs(h - prevH) > 120) {
        nodes = buildNodes(w, h);
        particles = [];
      }
    };
    resize();

    const mouse = { x: w * 0.5, y: h * 0.5, tx: w * 0.5, ty: h * 0.5, active: false };
    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      mouse.active = true;
    };
    const onPointerLeave = () => {
      mouse.active = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      // Elastic shockwave ripple + strong outward signal cascade from click point
      const clickX = e.clientX;
      const clickY = e.clientY;
      const burstR = 230;
      for (const n of nodes) {
        const dx = n.x - clickX;
        const dy = n.y - clickY;
        const d = Math.hypot(dx, dy);
        if (d < burstR && d > 0.1) {
          const impulse = (1 - d / burstR) * 10;
          n.vx += (dx / d) * impulse;
          n.vy += (dy / d) * impulse;
        }
      }
      const clickedIdx = findNearestNode(clickX, clickY, 160);
      if (clickedIdx !== -1) {
        emitCascade(clickedIdx, 1.6);
        lastTriggeredNode = clickedIdx;
        lastTriggerTime = performance.now();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", resize);

    let scrollProg = 0;
    let scrollTarget = 0;
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        scrollTarget = self.progress;
      },
    });

    const bgHex = isLight ? "#ffffff" : "#050505";
    const accent = isLight ? [214, 0, 18] : [57, 255, 20];
    const accentSoft = isLight ? [235, 20, 36] : [22, 163, 74];

    let raf = 0;
    let disposed = false;
    const start = performance.now();

    const drawFrame = (t: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.14;
      mouse.y += (mouse.ty - mouse.y) * 0.14;
      scrollProg += (scrollTarget - scrollProg) * 0.08;

      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);

      // Soft ambient corner wash for depth
      const g1 = ctx.createRadialGradient(w * 0.85, h * 0.15, 0, w * 0.85, h * 0.15, Math.max(w, h) * 0.52);
      g1.addColorStop(0, `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${isLight ? 0.045 : 0.075})`);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.14, h * 0.86, 0, w * 0.14, h * 0.86, Math.max(w, h) * 0.48);
      g2.addColorStop(0, `rgba(${accentSoft[0]}, ${accentSoft[1]}, ${accentSoft[2]}, ${isLight ? 0.04 : 0.065})`);
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      const maxD = w > 768 ? 172 : 118;
      const repelR = w > 768 ? 168 : 108;
      const scrollShift = (scrollProg - 0.5) * 48;

      // Update elastic spring physics riding a continuous ocean-like wave
      for (const n of nodes) {
        // Gentle multi-harmonic traveling wave across the entire web
        const waveX =
          Math.sin(n.by * 6.2 + t * 0.52 + n.phase * 0.15) * 14 +
          Math.cos((n.bx + n.by) * 4.5 - t * 0.38) * 8;
        const waveY =
          Math.sin(n.bx * 7.4 + t * 0.58) * 24 +
          Math.cos(n.by * 5.2 - t * 0.45 + n.bx * 3.1) * 12 +
          Math.sin((n.bx - n.by) * 5.0 + t * 0.32) * 8;

        const tx = n.bx * w + waveX;
        const ty = n.by * h + waveY - scrollShift * (0.4 + n.r * 0.35);

        if (!n.init) {
          n.x = tx;
          n.y = ty;
          n.init = true;
        }

        // Spring pull back toward moving wave position
        n.vx += (tx - n.x) * 0.055;
        n.vy += (ty - n.y) * 0.055;

        // Smooth cursor repulsion
        if (mouse.active) {
          const dx = n.x - mouse.x;
          const dy = n.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < repelR && d > 0.1) {
            const force = Math.pow(1 - d / repelR, 1.45) * 3.1;
            n.vx += (dx / d) * force;
            n.vy += (dy / d) * force;
          }
        }

        n.vx *= 0.87;
        n.vy *= 0.87;
        n.x += n.vx;
        n.y += n.vy;
      }

      // Draw connecting elastic edges & build live adjacency graph for traveling particles
      const maxDSq = maxD * maxD;
      adjacency = Array.from({ length: nodes.length }, () => []);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > maxDSq) continue;

          adjacency[i].push(j);
          adjacency[j].push(i);

          const d = Math.sqrt(dSq);
          const prox = 1 - d / maxD;
          const midX = (a.x + b.x) * 0.5;
          const midY = (a.y + b.y) * 0.5;
          const md = mouse.active ? Math.hypot(midX - mouse.x, midY - mouse.y) : 9999;
          const lit = Math.max(0, 1 - md / (repelR * 1.45));

          const alpha = prox * ((isLight ? 0.16 : 0.19) + lit * (isLight ? 0.28 : 0.56));
          ctx.strokeStyle =
            lit > 0.12
              ? `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${alpha})`
              : `rgba(${accentSoft[0]}, ${accentSoft[1]}, ${accentSoft[2]}, ${alpha})`;
          ctx.lineWidth = (isLight ? 0.85 : 0.7) + lit * (isLight ? 0.7 : 0.85);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Draw junction nodes
      for (const n of nodes) {
        const md = mouse.active ? Math.hypot(n.x - mouse.x, n.y - mouse.y) : 9999;
        const lit = Math.max(0, 1 - md / (repelR * 1.35));
        const rad = n.r + (isLight ? 0.15 : 0) + lit * (isLight ? 1.0 : 1.55);
        ctx.fillStyle = `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${(isLight ? 0.26 : 0.46) + lit * (isLight ? 0.34 : 0.48)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle ambient pulse near center (hover does not trigger cascades)
      const nowMs = performance.now();
      if (nowMs - ambientPulseTimer > 3800 && nodes.length > 0) {
        const centerIdx = findNearestNode(w * 0.5, h * 0.5, 220);
        if (centerIdx !== -1) emitCascade(centerIdx, 1);
        ambientPulseTimer = nowMs;
      }

      // Subtle ring flash on click/ambient origin node
      if (lastTriggeredNode >= 0 && nodes[lastTriggeredNode] && nowMs - lastTriggerTime < 550) {
        const src = nodes[lastTriggeredNode];
        const fade = 1 - (nowMs - lastTriggerTime) / 550;
        const pulseR = 14 + (1 - fade) * 24;
        ctx.beginPath();
        ctx.arc(src.x, src.y, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${fade * (isLight ? 0.28 : 0.6)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Update & draw branching signal particles racing outward toward corners
      const originX = mouse.active ? mouse.x : w * 0.5;
      const originY = mouse.active ? mouse.y : h * 0.5;
      const nextParticles: WebParticle[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const a = nodes[p.fromIdx];
        const b = nodes[p.toIdx];
        if (!a || !b) continue;

        p.t += p.speed * 0.016;
        if (p.t >= 1) {
          // Soft arrival flash at reached junction
          const arrivalGlow = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 14);
          arrivalGlow.addColorStop(0, `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${isLight ? 0.22 : 0.65})`);
          arrivalGlow.addColorStop(1, `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, 0)`);
          ctx.fillStyle = arrivalGlow;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 14, 0, Math.PI * 2);
          ctx.fill();

          const nearEdge = b.bx < 0.08 || b.bx > 0.92 || b.by < 0.08 || b.by > 0.92;
          if (p.hopsLeft > 1 && !nearEdge) {
            // Branch outward to 1–2 connected neighbors toward the outer corners
            const branchCount = p.gen < 2 ? 2 : 1;
            const nextList = pickOutwardNeighbors(p.toIdx, p.fromIdx, originX, originY, branchCount);
            for (const nextIdx of nextList) {
              if (nextParticles.length + (particles.length - i) < MAX_PARTICLES + 8) {
                nextParticles.push({
                  fromIdx: p.toIdx,
                  toIdx: nextIdx,
                  t: 0,
                  speed: p.speed * (0.94 + Math.random() * 0.14),
                  hopsLeft: p.hopsLeft - 1,
                  gen: p.gen + 1,
                  trail: [{ x: b.x, y: b.y }],
                  size: Math.max(1.5, p.size * 0.92),
                });
              }
            }
          }
          continue;
        }

        const px = a.x + (b.x - a.x) * p.t;
        const py = a.y + (b.y - a.y) * p.t;

        p.trail.push({ x: px, y: py });
        if (p.trail.length > 12) p.trail.shift();

        // Fading comet tail along live elastic web edges
        for (let k = 1; k < p.trail.length; k++) {
          const ratio = k / p.trail.length;
          ctx.beginPath();
          ctx.moveTo(p.trail[k - 1].x, p.trail[k - 1].y);
          ctx.lineTo(p.trail[k].x, p.trail[k].y);
          ctx.strokeStyle = `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${ratio * (isLight ? 0.34 : 0.78)})`;
          ctx.lineWidth = (isLight ? 1.35 : 1.5) * ratio;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Luminous particle head + halo
        const glowR = p.size * 4.2;
        const halo = ctx.createRadialGradient(px, py, 0, px, py, glowR);
        halo.addColorStop(0, `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${isLight ? 0.42 : 0.96})`);
        halo.addColorStop(0.4, `rgba(${accentSoft[0]}, ${accentSoft[1]}, ${accentSoft[2]}, ${isLight ? 0.14 : 0.38})`);
        halo.addColorStop(1, `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isLight ? "rgba(185, 28, 28, 0.52)" : "#ecffe8";
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.72, 0, Math.PI * 2);
        ctx.fill();

        nextParticles.push(p);
      }
      particles = nextParticles;
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      const animate = (now: number) => {
        if (disposed) return;
        raf = requestAnimationFrame(animate);
        if (document.hidden) return;
        drawFrame((now - start) * 0.001);
      };
      raf = requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      st.kill();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", resize);
    };
  }, [isLight, reducedMotion]);

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      style={{ backgroundColor: isLight ? "#ffffff" : "#050505" }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

export default AmbientBackdrop;
