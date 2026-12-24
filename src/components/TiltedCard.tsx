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
  const opacity = useSpring(0, springValues);
  const rotateFigcaption = useSpring(0, {
    stiffness: 350,
    damping: 30,
    mass: 1,
  });

  const [lastY, setLastY] = useState(0);
  const [hovered, setHovered] = useState(false);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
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

  function handlePointerEnter() {
    setHovered(true);
    scale.set(Math.max(scaleOnHover, 1.09));
    liftY.set(-22);
    opacity.set(1);
  }

  function handlePointerLeave() {
    setHovered(false);
    opacity.set(0);
    scale.set(1);
    liftY.set(0);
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
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerDown={(e) => {
        handlePointerEnter();
        handlePointerMove(e);
      }}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") handlePointerLeave();
      }}
      onPointerCancel={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      onContextMenu={(e) => e.preventDefault()}
    >
      {showMobileWarning && (
        <div className="tilted-card-mobile-alert">
          This effect is not optimized for mobile. Check on desktop.
        </div>
      )}

      {/* Single unified disc: bezel border, glow shadow, image, and shield ALL lift together */}
      <motion.div
        className="tilted-card-inner bezel-shell rounded-full w-full h-full transition-[box-shadow,border-color] duration-300"
        style={{
          rotateX,
          rotateY,
          scale,
          y: liftY,
          borderColor: hovered ? "hsl(var(--primary) / 0.8)" : undefined,
          boxShadow: hovered
            ? "0 38px 72px -12px rgba(0, 0, 0, 0.62), 0 16px 36px -10px hsl(var(--primary) / 0.45), 0 0 0 1px hsl(var(--primary) / 0.35)"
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
