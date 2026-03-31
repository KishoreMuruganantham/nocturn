const MAX_CHAR_LENGTH = 2000;
const MIN_INTERVAL_MS = 1000;

interface RateLimitState {
  lastMessageTime: number;
}

const state: RateLimitState = {
  lastMessageTime: 0,
};

export interface RateLimitResult {
  allowed: boolean;
  reason?: string;
  retryAfterMs?: number;
}

export function checkRateLimit(message: string): RateLimitResult {
  const now = Date.now();
  const elapsed = now - state.lastMessageTime;

  if (elapsed < MIN_INTERVAL_MS) {
    return {
      allowed: false,
      reason: "Please wait a moment before sending another message.",
      retryAfterMs: MIN_INTERVAL_MS - elapsed,
    };
  }

  if (message.length > MAX_CHAR_LENGTH) {
    return {
      allowed: false,
      reason: `Message exceeds the ${MAX_CHAR_LENGTH} character limit. Current length: ${message.length}.`,
    };
  }

  return { allowed: true };
}

export function recordMessage(): void {
  state.lastMessageTime = Date.now();
}

export function resetRateLimit(): void {
  state.lastMessageTime = 0;
}

export { MAX_CHAR_LENGTH, MIN_INTERVAL_MS };
