"use client";

import Link from "next/link";
import { Menu, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";

interface HeaderProps {
  onToggleSidebar: () => void;
}

function Header({ onToggleSidebar }: HeaderProps) {
  const streakDays = useProgressStore((s) => s.progress.streakDays);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center justify-between gap-3 px-4",
        "bg-[#131318]/60 backdrop-blur-xl"
      )}
      role="banner"
    >
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl md:hidden",
            "text-[#D8C3AD] transition-colors hover:text-white",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/40"
          )}
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-400 p-1.5">
            <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
              <circle cx="16" cy="17" r="13" fill="none" stroke="black" strokeWidth="1.5"/>
              <path d="M6 8 L10 14 L4 14 Z" fill="black"/>
              <path d="M26 8 L28 14 L22 14 Z" fill="black"/>
              <circle cx="11" cy="16" r="4" fill="none" stroke="black" strokeWidth="1.5"/>
              <circle cx="11" cy="16" r="1.5" fill="black"/>
              <circle cx="21" cy="16" r="4" fill="none" stroke="black" strokeWidth="1.5"/>
              <circle cx="21" cy="16" r="1.5" fill="black"/>
              <path d="M14 22 L16 25 L18 22" fill="none" stroke="black" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-amber-400 to-[#FFC174] bg-clip-text text-transparent">
            Nocturn
          </span>
        </Link>
      </div>

      {/* Right: streak badge */}
      {streakDays > 0 && (
        <span
          className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/20 px-3 py-1 text-xs font-semibold text-[#FFC174]"
          aria-label={`${streakDays} day streak`}
        >
          <Flame size={12} aria-hidden="true" />
          {streakDays}
        </span>
      )}
    </header>
  );
}

export { Header };
export type { HeaderProps };
