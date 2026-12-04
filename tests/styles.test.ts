import { buildUserPrompt } from '@/llm/prompt'
import { DEFAULT_SETTINGS, SettingsSchema } from '@/llm/types'
import { trimToWords } from '@/options/LengthSettings'
import {
  BUILT_IN_STYLES,
  MY_STYLE_ID,
  newCustomStyle,
  personaWithStyle,
  resolveStyle,
  tokensForWordLimit,
} from '@/shared/styles'
import type { PostData } from '@/shared/types'
import { describe, expect, it } from 'vitest'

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

const withPersona = SettingsSchema.parse({
  persona: { role: 'Designer', voiceNotes: 'dry humour', voiceSamples: 'my own comment' },
})

describe('writing style settings', () => {
  it('defaults to My style, no saved styles and no word limit', () => {
    expect(DEFAULT_SETTINGS.writingStyle).toBe(MY_STYLE_ID)
    expect(DEFAULT_SETTINGS.customStyles).toEqual([])
    expect(DEFAULT_SETTINGS.wordLimit).toBe(0)
  })

  it('drops one broken saved style without losing the others', () => {
    const s = SettingsSchema.parse({
      customStyles: [{ id: 'a', name: 'A' }, { name: 'no id' }, 'junk', { id: 'b', name: 'B' }],
    })
    expect(s.customStyles.map((c) => c.id)).toEqual(['a', 'b'])
  })

  it('rejects word limits outside the slider range', () => {
    expect(SettingsSchema.parse({ wordLimit: 5 }).wordLimit).toBe(0)
    expect(SettingsSchema.parse({ wordLimit: 500 }).wordLimit).toBe(0)
    expect(SettingsSchema.parse({ wordLimit: 40 }).wordLimit).toBe(40)
  })

  it('built-in styles have unique ids and are not named after people', () => {
    const ids = BUILT_IN_STYLES.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).not.toContain(MY_STYLE_ID)
    for (const s of BUILT_IN_STYLES) expect(s.name.startsWith('The ')).toBe(true)
  })
})

describe('resolving the active style', () => {
  it('My style uses the persona voice and counts as the user’s own comments', () => {
    const r = resolveStyle(withPersona)
    expect(r.id).toBe(MY_STYLE_ID)
    expect(r.voiceNotes).toBe('dry humour')
    expect(r.samplesAreExamples).toBe(false)
  })

  it('a built-in style replaces only the voice, never the profile', () => {
    const { persona, style } = personaWithStyle({ ...withPersona, writingStyle: 'curious' })
    expect(style.name).toBe('The Curious One')
    expect(style.samplesAreExamples).toBe(true)
    expect(persona.role).toBe('Designer')
    expect(persona.voiceNotes).not.toBe('dry humour')
  })

  it('uses a saved style, and falls back to My style once it is deleted', () => {
    const saved = newCustomStyle({ name: 'Founder me', voiceNotes: 'blunt' })
    const s = { ...withPersona, customStyles: [saved], writingStyle: saved.id }
    expect(resolveStyle(s).voiceNotes).toBe('blunt')
    expect(resolveStyle({ ...s, customStyles: [] }).id).toBe(MY_STYLE_ID)
  })
})

describe('style and length in the prompt', () => {
  it('labels built-in samples as examples, not as the user’s own comments', () => {
    const { persona } = personaWithStyle({ ...withPersona, writingStyle: 'practitioner' })
    const prompt = buildUserPrompt(post, persona, 'auto', { samplesAreExamples: true })
    expect(prompt).toContain('Example comments in the writing style the commenter picked')
    expect(prompt).not.toContain("The commenter's own past comments")
  })

  it('adds no length block when Quip decides', () => {
    expect(buildUserPrompt(post, withPersona.persona)).not.toContain('<length')
  })

  it('adds the word limit, plus the character limit on X', () => {
    const li = buildUserPrompt(post, withPersona.persona, 'auto', { wordLimit: 30 })
    expect(li).toContain('<length max_words="30">')
    expect(li).not.toContain('280 characters')
    const x = buildUserPrompt({ ...post, platform: 'x' }, withPersona.persona, 'auto', {
      wordLimit: 60,
    })
    expect(x).toContain('280 characters')
  })

  it('gives long limits enough output tokens', () => {
    expect(tokensForWordLimit(100)).toBeGreaterThan(DEFAULT_SETTINGS.maxOutputTokens)
  })
})

describe('length preview', () => {
  it('never goes over the limit', () => {
    expect(trimToWords('one two, three four', 2)).toBe('one two…')
    expect(trimToWords('short one', 10)).toBe('short one')
  })

  it('stops at a full sentence when that keeps most of the limit', () => {
    expect(trimToWords('One two three four. Five six', 5)).toBe('One two three four.')
    expect(trimToWords('One. Two three four five six', 5)).toBe('One. Two three four five…')
  })
})
