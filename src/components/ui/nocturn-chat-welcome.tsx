"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Code2,
  History,
  ArrowUpIcon,
  Sparkles,
} from "lucide-react";

interface AutoResizeProps {
  minHeight: number;
  maxHeight?: number;
}

function useAutoResizeTextarea({ minHeight, maxHeight }: AutoResizeProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      if (reset) {
        textarea.style.height = `${minHeight}px`;
        return;
      }

      textarea.style.height = `${minHeight}px`;
      const newHeight = Math.max(
        minHeight,
        Math.min(textarea.scrollHeight, maxHeight ?? Infinity)
      );
      textarea.style.height = `${newHeight}px`;
    },
    [minHeight, maxHeight]
  );

  useEffect(() => {
    if (textareaRef.current) textareaRef.current.style.height = `${minHeight}px`;
  }, [minHeight]);

  return { textareaRef, adjustHeight };
}

interface NocturnChatWelcomeProps {
  onSend: (message: string, subject: string) => void;
  disabled?: boolean;
}

export default function NocturnChatWelcome({ onSend, disabled }: NocturnChatWelcomeProps) {
  const [message, setMessage] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Math");
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 48,
    maxHeight: 150,
  });

  const handleSubmit = () => {
    if (!message.trim() || disabled) return;
    onSend(message.trim(), selectedSubject);
    setMessage("");
    adjustHeight(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleQuickAction = (label: string, subject: string) => {
    onSend(label, subject);
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4">
      {/* Title */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs text-amber-300 font-medium">AI-Powered Study Assistant</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-300 bg-clip-text text-transparent">
          What would you like to study?
        </h1>
        <p className="mt-3 text-neutral-400 max-w-md mx-auto">
          Ask any homework question — I'll break it down step by step.
        </p>
      </div>

      {/* Input Box */}
      <div className="w-full max-w-2xl">
        <div className="relative bg-white/[0.03] backdrop-blur-md rounded-xl border border-white/10 hover:border-amber-500/20 transition-colors">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              adjustHeight();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question... e.g., 'Solve x² + 5x + 6 = 0'"
            disabled={disabled}
            className={cn(
              "w-full px-4 py-3 resize-none border-none",
              "bg-transparent text-white text-sm",
              "focus-visible:ring-0 focus-visible:ring-offset-0",
              "placeholder:text-neutral-500 min-h-[48px]"
            )}
            style={{ overflow: "hidden" }}
          />

          {/* Footer */}
          <div className="flex items-center justify-between p-3 pt-0">
            {/* Subject selector */}
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="text-xs bg-white/5 border border-white/10 text-neutral-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
            >
              <option value="Math">Math</option>
              <option value="Science">Science</option>
              <option value="English">English</option>
              <option value="History">History</option>
              <option value="Computer Science">CS</option>
              <option value="Languages">Languages</option>
            </select>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!message.trim() || disabled}
              className={cn(
                "flex items-center gap-1 px-3 py-2 rounded-lg transition-all",
                message.trim() && !disabled
                  ? "bg-amber-500 text-black hover:bg-amber-400"
                  : "bg-white/5 text-neutral-500 cursor-not-allowed"
              )}
            >
              <ArrowUpIcon className="w-4 h-4" />
              <span className="sr-only">Send</span>
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center justify-center flex-wrap gap-2 mt-6">
          <QuickAction icon={<Calculator className="w-4 h-4" />} label="Solve an equation" onClick={() => handleQuickAction("Help me solve a quadratic equation", "Math")} />
          <QuickAction icon={<FlaskConical className="w-4 h-4" />} label="Explain a concept" onClick={() => handleQuickAction("Explain the water cycle in detail", "Science")} />
          <QuickAction icon={<BookOpen className="w-4 h-4" />} label="Essay help" onClick={() => handleQuickAction("Help me write a thesis statement", "English")} />
          <QuickAction icon={<History className="w-4 h-4" />} label="History facts" onClick={() => handleQuickAction("What caused World War I?", "History")} />
          <QuickAction icon={<Code2 className="w-4 h-4" />} label="Debug code" onClick={() => handleQuickAction("Help me understand recursion", "Computer Science")} />
          <QuickAction icon={<Globe className="w-4 h-4" />} label="Translate text" onClick={() => handleQuickAction("How do I conjugate Spanish verbs?", "Languages")} />
        </div>
      </div>
    </div>
  );
}

interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

function QuickAction({ icon, label, onClick }: QuickActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-neutral-400 hover:text-amber-400 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all"
    >
      {icon}
      <span className="text-xs">{label}</span>
    </button>
  );
}
