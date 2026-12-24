import { useRef } from "react";
import { ShieldAlert, Network, Server, Sparkles } from "lucide-react";
import { gsap, useGSAP, EASE_OUT_EXPO } from "@/lib/gsap";
import { usePrefs } from "@/context/PrefsContext";
import { SectionHeader } from "./SectionHeader";

const principles = [
  {
    n: "01",
    tag: "Reliability",
    icon: ShieldAlert,
    title: "Constraints first",
    body: "Edge cases like timeouts, empty responses, null states, and rate limits are the product. I design from the failure modes inward, not the happy path outward.",
  },
  {
    n: "02",
    tag: "Architecture",
    icon: Network,
    title: "Systems thinking",
    body: "A query, a container, a packet, an API call. They're the same problem wearing different clothes. I trace the path end to end instead of staring at whichever layer broke.",
  },
  {
    n: "03",
    tag: "Operations",
    icon: Server,
    title: "Boring infrastructure",
    body: "Postgres, REST, plain containers, standard protocols. Boring scales and is easy to secure. Novelty is reserved for the actual problem, not for glue code.",
  },
  {
    n: "04",
    tag: "Craft",
    icon: Sparkles,
    title: "Calm interfaces",
    body: "Motion is intentional. Color is restrained. Whether it's a dashboard, an API response, or a page, the user's attention and the network's bandwidth are both expensive. I don't spend either carelessly.",
  },
];

export const Systems = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = usePrefs();

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from(".system-card", {
        opacity: 0,
        y: 38,
        rotateX: 5,
        transformPerspective: 900,
        stagger: 0.1,
        duration: 0.85,
        ease: EASE_OUT_EXPO,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".systems-grid",
          start: "top 84%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      id="systems"
      aria-labelledby="systems-heading"
      className="px-6 md:px-10 max-w-6xl mx-auto py-32 md:py-40"
    >
      <SectionHeader
        index="02 · Systems thinking"
        title="How I make decisions."
        subtitle="The principles underneath the projects. Stable enough to outlast a stack."
      />
      <div className="systems-grid grid md:grid-cols-2 gap-5 md:gap-6">
        {principles.map((p) => {
          const Icon = p.icon;
          return (
            <article
              key={p.n}
              className="system-card dialog-card h-full flex flex-col cursor-default group"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-border/70">
                <div className="flex items-center gap-3">
                  <span className="dialog-card-icon w-8 h-8">
                    <Icon className="w-4 h-4" aria-hidden />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {p.tag}
                  </span>
                </div>
                <span className="font-mono text-xs text-primary px-2 py-0.5 rounded-md bg-primary/10 border border-primary/25">
                  {p.n}
                </span>
              </div>
              <div className="p-6 md:p-8 flex-1">
                <h3 className="text-xl md:text-2xl font-semibold mb-3 tracking-tight group-hover:text-primary transition-colors duration-300">
                  {p.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-sm md:text-[15px]">
                  {p.body}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
