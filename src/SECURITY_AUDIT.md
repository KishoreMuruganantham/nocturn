# Nocturn Security Audit Report

**Date:** 2026-03-31  
**Auditor:** Security Sentinel (automated)  
**Scope:** All 33 `.ts` and `.tsx` files under `src/`

---

## Files Checked (33 total)

### Lib
- `src/lib/crypto.ts`
- `src/lib/rate-limit.ts`
- `src/lib/sanitize.ts`
- `src/lib/utils.ts`

### Store
- `src/store/chat-store.ts`
- `src/store/progress-store.ts`
- `src/store/index.ts`

### Types
- `src/types/index.ts`

### App Pages/Layouts
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/chat/layout.tsx`
- `src/app/chat/page.tsx`
- `src/app/dashboard/layout.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/subjects/layout.tsx`
- `src/app/subjects/page.tsx`

### Components - Chat
- `src/components/chat/chat-container.tsx`
- `src/components/chat/chat-input.tsx`
- `src/components/chat/message-bubble.tsx`
- `src/components/chat/step-display.tsx`

### Components - Landing
- `src/components/landing/features.tsx`
- `src/components/landing/footer.tsx`
- `src/components/landing/hero.tsx`
- `src/components/landing/how-it-works.tsx`

### Components - Layout
- `src/components/layout/header.tsx`
- `src/components/layout/mobile-nav.tsx`
- `src/components/layout/sidebar.tsx`

### Components - UI
- `src/components/ui/badge.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/error-boundary.tsx`
- `src/components/ui/input.tsx`
- `src/components/ui/loading.tsx`

---

## Issues Found and Fixed

### CRITICAL-01: Unencrypted localStorage in progress-store.ts [FIXED]
- **File:** `src/store/progress-store.ts`
- **Lines:** 41, 69, 98, 120, 173-175
- **Description:** `progress-store.ts` used raw `localStorage.getItem/setItem` for all progress data (study streaks, question counts, weak areas) while `chat-store.ts` correctly used `secureStorage` (AES-GCM encrypted). User study behavior data was stored in plaintext.
- **Fix:** Replaced all `localStorage` calls with `secureStorage` from `crypto.ts`. Updated function signatures to async where needed.

### CRITICAL-02: CSP allowed 'unsafe-eval' [FIXED]
- **File:** `src/app/layout.tsx`, line 43
- **Description:** The Content-Security-Policy meta tag included `'unsafe-eval'` in `script-src`, which allows `eval()`, `Function()`, `setTimeout(string)`, and similar attack vectors, largely defeating CSP protections against XSS.
- **Fix:** Removed `'unsafe-eval'` from CSP. Added `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, and `frame-ancestors 'none'` for defense-in-depth.

### CRITICAL-03: Rate limiting not enforced at handler level [FIXED]
- **File:** `src/components/chat/chat-container.tsx`, lines 135-155
- **Description:** The `handleSend` callback in `ChatContainer` accepted messages without calling `checkRateLimit()` or `recordMessage()` from `rate-limit.ts`. The rate-limit module existed but was unused. The UI-only rate limiting in `chat-input.tsx` could be bypassed by calling `onSend` directly via React DevTools.
- **Fix:** Added `checkRateLimit()` and `recordMessage()` calls in `handleSend`. Also added `sanitizeInput()` to enforce the 2000-char server-side limit.

### CRITICAL-04: KaTeX fallback XSS vector in step-display.tsx [FIXED]
- **File:** `src/components/chat/step-display.tsx`, line 23
- **Description:** The KaTeX error fallback constructed HTML via template literal: `` `<code>${formula}</code>` `` where `formula` could contain user-controlled content. Although the result was later passed through `sanitizeHTML()`, the intermediate HTML construction from raw user input is a dangerous pattern.
- **Fix:** Applied `sanitizeText()` to escape the formula before embedding in the HTML string.

---

## Issues Found and Fixed (WARNING)

### WARNING-01: sanitizeInput() limit mismatch [FIXED]
- **File:** `src/lib/sanitize.ts`, line 82
- **Description:** `sanitizeInput()` truncated at 5000 chars while the documented and UI-enforced limit is 2000 chars. An attacker bypassing the UI could send messages up to 5000 chars.
- **Fix:** Changed default to 2000 to match `MAX_CHAR_LENGTH` in `rate-limit.ts`.

### WARNING-02: No shape validation on deserialized JSON [FIXED]
- **Files:** `src/store/chat-store.ts` line 46, `src/store/progress-store.ts` line 70
- **Description:** Both stores parsed localStorage data with `JSON.parse(raw) as T` without validating the shape. A tampered localStorage value could inject unexpected properties or types, potentially causing runtime errors or logic bugs.
- **Fix:** Added structural validation before accepting deserialized data in both stores.

---

## Issues Noted (INFO - No Fix Needed)

### INFO-01: dangerouslySetInnerHTML used correctly
- **File:** `src/components/chat/step-display.tsx`, line 31
- **Status:** PASS - Content is sanitized via `sanitizeHTML()` from DOMPurify before rendering.

### INFO-02: XSS via user content rendering
- **File:** `src/components/chat/message-bubble.tsx`, line 38
- **Status:** PASS - All message content is sanitized via `sanitizeHTML()` before being passed to both the user text paragraph and the ReactMarkdown component.

### INFO-03: No eval(), Function(), document.write() usage
- **Status:** PASS - No instances found anywhere in the codebase.

### INFO-04: No Object.assign with user data
- **Status:** PASS - No `Object.assign` calls found. Spread operators are used only on typed internal state objects.

### INFO-05: No external API calls
- **Status:** PASS - No `fetch()`, `axios`, `process.env`, or API URL references found. The app is fully offline as advertised.

### INFO-06: DOMPurify properly configured
- **File:** `src/lib/sanitize.ts`
- **Status:** PASS - Allowlists for tags and attributes are restrictive. `ALLOW_DATA_ATTR: false` is set. MathML tags are permitted for KaTeX rendering.

### INFO-07: Crypto implementation
- **File:** `src/lib/crypto.ts`
- **Status:** PASS - Uses AES-GCM with 256-bit keys, random 12-byte IVs per encryption, Web Crypto API. Keys stored as JWK in localStorage (acceptable for client-only app).

### INFO-08: Chat input validation
- **File:** `src/components/chat/chat-input.tsx`
- **Status:** PASS - 2000-char limit enforced at UI level with `maxLength={MAX_CHARS + 100}` on textarea and visual counter. Now also enforced at handler level.

### INFO-09: CSP 'unsafe-inline' for script-src
- **Status:** NOTED - `'unsafe-inline'` is still present for scripts, which is required by Next.js for inline scripts. This is a known trade-off. Consider using nonces in production via Next.js CSP headers.

### INFO-10: Dependencies
- **Status:** PASS - No known vulnerable patterns detected. DOMPurify 3.3.3 is current. No prototype-polluting libraries identified.

---

## Summary

| Severity | Found | Fixed |
|----------|-------|-------|
| CRITICAL | 4     | 4     |
| WARNING  | 2     | 2     |
| INFO     | 10    | N/A   |

## Overall Security Score: 7.5 / 10

**Before fixes:** ~5.5/10 (unencrypted storage, unused rate limiting, unsafe-eval in CSP)  
**After fixes:** 7.5/10

### Remaining Recommendations
1. **CSP nonces** - Replace `'unsafe-inline'` with nonce-based CSP via Next.js middleware headers for production
2. **Subresource Integrity** - Add SRI hashes for any CDN-loaded resources if added in future
3. **Input sanitization library** - Consider `zod` for runtime validation of deserialized data shapes instead of manual checks
4. **Session limits** - Add a cap on total stored sessions to prevent localStorage DoS (currently unbounded)
5. **Error message exposure** - `error-boundary.tsx` line 62 displays `error.message` to users; in production, consider generic messages only
