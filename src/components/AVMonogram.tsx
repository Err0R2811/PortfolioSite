import { useId } from "react";

/**
 * Interwoven serif AV monogram modeled on the uploaded reference mark:
 * - Centered serif "A" (dark core + accent outline) crosses OVER the left leg of "V"
 * - Accent serif "V" (clipped right half) weaves cleanly OVER the right leg of "A"
 * Adapts automatically to dark (black & fluorescent green) and light (black & crimson red).
 */
export const AVMonogram = ({ className = "w-7 h-7" }: { className?: string }) => {
  const clipId = `av-right-${useId().replace(/:/g, "")}`;

  // Exact symmetric Didone serif V converging cleanly to (50, 90)
  const vPath =
    "M 11 22 H 35 V 25.2 C 29.8 25.8 28.6 27.6 31.2 33.4 L 50 72.5 L 69.8 33.2 C 72.4 27.6 71.2 25.8 66 25.2 V 22 H 89 V 25.2 C 83.4 25.8 81 27.6 78.2 33.8 L 51.4 90 H 48.6 L 21.8 33.8 C 19 27.6 16.6 25.8 11 25.2 Z";

  // Exact symmetric serif A with crossbar at y = 51..56 (outer peak y = 10, serifs y = 78)
  const aPath =
    "M 48.2 10 H 51.8 L 78.5 68.5 C 80.8 73.2 83.8 74.6 89 75 V 78 H 65 V 75 C 70.2 74.6 71.6 73 69.6 68.2 L 64.4 56 H 35.6 L 30.4 68.2 C 28.4 73 29.8 74.6 35 75 V 78 H 11 V 75 C 16.2 74.6 19.2 73.2 21.5 68.5 Z M 50 23.5 L 37.8 51 H 62.2 Z";

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="49.8" y="0" width="50.2" height="100" />
        </clipPath>
      </defs>

      {/* Layer 1: Full V (left thick leg sits UNDER A's left leg) */}
      <path d={vPath} fill="currentColor" />

      {/* Layer 2: Full serif A with crisp accent outline (left leg sits OVER V) */}
      <path
        d={aPath}
        fill="#0d0d0f"
        fillRule="evenodd"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="miter"
      />

      {/* Layer 3: Clipped right half of V weaves cleanly OVER A's right leg */}
      <g clipPath={`url(#${clipId})`}>
        <path
          d={vPath}
          fill="none"
          stroke="hsl(var(--background))"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        <path d={vPath} fill="currentColor" />
      </g>
    </svg>
  );
};
