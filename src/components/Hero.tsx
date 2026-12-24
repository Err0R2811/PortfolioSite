import { useRef } from "react";
import { ArrowDownRight } from "lucide-react";
import { usePrefs } from "@/context/PrefsContext";
import { gsap, useGSAP, EASE_OUT_EXPO } from "@/lib/gsap";
import { ResumeButton } from "./ResumeButton";
import TiltedCard from "./TiltedCard";
import GradientText from "./GradientText";

export const Hero = () => {
  const { theme, reducedMotion } = usePrefs();
  const isLight = theme === "light";
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      // Coordinated hero entrance timeline
      const tl = gsap.timeline({ defaults: { ease: EASE_OUT_EXPO } });
      tl.from(".hero-heading", {
        opacity: 0,
        y: 36,
        duration: 1.0,
        delay: 0.18,
        clearProps: "opacity,transform",
      })
        .from(
          ".hero-photo-wrap",
          {
            opacity: 0,
            scale: 0.94,
            y: 22,
            duration: 0.9,
            clearProps: "opacity,transform",
          },
          "-=0.65"
        )
        .from(
          ".hero-bio",
          {
            opacity: 0,
            y: 20,
            duration: 0.8,
            clearProps: "opacity,transform",
          },
          "-=0.68"
        )
        .from(
          ".hero-cta",
          {
            opacity: 0,
            y: 14,
            stagger: 0.08,
            duration: 0.65,
            clearProps: "opacity,transform",
          },
          "-=0.55"
        )
        .from(
          ".hero-coords",
          {
            opacity: 0,
            y: 10,
            duration: 0.6,
            clearProps: "opacity,transform",
          },
          "-=0.35"
        );

      // Keep scrubbed parallax on separate outer wrappers (desktop only) so mobile
      // headline opacity is never stuck or hidden while scrolling past the hero
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.to(".hero-parallax-headline", {
          y: -36,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        gsap.to(".hero-parallax-body", {
          y: -22,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-labelledby="hero-heading"
      className="relative min-h-[100dvh] flex flex-col justify-center px-6 md:px-10 max-w-6xl mx-auto pt-24 pb-20"
    >
      <div className="hero-parallax-headline max-w-5xl">
        <div id="hero-heading" className="hero-heading">
          <GradientText
            colors={
              isLight
                ? ["#1f0505", "#dc2626", "#ef4444", "#1f0505"]
                : ["#ffffff", "#4ade80", "#39ff14", "#ffffff"]
            }
            animationSpeed={5}
            showBorder={false}
            className="text-4xl md:text-6xl font-semibold tracking-tight"
          >
            Building calm software for noisy problems.
          </GradientText>
        </div>
      </div>

      <div className="hero-parallax-body mt-12 flex flex-col md:flex-row items-center gap-10 md:gap-16">
        <div className="hero-photo-wrap relative shrink-0">
          <TiltedCard
            imageSrc="/images/profile.jpeg"
            altText="Amit Virpara, software and AI developer based in Vadodara, India"
            containerHeight="236px"
            containerWidth="236px"
            imageHeight="224px"
            imageWidth="224px"
            scaleOnHover={1.04}
            rotateAmplitude={11}
            showMobileWarning={false}
            showTooltip={false}
            className="w-[236px] h-[236px]"
          />
        </div>
        <p className="hero-bio text-base md:text-xl text-muted-foreground leading-relaxed max-w-xl">
          <span className="text-foreground font-semibold">Amit Virpara</span>, software &amp; AI developer focused on data systems,
          full-stack platforms, and the boring infrastructure that makes
          intelligent products feel inevitable.
        </p>
      </div>

      <div className="mt-14 flex flex-wrap items-center gap-6">
        <a
          href="#work"
          className="hero-cta group inline-flex items-center gap-2 text-sm font-mono text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded"
        >
          <span className="border-b border-foreground/40 group-hover:border-primary pb-1 transition-colors">
            Selected work
          </span>
          <ArrowDownRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform" aria-hidden />
        </a>
        <span className="hero-cta">
          <ResumeButton />
        </span>
        <a
          href="https://github.com/Err0R2811"
          target="_blank"
          rel="noreferrer"
          className="hero-cta text-sm font-mono text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded"
        >
          github ↗
        </a>
      </div>

      <div className="hero-coords absolute bottom-8 left-6 md:left-10 font-mono text-[10px] text-muted-foreground/70 tracking-widest">
        VADODARA · IN · 22.31°N 73.18°E
      </div>
    </section>
  );
};
