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

      // Coordinated hero entrance timeline (keep headline at full opacity so
      // mobile WebKit/Chrome never drops the background-clip: text paint layer)
      const tl = gsap.timeline({ defaults: { ease: EASE_OUT_EXPO } });
      tl.from(".hero-heading", {
        y: 24,
        duration: 0.85,
        clearProps: "transform",
      })
        .from(
          ".hero-photo-wrap",
          {
            scale: 0.94,
            y: 18,
            duration: 0.8,
            clearProps: "transform",
          },
          "-=0.65"
        )
        .from(
          ".hero-bio",
          {
            y: 18,
            duration: 0.75,
            clearProps: "transform",
          },
          "-=0.65"
        )
        .from(
          ".hero-cta",
          {
            y: 12,
            stagger: 0.07,
            duration: 0.6,
            clearProps: "transform",
          },
          "-=0.55"
        )
        .from(
          ".hero-coords",
          {
            opacity: 0,
            y: 8,
            duration: 0.55,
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
      className="relative min-h-[100dvh] flex flex-col justify-center px-6 md:px-10 max-w-6xl mx-auto pt-20 pb-16 md:pt-24 md:pb-20"
    >
      <div className="hero-parallax-headline max-w-5xl">
        <div id="hero-heading" className="hero-heading light-glass-box w-fit max-w-full">
          <GradientText
            colors={
              isLight
                ? ["#200303", "#b91c1c", "#ef0f0f", "#200303"]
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

      <div className="hero-parallax-body mt-8 md:mt-12 flex flex-col md:flex-row items-center gap-7 md:gap-16">
        <div className="hero-photo-wrap relative shrink-0 w-44 h-44 sm:w-52 sm:h-52 md:w-[236px] md:h-[236px] aspect-square">
          <TiltedCard
            imageSrc="/images/profile.jpeg"
            altText="Amit Virpara, software and AI developer based in Vadodara, India"
            scaleOnHover={1.04}
            rotateAmplitude={11}
            showMobileWarning={false}
            showTooltip={false}
            className="w-full h-full"
          />
        </div>
        <p className="hero-bio light-glass-box-always text-base md:text-xl text-muted-foreground leading-relaxed max-w-xl">
          <span className="text-foreground font-semibold">Amit Virpara</span>, software &amp; AI developer focused on data systems,
          full-stack platforms, and the boring infrastructure that makes
          intelligent products feel inevitable. Available for freelance projects and full-time roles.
        </p>
      </div>

      <div className="light-glass-pill mt-9 md:mt-14 inline-flex flex-wrap items-center gap-5 md:gap-6 w-fit">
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

      <div className="hero-coords light-glass-pill absolute bottom-6 md:bottom-8 left-6 md:left-10 font-mono text-[10px] text-muted-foreground/70 tracking-widest">
        VADODARA · IN · 22.31°N 73.18°E
      </div>
    </section>
  );
};
