import { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PrefsProvider, usePrefs } from "@/context/PrefsContext";
import { LoadingScreen } from "@/components/LoadingScreen";
import { GlowCursor } from "@/components/GlowCursor";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

const MotionPrefs = ({ children }: { children: ReactNode }) => {
  const { reducedMotion } = usePrefs();
  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
      {children}
    </MotionConfig>
  );
};

const CursorEffect = () => {
  const { particles, theme } = usePrefs();
  const isLight = theme === "light";
  if (!particles) return null;
  return (
    <div className="fixed inset-0 z-[45] pointer-events-none" aria-hidden="true">
      <GlowCursor
        key={theme}
        color={isLight ? "#ef4444" : "#39ff14"}
        secondaryColor={isLight ? "#991b1b" : "#16a34a"}
        intensity={isLight ? 1.15 : 1.3}
        trailWidth={3.5}
        linger={1.4}
        glow={isLight ? 1.1 : 1.3}
        hotspot={isLight ? 0.55 : 0.85}
        clickBurst
        theme={theme}
        blendMode="normal"
        enabled={particles}
      />
    </div>
  );
};

const App = () => (
  <PrefsProvider>
    <MotionPrefs>
      <TooltipProvider>
        <CursorEffect />
        <LoadingScreen />
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </MotionPrefs>
  </PrefsProvider>
);

export default App;
