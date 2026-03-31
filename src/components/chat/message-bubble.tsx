'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import type { Message, Step } from '@/types';
import { cn } from '@/lib/utils';
import sanitizeHTML from '@/lib/sanitize';
import StepDisplay from './step-display';
import 'katex/dist/katex.min.css';

interface MessageBubbleProps {
  message: Message;
  isTyping?: boolean;
  steps?: Step[];
}

/* Premium typing indicator with staggered pulse */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block h-2 w-2 rounded-full bg-[#FFC174]"
          animate={{
            y: [0, -6, 0],
            opacity: [0.4, 1, 0.4],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

/* Entrance animation variants */
const bubbleVariants = {
  hidden: (isUser: boolean) => ({
    opacity: 0,
    y: 12,
    x: isUser ? 16 : -16,
    scale: 0.95,
  }),
  visible: {
    opacity: 1,
    y: 0,
    x: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 360,
      damping: 28,
      mass: 0.8,
    },
  },
};

export default function MessageBubble({ message, isTyping, steps }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const sanitizedContent = useMemo(() => sanitizeHTML(message.content), [message.content]);

  if (isTyping) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex justify-start mb-4"
      >
        <div
          className={cn(
            'max-w-[85%] md:max-w-[70%] rounded-2xl rounded-tl-none',
            'glass-panel border border-[#534434]/20',
            'shadow-2xl'
          )}
        >
          <TypingIndicator />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      custom={isUser}
      variants={bubbleVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'flex mb-4',
        isUser ? 'justify-end' : 'justify-start'
      )}
      role="article"
      aria-label={`${message.role} message`}
    >
      <div
        className={cn(
          'max-w-[85%] md:max-w-[70%] transition-shadow duration-300',
          isUser
            ? 'bg-gradient-to-br from-amber-500 to-[#ffb95f] rounded-2xl rounded-tr-none shadow-xl shadow-amber-500/10 p-5'
            : 'glass-panel rounded-2xl rounded-tl-none shadow-2xl p-5 md:p-8 border border-[#534434]/20'
        )}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-[#472a00]">
            {sanitizedContent}
          </p>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none prose-headings:text-[#FFC174] prose-a:text-[#FFC174] prose-strong:text-[#e4e1e9] prose-code:text-[#FFC174] prose-code:bg-black/30 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-[#0e0e13] prose-pre:border prose-pre:border-[#534434]/20">
            <ReactMarkdown
              remarkPlugins={[remarkMath]}
              rehypePlugins={[rehypeKatex]}
              components={{
                pre({ children, ...props }) {
                  return (
                    <pre
                      {...props}
                      className="overflow-x-auto rounded-lg p-3 text-sm"
                    >
                      {children}
                    </pre>
                  );
                },
                code({ children, className, ...props }) {
                  const isBlock = className?.includes('language-');
                  if (isBlock) {
                    return (
                      <code className={cn(className, 'text-sm')} {...props}>
                        {children}
                      </code>
                    );
                  }
                  return (
                    <code
                      className="bg-black/30 px-1.5 py-0.5 rounded text-[#FFC174] text-sm"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                a({ children, href, ...props }) {
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FFC174] underline hover:text-amber-300"
                      {...props}
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {sanitizedContent}
            </ReactMarkdown>
          </div>
        )}

        {steps && steps.length > 0 && !isUser && (
          <div className="mt-3 pt-3 border-t border-[#534434]/20">
            <StepDisplay steps={steps} />
          </div>
        )}

        <time
          className={cn(
            'block text-[10px] mt-2',
            isUser ? 'text-[#472a00]/60' : 'text-[#a3a3a3]/60'
          )}
          dateTime={new Date(message.timestamp).toISOString()}
        >
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>
      </div>
    </motion.div>
  );
}
