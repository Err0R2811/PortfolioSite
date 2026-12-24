import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail, Github, Linkedin, Phone } from "lucide-react";
import { usePrefs } from "@/context/PrefsContext";
import { gsap, useGSAP, EASE_OUT_EXPO } from "@/lib/gsap";
import { IndiaMap } from "./IndiaMap";
import BorderGlow from "./BorderGlow";

const links = [
  {
    label: "Email",
    value: "amitvirpara@outlook.com",
    href: "mailto:amitvirpara@outlook.com",
    icon: Mail,
  },
  {
    label: "GitHub",
    value: "Err0R2811",
    href: "https://github.com/Err0R2811",
    icon: Github,
  },
  {
    label: "LinkedIn",
    value: "amit-virpara",
    href: "https://www.linkedin.com/in/amit-virpara-a803b62b2?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    icon: Linkedin,
  },
  {
    label: "Phone",
    value: "+91 63539 30421",
    href: "tel:+916353930421",
    icon: Phone,
  },
];

export const Contact = () => {
  const { theme, reducedMotion } = usePrefs();
  const isLight = theme === "light";
  const glowColors = isLight
    ? ["#ef0f0f", "#d60012", "#99000d"]
    : ["#39ff14", "#4ade80", "#16a34a"];
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      tl.from(".ct-index", { opacity: 0, x: -14, duration: 0.5, ease: EASE_OUT_EXPO })
        .from(".ct-line", { scaleX: 0, transformOrigin: "left center", duration: 0.7, ease: EASE_OUT_EXPO }, "-=0.35")
        .from(".ct-heading", { opacity: 0, y: 38, duration: 0.9, ease: EASE_OUT_EXPO, clearProps: "transform" }, "-=0.5")
        .from(".ct-sub", { opacity: 0, y: 18, duration: 0.65, ease: EASE_OUT_EXPO, clearProps: "transform" }, "-=0.6")
        .from(".ct-cta", { opacity: 0, y: 16, scale: 0.96, duration: 0.6, ease: EASE_OUT_EXPO, clearProps: "transform" }, "-=0.45");

      gsap.from(".ct-map-card", {
        opacity: 0,
        y: 36,
        scale: 0.98,
        duration: 0.9,
        ease: EASE_OUT_EXPO,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".ct-map-card",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from(".ct-link-card", {
        opacity: 0,
        y: 28,
        stagger: 0.08,
        duration: 0.72,
        ease: EASE_OUT_EXPO,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".ct-links-grid",
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="px-6 md:px-10 max-w-6xl mx-auto py-32 md:py-40"
    >
      <div className="flex items-center gap-4 mb-8">
        <span className="ct-index font-mono text-xs text-primary">04 · Contact</span>
        <span className="ct-line h-px flex-1 bg-border max-w-[120px]" />
      </div>

      <h2
        id="contact-heading"
        className="ct-heading text-4xl md:text-7xl lg:text-8xl font-semibold tracking-tight leading-[1.06] text-gradient max-w-4xl pb-2"
      >
        Have a problem<br />worth solving?
      </h2>

      <p className="ct-sub mt-8 max-w-lg text-muted-foreground leading-relaxed">
        Open to consulting, contracting, and the occasional weird side project.
      </p>

      <div className="ct-cta">
        <motion.a
          href="mailto:amitvirpara@outlook.com"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-12 inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground font-mono font-semibold tracking-tight text-sm shadow-glow hover:shadow-[0_0_60px_hsl(var(--primary)/0.45)] transition-shadow rounded-full"
        >
          Start a conversation
          <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden />
        </motion.a>
      </div>

      <div className="ct-map-card">
        <BorderGlow
          edgeSensitivity={30}
          glowColor={isLight ? "0 92% 42%" : "118 100% 50%"}
          backgroundColor={isLight ? "rgba(255, 255, 255, 0.42)" : "hsl(var(--background))"}
          borderRadius={16}
          glowRadius={30}
          glowIntensity={0.8}
          coneSpread={25}
          colors={glowColors}
          className="mt-24"
        >
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center p-6 md:p-10">
            <div>
              <div className="font-mono text-xs text-primary mb-4 tracking-widest uppercase">
                <span className="inline-block w-2 h-2 rounded-full bg-primary mr-3 animate-pulse" />
                Based in India
              </div>
              <h3 className="text-2xl md:text-3xl font-semibold tracking-tight mb-4">
                Working from Vadodara,<br />shipping worldwide.
              </h3>
              <p className="text-muted-foreground text-sm md:text-base max-w-md leading-relaxed">
                IST (UTC+5:30). Comfortable across overlapping windows with EU and
                US timezones. Async-first, deep-work biased.
              </p>
            </div>
            <IndiaMap />
          </div>
        </BorderGlow>
      </div>

      <div className="ct-links-grid mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {links.map((l) => {
          const Icon = l.icon;
          const isExternal = l.href.startsWith("http");
          return (
            <a
              key={l.label}
              href={l.href}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noreferrer" : undefined}
              aria-label={`${l.label}: ${l.value}`}
              className="ct-link-card dialog-card h-full p-5 flex flex-col justify-between gap-6 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex items-center justify-between">
                <span className="dialog-card-icon w-9 h-9">
                  <Icon className="w-4 h-4" aria-hidden />
                </span>
                <ArrowUpRight
                  className="w-4 h-4 text-muted-foreground/60 transition-all duration-300 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
                  {l.label}
                </div>
                <div className="text-sm font-medium text-foreground group-hover:text-primary transition-colors break-all">
                  {l.value}
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
};
