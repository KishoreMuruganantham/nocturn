"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Download,
  Trash2,
  Moon,
  MessageSquare,
  BarChart3,
  BookOpen,
  Info,
  Flame,
  HelpCircle,
  Lightbulb,
  Brain,
  Clock,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import { AccountSettings } from "@/components/ui/account-settings";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useChatStore } from "@/store/chat-store";
import { useProgressStore } from "@/store/progress-store";

const PREFS_KEY = "nocturn-study-prefs";

const ALL_SUBJECTS = [
  "Math",
  "Science",
  "English",
  "History",
  "Computer Science",
  "Languages",
];

const DIFFICULTY_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
type Difficulty = (typeof DIFFICULTY_LEVELS)[number];

interface StudyPrefs {
  preferredSubjects: string[];
  difficulty: Difficulty;
}

function loadPrefs(): StudyPrefs {
  if (typeof window === "undefined") {
    return { preferredSubjects: [], difficulty: "Intermediate" };
  }
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StudyPrefs;
      return parsed;
    }
  } catch {
    // ignore
  }
  return { preferredSubjects: [], difficulty: "Intermediate" };
}

function savePrefs(prefs: StudyPrefs): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

function getStorageUsage(): string {
  if (typeof window === "undefined") return "0 KB";
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const value = localStorage.getItem(key);
      if (value) {
        total += key.length + value.length;
      }
    }
  }
  const bytes = total * 2; // UTF-16
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const glassCard =
  "relative w-full px-6 py-8 rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-md";

export default function ProfilePage() {
  const [prefs, setPrefs] = useState<StudyPrefs>({
    preferredSubjects: [],
    difficulty: "Intermediate",
  });
  const [storageUsage, setStorageUsage] = useState("0 KB");
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const sessions = useChatStore((s) => s.sessions);
  const progress = useProgressStore((s) => s.progress);
  const resetProgress = useProgressStore((s) => s.resetProgress);

  useEffect(() => {
    setPrefs(loadPrefs());
    setStorageUsage(getStorageUsage());
  }, []);

  const handleSubjectToggle = useCallback((subject: string) => {
    setPrefs((prev) => {
      const next = prev.preferredSubjects.includes(subject)
        ? {
            ...prev,
            preferredSubjects: prev.preferredSubjects.filter(
              (s) => s !== subject
            ),
          }
        : {
            ...prev,
            preferredSubjects: [...prev.preferredSubjects, subject],
          };
      savePrefs(next);
      return next;
    });
  }, []);

  const handleDifficultyChange = useCallback((level: Difficulty) => {
    setPrefs((prev) => {
      const next = { ...prev, difficulty: level };
      savePrefs(next);
      return next;
    });
  }, []);

  const handleExport = useCallback(() => {
    setExportLoading(true);
    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        version: "1.0.0",
        chatSessions: sessions,
        progress,
        preferences: prefs,
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nocturn-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setExportLoading(false);
    }
  }, [sessions, progress, prefs]);

  const handleClearAll = useCallback(() => {
    localStorage.clear();
    resetProgress();
    setClearDialogOpen(false);
    setPrefs({ preferredSubjects: [], difficulty: "Intermediate" });
    setStorageUsage("0 B");
  }, [resetProgress]);

  const totalQuestions = Object.values(progress.subjects).reduce(
    (a, b) => a + b,
    0
  );

  return (
    <PageTransition>
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left column */}
          <div className="space-y-6">
            <AccountSettings />

            {/* Quick Stats — fills bottom-left space */}
            <section className={glassCard}>
              <h2 className="text-lg font-bold text-white mb-4">
                Quick Stats
              </h2>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Flame size={18} className="text-amber-400" />
                  </div>
                  <p className="text-2xl font-bold text-amber-300 tabular-nums">
                    {progress.streakDays}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Day Streak</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
                  <div className="flex items-center justify-center mb-2">
                    <HelpCircle size={18} className="text-amber-400" />
                  </div>
                  <p className="text-2xl font-bold text-amber-300 tabular-nums">
                    {totalQuestions}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Questions</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
                  <div className="flex items-center justify-center mb-2">
                    <MessageSquare size={18} className="text-amber-400" />
                  </div>
                  <p className="text-2xl font-bold text-amber-300 tabular-nums">
                    {sessions.length}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Sessions</p>
                </div>
              </div>

              {/* Recent Sessions */}
              {sessions.length > 0 && (
                <div className="mt-6 pt-5 border-t border-white/[0.06]">
                  <h3 className="text-sm font-semibold text-neutral-300 mb-3">
                    Recent Sessions
                  </h3>
                  <div className="space-y-2">
                    {sessions.slice(0, 4).map((session) => (
                      <Link
                        key={session.id}
                        href="/chat"
                        className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm text-white truncate">
                            {session.title}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {session.subject}
                          </p>
                        </div>
                        <span className="text-xs text-neutral-500 shrink-0 ml-2">
                          {session.messages.length} msgs
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* About section */}
              <div className="mt-6 pt-5 border-t border-white/[0.06] space-y-3">
                <div className="flex items-center gap-3">
                  <Info size={16} className="text-amber-400" aria-hidden="true" />
                  <span className="text-sm text-neutral-300">
                    Nocturn — Your AI Night Study Companion
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                  <span className="text-sm text-neutral-400">Version</span>
                  <span className="text-sm font-medium text-amber-300">
                    1.0.0
                  </span>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/chat"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    <MessageSquare size={14} aria-hidden="true" />
                    Chat
                  </Link>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    <BarChart3 size={14} aria-hidden="true" />
                    Dashboard
                  </Link>
                  <Link
                    href="/subjects"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    <BookOpen size={14} aria-hidden="true" />
                    Subjects
                  </Link>
                </div>
              </div>
            </section>
          </div>

          {/* Right column — Study Settings in matching glass cards */}
          <div className="space-y-6">
            {/* Study Preferences */}
            <section className={glassCard}>
              <h2 className="text-lg font-bold text-white mb-6">
                Study Preferences
              </h2>

              {/* Preferred Subjects */}
              <div className="mb-6">
                <p className="text-sm font-medium text-neutral-300 mb-3">
                  Preferred Subjects
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_SUBJECTS.map((subject) => {
                    const selected = prefs.preferredSubjects.includes(subject);
                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => handleSubjectToggle(subject)}
                        className={cn(
                          "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200",
                          "border min-h-[44px]",
                          selected
                            ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                            : "border-white/[0.08] bg-white/[0.03] text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-300"
                        )}
                        aria-pressed={selected}
                      >
                        <span
                          className={cn(
                            "flex h-4 w-4 items-center justify-center rounded border transition-colors",
                            selected
                              ? "border-amber-500 bg-amber-500"
                              : "border-neutral-600 bg-transparent"
                          )}
                          aria-hidden="true"
                        >
                          {selected && (
                            <svg
                              className="h-3 w-3 text-black"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </span>
                        {subject}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Difficulty Level */}
              <div className="mb-6">
                <p className="text-sm font-medium text-neutral-300 mb-3">
                  Difficulty Level
                </p>
                <div className="flex gap-2">
                  {DIFFICULTY_LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => handleDifficultyChange(level)}
                      className={cn(
                        "rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200",
                        "border min-h-[44px]",
                        prefs.difficulty === level
                          ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                          : "border-white/[0.08] bg-white/[0.03] text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-300"
                      )}
                      aria-pressed={prefs.difficulty === level}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme */}
              <div>
                <p className="text-sm font-medium text-neutral-300 mb-3">
                  Theme
                </p>
                <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
                  <Moon
                    size={18}
                    className="text-amber-400"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-amber-300">
                    Dark Mode
                  </span>
                  <span className="ml-auto text-xs text-amber-400/60">
                    Active
                  </span>
                </div>
              </div>
            </section>

            {/* Data Management */}
            <section className={glassCard}>
              <h2 className="text-lg font-bold text-white mb-4">
                Data Management
              </h2>

              <div className="space-y-4">
                {/* Storage usage */}
                <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                  <span className="text-sm text-neutral-400">Storage Used</span>
                  <span className="text-sm font-medium text-amber-300 tabular-nums">
                    {storageUsage}
                  </span>
                </div>

                {/* Export */}
                <Button
                  variant="secondary"
                  size="md"
                  onClick={handleExport}
                  loading={exportLoading}
                  className="w-full justify-center gap-2"
                >
                  <Download size={16} aria-hidden="true" />
                  Export Study Data
                </Button>

                {/* Clear all */}
                <Button
                  variant="danger"
                  size="md"
                  onClick={() => setClearDialogOpen(true)}
                  className="w-full justify-center gap-2"
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Clear All Data
                </Button>
              </div>
            </section>

            {/* Study Tips */}
            <section className={glassCard}>
              <h2 className="text-lg font-bold text-white mb-4">
                Study Tips
              </h2>
              <div className="space-y-3">
                {[
                  { icon: Brain, tip: "Use active recall — quiz yourself instead of re-reading notes." },
                  { icon: Clock, tip: "Try the Pomodoro technique: 25 min focus, 5 min break." },
                  { icon: Zap, tip: "Study your weakest subjects first when your energy is highest." },
                  { icon: Lightbulb, tip: "Teach what you learn to someone else to deepen understanding." },
                ].map(({ icon: Icon, tip }) => (
                  <div
                    key={tip}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                  >
                    <Icon size={16} className="text-amber-400 mt-0.5 shrink-0" aria-hidden="true" />
                    <p className="text-sm text-neutral-300 leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Clear confirmation dialog */}
        <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Clear All Data</DialogTitle>
              <DialogDescription>
                This will permanently delete all your chat sessions, study
                progress, and preferences. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setClearDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleClearAll}>
                <Trash2 size={14} aria-hidden="true" />
                Clear Everything
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}
