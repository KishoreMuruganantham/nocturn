"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  TrendingUp,
  Clock,
  BookOpen,
  BookText,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";
import {
  Calculator,
  Atom,
  BookOpen as BookOpenIcon,
  Landmark,
  Code2,
  Globe,
} from "lucide-react";
import { useChatStore } from "@/store/chat-store";
import { useProgressStore } from "@/store/progress-store";

interface SubjectCard {
  id: string;
  name: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
}

const DEFAULT_SUBJECTS: SubjectCard[] = [
  {
    id: "math",
    name: "Math",
    icon: Calculator,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20",
    glowColor: "rgba(245,158,11,0.15)",
  },
  {
    id: "science",
    name: "Science",
    icon: Atom,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20",
    glowColor: "rgba(16,185,129,0.15)",
  },
  {
    id: "english",
    name: "English",
    icon: BookOpenIcon,
    color: "text-sky-400",
    bgColor: "bg-sky-500/10",
    borderColor: "border-sky-500/20",
    glowColor: "rgba(14,165,233,0.15)",
  },
  {
    id: "history",
    name: "History",
    icon: Landmark,
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20",
    glowColor: "rgba(168,85,247,0.15)",
  },
  {
    id: "cs",
    name: "Computer Science",
    icon: Code2,
    color: "text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/20",
    glowColor: "rgba(244,63,94,0.15)",
  },
  {
    id: "languages",
    name: "Languages",
    icon: Globe,
    color: "text-teal-400",
    bgColor: "bg-teal-500/10",
    borderColor: "border-teal-500/20",
    glowColor: "rgba(20,184,166,0.15)",
  },
];

function AddSubjectCard({ onAdd }: { onAdd: (name: string) => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");

  const handleSubmit = useCallback(() => {
    const trimmed = name.trim();
    if (trimmed.length > 0) {
      onAdd(trimmed);
      setName("");
      setIsAdding(false);
    }
  }, [name, onAdd]);

  if (isAdding) {
    return (
      <div className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center gap-3 min-h-[180px]">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
            if (e.key === "Escape") setIsAdding(false);
          }}
          placeholder="Subject name..."
          className={cn(
            "w-full rounded-lg bg-[#1F1F25] border border-[#534434]/30 px-3 py-2",
            "text-sm text-[#e4e1e9] placeholder:text-[#a3a3a3]",
            "focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          )}
          maxLength={30}
          autoFocus
          aria-label="New subject name"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={name.trim().length === 0}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium",
              "bg-amber-500 text-black",
              "hover:bg-amber-400 transition-colors",
              "disabled:opacity-40 disabled:cursor-not-allowed"
            )}
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setIsAdding(false)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#D8C3AD] hover:bg-[#35343a]/40 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsAdding(true)}
      className={cn(
        "flex flex-col items-center justify-center gap-3 min-h-[180px]",
        "rounded-2xl border-2 border-dashed border-white/10",
        "bg-white/[0.02] transition-all duration-200",
        "hover:border-amber-500/30 hover:bg-amber-500/5",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      )}
      aria-label="Add custom subject"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5">
        <Plus size={20} className="text-[#D8C3AD]" aria-hidden="true" />
      </div>
      <span className="text-sm font-medium text-[#D8C3AD]">Add Subject</span>
    </button>
  );
}

export default function SubjectsPage() {
  const router = useRouter();
  const createSession = useChatStore((s) => s.createSession);
  const subjects = useProgressStore((s) => s.progress.subjects);
  const [customSubjects, setCustomSubjects] = useState<SubjectCard[]>([]);

  const allSubjects = [...DEFAULT_SUBJECTS, ...customSubjects];

  const handleSubjectClick = useCallback(
    (subjectName: string) => {
      createSession(subjectName);
      router.push("/chat");
    },
    [createSession, router]
  );

  const handleAddCustom = useCallback((name: string) => {
    const id = name.toLowerCase().replace(/\s+/g, "-");
    setCustomSubjects((prev) => [
      ...prev,
      {
        id,
        name,
        icon: BookText,
        color: "text-amber-400",
        bgColor: "bg-amber-500/10",
        borderColor: "border-amber-500/20",
        glowColor: "rgba(245,158,11,0.15)",
      },
    ]);
  }, []);

  return (
    <PageTransition>
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Subjects</h1>
        <p className="text-sm text-[#D8C3AD] mt-1">
          Choose a subject to start a new homework session
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allSubjects.map((sub) => {
          const Icon = sub.icon;
          const questionCount = subjects[sub.name] ?? 0;

          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => handleSubjectClick(sub.name)}
              className={cn(
                "group text-left rounded-2xl glass-card p-6 min-h-[180px] flex flex-col gap-4",
                "border transition-all duration-300",
                sub.borderColor,
                "hover:scale-[1.02]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              )}
              style={{ '--glow': sub.glowColor } as React.CSSProperties}
            >
              <div className="flex items-start justify-between">
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl",
                    sub.bgColor,
                    "border",
                    sub.borderColor
                  )}
                >
                  <Icon size={24} className={sub.color} aria-hidden="true" />
                </div>
                {questionCount > 0 && (
                  <span className="text-xs text-[#a3a3a3] tabular-nums">
                    {questionCount} questions
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-base font-bold text-white">
                  {sub.name}
                </h2>
                <p className="text-xs text-[#D8C3AD] mt-1">
                  {questionCount > 0
                    ? `${questionCount} questions asked`
                    : "Start your first session"}
                </p>
              </div>

              <div className="mt-auto">
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFC174]"
                >
                  Start chat
                  <svg
                    className="h-3 w-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </span>
              </div>
            </button>
          );
        })}

        <AddSubjectCard onAdd={handleAddCustom} />
      </div>

      {/* Study Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
        <div className="glass-card rounded-2xl p-5 border border-amber-500/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
              <TrendingUp size={18} className="text-amber-400" />
            </div>
            <h3 className="text-sm font-semibold text-white">Total Progress</h3>
          </div>
          <p className="text-2xl font-bold text-amber-300 tabular-nums">
            {Object.values(subjects).reduce((a, b) => a + b, 0)} questions
          </p>
          <p className="text-xs text-[#a3a3a3] mt-1">across all subjects</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-amber-500/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
              <Clock size={18} className="text-amber-400" />
            </div>
            <h3 className="text-sm font-semibold text-white">Study Tip</h3>
          </div>
          <p className="text-sm text-[#D8C3AD] leading-relaxed">
            Try the Pomodoro technique — study for 25 mins, then take a 5 min break. It boosts focus and retention.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-amber-500/20 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
              <BookOpen size={18} className="text-amber-400" />
            </div>
            <h3 className="text-sm font-semibold text-white">Most Active</h3>
          </div>
          {Object.keys(subjects).length > 0 ? (
            <div className="space-y-2">
              {Object.entries(subjects)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 3)
                .map(([name, count]) => (
                  <div key={name} className="flex items-center justify-between">
                    <span className="text-sm text-[#D8C3AD]">{name}</span>
                    <span className="text-xs text-amber-400 tabular-nums">{count}q</span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm text-[#a3a3a3]">Start a session to see your top subjects</p>
          )}
        </div>
      </div>
    </div>
    </PageTransition>
  );
}
