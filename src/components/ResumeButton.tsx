import { useState } from "react";
import { FileText } from "lucide-react";
import { ResumeModal } from "./ResumeModal";

export const ResumeButton = ({ variant = "default" }: { variant?: "default" | "ghost" }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {variant === "ghost" ? (
        <button
          onClick={() => setOpen(true)}
          aria-label="Preview resume"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded"
        >
          <FileText className="w-3.5 h-3.5" aria-hidden />
          Resume
        </button>
      ) : (
        <button
          onClick={() => setOpen(true)}
          aria-label="Preview resume"
          className="group inline-flex items-center gap-2 px-5 py-3 border border-border hover:border-primary/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded"
        >
          <FileText className="w-3.5 h-3.5 group-hover:text-primary transition-colors" aria-hidden />
          <span className="font-mono text-xs">View resume</span>
        </button>
      )}
      <ResumeModal open={open} onClose={() => setOpen(false)} />
    </>
  );
};
