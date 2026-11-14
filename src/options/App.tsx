import { Quip } from '@/components/quip'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { BUNDLED_SKILLS, customPromptFor } from '@/llm/prompt'
import { MAX_OUTPUT_TOKENS_MAX, MAX_OUTPUT_TOKENS_MIN } from '@/llm/types'
import { ApiKeyInput } from '@/popup/components/ApiKeyInput'
import { ModelSelect } from '@/popup/components/ModelSelect'
import { PersonaCard } from '@/popup/components/PersonaCard'
import { ProviderSelect } from '@/popup/components/ProviderSelect'
import { changeProvider } from '@/popup/useProviderChange'
import { useSettings } from '@/popup/useSettings'
import type { Platform, ProviderId } from '@/shared/types'
import { REPO_URL } from '@/shared/types'
import { resetSettings } from '@/storage/storage'
import {
  Check,
  Copy,
  Eye,
  Github,
  KeyRound,
  MousePointerClick,
  RotateCcw,
  ScrollText,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { EntrySettings } from './EntrySettings'

function Section({
  icon,
  title,
  description,
  action,
  children,
}: {
  icon: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
          {icon}
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string
  label: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-0.5">
        <Label htmlFor={id} className="text-sm text-foreground">
          {label}
        </Label>
        <p className="text-xs leading-snug text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

const PLATFORM_LABELS: Record<Platform, string> = { linkedin: 'LinkedIn', x: 'X' }

/** LinkedIn / X switch for the per-platform skill and custom prompt (shadcn TabsList style). */
function PlatformTabs({ value, onChange }: { value: Platform; onChange: (p: Platform) => void }) {
  return (
    <div
      role="tablist"
      aria-label="Platform"
      className="inline-flex h-8 items-center rounded-lg bg-muted p-0.5 text-muted-foreground"
    >
      {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
        <button
          key={p}
          type="button"
          role="tab"
          aria-selected={value === p}
          onClick={() => onChange(p)}
          className={cn(
            'inline-flex h-7 items-center rounded-md px-3 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
            value === p ? 'bg-card text-foreground shadow-sm' : 'hover:text-foreground',
          )}
        >
          {PLATFORM_LABELS[p]}
        </button>
      ))}
    </div>
  )
}

/**
 * A number input that keeps its own draft text and only saves a valid,
 * clamped value on blur or Enter, so typing "5" on the way to "50" is not
 * instantly clamped to the minimum.
 */
function NumberField({
  id,
  label,
  hint,
  value,
  min,
  max,
  step,
  integer = false,
  onCommit,
}: {
  id: string
  label: string
  hint?: string
  value: number
  min: number
  max: number
  step: number
  integer?: boolean
  onCommit: (v: number) => void
}) {
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])

  function commit() {
    const n = integer ? Number.parseInt(draft, 10) : Number.parseFloat(draft)
    if (Number.isNaN(n)) {
      setDraft(String(value))
      return
    }
    const clamped = Math.min(max, Math.max(min, n))
    setDraft(String(clamped))
    if (clamped !== value) onCommit(clamped)
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
        }}
      />
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border bg-card px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground shadow-sm">
      {children}
    </kbd>
  )
}

export default function App() {
  const { settings, update } = useSettings()
  const [copied, setCopied] = useState(false)
  const [platform, setPlatform] = useState<Platform>('linkedin')

  const customPrompt = customPromptFor(settings, platform)
  const customKey = platform === 'x' ? 'customSystemPromptX' : 'customSystemPrompt'
  const effectivePrompt = customPrompt.trim() || BUNDLED_SKILLS[platform]
  const usingCustom = customPrompt.trim().length > 0

  async function copySkill() {
    await navigator.clipboard.writeText(BUNDLED_SKILLS[platform])
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  async function handleReset() {
    if (!confirm('Reset all InlineAI settings, including your API key?')) return
    await resetSettings()
    await update({})
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <header className="mb-8 flex flex-col items-start gap-5 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center">
          <Quip
            size={84}
            mood="happy"
            spark
            className="animate-quip-float"
            label="Quip, the InlineAI mascot"
          />
          <div className="space-y-2">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">InlineAI settings</h1>
              <p className="text-sm text-muted-foreground">
                Thoughtful, personal replies on LinkedIn and X. Open source, bring your own key.
              </p>
            </div>
            <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              Shortcut: <Kbd>Alt</Kbd>+<Kbd>Shift</Kbd>+<Kbd>W</Kbd> in any LinkedIn comment box or
              X reply box.
            </p>
          </div>
        </header>

        <div className="space-y-5">
          <Section
            icon={<KeyRound className="h-4 w-4" />}
            title="AI provider"
            description="You pay your provider directly. Your API key stays in this browser, is never synced, and only goes to the provider you choose."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <ProviderSelect
                value={settings.providerId}
                onChange={(providerId: ProviderId) => changeProvider(settings, update, providerId)}
              />
              <ModelSelect
                provider={settings.providerId}
                model={settings.model}
                onChange={(model) => update({ model })}
              />
            </div>
            <Separator />
            <ApiKeyInput settings={settings} onChange={(apiKey) => update({ apiKey })} />
          </Section>

          <Section
            icon={<UserRound className="h-4 w-4" />}
            title="Your voice"
            description="Optional. Tell InlineAI who you are and paste a few of your own comments, so replies sound like you and not like everyone else."
          >
            <PersonaCard
              defaultOpen
              bare
              persona={settings.persona}
              onChange={(patch) => update({ persona: patch })}
            />
          </Section>

          <Section
            icon={<MousePointerClick className="h-4 w-4" />}
            title="How Quip appears"
            description="Choose how you start a comment on LinkedIn and X. You can change this any time."
          >
            <EntrySettings settings={settings} update={update} />
          </Section>

          <Section icon={<SlidersHorizontal className="h-4 w-4" />} title="Behaviour">
            <ToggleRow
              id="opt-streaming"
              label="Stream the comment"
              description="Type the comment into the box as it is written. X always gets the finished reply."
              checked={settings.streaming}
              onChange={(streaming) => update({ streaming })}
            />
            <Separator />
            <ToggleRow
              id="opt-see-more"
              label="Auto-expand “see more”"
              description="Open long LinkedIn posts before reading them, for better context."
              checked={settings.autoExpandSeeMore}
              onChange={(autoExpandSeeMore) => update({ autoExpandSeeMore })}
            />
            <Separator />
            <ToggleRow
              id="opt-debug"
              label="Debug logging"
              description="Log page-reading diagnostics to the console. Your API key is never logged."
              checked={settings.debug}
              onChange={(debug) => update({ debug })}
            />
            <Separator />
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                id="opt-max-tokens"
                label="Max length (tokens)"
                value={settings.maxOutputTokens}
                min={MAX_OUTPUT_TOKENS_MIN}
                max={MAX_OUTPUT_TOKENS_MAX}
                step={10}
                integer
                onCommit={(maxOutputTokens) => update({ maxOutputTokens })}
              />
              <NumberField
                id="opt-temperature"
                label="Creativity (temperature)"
                hint="Ignored by reasoning models."
                value={settings.temperature}
                min={0}
                max={2}
                step={0.1}
                onCommit={(temperature) => update({ temperature })}
              />
            </div>
          </Section>

          <Section
            icon={<Eye className="h-4 w-4" />}
            title="What is sent to your AI provider"
            description="Only what's needed to write one reply, and only when you click."
          >
            <ul className="space-y-2 text-sm">
              {[
                "The author's display name and headline (on X: display name and @handle)",
                'The post text and hashtags (on X: plus the text of a quoted post)',
                'The media type (text, image, video, document, article, repost)',
                'A guess at the post type, for example “opinion” or “achievement”',
                'When you reply to a comment: that comment, up to 600 characters',
                'Your voice fields, only what you typed above',
                'The system prompt shown below',
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
              Never sent: the rest of the page, your profile, or your activity history.
            </p>
          </Section>

          <Section
            icon={<ScrollText className="h-4 w-4" />}
            title="Skill prompt"
            description={
              usingCustom
                ? `Your custom prompt is active on ${PLATFORM_LABELS[platform]}.`
                : `The exact system prompt sent with every ${PLATFORM_LABELS[platform]} ${platform === 'x' ? 'reply' : 'comment'}.`
            }
            action={<PlatformTabs value={platform} onChange={setPlatform} />}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="opt-custom-prompt">
                  Custom prompt for {PLATFORM_LABELS[platform]}
                </Label>
                {usingCustom && (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => update({ [customKey]: '' })}
                    className="h-auto p-0 text-xs"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset to default
                  </Button>
                )}
              </div>
              <Textarea
                id="opt-custom-prompt"
                rows={4}
                value={customPrompt}
                placeholder={`Leave empty to use the bundled ${PLATFORM_LABELS[platform]} skill below.`}
                onChange={(e) => update({ [customKey]: e.target.value })}
                className="resize-y font-mono text-xs leading-relaxed"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label>Bundled {PLATFORM_LABELS[platform]} skill</Label>
                <Button variant="outline" size="sm" onClick={copySkill}>
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </Button>
              </div>
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg border bg-muted/50 p-4 font-mono text-xs leading-relaxed">
                {effectivePrompt}
              </pre>
            </div>
          </Section>

          <div className="flex items-center justify-between pt-2">
            <Button variant="ghost" asChild className="text-muted-foreground">
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                <Github className="h-4 w-4" /> View source on GitHub
              </a>
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              Reset all settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
