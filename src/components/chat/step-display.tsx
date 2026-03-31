'use client';

import { useState, useCallback } from 'react';
import type { Step } from '@/types';
import { cn } from '@/lib/utils';
import sanitizeHTML, { sanitizeText } from '@/lib/sanitize';
import 'katex/dist/katex.min.css';

interface StepDisplayProps {
  steps: Step[];
  className?: string;
}

function KaTeXFormula({ formula }: { formula: string }) {
  const [html, setHtml] = useState<string>('');

  // Render KaTeX on mount
  if (typeof window !== 'undefined' && !html) {
    import('katex').then((katex) => {
      try {
        setHtml(katex.default.renderToString(formula, { throwOnError: false }));
      } catch {
        setHtml(`<code>${sanitizeText(formula)}</code>`);
      }
    });
  }

  return (
    <span
      className="inline-block my-1"
      dangerouslySetInnerHTML={{ __html: sanitizeHTML(html) }}
      aria-label={`Formula: ${formula}`}
    />
  );
}

export default function StepDisplay({ steps, className }: StepDisplayProps) {
  const [revealedCount, setRevealedCount] = useState(1);
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set([1]));

  const revealNextStep = useCallback(() => {
    setRevealedCount((prev) => {
      const next = Math.min(prev + 1, steps.length);
      setExpandedSteps((es) => new Set([...es, next]));
      return next;
    });
  }, [steps.length]);

  const toggleStep = useCallback((stepNumber: number) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepNumber)) {
        next.delete(stepNumber);
      } else {
        next.add(stepNumber);
      }
      return next;
    });
  }, []);

  if (steps.length === 0) return null;

  return (
    <div className={cn('space-y-3', className)} role="list" aria-label="Step-by-step solution">
      {steps.slice(0, revealedCount).map((step) => {
        const isExpanded = expandedSteps.has(step.number);
        return (
          <div
            key={step.number}
            role="listitem"
            className={cn(
              'rounded-xl border border-amber-500/10 bg-amber-500/5 overflow-hidden',
              'transition-all duration-300'
            )}
          >
            <button
              type="button"
              onClick={() => toggleStep(step.number)}
              className={cn(
                'flex w-full items-center gap-3 px-4 py-3 text-left',
                'hover:bg-amber-500/10 transition-colors'
              )}
              aria-expanded={isExpanded}
              aria-controls={`step-content-${step.number}`}
            >
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                  'bg-amber-500 text-black text-sm font-bold'
                )}
              >
                {step.number}
              </span>
              <span className="font-medium text-amber-100 text-sm flex-1">
                {step.title}
              </span>
              <svg
                className={cn(
                  'h-4 w-4 text-amber-400 transition-transform duration-200',
                  isExpanded && 'rotate-180'
                )}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isExpanded && (
              <div
                id={`step-content-${step.number}`}
                className="px-4 pb-4 pl-14 space-y-2"
              >
                <p className="text-sm text-gray-300 leading-relaxed">
                  {step.explanation}
                </p>
                {step.formula && (
                  <div className="bg-[#131318]/60 rounded-lg px-3 py-2 overflow-x-auto">
                    <KaTeXFormula formula={step.formula} />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {revealedCount < steps.length && (
        <button
          type="button"
          onClick={revealNextStep}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 rounded-xl',
            'bg-amber-500/10 border border-amber-500/20',
            'text-amber-400 text-sm font-medium',
            'hover:bg-amber-500/20 transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500'
          )}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Show hint (Step {revealedCount + 1} of {steps.length})
        </button>
      )}
    </div>
  );
}
