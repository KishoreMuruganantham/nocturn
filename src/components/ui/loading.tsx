"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LoadingOwl } from "@/components/illustrations";

interface LoadingProps {
  className?: string;
  size?: number;
  label?: string;
}

function Loading({ className, size = 64, label = "Loading..." }: LoadingProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn("flex flex-col items-center justify-center gap-3", className)}
    >
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <LoadingOwl width={size} height={size} />
      </motion.div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export { Loading };
export type { LoadingProps };
