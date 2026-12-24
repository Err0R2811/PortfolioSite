import { CSSProperties, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Download, FileText, LayoutList } from "lucide-react";
import { projects } from "@/data/projects";

const RESUME_URL = "/files/Amit_Virpara_Resume.pdf";

const SKILL_GROUPS = [
  { label: "Languages", items: ["Python", "TypeScript", "JavaScript", "SQL"] },
  { label: "AI · Data", items: ["Pandas", "NumPy", "Matplotlib", "EDA", "ML", "Statistics"] },
  { label: "Frameworks", items: ["React", "Next.js", "FastAPI", "Streamlit", "Supabase"] },
  { label: "Cloud · Infra", items: ["AWS", "Azure", "GCP", "Docker", "Git", "TCP/IP"] },
];

const CERTS = [
  "AWS Academy Graduate: Cloud Foundations · AWS",
  "CCNA: Introduction to Networks · Cisco",
  "CCNA: Switching, Routing & Wireless Essentials · Cisco",
  "CCNA: Enterprise Networking, Security, and Automation · Cisco",
  "Artificial Intelligence Fundamentals · IBM SkillsBuild",
  "Applied Data Science with Python · IBM",
  "Data Visualization with Python · Cognitive Class",
  "Foundations: Data, Data, Everywhere · Google",
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export const ResumeModal = ({ open, onClose }: Props) => {
  const [tab, setTab] = useState<"overview" | "pdf">("overview");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => closeButtonRef.current?.focus());
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
      previousFocusRef.current = null;
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-3 md:p-6 bg-background/80 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-3xl flex flex-col bg-card border border-border rounded-2xl shadow-2xl overflow-hidden ${
              tab === "pdf" ? "h-[90vh]" : "max-h-[88vh]"
            }`}
          >
            {/* Header toolbar */}
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 px-5 md:px-7 py-4 bg-card/95 backdrop-blur border-b border-border shrink-0">
              <div className="flex items-center gap-3">
                <span
                  id="resume-modal-title"
                  className="font-mono text-xs text-primary uppercase tracking-widest"
                >
                  Resume · Amit Virpara
                </span>
                <div className="inline-flex rounded-full p-0.5 border border-border bg-muted/40 text-[11px] font-mono">
                  <button
                    type="button"
                    onClick={() => setTab("overview")}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors ${
                      tab === "overview"
                        ? "bg-primary text-primary-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <LayoutList className="w-3 h-3" aria-hidden />
                    Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("pdf")}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors ${
                      tab === "pdf"
                        ? "bg-primary text-primary-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <FileText className="w-3 h-3" aria-hidden />
                    PDF
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={RESUME_URL}
                  download="Amit_Virpara_Resume.pdf"
                  aria-label="Download resume PDF"
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-primary text-primary-foreground font-mono font-semibold text-xs hover:shadow-glow transition-all active:scale-95 rounded-full"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden />
                  Download PDF
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="w-8 h-8 border border-border rounded-full flex items-center justify-center hover:border-primary/60 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {tab === "overview" ? (
              <div className="overflow-y-auto p-6 md:p-8 space-y-6 text-sm">
                {/* Identity header */}
                <div className="flex flex-col items-center text-center border-b border-border pb-6">
                  <div
                    className="relative w-20 h-20 rounded-full mb-3 select-none"
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                  >
                    <img
                      src="/images/profile.jpeg"
                      alt="Amit Virpara"
                      draggable={false}
                      className="w-full h-full rounded-full object-cover object-[center_18%] border border-primary/35 shadow-glow pointer-events-none select-none"
                      style={{ WebkitTouchCallout: "none", WebkitUserDrag: "none" } as CSSProperties}
                    />
                    <div className="absolute inset-0 rounded-full" aria-hidden="true" />
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight">Amit Virpara</h3>
                  <p className="text-muted-foreground mt-1">
                    Software &amp; AI Developer · Vadodara, Gujarat, IN
                  </p>
                  <p className="font-mono text-xs text-muted-foreground mt-2">
                    +91 63539 30421 · amitvirpara@outlook.com
                  </p>
                </div>

                {/* Summary */}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                    Profile
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Software &amp; AI developer focused on data systems, full-stack platforms, and
                    the reliable infrastructure that makes intelligent products feel inevitable.
                  </p>
                </div>

                {/* Education */}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                    Education
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-medium text-foreground">
                      Integrated B.Tech, Computer Science
                    </span>
                    <span className="font-mono text-xs text-primary">CGPA 8.52 / 10</span>
                  </div>
                  <p className="text-muted-foreground text-xs mt-0.5">Parul University, Vadodara</p>
                </div>

                {/* Skills */}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                    Skills
                  </div>
                  <div className="space-y-1.5 text-muted-foreground">
                    {SKILL_GROUPS.map((g) => (
                      <p key={g.label}>
                        <span className="text-foreground font-medium">{g.label}:</span>{" "}
                        {g.items.join(", ")}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Selected Projects */}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-3">
                    Selected Projects
                  </div>
                  <div className="space-y-4">
                    {projects.slice(0, 5).map((p) => (
                      <div key={p.id} className="border-l-2 border-primary/45 pl-4">
                        <div className="font-medium text-foreground">
                          {p.title}{" "}
                          <span className="text-muted-foreground font-normal">· {p.role}</span>
                        </div>
                        <div className="font-mono text-[11px] text-primary/90 mt-0.5">
                          {p.stack.join(" · ")}
                        </div>
                        <ul className="mt-1.5 space-y-1 text-muted-foreground text-xs list-disc list-inside">
                          {p.systems.slice(0, 3).map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Certifications */}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                    Certifications
                  </div>
                  <ul className="space-y-1 text-muted-foreground text-xs list-disc list-inside">
                    {CERTS.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <iframe
                src={RESUME_URL}
                title="Amit Virpara resume PDF"
                className="w-full flex-1 bg-muted/10"
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
