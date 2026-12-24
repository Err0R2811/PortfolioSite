import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { ScrollTrigger } from "@/lib/gsap";
import { usePrefs } from "@/context/PrefsContext";
import { ResumeButton } from "./ResumeButton";
import { AVMonogram } from "./AVMonogram";
import GooeyNav from "./GooeyNav";

const links = [
  { href: "#work", label: "Work" },
  { href: "#systems", label: "Systems" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

export const Nav = () => {
  const { theme, toggleTheme } = usePrefs();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);

  const clickLockRef = useRef<number>(0);

  useEffect(() => {
    const updateActiveFromScroll = () => {
      if (performance.now() < clickLockRef.current) return;

      const sections = links
        .map((item) => document.querySelector<HTMLElement>(item.href))
        .filter((el): el is HTMLElement => Boolean(el));
      if (sections.length === 0) return;

      // If near the very bottom of the page, highlight Contact
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 120) {
        setActiveIdx(links.length - 1);
        return;
      }

      // Probe line at 38% from the top of the viewport
      const probeY = window.innerHeight * 0.38;
      let nextIdx = 0;
      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        if (rect.top <= probeY) {
          nextIdx = i;
        }
      }
      setActiveIdx(nextIdx);
    };

    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: updateActiveFromScroll,
      onRefresh: updateActiveFromScroll,
    });

    // Run once after mount to match initial scroll position (e.g. deep hash links)
    updateActiveFromScroll();

    return () => {
      st.kill();
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [mobileOpen]);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 glass-panel border-x-0 border-t-0"
      role="banner"
    >
      <nav
        ref={navRef}
        className="max-w-6xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between"
        aria-label="Primary"
      >
        <a
          href="#"
          className="font-semibold text-sm tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary flex items-center gap-2 text-foreground rounded"
          aria-label="Amit Virpara, home"
        >
          <AVMonogram className="w-7 h-7 text-primary" />
          Amit Virpara
        </a>

        {/* Desktop nav */}
        <div className="hidden md:block">
          <GooeyNav
            items={links}
            particleCount={15}
            particleDistances={[90, 10]}
            particleR={100}
            initialActiveIndex={0}
            activeIndexOverride={activeIdx}
            onItemClick={(idx) => {
              clickLockRef.current = performance.now() + 850;
              setActiveIdx(idx);
            }}
            animationTime={600}
            timeVariance={300}
            colors={[1, 2, 3, 1, 2, 3, 1, 4]}
          />
        </div>
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="w-8 h-8 rounded-full border border-border bg-card/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <ResumeButton variant="ghost" />
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="md:hidden w-11 h-11 flex items-center justify-center rounded-md hover:bg-muted/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-t border-border"
          >
            <ul className="px-6 py-4 space-y-1" role="list">
              {links.map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 py-3 px-3 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="text-primary/60 text-xs" aria-hidden>
                      0{i + 1}.
                    </span>
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="pt-2 border-t border-border flex items-center justify-between px-3 py-2">
                <ResumeButton variant="ghost" />
                <button
                  onClick={toggleTheme}
                  aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                  className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-primary transition-colors px-2.5 py-1.5 rounded-full border border-border"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-3.5 h-3.5" /> Light
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5" /> Dark
                    </>
                  )}
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
