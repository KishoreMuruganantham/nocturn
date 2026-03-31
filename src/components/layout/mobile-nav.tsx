"use client";

import { useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Home, MessageCircle, BarChart3, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Nav items                                                          */
/* ------------------------------------------------------------------ */

interface NavItem {
  label: string;
  href: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Chat", href: "/chat", icon: MessageCircle },
  { label: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { label: "Subjects", href: "/subjects", icon: BookOpen },
];

/* ------------------------------------------------------------------ */
/*  Dock Icon with magnification                                       */
/* ------------------------------------------------------------------ */

interface DockIconProps {
  item: NavItem;
  active: boolean;
  mouseX: MotionValue<number>;
  index: number;
}

function DockIcon({ item, active, mouseX, index }: DockIconProps) {
  const Icon = item.icon;

  const itemWidth = 64;
  const center = index * itemWidth + itemWidth / 2;

  const distance = useTransform(mouseX, (val: number) => {
    if (val < 0) return 150;
    return Math.abs(val - center);
  });

  const scaleRaw = useTransform(distance, [0, 100, 200], [1.35, 1.1, 1]);
  const scale = useSpring(scaleRaw, { stiffness: 300, damping: 25, mass: 0.5 });

  const sizeRaw = useTransform(scale, (s: number) => s * 44);
  const size = useSpring(sizeRaw, { stiffness: 300, damping: 25 });

  return (
    <Link href={item.href}>
      <motion.div
        style={{ width: size, height: size }}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-2xl",
          "transition-colors duration-200 min-h-[44px] min-w-[44px]",
          active
            ? "text-amber-500"
            : "text-zinc-400 hover:text-zinc-200"
        )}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
      >
        <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
        <span className={cn(
          "text-[10px] mt-0.5 font-medium leading-none",
          active ? "text-amber-500" : "text-zinc-400"
        )}>
          {item.label}
        </span>

        {active && (
          <motion.span
            layoutId="dock-active"
            className="absolute -bottom-1 h-1 w-1 rounded-full bg-amber-500 shadow-[0_0_6px_2px_rgba(245,158,11,0.5)]"
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
          />
        )}
      </motion.div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*  Dock Navigation                                                    */
/* ------------------------------------------------------------------ */

export default function MobileNav() {
  const pathname = usePathname();
  const mouseX = useMotionValue(-1);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
    },
    [mouseX]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(-1);
  }, [mouseX]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <nav
      className={cn(
        "fixed bottom-0 inset-x-0 z-50 md:hidden",
        "pb-[env(safe-area-inset-bottom,0px)]"
      )}
      aria-label="Mobile navigation"
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 24 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "mx-auto mb-3 flex w-fit items-end justify-center gap-2 rounded-2xl px-4 py-2.5",
          "bg-[#131318]/80 backdrop-blur-2xl border-t border-white/[0.08]",
          "shadow-[0_-4px_32px_-8px_rgba(0,0,0,0.5)]"
        )}
      >
        {NAV_ITEMS.map((item, i) => (
          <DockIcon
            key={item.href}
            item={item}
            index={i}
            active={isActive(item.href)}
            mouseX={mouseX}
          />
        ))}
      </motion.div>
    </nav>
  );
}
