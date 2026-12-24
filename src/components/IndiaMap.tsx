import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import indiaMap from "@/data/india-map.json";
import { usePrefs } from "@/context/PrefsContext";

type StateGeo = { name: string; d: string };
const states = indiaMap as Record<string, StateGeo>;

const VADODARA = { x: 110, y: 353 };

export const IndiaMap = () => {
  const { reducedMotion, theme } = usePrefs();
  const isLight = theme === "light";
  const [mounted, setMounted] = useState(false);
  const animate = !reducedMotion && mounted;

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!states || !states.gj) {
    return <div className="w-full aspect-[612/696] bg-muted/10 animate-pulse" />;
  }

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div
        className="absolute inset-0 -z-10 rounded-full blur-3xl opacity-40"
        style={{
          background:
            "radial-gradient(circle at 18% 55%, hsl(var(--primary) / 0.45), transparent 55%)",
        }}
        aria-hidden
      />
      <svg
        viewBox="0 0 612 696"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto"
        role="img"
        aria-label="Map of India with Gujarat state highlighted, marking Vadodara"
      >

        <g
          fill={isLight ? "hsl(var(--muted) / 0.85)" : "hsl(var(--muted) / 0.5)"}
          stroke={isLight ? "hsl(var(--foreground) / 0.32)" : "hsl(var(--foreground) / 0.45)"}
          strokeWidth={1.5}
          strokeLinejoin="round"
        >
          {Object.entries(states)
            .filter(([id]) => id !== "gj")
            .map(([id, s]) => (
              <path key={id} d={s.d} className="transition-colors hover:fill-muted-foreground/30 duration-300" />
            ))}
        </g>

        {mounted && (
          <g
            style={{
              animation: "fade-in 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards",
              opacity: 0
            }}
          >
            {/* outer border halo */}
            <path
              d={states.gj.d}
              fill={isLight ? "hsl(var(--primary) / 0.25)" : "hsl(var(--primary) / 0.55)"}
              stroke={isLight ? "hsl(var(--primary) / 0.45)" : "hsl(var(--primary) / 0.45)"}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            {/* crisp inner border */}
            <path
              d={states.gj.d}
              fill="none"
              stroke={isLight ? "hsl(var(--primary))" : "hsl(var(--primary-glow))"}
              strokeWidth={2.25}
              strokeLinejoin="round"
            />
          </g>
        )}

        <g transform={`translate(${VADODARA.x} ${VADODARA.y})`}>
          {animate && (
            <motion.circle
              r={4}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth={1}
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 4, opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          <circle r={7} fill="hsl(var(--primary) / 0.25)" />
          <circle r={4.5} fill="hsl(var(--primary) / 0.45)" />
          <circle r={2.5} fill="hsl(var(--primary-glow))" stroke="hsl(var(--background))" strokeWidth={0.6} />
          <line
            x1={0}
            y1={-6}
            x2={26}
            y2={-20}
            stroke="hsl(var(--primary))"
            strokeWidth={1}
          />
          {/* label backdrop pill */}
          <rect
            x={26}
            y={-34}
            width={80}
            height={26}
            rx={4}
            fill={isLight ? "hsl(var(--card) / 0.94)" : "hsl(var(--background) / 0.85)"}
            stroke="hsl(var(--primary) / 0.6)"
            strokeWidth={0.8}
          />
          <text
            x={31}
            y={-23}
            fill={isLight ? "hsl(var(--primary))" : "hsl(var(--primary-glow))"}
            fontSize={9}
            fontWeight={600}
            fontFamily="JetBrains Mono, monospace"
            letterSpacing={1}
          >
            VADODARA
          </text>
          <text
            x={31}
            y={-13}
            fill="hsl(var(--muted-foreground))"
            fontSize={6.5}
            fontFamily="JetBrains Mono, monospace"
            letterSpacing={0.8}
          >
            22.31N · 73.18E
          </text>
        </g>
      </svg>
    </div>
  );
};
