import { getProvider } from '@/llm/factory'
import { hasHostAccess, providerHost } from '@/llm/permissions'
import { buildUserPrompt, resolveSystemPrompt } from '@/llm/prompt'
import { LlmError, PROVIDERS } from '@/llm/types'
import {
  GENERATE_PORT,
  type GeneratePortRequest,
  type GeneratePortResponse,
  type RuntimeMessage,
  type RuntimeResponse,
  couldBeSkipPrefix,
  parseSkip,
} from '@/shared/messages'
import { personaWithStyle, tokensForWordLimit } from '@/shared/styles'
import type { CommentAngle, PostData, UserDraft } from '@/shared/types'
import { getSettings } from '@/storage/storage'

/** A request that has not finished after this long is cancelled with a clear error. */
export const GENERATION_TIMEOUT_MS = 60_000

// ---------------------------------------------------------------------------
// Generation: content script connects a port, we stream the comment back.
// Cross-origin provider fetches run here (the service worker has host
// permissions), which also keeps zod + the skill out of the content bundle.
// ---------------------------------------------------------------------------

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== GENERATE_PORT) return
  // Only our own content scripts (running in a tab) may start generations.
  if (port.sender?.id !== chrome.runtime.id) {
    port.disconnect()
    return
  }

  const controller = new AbortController()
  let started = false

  const send = (msg: GeneratePortResponse): void => {
    try {
      port.postMessage(msg)
    } catch {
      /* port closed */
    }
  }

  port.onMessage.addListener((raw: unknown) => {
    const msg = raw as GeneratePortRequest
    if (msg.type === 'abort') {
      controller.abort()
      return
    }
    if (msg.type === 'start') {
      if (started) return
      started = true
      void runGeneration(msg.post, msg.angle, msg.draft, msg.noSkip === true, controller, send)
    }
  })

  port.onDisconnect.addListener(() => controller.abort())
})

async function runGeneration(
  post: PostData,
  angle: CommentAngle | undefined,
  draft: UserDraft | undefined,
  noSkip: boolean,
  controller: AbortController,
  send: (msg: GeneratePortResponse) => void,
): Promise<void> {
  const signal = controller.signal
  const settings = await getSettings()
  const meta = PROVIDERS[settings.providerId]

  if (meta.requiresKey && settings.apiKey.trim().length === 0) {
    send({ type: 'error', code: 'no_api_key', message: 'Add your API key in InlineAI settings.' })
    return
  }

  if (!(await hasHostAccess(settings))) {
    send({
      type: 'error',
      code: 'no_permission',
      message: `Allow InlineAI to reach ${providerHost(settings)} in settings.`,
    })
    return
  }

  const systemPrompt = resolveSystemPrompt(settings, post.platform)
  const { persona, style } = personaWithStyle(settings)
  const allowSkip = settings.skipLowValue && !noSkip
  const userPrompt = buildUserPrompt(post, persona, angle ?? settings.defaultAngle, {
    wordLimit: settings.wordLimit,
    samplesAreExamples: style.samplesAreExamples,
    draft,
    allowSkip,
  })

  // SKIP guard: hold output until we know the model isn't returning the SKIP
  // sentinel, so we never flash "SKIP" into the comment box.
  let acc = ''
  let forwarded = 0
  let gateOpen = false

  const onToken = settings.streaming
    ? (delta: string): void => {
        acc += delta
        if (!gateOpen) {
          if (couldBeSkipPrefix(acc)) return
          gateOpen = true
        }
        if (acc.length > forwarded) {
          send({ type: 'chunk', delta: acc.slice(forwarded) })
          forwarded = acc.length
        }
      }
    : undefined

  const timer = setTimeout(
    () => controller.abort(new DOMException('Generation timed out', 'TimeoutError')),
    GENERATION_TIMEOUT_MS,
  )

  try {
    // A high word limit needs more room than the default token cap.
    const maxOutputTokens =
      settings.wordLimit > 0
        ? Math.max(settings.maxOutputTokens, tokensForWordLimit(settings.wordLimit))
        : settings.maxOutputTokens
    const provider = getProvider(settings, { onToken, maxOutputTokens })
    const { text, truncated } = await provider.generateComment({
      systemPrompt,
      userPrompt,
      signal,
    })

    const skipReason = parseSkip(text)
    if (skipReason) {
      if (!allowSkip) {
        // The user asked for a comment anyway and the model still declined.
        send({
          type: 'error',
          code: 'refused',
          message: 'The model would not write a comment for this post. Try an angle from the menu.',
        })
        return
      }
      send({ type: 'skip', reason: skipReason })
      return
    }
    if (text.length === 0) {
      send({
        type: 'error',
        code: 'empty_output',
        message: truncated
          ? 'The model used its whole output budget before writing. Raise "Max output length" in settings.'
          : 'The model returned an empty comment. Try again or pick another model.',
      })
      return
    }
    send({ type: 'done', text, truncated })
  } catch (err) {
    const timedOut = signal.reason instanceof DOMException && signal.reason.name === 'TimeoutError'
    if (timedOut) {
      send({
        type: 'error',
        code: 'timeout',
        message: `${meta.displayName} took too long to respond. Try again.`,
      })
      return
    }
    if (signal.aborted) return
    if (err instanceof LlmError) {
      if (err.code === 'aborted') return
      send({ type: 'error', code: err.code, message: err.message })
    } else {
      send({ type: 'error', code: 'unknown', message: 'Something went wrong. Try again.' })
    }
  } finally {
    clearTimeout(timer)
  }
}

/** Must match OPEN_PAGE_KEY in src/options/useSettingsPage.ts. */
const SETTINGS_PAGE_KEY = 'inlineai:settingsPage'

// ---------------------------------------------------------------------------
// One-shot runtime messages
// ---------------------------------------------------------------------------

chrome.runtime.onMessage.addListener(
  (raw: unknown, sender, sendResponse: (r: RuntimeResponse) => void) => {
    if (sender.id !== chrome.runtime.id) return false
    const msg = raw as RuntimeMessage
    if (msg.type === 'OPEN_SETTINGS') {
      // The settings page reads this once and jumps to that page (useSettingsPage).
      const handoff = msg.page
        ? chrome.storage.session.set({ [SETTINGS_PAGE_KEY]: msg.page }).catch(() => {})
        : Promise.resolve()
      void handoff.then(() => chrome.runtime.openOptionsPage())
      sendResponse({ ok: true })
      return false
    }
    if (msg.type === 'PING') {
      sendResponse({ ok: true })
      return false
    }
    return false
  },
)

// ---------------------------------------------------------------------------
// First-run onboarding: open the settings/options tab on install.
// ---------------------------------------------------------------------------

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    void chrome.runtime.openOptionsPage()
  }
})
