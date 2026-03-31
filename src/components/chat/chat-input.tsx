'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';

const SUBJECTS = ['Math', 'Science', 'English', 'History', 'Computer Science', 'Languages'] as const;
const MAX_CHARS = 2000;
const RATE_LIMIT_MS = 1000;

interface ChatInputProps {
  onSend: (message: string, subject: string) => void;
  disabled?: boolean;
  defaultSubject?: string;
}

export default function ChatInput({ onSend, disabled, defaultSubject }: ChatInputProps) {
  const [value, setValue] = useState('');
  const [subject, setSubject] = useState(defaultSubject ?? 'Math');
  const [lastSentAt, setLastSentAt] = useState(0);
  const [showSubjectMenu, setShowSubjectMenu] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const subjectMenuRef = useRef<HTMLDivElement>(null);

  const charCount = value.length;
  const isOverLimit = charCount > MAX_CHARS;
  const isRateLimited = Date.now() - lastSentAt < RATE_LIMIT_MS;
  const canSend = value.trim().length > 0 && !isOverLimit && !isRateLimited && !disabled;

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }
  }, [value]);

  // Close subject menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (subjectMenuRef.current && !subjectMenuRef.current.contains(e.target as Node)) {
        setShowSubjectMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSend = useCallback(() => {
    if (!canSend) return;
    onSend(value.trim(), subject);
    setValue('');
    setLastSentAt(Date.now());
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [canSend, onSend, subject, value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  return (
    <div
      className={cn(
        'bg-[#131318]/95 backdrop-blur-xl',
        'px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]'
      )}
    >
      <div className="mx-auto max-w-3xl flex flex-col gap-2">
        {/* Subject chips */}
        <div className="flex items-center justify-between">
          <div className="relative" ref={subjectMenuRef}>
            <button
              type="button"
              onClick={() => setShowSubjectMenu(!showSubjectMenu)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold',
                'glass-panel border border-[#534434]/20 text-[#FFC174]',
                'hover:bg-[#35343a]/60 transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500'
              )}
              aria-haspopup="listbox"
              aria-expanded={showSubjectMenu}
            >
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              {subject}
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showSubjectMenu && (
              <div
                className={cn(
                  'absolute bottom-full left-0 mb-2 w-44 rounded-xl',
                  'bg-[#1b1b20] border border-[#534434]/30 shadow-xl shadow-black/40',
                  'py-1 z-50'
                )}
                role="listbox"
                aria-label="Select subject"
              >
                {SUBJECTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="option"
                    aria-selected={s === subject}
                    className={cn(
                      'w-full text-left px-3 py-2 text-sm transition-colors',
                      s === subject
                        ? 'text-[#FFC174] bg-[#1F1F25]'
                        : 'text-[#D8C3AD] hover:bg-[#35343a]/40'
                    )}
                    onClick={() => {
                      setSubject(s);
                      setShowSubjectMenu(false);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span
            className={cn(
              'text-xs tabular-nums',
              isOverLimit ? 'text-red-400' : 'text-[#a3a3a3]'
            )}
            aria-live="polite"
          >
            {charCount}/{MAX_CHARS}
          </span>
        </div>

        {/* Input area */}
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your homework..."
            rows={1}
            disabled={disabled}
            className={cn(
              'flex-1 resize-none rounded-[2rem] bg-[#1F1F25] border border-[#534434]/30',
              'px-5 py-3 text-sm text-[#e4e1e9] placeholder:text-[#a3a3a3]',
              'focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/30',
              'transition-colors min-h-[44px]',
              'text-base',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
            style={{ fontSize: '16px' }}
            aria-label="Type your message"
            maxLength={MAX_CHARS + 100}
          />

          <button
            type="button"
            onClick={handleSend}
            disabled={!canSend}
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
              'bg-amber-500 text-black shadow-lg shadow-amber-500/20 transition-all',
              'hover:bg-amber-400 active:scale-95',
              'disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#131318]'
            )}
            aria-label="Send message"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
