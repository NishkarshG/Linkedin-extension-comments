// Typed message protocol between content script, background worker, and popup.
// Pure types + constants only (imported type-only by the content script).

import type { CommentAngle, LlmErrorCode, PostData, SkipReason, UserDraft } from './types'

/** Long-lived port name used to stream a generated comment back to the content script. */
export const GENERATE_PORT = 'inlineai:generate'

/** Sentinel the model may return for low-value posts (see linkedin-skill.md §9). */
export const SKIP_TOKEN = 'SKIP'

/** Letters only, upper cased: "Skip." and "**SKIP**" both normalise to "SKIP". */
function lettersOnly(text: string): string {
  return text.replace(/[^a-z]/gi, '').toUpperCase()
}

/** A skip answer is "SKIP" plus at most a short reason, e.g. "SKIP: bait". */
const SKIP_MAX_CHARS = 32
const SKIP_PATTERN = /^[^a-z]*skip\b[^a-z]*(?:([a-z]+(?:\s+[a-z]+)?)[^a-z]*)?$/i

/**
 * The reason when the model's whole answer is the SKIP sentinel, otherwise
 * null. Tolerates case, punctuation and markdown: "**SKIP: bait**" is "bait".
 */
export function parseSkip(text: string): SkipReason | null {
  const trimmed = text.trim()
  if (trimmed.length === 0 || trimmed.length > SKIP_MAX_CHARS) return null
  const match = SKIP_PATTERN.exec(trimmed)
  if (!match) return null
  const words = (match[1] ?? '').toLowerCase()
  if (/spam|scam/.test(words)) return 'spam'
  if (/bait|farm/.test(words)) return 'bait'
  if (/sensitive/.test(words)) return 'sensitive'
  return 'other'
}

/** True when the model's whole answer is the SKIP sentinel (tolerating punctuation/case). */
export function isSkipResponse(text: string): boolean {
  return parseSkip(text) !== null
}

/**
 * True while a streamed prefix could still turn out to be the SKIP sentinel,
 * so the worker holds it back instead of flashing "SKIP" into the comment box.
 */
export function couldBeSkipPrefix(text: string): boolean {
  const trimmed = text.trim()
  if (trimmed.length > SKIP_MAX_CHARS) return false
  const letters = lettersOnly(trimmed)
  if (SKIP_TOKEN.startsWith(letters)) return true
  // "SKIP: ba…" may still be a reason; "Skipping…" is an ordinary comment.
  return letters.startsWith(SKIP_TOKEN) && /^[^a-z]*skip\b/i.test(trimmed)
}

/** Messages the content script sends over the generate port. */
export type GeneratePortRequest =
  | {
      type: 'start'
      post: PostData
      /** The angle the user picked; omitted means the default angle from settings. */
      angle?: CommentAngle
      /** Words the user typed in the box, to expand or polish instead of writing from scratch. */
      draft?: UserDraft
      /** "Write anyway": the user overrode a skip, so the model must write. */
      noSkip?: boolean
    }
  | { type: 'abort' }

/** Messages the background worker streams back over the generate port. */
export type GeneratePortResponse =
  | { type: 'chunk'; delta: string }
  | { type: 'done'; text: string; truncated: boolean }
  | { type: 'skip'; reason: SkipReason }
  | { type: 'error'; code: LlmErrorCode; message: string }

/** One-shot runtime messages (chrome.runtime.sendMessage). */
/** `page` opens a settings page directly, for example "ai" when the API key is missing. */
export type RuntimeMessage = { type: 'OPEN_SETTINGS'; page?: 'ai' } | { type: 'PING' }

export type RuntimeResponse = { ok: true } | { ok: false; error: string }
