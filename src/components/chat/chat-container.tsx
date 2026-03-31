'use client';

import { useRef, useEffect, useCallback } from 'react';
import { Drawer } from 'vaul';
import type { Message } from '@/types';
import { cn, formatTimestamp } from '@/lib/utils';
import { useChatStore } from '@/store/chat-store';
import { useProgressStore } from '@/store/progress-store';
import { checkRateLimit, recordMessage } from '@/lib/rate-limit';
import { sanitizeInput } from '@/lib/sanitize';
import { generateResponse, getTypingDelay, generateSessionTitle } from '@/lib/ai-engine';
import MessageBubble from './message-bubble';
import ChatInput from './chat-input';
import { LoadingOwl } from '@/components/illustrations';
import NocturnChatWelcome from '@/components/ui/nocturn-chat-welcome';

function ChatHistory({
  onSelectSession,
}: {
  onSelectSession: (id: string) => void;
}) {
  const sessions = useChatStore((s) => s.sessions);
  const activeSessionId = useChatStore((s) => s.activeSessionId);
  const deleteSession = useChatStore((s) => s.deleteSession);

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-[#534434]/30">
        <h2 className="text-lg font-semibold text-[#FFC174]">Chat History</h2>
        <p className="text-xs text-[#a3a3a3] mt-1">{sessions.length} conversations</p>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 space-y-1" aria-label="Chat history">
        {sessions.length === 0 ? (
          <p className="text-sm text-[#a3a3a3] text-center py-8">No conversations yet</p>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className={cn(
                'group flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors cursor-pointer',
                session.id === activeSessionId
                  ? 'bg-[#1F1F25] text-[#FFC174]'
                  : 'text-[#D8C3AD] hover:bg-[#35343a]/40'
              )}
            >
              <button
                type="button"
                className="flex-1 text-left min-w-0"
                onClick={() => onSelectSession(session.id)}
              >
                <p className="text-sm font-medium truncate">{session.title}</p>
                <p className="text-xs text-[#a3a3a3] mt-0.5">
                  {session.subject} &middot; {formatTimestamp(session.updatedAt)}
                </p>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSession(session.id);
                }}
                className={cn(
                  'opacity-0 group-hover:opacity-100 transition-opacity',
                  'p-1 rounded hover:bg-red-500/20 text-[#a3a3a3] hover:text-red-400'
                )}
                aria-label={`Delete conversation: ${session.title}`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </nav>
    </div>
  );
}

export default function ChatContainer() {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const sessions = useChatStore((s) => s.sessions);
  const activeSessionId = useChatStore((s) => s.activeSessionId);
  const isTyping = useChatStore((s) => s.isTyping);
  const isLoaded = useChatStore((s) => s.isLoaded);
  const loadSessions = useChatStore((s) => s.loadSessions);
  const createSession = useChatStore((s) => s.createSession);
  const setActiveSession = useChatStore((s) => s.setActiveSession);
  const addMessage = useChatStore((s) => s.addMessage);
  const setTyping = useChatStore((s) => s.setTyping);

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const messages: Message[] = activeSession?.messages ?? [];

  // Load persisted sessions on mount
  useEffect(() => {
    if (!isLoaded) {
      void loadSessions();
    }
  }, [isLoaded, loadSessions]);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping]);

  const incrementQuestions = useProgressStore((s) => s.incrementQuestions);
  const updateStreak = useProgressStore((s) => s.updateStreak);
  const addRecentSession = useProgressStore((s) => s.addRecentSession);
  const updateSessionTitle = useChatStore((s) => s.updateSessionTitle);

  // Update streak on mount
  useEffect(() => {
    void updateStreak();
  }, [updateStreak]);

  const handleSend = useCallback(
    (content: string, subject: string) => {
      const sanitized = sanitizeInput(content);
      if (!sanitized) return;

      const rateLimitResult = checkRateLimit(sanitized);
      if (!rateLimitResult.allowed) return;
      recordMessage();

      let sessionId = activeSessionId;
      const isNewSession = !sessionId;
      if (!sessionId) {
        sessionId = createSession(subject);
      }
      addMessage(sessionId, { role: 'user', content: sanitized, subject });

      // Auto-title the session based on first question
      if (isNewSession || sessions.find((s) => s.id === sessionId)?.messages.length === 0) {
        const title = generateSessionTitle(sanitized, subject);
        updateSessionTitle(sessionId, title);
        addRecentSession({ id: sessionId, title, subject, date: Date.now() });
      }

      // Generate AI response
      const aiResponse = generateResponse(sanitized, subject);
      const delay = getTypingDelay(aiResponse.content.length);

      setTyping(true);
      setTimeout(() => {
        setTyping(false);

        // Build the full response content, including steps inline for markdown rendering
        let fullContent = aiResponse.content;
        if (aiResponse.steps && aiResponse.steps.length > 0) {
          fullContent += '\n\n---\n\n### Step-by-Step Solution\n\n';
          for (const step of aiResponse.steps) {
            fullContent += `**Step ${step.number}: ${step.title}**\n`;
            fullContent += `${step.explanation}\n`;
            if (step.formula) {
              fullContent += `$$${step.formula}$$\n`;
            }
            fullContent += '\n';
          }
        }

        addMessage(sessionId, {
          role: 'assistant',
          content: fullContent,
          subject: aiResponse.subject,
        });

        // Track progress
        incrementQuestions(aiResponse.subject);
        void updateStreak();
      }, delay);
    },
    [activeSessionId, sessions, createSession, addMessage, setTyping, incrementQuestions, updateStreak, addRecentSession, updateSessionTitle]
  );

  const handleSelectSession = useCallback(
    (id: string) => {
      setActiveSession(id);
    },
    [setActiveSession]
  );

  return (
    <div className="flex h-full flex-col bg-[#131318] relative">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[10%] left-[20%] h-[500px] w-[500px] rounded-full opacity-[0.04] blur-[120px]" style={{ background: 'radial-gradient(circle, #f59e0b, transparent 70%)' }} />
        <div className="absolute bottom-[20%] right-[15%] h-[400px] w-[400px] rounded-full opacity-[0.03] blur-[100px]" style={{ background: 'radial-gradient(circle, #fbbf24, transparent 70%)' }} />
      </div>
      {/* Mobile drawer for chat history */}
      <Drawer.Root direction="left">
        <div className="flex items-center justify-between bg-[#131318]/60 backdrop-blur-xl h-16 px-4">
          <Drawer.Trigger asChild>
            <button
              type="button"
              className={cn(
                'flex items-center gap-2 text-sm text-[#D8C3AD]',
                'hover:text-[#FFC174] transition-colors md:hidden',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded'
              )}
              aria-label="Open chat history"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </Drawer.Trigger>

          <h1 className="text-sm font-medium text-[#e4e1e9] truncate flex-1 text-center md:text-left md:pl-0">
            {activeSession?.title ?? 'Nocturn'}
          </h1>

          <button
            type="button"
            onClick={() => createSession('Math')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs',
              'bg-[#1F1F25] text-[#FFC174] border border-[#534434]/30',
              'hover:bg-[#35343a]/40 transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500'
            )}
            aria-label="New chat"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>

        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40" />
          <Drawer.Content
            className={cn(
              'fixed left-0 top-0 bottom-0 z-50 w-80 max-w-[85vw]',
              'bg-[#131318] border-r border-[#534434]/30'
            )}
            aria-label="Chat history drawer"
          >
            <ChatHistory onSelectSession={(id) => handleSelectSession(id)} />
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {/* Messages area */}
      <div
        ref={scrollAreaRef}
        className={cn(
          'relative flex-1 overflow-y-auto px-4 py-6',
          'scroll-smooth',
          '-webkit-overflow-scrolling-touch'
        )}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {messages.length === 0 && !isTyping ? (
          <NocturnChatWelcome onSend={handleSend} disabled={isTyping} />
        ) : (
          <div className="relative mx-auto max-w-3xl space-y-6">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isTyping && (
              <div className="flex items-center gap-3 py-2">
                <LoadingOwl className="h-10 w-10 shrink-0" />
                <span className="text-sm text-[#D8C3AD] animate-pulse">Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Input bar — hidden when welcome screen is active (it has its own input) */}
      {(messages.length > 0 || isTyping) && (
        <ChatInput
          onSend={handleSend}
          disabled={isTyping}
          defaultSubject={activeSession?.subject}
        />
      )}
    </div>
  );
}
