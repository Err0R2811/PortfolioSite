import { ReactNode, useRef } from "react";
import { gsap, useGSAP, EASE_OUT_QUART } from "@/lib/gsap";
import { usePrefs } from "@/context/PrefsContext";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

export const Reveal = ({ children, delay = 0, className, y = 26 }: RevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = usePrefs();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      if (reducedMotion) {
        gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
        return;
      }

      gsap.from(el, {
        opacity: 0,
        y,
        duration: 0.78,
        delay,
        ease: EASE_OUT_QUART,
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: ref, dependencies: [reducedMotion, delay, y], revertOnUpdate: true }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};
