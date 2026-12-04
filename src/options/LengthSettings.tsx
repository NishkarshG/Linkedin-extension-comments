import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { type Settings, type SettingsPatch, WORD_LIMIT_MAX, WORD_LIMIT_MIN } from '@/llm/types'
import { useState } from 'react'

interface Props {
  settings: Settings
  update: (patch: SettingsPatch) => Promise<Settings>
}

/** Quick picks. 0 is "let Quip decide". */
export const LENGTH_PRESETS = [
  { words: 0, label: 'Let InlineAI decide', hint: 'Usually 5 to 25 words' },
  { words: 15, label: 'Short', hint: 'About 15 words' },
  { words: 30, label: 'Medium', hint: 'About 30 words' },
  { words: 60, label: 'Long', hint: 'About 60 words' },
] as const

/** X's limit for most accounts. */
const X_CHAR_LIMIT = 280

/** A realistic comment, long enough to cut at any limit for the preview. */
const SAMPLE =
  'Love this breakdown. We ran into the same wall last year when our team doubled in six months. What finally worked was boring: one shared doc for decisions, a fifteen minute check-in on Mondays, and saying no to anything that did not move the main goal. The hard part was not the process, it was getting senior people to actually use it instead of their own side channels. Curious how you handled that part, because in my experience it is where most of these changes quietly fall apart after the first month or two. Did leadership go first, or did it come from the team itself?'

/** What "let Quip decide" usually produces. */
const AUTO_SAMPLE = 'Love this breakdown. Did leadership go first, or did it come from the team?'

/**
 * Cut text to at most `words` words. Stops at the last full sentence when that
 * keeps at least 80% of the limit, so the preview reads like a real comment.
 */
export function trimToWords(text: string, words: number): string {
  const all = text.trim().split(/\s+/)
  if (all.length <= words) return text.trim()
  const kept = all.slice(0, words)
  let lastEnd = -1
  kept.forEach((w, i) => {
    if (/[.?!]$/.test(w)) lastEnd = i
  })
  if (lastEnd + 1 >= Math.ceil(words * 0.8)) return kept.slice(0, lastEnd + 1).join(' ')
  const cut = kept.join(' ').replace(/[,:;.?!]$/, '')
  return `${cut}…`
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'You'
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function LengthSettings({ settings, update }: Props) {
  const [site, setSite] = useState<'linkedin' | 'x'>('linkedin')
  const limit = settings.wordLimit
  const custom = limit > 0
  const text = custom ? trimToWords(SAMPLE, limit) : AUTO_SAMPLE
  const words = countWords(text)
  const chars = text.length
  const overX = chars > X_CHAR_LIMIT
  const name = settings.persona.name.trim() || 'You'
  const role = settings.persona.role.trim() || 'Your headline'
  const sliderValue = custom ? limit : 30

  return (
    <div className="space-y-5">
      <fieldset className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <legend className="sr-only">Comment length</legend>
        {LENGTH_PRESETS.map((p) => {
          const on = limit === p.words
          return (
            <button
              key={p.words}
              type="button"
              aria-pressed={on}
              onClick={() => update({ wordLimit: p.words })}
              className={cn(
                'rounded-lg border bg-card px-3 py-2 text-left transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                on && 'border-primary ring-1 ring-primary',
              )}
            >
              <span className="block text-sm font-medium">{p.label}</span>
              <span className="block text-[11px] text-muted-foreground">{p.hint}</span>
            </button>
          )
        })}
      </fieldset>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="opt-word-limit">Word limit</Label>
          <span className="text-sm font-medium tabular-nums">
            {custom ? `${limit} words max` : 'Off'}
          </span>
        </div>
        <input
          id="opt-word-limit"
          type="range"
          min={WORD_LIMIT_MIN}
          max={WORD_LIMIT_MAX}
          step={5}
          value={sliderValue}
          onChange={(e) => update({ wordLimit: Number(e.target.value) })}
          className={cn('w-full accent-primary', !custom && 'opacity-50')}
          aria-valuetext={custom ? `${limit} words` : 'Let InlineAI decide'}
        />
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>{WORD_LIMIT_MIN}</span>
          <span>{WORD_LIMIT_MAX}</span>
        </div>
        <p className="text-[11px] text-muted-foreground">
          A maximum, not a target. InlineAI still writes less when the post only needs a line.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">Preview</p>
          <div className="inline-flex rounded-md border p-0.5 text-xs" role="tablist">
            {(['linkedin', 'x'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={site === s}
                onClick={() => setSite(s)}
                className={cn(
                  'rounded px-2.5 py-1 font-medium text-muted-foreground transition-colors',
                  site === s && 'bg-secondary text-secondary-foreground',
                )}
              >
                {s === 'linkedin' ? 'LinkedIn' : 'X'}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-muted/60 p-3" aria-live="polite">
          {site === 'linkedin' ? (
            <div className="flex gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials(settings.persona.name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="rounded-lg rounded-tl-none bg-card px-3 py-2 shadow-sm">
                  <p className="text-[13px] font-semibold leading-tight">{name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{role}</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed">{text}</p>
                </div>
                <p className="mt-1 px-1 text-[11px] font-medium text-muted-foreground">
                  Like · Reply
                </p>
              </div>
            </div>
          ) : (
            <div className="flex gap-2.5 rounded-lg bg-card p-3 shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials(settings.persona.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-tight">
                  <span className="font-semibold">{name}</span>{' '}
                  <span className="text-muted-foreground">· now</span>
                </p>
                <p className="mt-1 text-[13px] leading-relaxed">
                  {overX ? (
                    <>
                      {text.slice(0, X_CHAR_LIMIT)}
                      <mark className="bg-destructive/20 text-foreground">
                        {text.slice(X_CHAR_LIMIT)}
                      </mark>
                    </>
                  ) : (
                    text
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        <p className="text-[11px] text-muted-foreground">
          {words} words · {chars} characters
          {site === 'x' &&
            (overX
              ? `. Over X's ${X_CHAR_LIMIT}-character limit, so replies on X are kept under it automatically.`
              : ` of X's ${X_CHAR_LIMIT}.`)}
          {!custom && ' A typical comment when InlineAI decides.'}
        </p>
      </div>
    </div>
  )
}
