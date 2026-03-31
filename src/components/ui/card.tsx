"use client";

import { useRef, useCallback, type HTMLAttributes, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
  /** Enable 3D tilt on hover */
  tilt?: boolean;
}

function Card({
  children,
  hoverable = false,
  tilt = false,
  className,
  ...props
}: CardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  // Mouse position for glow + tilt
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  // Smooth spring-based tilt
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), {
    stiffness: 250,
    damping: 25,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-6, 6]), {
    stiffness: 250,
    damping: 25,
  });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mouseX.set(x);
      mouseY.set(y);

      // CSS custom props for glow positioning
      card.style.setProperty("--glow-x", `${x * 100}%`);
      card.style.setProperty("--glow-y", `${y * 100}%`);
    },
    [mouseX, mouseY]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  }, [mouseX, mouseY]);

  const motionStyle = tilt
    ? { rotateX, rotateY, transformPerspective: 800 }
    : undefined;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={motionStyle}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={cn(
        "group relative rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-md",
        "transition-all duration-300",
        hoverable && [
          "hover:border-amber-accent/20 hover:bg-white/[0.05]",
          "hover:shadow-[0_0_40px_-10px_rgba(245,158,11,0.18)]",
        ],
        className
      )}
      {...(props as Record<string, unknown>)}
    >
      {/* Cursor-following radial glow */}
      {hoverable && (
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(320px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(245,158,11,0.08), transparent 60%)",
          }}
          aria-hidden="true"
        />
      )}

      {/* Animated gradient border on hover */}
      {hoverable && (
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(280px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(245,158,11,0.16), transparent 60%)",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            maskComposite: "exclude",
            WebkitMaskComposite: "xor",
            padding: "1px",
          }}
          aria-hidden="true"
        />
      )}

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

export { Card };
export type { CardProps };
