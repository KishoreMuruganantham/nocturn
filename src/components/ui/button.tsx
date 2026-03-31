"use client";

import {
  forwardRef,
  useRef,
  useCallback,
  type ButtonHTMLAttributes,
  type ReactNode,
  type MouseEvent,
} from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-amber-accent text-bg-primary hover:bg-amber-light active:bg-amber-dark focus-visible:ring-amber-accent/60 shadow-[0_0_0_0_rgba(245,158,11,0)] hover:shadow-[0_0_20px_-4px_rgba(245,158,11,0.35)]",
  secondary:
    "bg-transparent text-amber-accent border border-amber-accent/30 hover:bg-amber-accent/10 active:bg-amber-accent/20 focus-visible:ring-amber-accent/40 hover:border-amber-accent/50",
  danger:
    "bg-red-600 text-white hover:bg-red-500 active:bg-red-700 focus-visible:ring-red-400/60 hover:shadow-[0_0_20px_-4px_rgba(239,68,68,0.3)]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-[44px] min-w-[44px] px-3 py-1.5 text-sm",
  md: "min-h-[44px] min-w-[44px] px-5 py-2.5 text-base",
  lg: "min-h-[44px] min-w-[44px] px-7 py-3 text-lg",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      className,
      children,
      onClick,
      ...props
    },
    ref
  ) => {
    const innerRef = useRef<HTMLButtonElement>(null);

    // Ripple effect on click
    const handleClick = useCallback(
      (e: MouseEvent<HTMLButtonElement>) => {
        const button = innerRef.current;
        if (button) {
          const rect = button.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          const ripple = document.createElement("span");
          ripple.className =
            "absolute rounded-full bg-white/20 pointer-events-none animate-[ripple_0.6s_ease-out_forwards]";
          ripple.style.left = `${x}px`;
          ripple.style.top = `${y}px`;
          ripple.style.width = "0px";
          ripple.style.height = "0px";
          ripple.style.transform = "translate(-50%, -50%)";
          button.appendChild(ripple);
          setTimeout(() => ripple.remove(), 600);
        }
        onClick?.(e);
      },
      [onClick]
    );

    return (
      <motion.button
        ref={(node) => {
          (innerRef as React.MutableRefObject<HTMLButtonElement | null>).current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
        }}
        disabled={disabled || loading}
        aria-busy={loading}
        onClick={handleClick}
        whileTap={{ scale: 0.96 }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 22 }}
        className={cn(
          "relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-xl font-semibold",
          "transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary",
          "disabled:opacity-50 disabled:pointer-events-none",
          "select-none cursor-pointer",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...(props as Omit<HTMLMotionProps<"button">, "ref">)}
      >
        {/* Shimmer overlay for primary variant */}
        {variant === "primary" && !disabled && !loading && (
          <span
            className="pointer-events-none absolute inset-0 -translate-x-full animate-[shimmer_2.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/15 to-transparent"
            aria-hidden="true"
          />
        )}

        {loading && (
          <svg
            className="h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export { Button };
export type { ButtonProps, ButtonVariant, ButtonSize };
