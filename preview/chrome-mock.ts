// Fake `chrome.*` APIs so the real popup, options page and content script can
// run on a normal web page (the local design preview). Never shipped: the
// extension build doesn't include anything from /preview.
//
// - chrome.storage.local  -> backed by localStorage, shared across preview pages
// - chrome.runtime.connect -> fake port that streams a canned sample comment
// - chrome.runtime.openOptionsPage -> opens the preview options page

type Listener = (
  changes: Record<string, { oldValue?: unknown; newValue?: unknown }>,
  area: string,
) => void

const PREFIX = 'inlineai-preview:'
const listeners = new Set<Listener>()

function readAll(): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(PREFIX))
        out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k) ?? 'null')
    }
  } catch {
    /* storage unavailable */
  }
  return out
}

/** The stored settings, for the few mock behaviours that follow them. */
function readMockSettings(): Record<string, unknown> {
  const raw = readAll()['inlineai:settings']
  return raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
}

function emit(changes: Record<string, { oldValue?: unknown; newValue?: unknown }>): void {
  for (const l of listeners) l(changes, 'local')
}

// Other preview pages (popup iframe vs. feed) see each other's changes.
window.addEventListener('storage', (e) => {
  if (!e.key?.startsWith(PREFIX)) return
  emit({
    [e.key.slice(PREFIX.length)]: {
      oldValue: e.oldValue ? JSON.parse(e.oldValue) : undefined,
      newValue: e.newValue ? JSON.parse(e.newValue) : undefined,
    },
  })
})

const local = {
  async get(keys?: string | string[] | null) {
    const all = readAll()
    if (keys == null) return all
    const list = Array.isArray(keys) ? keys : [keys]
    return Object.fromEntries(list.filter((k) => k in all).map((k) => [k, all[k]]))
  },
  async set(items: Record<string, unknown>) {
    const changes: Record<string, { oldValue?: unknown; newValue?: unknown }> = {}
    const all = readAll()
    for (const [k, v] of Object.entries(items)) {
      localStorage.setItem(PREFIX + k, JSON.stringify(v))
      changes[k] = { oldValue: all[k], newValue: v }
    }
    emit(changes)
  },
  async remove(keys: string | string[]) {
    const all = readAll()
    const changes: Record<string, { oldValue?: unknown; newValue?: unknown }> = {}
    for (const k of Array.isArray(keys) ? keys : [keys]) {
      localStorage.removeItem(PREFIX + k)
      changes[k] = { oldValue: all[k], newValue: undefined }
    }
    emit(changes)
  },
}

/**
 * A stand-in for the model when the user typed notes: keeps their point and
 * wraps it in a fuller comment (expand) or just tidies it (polish).
 */
function mockFromDraft(notes: string, mode: string): string {
  const clean = notes.trim().replace(/\s+/g, ' ')
  const sentence = clean.charAt(0).toUpperCase() + clean.slice(1).replace(/[.!?]*$/, '.')
  if (mode === 'polish') return sentence
  return `${sentence} That is the part most teams skip, and it usually decides whether the rest works. Curious if you saw the same.`
}

/** Sample replies per site and angle ("auto" is a plain click with the default angle). */
const SAMPLE_REPLIES: Record<string, Record<string, string>> = {
  linkedin: {
    auto: "The part about shipping the ugly v1 first hits home. We sat on our onboarding redesign for two months polishing edge cases, then learned in week one that users never even reached them. Curious how you decide when 'good enough' is actually good enough?",
    insight:
      'The 60% drop is the real lesson here: polish follows evidence, not intuition. A grey-box v1 is the cheapest instrument you can build for finding where users actually stall.',
    question:
      'How did you pick which screen to fix first once you saw the 60% drop? Was it the numbers alone, or did you also sit in on a few sessions?',
    experience:
      'Same lesson here. We spent six weeks on dashboard animations nobody saw past day two. The change that moved retention was a one-line empty state.',
    congrats:
      'Congrats on shipping it, Priya. It takes nerve to put the grey-box version in front of real users, and that 60% finding clearly paid for it.',
  },
  x: {
    auto: 'the "one assumption that turned out wrong" section is the only part anyone rereads 6 months later. we started putting it at the top',
    insight:
      'the assumption that turned out wrong is the only line that transfers to the next incident. everything else is a timeline',
    question:
      'do you keep the exact query in the doc itself or link to it? links rot fast in our setup',
    experience:
      'we started recording the dashboards we wished existed during incidents. half of them got built within a month',
    congrats: 'this thread is the postmortem template I wish we had two years ago. great writeup',
  },
}

/** Which sample site this page pretends to be (set by the preview page). */
function previewPlatform(): string {
  return (window as unknown as { __INLINEAI_PREVIEW_HOST__?: string }).__INLINEAI_PREVIEW_HOST__ ===
    'x.com'
    ? 'x'
    : 'linkedin'
}

function fakePort() {
  const msgListeners = new Set<(m: unknown) => void>()
  const discListeners = new Set<() => void>()
  let timer: number | null = null
  const send = (m: unknown) => {
    for (const l of msgListeners) l(m)
  }
  return {
    name: 'inlineai:generate',
    onMessage: {
      addListener: (l: (m: unknown) => void) => msgListeners.add(l),
      removeListener: (l: (m: unknown) => void) => msgListeners.delete(l),
    },
    // Like Chrome, a port's own disconnect() never fires its own onDisconnect.
    onDisconnect: {
      addListener: (l: () => void) => discListeners.add(l),
      removeListener: (l: () => void) => discListeners.delete(l),
    },
    postMessage(msg: { type: string }) {
      if (msg.type === 'abort') {
        if (timer) clearInterval(timer)
        return
      }
      if (msg.type !== 'start') return
      console.log('[preview] generate request', msg)
      ;(window as unknown as { __lastAngle?: string }).__lastAngle =
        (msg as { angle?: string }).angle ?? 'default'
      const mode = new URLSearchParams(location.search).get('mode')
      if (mode === 'error') {
        setTimeout(
          () =>
            send({
              type: 'error',
              code: 'network',
              message: 'The AI provider timed out. Try again.',
            }),
          1200,
        )
        return
      }
      const noSkip = (msg as { noSkip?: boolean }).noSkip === true
      ;(window as unknown as { __lastNoSkip?: boolean }).__lastNoSkip = noSkip
      if (mode === 'skip' && !noSkip && readMockSettings().skipLowValue !== false) {
        // ?mode=skip&reason=spam|bait|sensitive previews each reason (default bait).
        const reason = new URLSearchParams(location.search).get('reason') ?? 'bait'
        setTimeout(() => send({ type: 'skip', reason }), 1200)
        return
      }
      // Simulate a short "thinking" delay, then stream word by word.
      const angle = (msg as { angle?: string }).angle ?? 'auto'
      const site = SAMPLE_REPLIES[previewPlatform()]
      const draft = (msg as { draft?: { text: string; mode: string } }).draft
      ;(window as unknown as { __lastDraft?: unknown }).__lastDraft = draft ?? null
      const text = draft ? mockFromDraft(draft.text, draft.mode) : (site[angle] ?? site.auto)
      const words = text.split(/(\s+)/)
      let i = 0
      setTimeout(() => {
        timer = window.setInterval(() => {
          if (i >= words.length) {
            if (timer) clearInterval(timer)
            send({ type: 'done', text, truncated: false })
            return
          }
          send({ type: 'chunk', delta: words[i++] })
        }, 45)
      }, 900)
    },
    disconnect() {
      if (timer) clearInterval(timer)
    },
  }
}

type PermListener = () => void
const permListeners = { added: new Set<PermListener>(), removed: new Set<PermListener>() }

const chromeMock = {
  storage: {
    local,
    onChanged: {
      addListener: (l: Listener) => listeners.add(l),
      removeListener: (l: Listener) => listeners.delete(l),
    },
  },
  // The preview pretends every provider host is already allowed.
  permissions: {
    contains: async () => true,
    request: async () => true,
    onAdded: {
      addListener: (l: PermListener) => permListeners.added.add(l),
      removeListener: (l: PermListener) => permListeners.added.delete(l),
    },
    onRemoved: {
      addListener: (l: PermListener) => permListeners.removed.add(l),
      removeListener: (l: PermListener) => permListeners.removed.delete(l),
    },
  },
  runtime: {
    id: 'preview',
    connect: () => fakePort(),
    sendMessage: async (msg: unknown) => {
      console.log('[preview] runtime.sendMessage', msg)
      return { ok: true }
    },
    openOptionsPage: () => window.open('/options.html', '_blank'),
    getURL: (p: string) => `/${p.replace(/^\//, '')}`,
  },
}
;(globalThis as unknown as { chrome: unknown }).chrome = chromeMock
