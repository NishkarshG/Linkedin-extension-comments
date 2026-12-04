import type { CustomStyle, Persona, Settings } from '@/llm/types'

// ---------------------------------------------------------------------------
// Writing styles
//
// A style is HOW the user sounds: voice notes plus a few example comments.
// It is separate from the angle (WHAT one comment does) and from the profile
// (name, role, expertise, industry), which stays the same whichever style is on.
//
// Built-in styles are named after a way of writing, never after a real person.
// ---------------------------------------------------------------------------

export const MY_STYLE_ID = 'mine'

export interface BuiltInStyle {
  id: string
  name: string
  /** One line for pickers. */
  summary: string
  voiceNotes: string
  /** Example comments, one per line. A style reference only, never reused word for word. */
  voiceSamples: string
}

export const BUILT_IN_STYLES: BuiltInStyle[] = [
  {
    id: 'practitioner',
    name: 'The Practitioner',
    summary: 'Specific and hands-on. What actually worked, with real detail.',
    voiceNotes:
      'Speaks from doing the work. Concrete over abstract: a step, a number, a tool, a trade-off. Plain words, no hype, no emoji.',
    voiceSamples: [
      'We tried the same thing last quarter. The part that mattered was killing the weekly report nobody read.',
      'Agree on starting small. Our first version was a spreadsheet and two people, and it taught us more than the roadmap did.',
      'The second-order cost here is onboarding. Every extra tool is one more thing a new hire has to learn.',
    ].join('\n'),
  },
  {
    id: 'curious',
    name: 'The Curious One',
    summary: 'Asks one sharp question that makes the author go deeper.',
    voiceNotes:
      'Genuinely curious. Usually one short line of context, then one specific question. Never asks two questions at once. Friendly, no flattery.',
    voiceSamples: [
      'How did you decide what to cut first?',
      'Interesting that retention moved before acquisition. Was that the pricing change or the onboarding?',
      'Would you make the same call with a team of 50 instead of 5?',
    ].join('\n'),
  },
  {
    id: 'straight',
    name: 'The Straight Shooter',
    summary: 'Short and direct. Will politely disagree.',
    voiceNotes:
      'Very short, often one sentence. Says what they think, including respectful disagreement. No softening phrases, no emoji, no exclamation marks.',
    voiceSamples: [
      'Mostly agree, but this only works if the team already trusts each other.',
      "Hot take: the meeting wasn't the problem, the missing decision was.",
      'This is the right call. Most teams wait far too long to do it.',
    ].join('\n'),
  },
  {
    id: 'storyteller',
    name: 'The Storyteller',
    summary: 'A short, human moment that connects to the post.',
    voiceNotes:
      'Warm and personal. Connects the post to a brief, believable moment, in two sentences at most. Never invents dramatic details. At most one emoji, on casual posts only.',
    voiceSamples: [
      'This took me back to my first manager, who answered every question with "what do you think?" Annoying then, priceless now.',
      'I learned this the hard way after a launch went quiet for a week. The fix was boring and it worked.',
      'Reminds me of the best interview I ever had: no trick questions, just a real problem on a whiteboard.',
    ].join('\n'),
  },
  {
    id: 'supporter',
    name: 'The Supporter',
    summary: 'Warm congratulations that name the specific win.',
    voiceNotes:
      'Encouraging and generous, but specific: always names what is impressive instead of a generic "congrats". Short. At most one emoji.',
    voiceSamples: [
      'Shipping this with such a small team is seriously impressive. Well deserved.',
      'Love that you shared the numbers behind it, not just the headline. Congrats on the launch 🎉',
      'Three years from side project to this is a great story. Excited to see what is next.',
    ].join('\n'),
  },
  {
    id: 'analyst',
    name: 'The Analyst',
    summary: 'Frames, trade-offs and what happens next.',
    voiceNotes:
      'Thoughtful and structured. Points out the trade-off, the constraint or the second-order effect. Calm, precise wording. No jargon for its own sake, no emoji.',
    voiceSamples: [
      'The trade-off here is speed now versus flexibility later. For an early team that is usually the right bet.',
      'Worth separating the two effects: the price change probably explains the churn more than the redesign.',
      'This works while the market is growing. The real test is the first flat quarter.',
    ].join('\n'),
  },
]

/** What the active style contributes to a prompt. */
export interface ResolvedStyle {
  id: string
  name: string
  voiceNotes: string
  voiceSamples: string
  /** True for built-in and saved styles; only "My style" holds the user's own comments. */
  samplesAreExamples: boolean
}

export function findBuiltInStyle(id: string): BuiltInStyle | undefined {
  return BUILT_IN_STYLES.find((s) => s.id === id)
}

export function findCustomStyle(settings: Pick<Settings, 'customStyles'>, id: string) {
  return settings.customStyles.find((s) => s.id === id)
}

/** The style a request will use. Unknown or deleted ids fall back to "My style". */
export function resolveStyle(
  settings: Pick<Settings, 'writingStyle' | 'customStyles' | 'persona'>,
): ResolvedStyle {
  const id = settings.writingStyle
  const builtIn = findBuiltInStyle(id)
  if (builtIn) {
    return {
      id,
      name: builtIn.name,
      voiceNotes: builtIn.voiceNotes,
      voiceSamples: builtIn.voiceSamples,
      samplesAreExamples: true,
    }
  }
  const custom = findCustomStyle(settings, id)
  if (custom) {
    return {
      id,
      name: custom.name.trim() || 'Untitled style',
      voiceNotes: custom.voiceNotes,
      voiceSamples: custom.voiceSamples,
      // Saved styles are often copied from a built-in one, so treat them as examples too.
      samplesAreExamples: true,
    }
  }
  return {
    id: MY_STYLE_ID,
    name: 'My style',
    voiceNotes: settings.persona.voiceNotes,
    voiceSamples: settings.persona.voiceSamples,
    samplesAreExamples: false,
  }
}

/** The persona sent to the model: the profile, with the active style's voice. */
export function personaWithStyle(
  settings: Pick<Settings, 'writingStyle' | 'customStyles' | 'persona'>,
): { persona: Persona; style: ResolvedStyle } {
  const style = resolveStyle(settings)
  return {
    style,
    persona: {
      ...settings.persona,
      voiceNotes: style.voiceNotes,
      voiceSamples: style.voiceSamples,
    },
  }
}

/** A new saved style, optionally copied from another one. */
export function newCustomStyle(from?: Partial<CustomStyle>): CustomStyle {
  return {
    id: `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: from?.name ?? 'New style',
    voiceNotes: from?.voiceNotes ?? '',
    voiceSamples: from?.voiceSamples ?? '',
  }
}

/** Rough output-token budget for a word limit, so a long limit is never cut off. */
export function tokensForWordLimit(words: number): number {
  return Math.ceil(words * 2) + 40
}
