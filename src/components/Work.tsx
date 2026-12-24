import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, EASE_OUT_QUART } from "@/lib/gsap";
import { usePrefs } from "@/context/PrefsContext";
import { SectionHeader } from "./SectionHeader";
import { CaseStudyModal } from "./CaseStudyModal";
import { projects, allDomains, allStackTags, Project, Domain, StackTag } from "@/data/projects";

const FilterChip = ({
  active,
  onClick,
  children,
  ariaLabel,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  ariaLabel: string;
}) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    aria-label={ariaLabel}
    className={`font-mono text-[11px] px-3 py-1.5 border transition-all duration-200 rounded-full active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
      active
        ? "border-primary text-primary bg-primary/10 shadow-[0_0_16px_hsl(var(--primary)/0.16)]"
        : "border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
    }`}
  >
    {children}
  </button>
);

export const Work = () => {
  const [domain, setDomain] = useState<Domain | "All">("All");
  const [stackTag, setStackTag] = useState<StackTag | "All">("All");
  const [active, setActive] = useState<Project | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = usePrefs();

  const filtered = useMemo(
    () =>
      projects
        .filter(
          (p) =>
            (domain === "All" || p.domains.includes(domain)) &&
            (stackTag === "All" || p.stackTags.includes(stackTag))
        )
        .sort((a, b) => Number(b.year) - Number(a.year)),
    [domain, stackTag]
  );

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from(".work-filters", {
        opacity: 0,
        y: 22,
        duration: 0.7,
        ease: EASE_OUT_QUART,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".work-filters",
          start: "top 88%",
          once: true,
        },
      });

      const rows = gsap.utils.toArray<HTMLElement>(".work-row");
      if (rows.length > 0) {
        gsap.set(rows, { opacity: 0, y: 28 });
        ScrollTrigger.batch(rows, {
          interval: 0.08,
          batchMax: 3,
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.08,
              ease: EASE_OUT_QUART,
              overwrite: true,
              clearProps: "transform",
            }),
        });
      }
    },
    { scope: sectionRef, dependencies: [reducedMotion, domain, stackTag], revertOnUpdate: true }
  );

  // Recalculate downstream ScrollTrigger positions when project count changes
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [filtered.length]);

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-heading"
      className="px-6 md:px-10 max-w-6xl mx-auto py-32 md:py-40"
    >
      <div id="work-heading">
        <SectionHeader
          index="01 · Selected work"
          title="Systems worth talking about."
          subtitle="Each project starts with a problem, not a stack. Click any project to read the full breakdown."
        />
      </div>

      {/* Filters */}
      <div
        className="work-filters dialog-card space-y-4 p-6 mb-12"
        role="group"
        aria-label="Project filters"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mr-2">
            Domain
          </span>
          <FilterChip
            active={domain === "All"}
            onClick={() => setDomain("All")}
            ariaLabel="Show all domains"
          >
            All
          </FilterChip>
          {allDomains.map((d) => (
            <FilterChip
              key={d}
              active={domain === d}
              onClick={() => setDomain(d)}
              ariaLabel={`Filter by ${d}`}
            >
              {d}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mr-2">
            Stack
          </span>
          <FilterChip
            active={stackTag === "All"}
            onClick={() => setStackTag("All")}
            ariaLabel="Show all stacks"
          >
            All
          </FilterChip>
          {allStackTags.map((t) => (
            <FilterChip
              key={t}
              active={stackTag === t}
              onClick={() => setStackTag(t)}
              ariaLabel={`Filter by ${t}`}
            >
              {t}
            </FilterChip>
          ))}
        </div>
        <p className="font-mono text-[10px] text-muted-foreground/80" aria-live="polite">
          {filtered.length} of {projects.length} projects
        </p>
      </div>

      <ul className="border-t border-border" role="list">
        {filtered.map((p) => (
          <li key={p.id} className="work-row border-b border-border">
            <motion.button
              whileHover="hover"
              onClick={() => setActive(p)}
              aria-label={`Open ${p.title} details`}
              className="w-full text-left grid md:grid-cols-12 gap-6 py-8 md:py-10 relative cursor-pointer group focus-visible:outline-none focus-visible:bg-primary/[0.04]"
            >
              <motion.div
                variants={{ hover: { opacity: 1 } }}
                initial={{ opacity: 0 }}
                className="absolute inset-0 bg-gradient-to-r from-primary/[0.05] to-transparent pointer-events-none"
              />

              <div className="md:col-span-2 font-mono text-xs text-muted-foreground flex flex-col gap-6">
                <span>{p.year}</span>
                {p.image && (
                  <motion.div
                    variants={{ hover: { scale: 1.04, opacity: 1 } }}
                    initial={{ opacity: 0.92, scale: 1 }}
                    className="hidden md:block w-full aspect-square border border-border overflow-hidden bg-muted/20 rounded-xl shadow-sm"
                  >
                    <img
                      src={p.image}
                      alt={`${p.title} project thumbnail`}
                      loading="lazy"
                      className={`w-full h-full object-cover transition-transform duration-700 ${active?.id === p.id ? "scale-[1.03]" : ""}`}
                    />
                  </motion.div>
                )}
              </div>

              <div className="md:col-span-7 relative">
                <h3 className="text-2xl md:text-4xl font-semibold tracking-tight flex items-center gap-3 group-hover:text-primary transition-colors duration-300">
                  {p.title}
                  <motion.span
                    variants={{ hover: { x: 4, y: -4 } }}
                    transition={{ duration: 0.3 }}
                    className="inline-block text-primary/70"
                    aria-hidden
                  >
                    <ArrowUpRight className="w-6 h-6" />
                  </motion.span>
                </h3>
                <p className="font-mono text-xs text-primary/90 mt-2 uppercase tracking-widest">{p.role}</p>
                <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-xl">
                  <span className="text-foreground/90">{p.solution}</span>
                </p>

                <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="flex items-baseline gap-2">
                      <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/80">
                        {m.label}
                      </dt>
                      <dd className="font-mono text-[11px] text-foreground px-2 py-0.5 border border-border rounded-md bg-card/60">
                        {m.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="md:col-span-3 md:pl-6 md:border-l border-border flex md:flex-col gap-2 items-start justify-center">
                {p.domains.map((d) => (
                  <span
                    key={d}
                    className="font-mono text-[10px] px-2.5 py-1 border border-border text-muted-foreground group-hover:border-primary/45 group-hover:text-primary transition-colors rounded-full bg-card/40"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </motion.button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="py-16 text-center font-mono text-sm text-muted-foreground">
            No projects match these filters.
          </li>
        )}
      </ul>

      <CaseStudyModal project={active} onClose={() => setActive(null)} />
    </section>
  );
};
