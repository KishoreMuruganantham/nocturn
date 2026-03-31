"use client";

import { useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  BarChart3,
  BookOpen,
  Settings,
  Plus,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn, formatTimestamp } from "@/lib/utils";
import { useChatStore } from "@/store/chat-store";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { label: "Chat", href: "/chat", icon: MessageSquare },
  { label: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { label: "Subjects", href: "/subjects", icon: BookOpen },
  { label: "Settings", href: "/profile", icon: Settings },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const sessions = useChatStore((s) => s.sessions);
  const activeSessionId = useChatStore((s) => s.activeSessionId);
  const setActiveSession = useChatStore((s) => s.setActiveSession);
  const createSession = useChatStore((s) => s.createSession);

  const handleNewChat = useCallback(() => {
    createSession("General");
  }, [createSession]);

  return (
    <>
      {/* Backdrop overlay on mobile */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar panel */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-full w-[280px] flex-col",
          "bg-[#131318] shadow-2xl shadow-black/40",
          "transition-transform duration-300 ease-in-out",
          "md:sticky md:z-auto md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Header with logo */}
        <div className="flex items-center justify-between px-5 py-5">
          <Link
            href="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-80"
            onClick={onClose}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-400 p-1.5">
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
            <span className="text-lg font-bold tracking-tight text-[#e4e1e9]">
              Nocturn
            </span>
          </Link>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#D8C3AD] hover:bg-[#35343a]/40 hover:text-white md:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* New Chat button */}
        <div className="px-4 pb-4">
          <button
            onClick={handleNewChat}
            className={cn(
              "flex min-h-[44px] w-full items-center justify-center gap-2 py-3.5 rounded-xl",
              "border border-[#534434]/30 text-[#FFC174] font-semibold text-sm",
              "hover:bg-[#35343a]/40 transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/40"
            )}
            aria-label="Start a new chat"
          >
            <Plus size={16} aria-hidden="true" />
            New Chat
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex flex-col gap-1 px-4">
          <p className="mb-2 px-3 text-[11px] font-bold tracking-widest uppercase text-[#a3a3a3]">
            Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "relative flex min-h-[44px] items-center gap-3 px-3 py-3 text-sm transition-colors rounded-lg",
                  active
                    ? "text-[#FFC174] font-semibold bg-[#1F1F25] border-l-2 border-amber-500"
                    : "text-[#D8C3AD] hover:bg-[#35343a]/40"
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Chat history */}
        <div className="mt-6 flex-1 overflow-y-auto px-4">
          <p className="mb-2 px-3 text-[11px] font-bold tracking-widest uppercase text-[#a3a3a3]">
            Recent
          </p>
          {sessions.length === 0 ? (
            <p className="px-3 text-xs text-[#a3a3a3]">No chats yet</p>
          ) : (
            <ul className="flex flex-col gap-0.5" role="list">
              {sessions.map((session) => (
                <li key={session.id}>
                  <button
                    onClick={() => setActiveSession(session.id)}
                    className={cn(
                      "flex w-full flex-col items-start rounded-lg px-3 py-3 text-left text-sm transition-colors",
                      session.id === activeSessionId
                        ? "bg-[#1F1F25] text-[#FFC174] font-semibold"
                        : "text-[#D8C3AD] hover:bg-[#35343a]/40"
                    )}
                    aria-current={
                      session.id === activeSessionId ? "true" : undefined
                    }
                  >
                    <span className="truncate font-medium">
                      {session.title}
                    </span>
                    <span className="text-xs text-[#a3a3a3]">
                      {formatTimestamp(session.updatedAt)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}

export { Sidebar };
export type { SidebarProps };
