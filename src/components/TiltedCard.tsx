import { useRef, useState, ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import "./TiltedCard.css";

const springValues = {
  damping: 22,
  stiffness: 260,
  mass: 0.9,
};

interface TiltedCardProps {
  imageSrc: string;
  altText?: string;
  captionText?: string;
  containerHeight?: string;
  containerWidth?: string;
  imageHeight?: string;
  imageWidth?: string;
  scaleOnHover?: number;
  rotateAmplitude?: number;
  showMobileWarning?: boolean;
  showTooltip?: boolean;
  overlayContent?: ReactNode;
  displayOverlayContent?: boolean;
  className?: string;
}

export default function TiltedCard({
  imageSrc,
  altText = "Tilted card image",
  captionText = "",
  containerHeight,
  containerWidth,
  imageHeight,
  imageWidth,
  scaleOnHover = 1.05,
  rotateAmplitude = 12,
  showMobileWarning = false,
  showTooltip = false,
  overlayContent = null,
  displayOverlayContent = false,
  className = "",
}: TiltedCardProps) {
  const ref = useRef<HTMLElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(0, springValues);
  const rotateY = useSpring(0, springValues);
  const scale = useSpring(1, springValues);
  const liftY = useSpring(0, { damping: 20, stiffness: 240, mass: 0.85 });
  const shadowScale = useSpring(0.86, { damping: 22, stiffness: 220, mass: 0.9 });
  const shadowOpacity = useSpring(0.28, { damping: 22, stiffness: 220, mass: 0.9 });
  const opacity = useSpring(0, springValues);
  const rotateFigcaption = useSpring(0, {
    stiffness: 350,
    damping: 30,
    mass: 1,
  });

  const [lastY, setLastY] = useState(0);
  const [hovered, setHovered] = useState(false);

  function handleMouse(e: React.MouseEvent<HTMLElement>) {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;

    rotateX.set((offsetY / (rect.height / 2)) * -rotateAmplitude);
    rotateY.set((offsetX / (rect.width / 2)) * rotateAmplitude);

    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);

    const velocityY = offsetY - lastY;
    rotateFigcaption.set(-velocityY * 0.6);
    setLastY(offsetY);
  }

  function handleMouseEnter() {
    setHovered(true);
    scale.set(Math.max(scaleOnHover, 1.09));
    liftY.set(-22);
    shadowScale.set(1.06);
    shadowOpacity.set(0.62);
    opacity.set(1);
  }

  function handleMouseLeave() {
    setHovered(false);
    opacity.set(0);
    scale.set(1);
    liftY.set(0);
    shadowScale.set(0.86);
    shadowOpacity.set(0.28);
    rotateX.set(0);
    rotateY.set(0);
    rotateFigcaption.set(0);
  }

  return (
    <figure
      ref={ref}
      className={`tilted-card-figure ${hovered ? "z-20" : "z-10"} ${className}`}
      style={
        containerHeight || containerWidth
          ? { height: containerHeight, width: containerWidth }
          : undefined
      }
      onMouseMove={handleMouse}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onContextMenu={(e) => e.preventDefault()}
    >
      {showMobileWarning && (
        <div className="tilted-card-mobile-alert">
          This effect is not optimized for mobile. Check on desktop.
        </div>
      )}

      {/* Ground contact shadow that widens and softens as the portrait lifts off the page */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-[78%] h-7 rounded-full blur-xl -z-10"
        style={{
          scaleX: shadowScale,
          opacity: shadowOpacity,
          background:
            "radial-gradient(ellipse at center, hsl(var(--primary) / 0.55) 0%, rgba(0, 0, 0, 0.55) 55%, transparent 78%)",
        }}
      />

      <motion.div
        className="tilted-card-inner bezel-shell rounded-full w-full h-full transition-[box-shadow,border-color] duration-300"
        style={{
          rotateX,
          rotateY,
          scale,
          y: liftY,
          borderColor: hovered ? "hsl(var(--primary) / 0.72)" : undefined,
          boxShadow: hovered
            ? "0 36px 70px -12px rgba(0, 0, 0, 0.62), 0 14px 32px -10px hsl(var(--primary) / 0.45), 0 0 0 1px hsl(var(--primary) / 0.35)"
            : undefined,
        }}
      >
        <div
          className="relative rounded-full overflow-hidden w-full h-full aspect-square"
          style={
            imageWidth || imageHeight
              ? { width: imageWidth, height: imageHeight }
              : undefined
          }
        >
          <img
            src={imageSrc}
            alt={altText}
            draggable={false}
            decoding="async"
            onContextMenu={(e) => e.preventDefault()}
            className="tilted-card-img border border-border/80"
          />
          <div
            className="tilted-card-shield"
            aria-hidden="true"
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          />
        </div>

        {displayOverlayContent && overlayContent && (
          <motion.div className="tilted-card-overlay">{overlayContent}</motion.div>
        )}
      </motion.div>

      {showTooltip && (
        <motion.figcaption
          className="tilted-card-caption"
          style={{
            x,
            y,
            opacity,
            rotate: rotateFigcaption,
          }}
        >
          {captionText}
        </motion.figcaption>
      )}
    </figure>
  );
}
