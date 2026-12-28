import { useRef } from "react";
import { GraduationCap } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, EASE_OUT_QUART } from "@/lib/gsap";
import { usePrefs } from "@/context/PrefsContext";
import { SectionHeader } from "./SectionHeader";

const groups = [
  {
    label: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "SQL"],
  },
  {
    label: "AI · Data",
    items: ["Pandas", "NumPy", "Matplotlib", "EDA", "ML", "Statistics"],
  },
  {
    label: "Frameworks",
    items: ["React", "Next.js", "FastAPI", "Streamlit", "Supabase"],
  },
  {
    label: "Cloud · Infra",
    items: ["AWS", "Azure", "GCP", "Docker", "Git", "TCP/IP"],
  },
];

const certs = [
  "AWS Academy Graduate: Cloud Foundations · AWS",
  "CCNA: Introduction to Networks · Cisco",
  "CCNA: Switching, Routing & Wireless Essentials · Cisco",
  "CCNA: Enterprise Networking, Security, and Automation · Cisco",
  "Artificial Intelligence Fundamentals · IBM SkillsBuild",
  "Applied Data Science with Python · IBM",
  "Data Visualization with Python · Cognitive Class",
  "Foundations: Data, Data, Everywhere · Google",
];

export const Skills = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = usePrefs();

  useGSAP(
    () => {
      if (reducedMotion) return;

      const chips = gsap.utils.toArray<HTMLElement>(".skill-chip");
      if (chips.length > 0) {
        gsap.set(chips, { opacity: 0, y: 18, scale: 0.96 });
        ScrollTrigger.batch(chips, {
          interval: 0.08,
          batchMax: 10,
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.55,
              stagger: 0.035,
              ease: EASE_OUT_QUART,
              overwrite: true,
              clearProps: "transform",
            }),
        });
      }

      gsap.from(".skill-group-head", {
        opacity: 0,
        x: -12,
        stagger: 0.08,
        duration: 0.6,
        ease: EASE_OUT_QUART,
        scrollTrigger: {
          trigger: ".skills-grid",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from(".skills-edu-card", {
        opacity: 0,
        y: 26,
        duration: 0.75,
        ease: EASE_OUT_QUART,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".skills-edu-card",
          start: "top 90%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      id="skills"
      aria-labelledby="skills-heading"
      className="px-6 md:px-10 max-w-6xl mx-auto py-32 md:py-40"
    >
      <SectionHeader
        index="03 · Toolkit"
        title="Tools I reach for."
        subtitle="Grouped by intent, not hype."
      />

      <div className="skills-grid grid md:grid-cols-2 gap-12 md:gap-20">
        <div className="space-y-10">
          {groups.map((g) => (
            <div key={g.label}>
              <div className="skill-group-head light-glass-pill flex items-baseline justify-between mb-4 pb-3 border-b border-border">
                <span className="font-mono text-xs text-muted-foreground tracking-widest uppercase">
                  {g.label}
                </span>
                <span className="font-mono text-xs text-primary">
                  0{g.items.length}
                </span>
              </div>
              <ul className="flex flex-wrap gap-2.5">
                {g.items.map((it) => (
                  <li key={it} className="skill-chip">
                    <span className="glass-chip inline-block px-4 py-2 border border-border rounded-lg text-foreground text-sm md:text-[15px] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/10 hover:text-primary cursor-default shadow-sm">
                      {it}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="md:pl-10 md:border-l border-border">
          <div className="skill-group-head light-glass-pill inline-block font-mono text-xs text-muted-foreground tracking-widest uppercase mb-6">
            Certifications
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {certs.map((c) => (
              <li key={c} className="skill-chip">
                <span className="glass-chip inline-block px-4 py-2 border border-border rounded-lg text-foreground text-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/10 hover:text-primary cursor-default shadow-sm">
                  {c}
                </span>
              </li>
            ))}
          </ul>

          <div className="skills-edu-card dialog-card mt-12 p-6 group cursor-default">
            <div className="flex items-center gap-3 mb-3">
              <span className="dialog-card-icon w-8 h-8">
                <GraduationCap className="w-4 h-4" aria-hidden />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Currently
              </span>
            </div>
            <p className="text-sm md:text-[15px] leading-relaxed text-foreground">
              Integrated B.Tech, Computer Science · Parul University.
              <span className="text-muted-foreground"> CGPA 8.52 / 10.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
