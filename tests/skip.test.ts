import { InlineButton } from '@/content/button'
import { BUNDLED_SKILLS, buildUserPrompt } from '@/llm/prompt'
import { DEFAULT_SETTINGS, SettingsSchema } from '@/llm/types'
import { couldBeSkipPrefix, parseSkip } from '@/shared/messages'
import { type PostData, SKIP_REASONS } from '@/shared/types'
import { afterEach, describe, expect, it } from 'vitest'

const persona = {
  name: '',
  role: 'Designer',
  expertise: '',
  industry: '',
  voiceNotes: '',
  voiceSamples: '',
}

const post: PostData = {
  platform: 'linkedin',
  author: 'Ann',
  authorHeadline: 'PM',
  body: 'Comment YES and I will DM you the PDF',
  mediaType: 'text',
  hashtags: [],
  postType: 'unknown',
  isReply: false,
}

describe('skip reasons', () => {
  it('reads the reason the model gives, in any common format', () => {
    expect(parseSkip('SKIP: bait')).toBe('bait')
    expect(parseSkip('**SKIP: spam**')).toBe('spam')
    expect(parseSkip('skip - scam')).toBe('spam')
    expect(parseSkip('SKIP: sensitive')).toBe('sensitive')
    expect(parseSkip('SKIP: engagement bait')).toBe('bait')
    expect(parseSkip('SKIP')).toBe('other')
  })

  it('never mistakes a real comment for a skip', () => {
    expect(parseSkip('Skipping breakfast is overrated.')).toBeNull()
    expect(parseSkip('Skip the intro and read section 3, it is the best part.')).toBeNull()
    expect(parseSkip('')).toBeNull()
  })

  it('holds a streamed "SKIP: …" back until the reason arrives', () => {
    expect(couldBeSkipPrefix('SKIP:')).toBe(true)
    expect(couldBeSkipPrefix('SKIP: ba')).toBe(true)
    expect(couldBeSkipPrefix('Skipp')).toBe(false)
  })

  it('has a label and a why for every reason', () => {
    for (const r of Object.values(SKIP_REASONS)) {
      expect(r.label.length).toBeGreaterThan(0)
      expect(r.why.length).toBeGreaterThan(0)
    }
  })

  it('tells the model which reasons to use on each platform', () => {
    expect(BUNDLED_SKILLS.linkedin).toContain('SKIP: spam')
    expect(BUNDLED_SKILLS.linkedin).toContain('SKIP: bait')
    expect(BUNDLED_SKILLS.x).toContain('SKIP: sensitive')
  })
})

describe('turning skipping off', () => {
  it('is on by default and survives a bad stored value', () => {
    expect(DEFAULT_SETTINGS.skipLowValue).toBe(true)
    expect(SettingsSchema.parse({ skipLowValue: 'nope' }).skipLowValue).toBe(true)
    expect(SettingsSchema.parse({ skipLowValue: false }).skipLowValue).toBe(false)
  })

  it('adds nothing while skipping is allowed', () => {
    expect(buildUserPrompt(post, persona)).not.toContain('<skipping_off>')
  })

  it('tells the model to always write when skipping is off or after "Write anyway"', () => {
    const prompt = buildUserPrompt(post, persona, 'auto', { allowSkip: false })
    expect(prompt).toContain('<skipping_off>')
    expect(prompt).toContain('never answer SKIP')
    expect(prompt).toContain('never endorse, promote or join in')
  })
})

function makeBox(): HTMLDivElement {
  const box = document.createElement('div')
  box.contentEditable = 'true'
  box.getBoundingClientRect = () =>
    ({ left: 100, top: 200, right: 600, bottom: 240, width: 500, height: 40 }) as DOMRect
  document.body.appendChild(box)
  return box
}

function shadow(): ShadowRoot {
  const host = document.querySelector('[data-inlineai-host]') as HTMLElement
  return host.shadowRoot as ShadowRoot
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('skip notice on the pill', () => {
  it('shows the reason, explains why on hover, and offers "Write anyway"', () => {
    const button = new InlineButton()
    let anyway = 0
    button.onWriteAnyway(() => anyway++)
    button.attachTo(makeBox(), false)
    button.showSkip('bait')

    const tooltip = shadow().querySelector('.tooltip') as HTMLDivElement
    expect(tooltip.classList.contains('show')).toBe(true)
    const reason = tooltip.querySelector('.skip-reason') as HTMLElement
    expect(reason.firstElementChild?.textContent).toBe('Looks like engagement bait')
    expect(reason.querySelector('.skip-why')?.textContent).toContain('look automated')
    ;(tooltip.querySelector('.skip-anyway') as HTMLButtonElement).click()
    expect(anyway).toBe(1)
    expect(tooltip.classList.contains('show')).toBe(false)
    button.destroy()
  })

  it('goes back to a plain tooltip for errors', () => {
    const button = new InlineButton()
    button.attachTo(makeBox(), false)
    button.showSkip('spam')
    button.showError('Network error')
    const tooltip = shadow().querySelector('.tooltip') as HTMLDivElement
    expect(tooltip.textContent).toBe('Network error')
    expect(tooltip.classList.contains('interactive')).toBe(false)
    button.destroy()
  })
})

describe('hover hint', () => {
  it('uses Quip’s own hint above the pill, not the browser tooltip', async () => {
    const button = new InlineButton()
    button.configure({ angleMenu: true, chips: false })
    button.attachTo(makeBox(), false)
    const pill = shadow().querySelector('.pill') as HTMLButtonElement
    const more = shadow().querySelector('.more') as HTMLButtonElement
    expect(pill.hasAttribute('title')).toBe(false)
    expect(more.hasAttribute('title')).toBe(false)

    pill.dispatchEvent(new Event('mouseenter'))
    await new Promise((r) => setTimeout(r, 500))
    const hint = shadow().querySelector('.hint') as HTMLDivElement
    expect(hint.classList.contains('show')).toBe(true)
    // Just the shortcut: the pill's own label already says what it does.
    expect(hint.textContent).toBe('Alt+Shift+W')

    pill.dispatchEvent(new Event('mouseleave'))
    expect(hint.classList.contains('show')).toBe(false)
    button.destroy()
  })
})
