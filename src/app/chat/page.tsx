'use client';

import { lazy, Suspense } from 'react';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { PageTransition } from '@/components/ui/page-transition';
import { cn } from '@/lib/utils';

const ChatContainer = lazy(() => import('@/components/chat/chat-container'));

function ChatLoadingFallback() {
  return (
    <div className="flex h-full items-center justify-center bg-[#131318]">
      <div className="flex flex-col items-center gap-3">
        <div className={cn(
          'w-10 h-10 rounded-full border-2 border-amber-500/20 border-t-amber-500',
          'animate-spin'
        )} />
        <p className="text-sm text-gray-500">Loading chat...</p>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <PageTransition>
      <ErrorBoundary>
        <Suspense fallback={<ChatLoadingFallback />}>
          <ChatContainer />
        </Suspense>
      </ErrorBoundary>
    </PageTransition>
  );
}
