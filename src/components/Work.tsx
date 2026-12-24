import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, EASE_OUT_QUART } from "@/lib/gsap";
import { usePrefs } from "@/context/PrefsContext";
import { SectionHeader } from "./SectionHeader";
import { CaseStudyModal } from "./CaseStudyModal";
import { projects, allDomains, allStackTags, Project, Domain, StackTag } from "@/data/projects";

const FEATURED_IDS = ["pathly", "rathod-co", "acadence"];
const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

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

const ProjectCard = ({
  p,
  isActive,
  onSelect,
}: {
  p: Project;
  isActive: boolean;
  onSelect: (project: Project) => void;
}) => (
  <motion.button
    whileHover="hover"
    onClick={() => onSelect(p)}
    aria-label={`Open ${p.title} details`}
    className="dialog-card w-full text-left grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 p-5 md:p-8 relative cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
  >
    <div className="min-w-0 w-full md:col-span-2 font-mono text-xs text-muted-foreground flex flex-col gap-3 md:gap-5">
      <span className="inline-flex items-center gap-2 text-primary/90 font-medium">
        {p.year}
      </span>
      {p.image && (
        <motion.div
          variants={{ hover: { scale: 1.03, opacity: 1 } }}
          initial={{ opacity: 0.96, scale: 1 }}
          className="relative block w-full aspect-[16/9] min-h-[168px] md:min-h-0 md:aspect-square border border-border overflow-hidden bg-muted/20 rounded-xl shadow-sm"
        >
          <img
            src={p.image}
            alt={`${p.title} project thumbnail`}
            decoding="async"
            className={`block w-full h-full object-cover object-top transition-transform duration-700 ${isActive ? "scale-[1.03]" : ""}`}
          />
        </motion.div>
      )}
    </div>

    <div className="min-w-0 md:col-span-7 relative">
      <h3 className="text-2xl md:text-4xl font-semibold tracking-tight flex items-center gap-3 text-foreground group-hover:text-primary transition-colors duration-300">
        {p.title}
        <motion.span
          variants={{ hover: { x: 4, y: -4 } }}
          transition={{ duration: 0.3 }}
          className="inline-block text-primary/80 shrink-0"
          aria-hidden
        >
          <ArrowUpRight className="w-6 h-6" />
        </motion.span>
      </h3>
      <p className="font-mono text-xs text-primary mt-2 uppercase tracking-widest">{p.role}</p>
      <p className="mt-4 text-sm md:text-[15px] text-foreground/90 leading-relaxed max-w-xl">
        {p.solution}
      </p>

      <dl className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5">
        {p.metrics.map((m) => (
          <div key={m.label} className="flex items-baseline gap-2">
            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {m.label}
            </dt>
            <dd className="font-mono text-[11px] text-foreground px-2 py-0.5 border border-border rounded-md bg-muted/40">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>

    <div className="md:col-span-3 md:pl-6 md:border-l border-border/70 flex flex-wrap md:flex-col gap-2 items-start justify-start md:justify-center">
      {p.domains.map((d) => (
        <span
          key={d}
          className="font-mono text-[10px] px-2.5 py-1 border border-border text-muted-foreground group-hover:border-primary/45 group-hover:text-primary transition-colors rounded-full bg-muted/35"
        >
          {d}
        </span>
      ))}
    </div>
  </motion.button>
);

export const Work = () => {
  const [domain, setDomain] = useState<Domain | "All">("All");
  const [stackTag, setStackTag] = useState<StackTag | "All">("All");
  const [active, setActive] = useState<Project | null>(null);
  const [showAll, setShowAll] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = usePrefs();

  const isFiltering = domain !== "All" || stackTag !== "All";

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

  // When unfiltered, show Pathly, Rathod & Co., and Acadence first, and tuck the rest behind "More"
  const featuredProjects = useMemo(
    () =>
      FEATURED_IDS.map((id) => projects.find((p) => p.id === id)).filter(
        (p): p is Project => Boolean(p)
      ),
    []
  );

  const hiddenProjects = useMemo(
    () =>
      projects
        .filter((p) => !FEATURED_IDS.includes(p.id))
        .sort((a, b) => Number(b.year) - Number(a.year)),
    []
  );

  const primaryList = isFiltering ? filtered : featuredProjects;
  const visibleCount = isFiltering
    ? filtered.length
    : showAll
      ? featuredProjects.length + hiddenProjects.length
      : featuredProjects.length;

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

  // Recalculate downstream ScrollTrigger positions when project count or expansion changes
  useEffect(() => {
    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    const timerId = window.setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [filtered.length, showAll]);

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
          {visibleCount} of {projects.length} projects
        </p>
      </div>

      {/* Primary displayed projects */}
      <ul className="space-y-5" role="list">
        {primaryList.map((p) => (
          <li key={p.id} className="work-row">
            <ProjectCard p={p} isActive={active?.id === p.id} onSelect={setActive} />
          </li>
        ))}
        {isFiltering && filtered.length === 0 && (
          <li className="dialog-card py-16 text-center font-mono text-sm text-muted-foreground">
            No projects match these filters.
          </li>
        )}
      </ul>

      {/* Smoothly animated hidden projects behind "More" */}
      {!isFiltering && hiddenProjects.length > 0 && (
        <>
          <AnimatePresence initial={false}>
            {showAll && (
              <motion.div
                key="more-projects"
                id="more-projects-list"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={
                  reducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        height: "auto",
                        transition: {
                          height: { duration: 0.75, ease: REVEAL_EASE },
                          opacity: { duration: 0.55, ease: "easeOut" },
                        },
                      }
                }
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        height: 0,
                        transition: {
                          height: { duration: 0.55, ease: REVEAL_EASE },
                          opacity: { duration: 0.3, ease: "easeIn" },
                        },
                      }
                }
                onAnimationComplete={() => ScrollTrigger.refresh()}
                className="overflow-hidden"
              >
                <ul className="space-y-5 pt-5" role="list">
                  {hiddenProjects.map((p, idx) => (
                    <motion.li
                      key={p.id}
                      initial={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 28, scale: 0.985 }
                      }
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        transition: {
                          duration: reducedMotion ? 0.2 : 0.72,
                          delay: reducedMotion ? 0 : 0.1 + idx * 0.12,
                          ease: REVEAL_EASE,
                        },
                      }}
                      exit={{
                        opacity: 0,
                        y: reducedMotion ? 0 : -12,
                        transition: {
                          duration: reducedMotion ? 0.15 : 0.25,
                          delay: reducedMotion
                            ? 0
                            : (hiddenProjects.length - 1 - idx) * 0.04,
                          ease: "easeIn",
                        },
                      }}
                    >
                      <ProjectCard p={p} isActive={active?.id === p.id} onSelect={setActive} />
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 flex justify-center">
            <motion.button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              aria-expanded={showAll}
              aria-controls="more-projects-list"
              whileHover={reducedMotion ? undefined : { scale: 1.03, y: -1 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-mono font-semibold text-xs tracking-wide shadow-glow hover:shadow-[0_14px_38px_-6px_hsl(var(--primary)/0.65)] hover:brightness-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>
                {showAll ? "Show less" : `More projects (${hiddenProjects.length})`}
              </span>
              <motion.span
                animate={{ rotate: showAll ? 180 : 0 }}
                transition={{ duration: 0.4, ease: REVEAL_EASE }}
                className="inline-flex items-center"
                aria-hidden="true"
              >
                <ChevronDown className="w-4 h-4 stroke-[2.25]" />
              </motion.span>
            </motion.button>
          </div>
        </>
      )}

      <CaseStudyModal project={active} onClose={() => setActive(null)} />
    </section>
  );
};
