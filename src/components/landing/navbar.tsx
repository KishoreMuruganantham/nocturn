"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

export function Navbar() {
  const [activeSection, setActiveSection] = useState("");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    // Hide on scroll down, show on scroll up
    if (latest > previous && latest > 100) {
      setHidden(true);
    } else {
      setHidden(false);
    }
    // Only show background after scrolling past the hero
    setScrolled(latest > 80);
  });

  const updateActiveSection = useCallback(() => {
    const sections = ["features", "how-it-works", "pricing", "footer"];
    let current = "";
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 120) {
          current = id;
        }
      }
    }
    setActiveSection(current);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveSection);
  }, [updateActiveSection]);

  const handleSmoothScroll = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      const id = href.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    []
  );

  return (
    <motion.nav
      variants={{
        visible: { y: 0 },
        hidden: { y: "-100%" },
      }}
      animate={hidden ? "hidden" : "visible"}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-black/70 backdrop-blur-xl border-b border-white/5 shadow-lg shadow-black/20"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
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
          <span className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
            Nocturn
          </span>
        </Link>

        {/* Center links */}
        <div className="hidden sm:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleSmoothScroll(e, link.href)}
              className={cn(
                "text-sm font-medium transition-colors duration-200",
                activeSection === link.href.replace("#", "")
                  ? "text-amber-400"
                  : "text-white/70 hover:text-white"
              )}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* CTA */}
        <Link
          href="/chat"
          className={cn(
            "inline-flex items-center rounded-full px-5 py-2 text-sm font-semibold",
            "bg-amber-500 text-black",
            "transition-all duration-200 hover:bg-amber-400 hover:scale-105",
            "hover:shadow-lg hover:shadow-amber-500/25",
            "active:scale-95"
          )}
        >
          Start Studying
        </Link>
      </div>
    </motion.nav>
  );
}
