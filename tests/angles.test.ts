import { InlineButton } from '@/content/button'
import { buildUserPrompt } from '@/llm/prompt'
import { DEFAULT_SETTINGS, SettingsSchema } from '@/llm/types'
import type { PostData } from '@/shared/types'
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
  body: 'We shipped the ugly v1 first.',
  mediaType: 'text',
  hashtags: [],
  postType: 'unknown',
  isReply: false,
}

describe('comment angles in the prompt', () => {
  it('adds nothing for the default "best fit" angle', () => {
    expect(buildUserPrompt(post, persona)).not.toContain('<requested_angle')
    expect(buildUserPrompt(post, persona, 'auto')).not.toContain('<requested_angle')
  })

  it('asks for the picked angle and rules out SKIP', () => {
    const prompt = buildUserPrompt(post, persona, 'question')
    expect(prompt).toContain('<requested_angle name="Ask a question">')
    expect(prompt).toContain('do not answer SKIP')
    // The angle comes after the untrusted post, outside it.
    expect(prompt.indexOf('<requested_angle')).toBeGreaterThan(prompt.indexOf('</post>'))
  })

  it('says reply rather than comment on X', () => {
    const prompt = buildUserPrompt({ ...post, platform: 'x' }, persona, 'congrats')
    expect(prompt).toContain('always write the reply')
  })
})

describe('"How Quip appears" settings', () => {
  it('defaults to the pill with the angle arrow and best-fit angle', () => {
    expect(DEFAULT_SETTINGS.entryStyle).toBe('pill')
    expect(DEFAULT_SETTINGS.showAngleMenu).toBe(true)
    expect(DEFAULT_SETTINGS.defaultAngle).toBe('auto')
  })

  it('falls back to defaults for unknown stored values without losing other fields', () => {
    const s = SettingsSchema.parse({ entryStyle: 'toolbar', defaultAngle: 'rant', apiKey: 'sk-1' })
    expect(s.entryStyle).toBe('pill')
    expect(s.defaultAngle).toBe('auto')
    expect(s.apiKey).toBe('sk-1')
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

describe('pill angle controls', () => {
  it('opens the angle menu from the arrow and reports the picked angle', () => {
    const button = new InlineButton()
    const picked: string[] = []
    button.onAngle((a) => picked.push(a))
    button.configure({ angleMenu: true, chips: false })
    button.attachTo(makeBox(), false)

    const more = shadow().querySelector('.more') as HTMLButtonElement
    expect(more.hidden).toBe(false)
    more.click()
    expect(button.isMenuOpen()).toBe(true)
    ;(shadow().querySelector('[data-angle="experience"]') as HTMLButtonElement).click()
    expect(picked).toEqual(['experience'])
    expect(button.isMenuOpen()).toBe(false)
    button.destroy()
  })

  it('hides the arrow when the menu is turned off', () => {
    const button = new InlineButton()
    button.configure({ angleMenu: false, chips: false })
    button.attachTo(makeBox(), false)
    expect((shadow().querySelector('.more') as HTMLButtonElement).hidden).toBe(true)
    button.destroy()
  })

  it('shows chips only while the box is empty, so the Post button is never covered', () => {
    const button = new InlineButton()
    const picked: string[] = []
    button.onAngle((a) => picked.push(a))
    button.configure({ angleMenu: false, chips: true })
    const box = makeBox()
    button.attachTo(box, false)
    const chips = shadow().querySelector('.chips') as HTMLDivElement
    expect(chips.hidden).toBe(false)
    ;(chips.querySelector('[data-angle="question"]') as HTMLButtonElement).click()
    expect(picked).toEqual(['question'])

    box.textContent = 'Now there is a comment'
    box.dispatchEvent(new Event('input'))
    expect(chips.hidden).toBe(true)
    button.destroy()
  })
})
