import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type ThemeMode = "dark" | "light";

type Prefs = {
  reducedMotion: boolean;
  particles: boolean;
  theme: ThemeMode;
  setReducedMotion: (v: boolean) => void;
  setParticles: (v: boolean) => void;
  setTheme: (v: ThemeMode) => void;
  toggleTheme: () => void;
};

const PrefsContext = createContext<Prefs | null>(null);

const KEY = "amit.prefs.v1";

export const PrefsProvider = ({ children }: { children: ReactNode }) => {
  const [reducedMotion, setReducedMotionState] = useState(false);
  const [particles, setParticlesState] = useState(true);
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const stored = localStorage.getItem("pref-theme");
      if (stored === "light" || stored === "dark") return stored;
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.theme === "light" || p.theme === "dark") return p.theme;
      }
      return "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (typeof p.reducedMotion === "boolean") setReducedMotionState(p.reducedMotion);
        if (typeof p.particles === "boolean") setParticlesState(p.particles);
      } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setReducedMotionState(true);
      }
    } catch {
      // localStorage unavailable — keep defaults
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.style.colorScheme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "light" ? "#ffffff" : "#22c55e");
    }
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) {
      const bg = theme === "light" ? "#ffffff" : "#050505";
      const fg = theme === "light" ? "#d60012" : "#39ff14";
      const core = theme === "light" ? "#111113" : "#0d0d0f";
      const vPath = "M11 22H35V25.2C29.8 25.8 28.6 27.6 31.2 33.4L50 72.5L69.8 33.2C72.4 27.6 71.2 25.8 66 25.2V22H89V25.2C83.4 25.8 81 27.6 78.2 33.8L51.4 90H48.6L21.8 33.8C19 27.6 16.6 25.8 11 25.2Z";
      const aPath = "M48.2 10H51.8L78.5 68.5C80.8 73.2 83.8 74.6 89 75V78H65V75C70.2 74.6 71.6 73 69.6 68.2L64.4 56H35.6L30.4 68.2C28.4 73 29.8 74.6 35 75V78H11V75C16.2 74.6 19.2 73.2 21.5 68.5ZM50 23.5L37.8 51H62.2Z";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><defs><clipPath id="av-r"><rect x="49.8" y="0" width="50.2" height="100"/></clipPath></defs><rect fill="${bg}" width="100" height="100" rx="22"/><g transform="translate(50 50) scale(0.88) translate(-50 -50)"><path fill="${fg}" d="${vPath}"/><path fill="${core}" stroke="${fg}" stroke-width="2.6" stroke-linejoin="miter" fill-rule="evenodd" d="${aPath}"/><g clip-path="url(#av-r)"><path fill="none" stroke="${bg}" stroke-width="4.2" stroke-linejoin="round" d="${vPath}"/><path fill="${fg}" d="${vPath}"/></g></g></svg>`;
      favicon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    }
    try {
      localStorage.setItem("pref-theme", theme);
    } catch {
      // localStorage unavailable — ignore
    }
  }, [theme]);

  const persist = (next: Partial<{ reducedMotion: boolean; particles: boolean; theme: ThemeMode }>) => {
    try {
      const current = { reducedMotion, particles, theme, ...next };
      localStorage.setItem(KEY, JSON.stringify(current));
    } catch {
      // localStorage unavailable — prefs stay session-only
    }
  };

  const setReducedMotion = (v: boolean) => {
    setReducedMotionState(v);
    persist({ reducedMotion: v });
  };
  const setParticles = (v: boolean) => {
    setParticlesState(v);
    persist({ particles: v });
  };
  const setTheme = (v: ThemeMode) => {
    setThemeState(v);
    persist({ theme: v });
  };
  const toggleTheme = () => {
    setThemeState((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      persist({ theme: next });
      return next;
    });
  };

  return (
    <PrefsContext.Provider
      value={{ reducedMotion, particles, theme, setReducedMotion, setParticles, setTheme, toggleTheme }}
    >
      {children}
    </PrefsContext.Provider>
  );
};

export const usePrefs = () => {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used within PrefsProvider");
  return ctx;
};
