import type { CSSProperties, ReactNode } from "react";
import "./GradientText.css";

interface GradientTextProps {
  children: ReactNode;
  className?: string;
  colors?: string[];
  animationSpeed?: number;
  showBorder?: boolean;
  direction?: "horizontal" | "vertical" | "diagonal";
  pauseOnHover?: boolean;
  yoyo?: boolean;
}

export default function GradientText({
  children,
  className = "",
  colors = ["#5227FF", "#FF9FFC", "#B497CF"],
  animationSpeed = 8,
  showBorder = false,
  direction = "horizontal",
  pauseOnHover = false,
}: GradientTextProps) {
  const gradientAngle =
    direction === "horizontal"
      ? "to right"
      : direction === "vertical"
        ? "to bottom"
        : "to bottom right";

  const gradientColors = [...colors, colors[0]].join(", ");

  const gradientStyle = {
    backgroundImage: `linear-gradient(${gradientAngle}, ${gradientColors})`,
    backgroundSize:
      direction === "horizontal"
        ? "240% 100%"
        : direction === "vertical"
          ? "100% 240%"
          : "240% 240%",
    backgroundRepeat: "no-repeat",
    "--gradient-speed": `${Math.max(2, animationSpeed)}s`,
  } as CSSProperties;

  return (
    <div className={`animated-gradient-text ${showBorder ? "with-border" : ""} ${className}`}>
      {showBorder && <div className="gradient-overlay" style={gradientStyle} />}
      <span
        className={`text-content ${pauseOnHover ? "pause-on-hover" : ""}`}
        style={gradientStyle}
      >
        {children}
      </span>
    </div>
  );
}
