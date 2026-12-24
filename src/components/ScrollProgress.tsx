import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export const ScrollProgress = () => {
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const bar = barRef.current;
    if (!bar) return;

    gsap.fromTo(
      bar,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          start: 0,
          end: "max",
          scrub: 0.2,
        },
      }
    );
  }, { scope: barRef });

  return (
    <div
      className="fixed top-16 inset-x-0 h-[2px] z-[55] pointer-events-none bg-transparent"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-primary"
        style={{
          transform: "scaleX(0)",
          boxShadow: "0 0 10px hsl(var(--primary) / 0.7)",
        }}
      />
    </div>
  );
};
