import { create } from "zustand";
import type { ChatSession, Message } from "@/types";
import { secureStorage } from "@/lib/crypto";
import { generateId } from "@/lib/utils";

const STORAGE_KEY = "nocturn-chat-sessions";

interface ChatState {
  sessions: ChatSession[];
  activeSessionId: string | null;
  isTyping: boolean;
  isLoaded: boolean;
}

interface ChatActions {
  loadSessions: () => Promise<void>;
  createSession: (subject: string, title?: string) => string;
  setActiveSession: (id: string | null) => void;
  addMessage: (sessionId: string, message: Omit<Message, "id" | "timestamp">) => void;
  setTyping: (typing: boolean) => void;
  getActiveSession: () => ChatSession | undefined;
  deleteSession: (id: string) => void;
  updateSessionTitle: (sessionId: string, title: string) => void;
}

type ChatStore = ChatState & ChatActions;

async function persistSessions(sessions: ChatSession[]): Promise<void> {
  try {
    await secureStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Silently fail on storage errors to avoid breaking the UI
  }
}

export const useChatStore = create<ChatStore>((set, get) => ({
  sessions: [],
  activeSessionId: null,
  isTyping: false,
  isLoaded: false,

  loadSessions: async () => {
    try {
      const raw = await secureStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Validate shape: must be an array of objects with required fields
        if (
          Array.isArray(parsed) &&
          parsed.every(
            (s: unknown) =>
              typeof s === "object" &&
              s !== null &&
              "id" in s &&
              "title" in s &&
              "messages" in s &&
              Array.isArray((s as ChatSession).messages)
          )
        ) {
          set({ sessions: parsed as ChatSession[], isLoaded: true });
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

  createSession: (subject: string, title?: string) => {
    const id = generateId();
    const session: ChatSession = {
      id,
      title: title ?? `New ${subject} Chat`,
      subject,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => {
      const sessions = [session, ...state.sessions];
      void persistSessions(sessions);
      return { sessions, activeSessionId: id };
    });
    return id;
  },

  setActiveSession: (id: string | null) => {
    set({ activeSessionId: id });
  },

  addMessage: (sessionId: string, message: Omit<Message, "id" | "timestamp">) => {
    const fullMessage: Message = {
      ...message,
      id: generateId(),
      timestamp: Date.now(),
    };
    set((state) => {
      const sessions = state.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              messages: [...s.messages, fullMessage],
              updatedAt: Date.now(),
              title:
                s.messages.length === 0 && message.role === "user"
                  ? message.content.slice(0, 50) +
                    (message.content.length > 50 ? "..." : "")
                  : s.title,
            }
          : s
      );
      void persistSessions(sessions);
      return { sessions };
    });
  },

  setTyping: (typing: boolean) => {
    set({ isTyping: typing });
  },

  getActiveSession: () => {
    const { sessions, activeSessionId } = get();
    return sessions.find((s) => s.id === activeSessionId);
  },

  deleteSession: (id: string) => {
    set((state) => {
      const sessions = state.sessions.filter((s) => s.id !== id);
      const activeSessionId =
        state.activeSessionId === id ? null : state.activeSessionId;
      void persistSessions(sessions);
      return { sessions, activeSessionId };
    });
  },

  updateSessionTitle: (sessionId: string, title: string) => {
    set((state) => {
      const sessions = state.sessions.map((session) =>
        session.id === sessionId
          ? { ...session, title, updatedAt: Date.now() }
          : session
      );
      void persistSessions(sessions);
      return { sessions };
    });
  },
}));
