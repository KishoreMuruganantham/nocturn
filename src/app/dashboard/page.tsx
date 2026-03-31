"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView, useSpring, useMotionValue } from "framer-motion";
import { HelpCircle, BookOpen, Target, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";
import { useProgressStore } from "@/store/progress-store";
import { useChatStore } from "@/store/chat-store";

/* ------------------------------------------------------------------ */
/*  Animated Counter                                                   */
/* ------------------------------------------------------------------ */

interface AnimatedCounterProps {
  target: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}

function AnimatedCounter({
  target,
  duration = 1.6,
  suffix = "",
  prefix = "",
  decimals = 0,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, {
    stiffness: 60,
    damping: 20,
    duration: duration * 1000,
  });
  const [display, setDisplay] = useState(`${prefix}0${suffix}`);

  useEffect(() => {
    if (inView) {
      motionVal.set(target);
    }
  }, [inView, motionVal, target]);

  useEffect(() => {
    const unsubscribe = spring.on("change", (latest: number) => {
      setDisplay(`${prefix}${latest.toFixed(decimals)}${suffix}`);
    });
    return unsubscribe;
  }, [spring, prefix, suffix, decimals]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Stat Card                                                          */
/* ------------------------------------------------------------------ */

interface StatConfig {
  label: string;
  target: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  icon: React.ReactNode;
}

function StatCard({ stat, index }: { stat: StatConfig; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index, duration: 0.5, ease: "easeOut" }}
      className={cn(
        "group relative overflow-hidden rounded-xl border border-white/[0.08] p-6",
        "bg-white/[0.03] backdrop-blur-[20px]",
        "transition-all duration-500",
        "hover:border-amber-500/20 hover:bg-white/[0.05]",
        "hover:shadow-[0_0_40px_-12px_rgba(245,158,11,0.15)]"
      )}
    >
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-0 blur-[60px] transition-opacity duration-700 group-hover:opacity-100"
        style={{ background: "rgba(245,158,11,0.15)" }}
        aria-hidden="true"
      />

      <div className="relative z-10">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20">
          {stat.icon}
        </div>
        <p className="text-3xl font-bold text-white">
          <AnimatedCounter
            target={stat.target}
            suffix={stat.suffix}
            prefix={stat.prefix}
            decimals={stat.decimals}
          />
        </p>
        <p className="mt-1 text-sm text-[#D8C3AD]">{stat.label}</p>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Subject Breakdown                                                  */
/* ------------------------------------------------------------------ */

const SUBJECT_COLORS: Record<string, string> = {
  Math: "bg-amber-500",
  Science: "bg-emerald-500",
  English: "bg-sky-400",
  History: "bg-purple-400",
  "Computer Science": "bg-rose-400",
  Languages: "bg-teal-400",
};

function SubjectBreakdown({ subjects }: { subjects: Record<string, number> }) {
  const entries = Object.entries(subjects).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  if (entries.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-[#D8C3AD] text-sm">
          No subject data yet. Start studying to see your breakdown!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map(([subject, count]) => {
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const color = SUBJECT_COLORS[subject] ?? "bg-gray-500";
        return (
          <div key={subject}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-[#D8C3AD]">{subject}</span>
              <span className="text-xs text-[#a3a3a3]">
                {count} questions ({pct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={cn("h-full rounded-full", color)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Weekly Activity Chart                                              */
/* ------------------------------------------------------------------ */

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function WeeklyActivityChart({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const hasActivity = data.some((d) => d > 0);

  return (
    <div>
      <h3 className="text-xl font-bold text-white mb-4">
        Weekly Activity
      </h3>
      {!hasActivity ? (
        <div className="text-center py-6">
          <p className="text-[#a3a3a3] text-sm">
            No activity this week yet. Start asking questions!
          </p>
        </div>
      ) : (
        <div className="flex items-end gap-2 h-32">
          {data.map((count, i) => {
            const height = max > 0 ? (count / max) * 100 : 0;
            return (
              <div
                key={DAY_LABELS[i]}
                className="flex-1 flex flex-col items-center gap-1"
              >
                <span className="text-[10px] text-[#a3a3a3]">{count}</span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(height, 4)}%` }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  className={cn(
                    "w-full rounded-t-md transition-all",
                    count > 0
                      ? "bg-amber-500/60 hover:bg-amber-500/80 hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                      : "bg-white/5"
                  )}
                />
                <span className="text-[10px] text-[#a3a3a3]">
                  {DAY_LABELS[i]}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Recent Sessions                                                    */
/* ------------------------------------------------------------------ */

function RecentSessions() {
  const sessions = useChatStore((s) => s.sessions);
  const recent = sessions.slice(0, 5);

  if (recent.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-[#a3a3a3] text-sm">
          No conversations yet. Start chatting to see your recent sessions!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {recent.map((session) => (
        <div
          key={session.id}
          className={cn(
            "flex items-center justify-between rounded-xl px-4 py-3",
            "bg-white/[0.03] border border-white/[0.08]",
            "hover:border-amber-500/20 hover:bg-white/[0.05] transition-all"
          )}
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">
              {session.title}
            </p>
            <p className="text-xs text-[#a3a3a3] mt-0.5">
              {session.subject} &middot; {session.messages.length} messages
            </p>
          </div>
          <span className="text-xs text-[#a3a3a3] shrink-0 ml-3">
            {new Date(session.updatedAt).toLocaleDateString()}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dashboard Page                                                     */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const progress = useProgressStore((s) => s.progress);
  const weeklyActivity = useProgressStore((s) => s.weeklyActivity);
  const isLoaded = useProgressStore((s) => s.isLoaded);
  const loadProgress = useProgressStore((s) => s.loadProgress);
  const loadSessions = useChatStore((s) => s.loadSessions);
  const chatIsLoaded = useChatStore((s) => s.isLoaded);

  useEffect(() => {
    if (!isLoaded) void loadProgress();
    if (!chatIsLoaded) void loadSessions();
  }, [isLoaded, chatIsLoaded, loadProgress, loadSessions]);

  const subjectCount = Object.keys(progress.subjects).length;

  const stats: StatConfig[] = [
    {
      label: "Questions Asked",
      target: progress.totalQuestions,
      icon: <HelpCircle size={20} />,
    },
    {
      label: "Subjects Covered",
      target: subjectCount,
      icon: <BookOpen size={20} />,
    },
    {
      label: "Weak Areas",
      target: progress.weakAreas.length,
      icon: <Target size={20} />,
    },
    {
      label: "Day Streak",
      target: progress.streakDays,
      suffix: progress.streakDays === 1 ? " day" : " days",
      icon: <Flame size={20} />,
    },
  ];

  const hasData = progress.totalQuestions > 0 || progress.streakDays > 0;

  return (
    <PageTransition>
    <main
      className="min-h-screen bg-transparent px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="mt-1 text-[#D8C3AD]">
            {hasData
              ? "Your study progress at a glance."
              : "Start studying to see your progress!"}
          </p>
        </motion.div>

        {/* Stats grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} />
          ))}
        </div>

        {/* Charts row */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Subject breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-[20px] p-6"
          >
            <h3 className="text-xl font-bold text-white mb-4">
              Subject Breakdown
            </h3>
            <SubjectBreakdown subjects={progress.subjects} />
          </motion.div>

          {/* Weekly activity */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-[20px] p-6"
          >
            <WeeklyActivityChart data={weeklyActivity} />
          </motion.div>
        </div>

        {/* Recent sessions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-8 rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-[20px] p-6"
        >
          <h3 className="text-xl font-bold text-white mb-4">
            Recent Sessions
          </h3>
          <RecentSessions />
        </motion.div>
      </div>
    </main>
    </PageTransition>
  );
}
