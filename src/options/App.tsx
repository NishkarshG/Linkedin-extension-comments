import { BrandMark } from '@/components/brand-mark'
import { QuipSays } from '@/components/quip-says'
import { SectionIcon } from '@/components/section-icon'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { providerHost } from '@/llm/permissions'
import { BUNDLED_SKILLS, customPromptFor } from '@/llm/prompt'
import { MAX_OUTPUT_TOKENS_MAX, MAX_OUTPUT_TOKENS_MIN, PROVIDERS, resolveModel } from '@/llm/types'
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
  Github,
  House,
  KeyRound,
  MousePointerClick,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { EntrySettings } from './EntrySettings'
import { HomePage } from './HomePage'
import { LengthSettings } from './LengthSettings'
import { StyleSettings } from './StyleSettings'
import { type SettingsPage, useSettingsPage } from './useSettingsPage'

function Section({
  icon,
  title,
  description,
  action,
  children,
}: {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        {icon && <span className="-ml-1 -mt-1 flex shrink-0">{icon}</span>}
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

const NAV: Array<{ id: SettingsPage; label: string; icon: typeof House }> = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'ai', label: 'AI and key', icon: KeyRound },
  { id: 'voice', label: 'Your voice', icon: UserRound },
  { id: 'page', label: 'On LinkedIn and X', icon: MousePointerClick },
  { id: 'privacy', label: 'Privacy', icon: ShieldCheck },
]

function NavItem({
  item,
  active,
  muted = false,
  dot = false,
  onClick,
}: {
  item: { id: SettingsPage; label: string; icon: typeof House }
  active: boolean
  muted?: boolean
  dot?: boolean
  onClick: () => void
}) {
  const Icon = item.icon
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      className={cn(
        'flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
        active
          ? 'bg-primary/10 text-primary'
          : muted
            ? 'text-muted-foreground/80 hover:bg-muted hover:text-foreground'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">{item.label}</span>
      {dot && (
        <span
          className="ml-auto h-2 w-2 rounded-full bg-primary"
          aria-label="Needs your attention"
        />
      )}
    </button>
  )
}

function PageHeader({
  icon,
  title,
  description,
  quip,
}: {
  icon: ReactNode
  title: string
  description: string
  /** What Quip says about this page, usually how it keeps things private. */
  quip?: ReactNode
}) {
  return (
    <div className="mb-6 space-y-5">
      <div className="flex items-start gap-3">
        <span className="-ml-1 flex shrink-0">{icon}</span>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {quip}
    </div>
  )
}

export default function App() {
  const { settings, update } = useSettings()
  const [page, go] = useSettingsPage()
  const meta = PROVIDERS[settings.providerId]
  const needsKey = meta.requiresKey && !settings.apiKey.trim()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row md:gap-10 md:py-10">
        <aside className="md:sticky md:top-10 md:flex md:h-[calc(100vh-5rem)] md:w-56 md:shrink-0 md:flex-col">
          <div className="mb-4 flex items-center gap-2.5 px-2">
            <BrandMark size={30} />
            <p className="text-base font-semibold tracking-tight">InlineAI</p>
          </div>
          <nav
            aria-label="Settings pages"
            className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 md:mx-0 md:flex-1 md:flex-col md:overflow-visible md:px-0"
          >
            {NAV.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                active={page === item.id}
                dot={item.id === 'ai' && needsKey}
                onClick={() => go(item.id)}
              />
            ))}
            <div className="hidden md:block md:flex-1" />
            <NavItem
              item={{ id: 'advanced', label: 'Advanced', icon: SlidersHorizontal }}
              active={page === 'advanced'}
              muted
              onClick={() => go('advanced')}
            />
          </nav>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-2 hidden items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground md:flex"
          >
            <Github className="h-3.5 w-3.5" /> Open source on GitHub
          </a>
        </aside>

        <main className="min-w-0 max-w-2xl flex-1">
          {page === 'home' && <HomePage settings={settings} go={go} />}
          {page === 'ai' && <AiPage settings={settings} update={update} />}
          {page === 'voice' && <VoicePage settings={settings} update={update} />}
          {page === 'page' && <OnPagePage settings={settings} update={update} />}
          {page === 'privacy' && <PrivacyPage />}
          {page === 'advanced' && <AdvancedPage settings={settings} update={update} />}
        </main>
      </div>
    </div>
  )
}

type PageProps = ReturnType<typeof useSettings>

function AiPage({ settings, update }: Pick<PageProps, 'settings' | 'update'>) {
  const meta = PROVIDERS[settings.providerId]
  const model = resolveModel(settings)
  const [showModel, setShowModel] = useState(model !== meta.defaultModel)
  return (
    <>
      <PageHeader
        icon={<SectionIcon name="key" />}
        title="AI and key"
        quip={
          <QuipSays>
            Paste your key once. I keep it in this browser and only ever hand it to{' '}
            <span className="font-medium text-foreground">{providerHost(settings)}</span>. Not even
            the InlineAI team can see it.
          </QuipSays>
        }
        description="InlineAI writes with your own AI account. You pay the provider directly, usually well under a cent per comment."
      />
      <Card>
        <CardContent className="space-y-5 pt-6">
          <ProviderSelect
            value={settings.providerId}
            onChange={(providerId: ProviderId) => changeProvider(settings, update, providerId)}
          />
          <ApiKeyInput settings={settings} onChange={(apiKey) => update({ apiKey })} />
          <Separator />
          {showModel ? (
            <ModelSelect
              provider={settings.providerId}
              model={settings.model}
              onChange={(m) => update({ model: m })}
            />
          ) : (
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                Model: <span className="font-mono text-[13px] text-foreground">{model}</span>{' '}
                (recommended)
              </span>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0"
                onClick={() => setShowModel(true)}
              >
                Change model
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}

function VoicePage({ settings, update }: Pick<PageProps, 'settings' | 'update'>) {
  return (
    <>
      <PageHeader
        icon={<SectionIcon name="person" />}
        title="Your voice"
        quip={
          <QuipSays mood="happy">
            I learn how you write, not what you said. Everything here stays on your computer.
          </QuipSays>
        }
        description="Make comments sound like you: who you are, the style you write in, and how long they run."
      />
      <div className="space-y-5">
        <Section
          title="Who you are"
          description="Optional. Your role and field are used with every style. Your notes and sample comments make up “My style”."
        >
          <PersonaCard
            defaultOpen
            bare
            persona={settings.persona}
            onChange={(patch) => update({ persona: patch })}
          />
        </Section>
        <Section
          title="Writing style"
          description="Write in your own style, or start from one of these. You can switch any time from the toolbar popup."
        >
          <StyleSettings settings={settings} update={update} />
        </Section>
        <Section
          title="Length"
          description="The longest a comment can be. InlineAI still writes less when a post needs less."
        >
          <LengthSettings settings={settings} update={update} />
        </Section>
      </div>
    </>
  )
}

function OnPagePage({ settings, update }: Pick<PageProps, 'settings' | 'update'>) {
  return (
    <>
      <PageHeader
        icon={<SectionIcon name="cursor" />}
        title="On LinkedIn and X"
        quip={
          <QuipSays>
            I only wake up when you click into a comment box, and I only read that one post. I never
            post, like or follow for you.
          </QuipSays>
        }
        description="How InlineAI shows up in comment boxes, and what it does when you click."
      />
      <div className="space-y-5">
        <Section title="How InlineAI appears">
          <EntrySettings settings={settings} update={update} />
          <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            Shortcut in any comment or reply box: <Kbd>Alt</Kbd>+<Kbd>Shift</Kbd>+<Kbd>W</Kbd>
          </p>
        </Section>
        <Section title="Helpful extras">
          <ToggleRow
            id="opt-skip"
            label="Skip spam and bait posts"
            description="InlineAI won’t write under spam, scams or engagement bait, and tells you why. “Write anyway” is always there."
            checked={settings.skipLowValue}
            onChange={(skipLowValue) => update({ skipLowValue })}
          />
          <Separator />
          <ToggleRow
            id="opt-see-more"
            label="Read the whole post"
            description="Opens “see more” on long LinkedIn posts first, so the comment fits the full post."
            checked={settings.autoExpandSeeMore}
            onChange={(autoExpandSeeMore) => update({ autoExpandSeeMore })}
          />
        </Section>
      </div>
    </>
  )
}

function PrivacyPage() {
  return (
    <>
      <PageHeader
        icon={<SectionIcon name="eye" />}
        title="Privacy"
        quip={
          <QuipSays mood="happy" title="Nothing to leak, nothing to sell">
            I don’t have a server, so there’s nothing for me to collect. Chrome even blocks me from
            contacting any site except the AI provider you picked.
          </QuipSays>
        }
        description="InlineAI has no server and collects nothing. Here is exactly what leaves your browser, and when."
      />
      <div className="space-y-5">
        <Section
          title="Sent only when you ask for a comment"
          description="Straight to the AI provider you chose, using your key. Nothing goes to InlineAI."
        >
          <ul className="space-y-2 text-sm">
            {[
              "The author's name and headline (on X: name and @handle)",
              'The post text and hashtags (on X: plus a quoted post)',
              'The kind of post: text, image, video, article or repost',
              'When you reply to a comment: that comment',
              'What you typed in Your voice, and any notes in the box',
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Never sent">
          <p className="text-sm text-muted-foreground">
            The rest of the page, your feed, your profile, your browsing, or anything while you just
            scroll. Your key and settings stay in this browser and are never synced. Chrome blocks
            InlineAI from contacting any site except your AI provider.
          </p>
          <Button variant="outline" size="sm" asChild>
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              <Github className="h-3.5 w-3.5" /> Check the code on GitHub
            </a>
          </Button>
        </Section>
      </div>
    </>
  )
}

function AdvancedPage({ settings, update }: Pick<PageProps, 'settings' | 'update'>) {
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
    <>
      <PageHeader
        icon={<SectionIcon name="sliders" />}
        title="Advanced"
        quip={
          <QuipSays mood="skip">
            The defaults are tuned for good comments. Change these only if you know you need to.
          </QuipSays>
        }
        description="Most people never need these. The defaults are tuned for good comments."
      />
      <div className="space-y-5">
        <Section title="Writing">
          <ToggleRow
            id="opt-streaming"
            label="Show the comment as it’s written"
            description="Types into the box word by word. X always gets the finished reply."
            checked={settings.streaming}
            onChange={(streaming) => update({ streaming })}
          />
          <Separator />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              id="opt-max-tokens"
              label="Max length (tokens)"
              hint="Raised for you when you set a word limit."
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
          title="Skill prompt"
          description={
            usingCustom
              ? `Your custom prompt is active on ${PLATFORM_LABELS[platform]}.`
              : `The instructions sent with every ${PLATFORM_LABELS[platform]} ${platform === 'x' ? 'reply' : 'comment'}.`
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

        <Section title="Troubleshooting">
          <ToggleRow
            id="opt-debug"
            label="Debug logging"
            description="Logs page-reading details to the browser console. Your API key is never logged."
            checked={settings.debug}
            onChange={(debug) => update({ debug })}
          />
          <Separator />
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Reset all settings</p>
              <p className="text-xs text-muted-foreground">
                Removes your key, voice, styles and preferences from this browser.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleReset}
              className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              Reset
            </Button>
          </div>
        </Section>
      </div>
    </>
  )
}
