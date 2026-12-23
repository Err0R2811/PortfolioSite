import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef, useCallback } from "react";
import { X, Download } from "lucide-react";
import { PixelDissolve } from "./PixelDissolve";

const RESUME_URL = "/files/Amit_Virpara_Resume.pdf";

interface Props {
  open: boolean;
  onClose: () => void;
}

export const ResumeModal = ({ open, onClose }: Props) => {
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const handleClose = useCallback(() => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      setIsAnimatingOut(false);
      onClose();
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }, 850);
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => closeButtonRef.current?.focus());
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, handleClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-background/80 backdrop-blur-md"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full md:max-w-3xl h-[92vh] flex flex-col bg-card border border-border shadow-soft overflow-hidden"
          >
            <PixelDissolve isExiting={isAnimatingOut} duration={0.8} />

            <div className="flex items-center justify-between px-6 md:px-8 py-4 bg-card/95 backdrop-blur border-b border-border shrink-0">
              <span id="resume-modal-title" className="font-mono text-xs text-primary uppercase tracking-widest">
                Resume · Amit Virpara
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={RESUME_URL}
                  download="Amit_Virpara_Resume.pdf"
                  aria-label="Download resume PDF"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-mono text-xs hover:shadow-glow transition-all active:scale-95 rounded"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden />
                  Download
                </a>
                <button
                  ref={closeButtonRef}
                  onClick={handleClose}
                  aria-label="Close resume preview"
                  className="w-9 h-9 border border-border flex items-center justify-center hover:border-primary/60 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <iframe
              src={RESUME_URL}
              title="Amit Virpara resume preview"
              className="w-full flex-1 bg-muted/10"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
