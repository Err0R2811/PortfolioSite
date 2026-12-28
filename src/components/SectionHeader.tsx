import { useRef } from "react";
import { gsap, useGSAP, EASE_OUT_EXPO } from "@/lib/gsap";
import { usePrefs } from "@/context/PrefsContext";

interface Props {
  index: string;
  title: string;
  subtitle?: string;
}

export const SectionHeader = ({ index, title, subtitle }: Props) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = usePrefs();

  useGSAP(
    () => {
      if (reducedMotion) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 86%",
          once: true,
        },
      });

      tl.from(".sh-index", {
        opacity: 0,
        x: -14,
        duration: 0.55,
        ease: EASE_OUT_EXPO,
      })
        .from(
          ".sh-line",
          {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.75,
            ease: EASE_OUT_EXPO,
          },
          "-=0.4"
        )
        .from(
          ".sh-title",
          {
            opacity: 0,
            y: 32,
            duration: 0.85,
            ease: EASE_OUT_EXPO,
            clearProps: "transform",
          },
          "-=0.55"
        );

      if (subtitle) {
        tl.from(
          ".sh-sub",
          {
            opacity: 0,
            y: 18,
            duration: 0.65,
            ease: EASE_OUT_EXPO,
            clearProps: "transform",
          },
          "-=0.55"
        );
      }
    },
    { scope: rootRef, dependencies: [reducedMotion, subtitle], revertOnUpdate: true }
  );

  return (
    <div ref={rootRef} className="light-glass-box w-fit max-w-full mb-12 md:mb-16">
      <div className="flex items-center gap-4 mb-5">
        <span className="sh-index font-mono text-xs text-primary">{index}</span>
        <span className="sh-line h-px flex-1 bg-border max-w-[120px]" />
      </div>
      <h2 className="sh-title text-3xl md:text-5xl font-semibold tracking-tight text-gradient pb-1">
        {title}
      </h2>
      {subtitle && (
        <p className="sh-sub mt-4 max-w-xl text-muted-foreground leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
