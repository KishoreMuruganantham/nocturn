export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  subject?: string;
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
  questionsCount: number;
}

export interface ChatSession {
  id: string;
  title: string;
  subject: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface WeakArea {
  topic: string;
  subject: string;
  hintCount: number;
  totalAttempts: number;
}

export interface UserProgress {
  totalQuestions: number;
  streakDays: number;
  subjects: Record<string, number>;
  weakAreas: WeakArea[];
}

export interface Step {
  number: number;
  title: string;
  explanation: string;
  formula?: string;
}

export interface SolvedProblem {
  id: string;
  question: string;
  steps: Step[];
  subject: string;
  timestamp: number;
}
