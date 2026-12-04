// Pure, dependency-free domain types.
// IMPORTANT: this file must never import zod or anything heavy — it is imported
// (type-only) by the content script, which has a tight bundle budget.

/** Canonical repo URL (used for footer links + OpenRouter attribution). */
export const REPO_URL = 'https://github.com/NishkarshG/Linkedin-extension-comments'

/** Sites the content script runs on. Each has its own DOM adapter and skill prompt. */
export type Platform = 'linkedin' | 'x'

/** What kind of comment Quip writes. `auto` lets the skill prompt pick the best fit. */
export type CommentAngle = 'auto' | 'insight' | 'question' | 'experience' | 'congrats'

/** How Quip shows up in a comment box (see the "How Quip appears" settings). */
export type EntryStyle = 'pill' | 'chips' | 'shortcut'

/**
 * What to do with words the user already typed in the box.
 * expand: treat them as notes and write the full comment around them.
 * polish: keep their comment and only improve the wording.
 */
export type DraftMode = 'expand' | 'polish'

/** Why Quip declined to write. `other` covers a bare SKIP (e.g. from a custom prompt). */
export type SkipReason = 'spam' | 'bait' | 'sensitive' | 'other'

/** What the user sees when Quip skips: a short label, and why it matters (on hover). */
export const SKIP_REASONS: Record<SkipReason, { label: string; why: string }> = {
  spam: {
    label: 'Looks like spam or a scam',
    why: 'Commenting would put your name under it.',
  },
  bait: {
    label: 'Looks like engagement bait',
    why: 'Commenting here can make your profile look automated.',
  },
  sensitive: {
    label: 'Sensitive topic',
    why: 'Almost any reply could read as opportunistic.',
  },
  other: {
    label: 'Not worth a comment',
    why: 'InlineAI found nothing genuine to add.',
  },
}

/** The user's own words, sent with a request. */
export interface UserDraft {
  text: string
  mode: DraftMode
}

/** The angles a user can pick, in menu order. Shared by the pill, the settings page and the prompt. */
export const COMMENT_ANGLES: ReadonlyArray<{
  id: Exclude<CommentAngle, 'auto'>
  label: string
  hint: string
}> = [
  { id: 'insight', label: 'Add insight', hint: 'A specific point that builds on the post' },
  { id: 'question', label: 'Ask a question', hint: 'Invite the author to go deeper' },
  { id: 'experience', label: 'Share experience', hint: 'A short story from your own work' },
  { id: 'congrats', label: 'Congratulate', hint: 'Warm, about something specific' },
]

export type ProviderId = 'openai' | 'anthropic' | 'google' | 'openrouter' | 'groq' | 'ollama'

export const PROVIDER_IDS: ProviderId[] = [
  'openai',
  'anthropic',
  'google',
  'openrouter',
  'groq',
  'ollama',
]

/** Heuristic classification of a post, refined by the model at write time. */
export type PostType =
  | 'achievement'
  | 'opinion'
  | 'question'
  | 'story'
  | 'news'
  | 'product_launch'
  | 'hiring'
  | 'personal'
  | 'tutorial'
  | 'meme'
  | 'unknown'

export const POST_TYPES: PostType[] = [
  'achievement',
  'opinion',
  'question',
  'story',
  'news',
  'product_launch',
  'hiring',
  'personal',
  'tutorial',
  'meme',
  'unknown',
]

export type MediaType = 'text' | 'article' | 'image' | 'video' | 'document' | 'repost' | 'unknown'

/** Sanitised post data extracted from the DOM. Never raw page HTML. */
export interface PostData {
  /** Where the post was read, which picks the skill prompt. */
  platform: Platform
  author: string
  authorHeadline: string
  body: string
  mediaType: MediaType
  hashtags: string[]
  postType: PostType
  /** True when commenting on a reply thread rather than the top-level post. */
  isReply: boolean
  /** When replying, the text of the comment being replied to (extra context). */
  repliedToText?: string
}

/** The commenter persona, supplied by the user in settings. All fields optional. */
export interface Persona {
  name: string
  role: string
  expertise: string
  industry: string
  voiceNotes: string
  /** A few of the user's own past comments, used only as a style reference. */
  voiceSamples: string
}

/** Stable error taxonomy surfaced to the user (mapped from provider failures). */
export type LlmErrorCode =
  | 'no_api_key'
  | 'no_permission'
  | 'invalid_key'
  | 'rate_limited'
  | 'server_error'
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'bad_response'
  | 'empty_output'
  | 'refused'
  | 'unknown'
