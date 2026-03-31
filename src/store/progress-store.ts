import { create } from "zustand";
import type { UserProgress, WeakArea } from "@/types";
import { secureStorage } from "@/lib/crypto";

const STORAGE_KEY = "nocturn-progress";
const STREAK_KEY = "nocturn-last-study-date";

interface ProgressState {
  progress: UserProgress;
  weeklyActivity: number[];
  recentSessions: { id: string; title: string; subject: string; date: number }[];
  isLoaded: boolean;
}

interface ProgressActions {
  loadProgress: () => Promise<void>;
  incrementQuestions: (subject: string) => void;
  updateStreak: () => Promise<void>;
  addWeakArea: (weakArea: WeakArea) => void;
  removeWeakArea: (topic: string, subject: string) => void;
  addRecentSession: (session: {
    id: string;
    title: string;
    subject: string;
    date: number;
  }) => void;
  recordDailyActivity: (count: number) => void;
  resetProgress: () => void;
}

type ProgressStore = ProgressState & ProgressActions;

const DEFAULT_PROGRESS: UserProgress = {
  totalQuestions: 0,
  streakDays: 0,
  subjects: {},
  weakAreas: [],
};

async function persistProgress(progress: UserProgress): Promise<void> {
  try {
    await secureStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Silently fail on storage errors
  }
}

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function isConsecutiveDay(prev: Date, current: Date): boolean {
  const nextDay = new Date(prev);
  nextDay.setDate(nextDay.getDate() + 1);
  return isSameDay(nextDay, current);
}

export const useProgressStore = create<ProgressStore>((set, get) => ({
  progress: DEFAULT_PROGRESS,
  weeklyActivity: [0, 0, 0, 0, 0, 0, 0],
  recentSessions: [],
  isLoaded: false,

  loadProgress: async () => {
    try {
      const raw = await secureStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Validate shape before trusting deserialized data
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          typeof parsed.totalQuestions === "number" &&
          typeof parsed.streakDays === "number"
        ) {
          set({ progress: parsed as UserProgress, isLoaded: true });
        } else {
          set({ isLoaded: true });
        }
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },

  incrementQuestions: (subject: string) => {
    const { progress } = get();
    const subjectCount = progress.subjects[subject] ?? 0;
    const updated: UserProgress = {
      ...progress,
      totalQuestions: progress.totalQuestions + 1,
      subjects: {
        ...progress.subjects,
        [subject]: subjectCount + 1,
      },
    };
    void persistProgress(updated);
    set({ progress: updated });
  },

  updateStreak: async () => {
    const today = new Date();
    const lastDateStr = await secureStorage.getItem(STREAK_KEY);
    const { progress } = get();

    let newStreakDays: number;

    if (lastDateStr) {
      const lastDate = new Date(lastDateStr);
      if (isSameDay(lastDate, today)) {
        return; // Already studied today
      }
      newStreakDays = isConsecutiveDay(lastDate, today)
        ? progress.streakDays + 1
        : 1;
    } else {
      newStreakDays = 1;
    }

    const updated: UserProgress = {
      ...progress,
      streakDays: newStreakDays,
    };
    void persistProgress(updated);
    void secureStorage.setItem(STREAK_KEY, today.toISOString());
    set({ progress: updated });
  },

  addWeakArea: (weakArea: WeakArea) => {
    const { progress } = get();
    const existing = progress.weakAreas.find(
      (w) => w.topic === weakArea.topic && w.subject === weakArea.subject
    );

    const weakAreas = existing
      ? progress.weakAreas.map((w) =>
          w.topic === weakArea.topic && w.subject === weakArea.subject
            ? {
                ...w,
                hintCount: w.hintCount + weakArea.hintCount,
                totalAttempts: w.totalAttempts + weakArea.totalAttempts,
              }
            : w
        )
      : [...progress.weakAreas, weakArea];

    const updated: UserProgress = { ...progress, weakAreas };
    void persistProgress(updated);
    set({ progress: updated });
  },

  removeWeakArea: (topic: string, subject: string) => {
    const { progress } = get();
    const weakAreas = progress.weakAreas.filter(
      (w) => !(w.topic === topic && w.subject === subject)
    );
    const updated: UserProgress = { ...progress, weakAreas };
    void persistProgress(updated);
    set({ progress: updated });
  },

  addRecentSession: (session) => {
    set((state) => ({
      recentSessions: [session, ...state.recentSessions].slice(0, 10),
    }));
  },

  recordDailyActivity: (count: number) => {
    set((state) => {
      const activity = [...state.weeklyActivity];
      activity.shift();
      activity.push(count);
      return { weeklyActivity: activity };
    });
  },

  resetProgress: () => {
    secureStorage.removeItem(STORAGE_KEY);
    secureStorage.removeItem(STREAK_KEY);
    set({ progress: DEFAULT_PROGRESS, weeklyActivity: [0, 0, 0, 0, 0, 0, 0], recentSessions: [] });
  },
}));
