import { QuipSays } from '@/components/quip-says'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { hasHostAccess, providerHost } from '@/llm/permissions'
import { PROVIDERS, type Settings } from '@/llm/types'
import { resolveStyle } from '@/shared/styles'
import { ArrowRight, CircleAlert, CircleCheck, CircleDashed, ExternalLink } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { LENGTH_PRESETS } from './LengthSettings'
import type { SettingsPage } from './useSettingsPage'

type Status = 'done' | 'todo' | 'optional'

function Step({
  status,
  title,
  detail,
  action,
  onAction,
}: {
  status: Status
  title: ReactNode
  detail: ReactNode
  action: string
  onAction: () => void
}) {
  const Icon = status === 'done' ? CircleCheck : status === 'todo' ? CircleAlert : CircleDashed
  return (
    <li
      className={cn(
        'flex items-center gap-3 rounded-xl border bg-card px-4 py-3',
        status === 'optional' && 'border-dashed',
        status === 'todo' && 'border-primary/50 bg-primary/5',
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          'h-5 w-5 shrink-0',
          status === 'done' && 'text-success',
          status === 'todo' && 'text-primary',
          status === 'optional' && 'text-muted-foreground',
        )}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      <Button
        size="sm"
        variant={status === 'todo' ? 'default' : 'ghost'}
        onClick={onAction}
        className={cn('shrink-0', status !== 'todo' && 'text-muted-foreground')}
      >
        {action}
      </Button>
    </li>
  )
}

function lengthLabel(words: number): string {
  const preset = LENGTH_PRESETS.find((p) => p.words === words)
  if (preset)
    return words === 0 ? 'Length set by InlineAI' : `${preset.label}, about ${words} words`
  return `Up to ${words} words`
}

export function HomePage({ settings, go }: { settings: Settings; go: (p: SettingsPage) => void }) {
  const meta = PROVIDERS[settings.providerId]
  const hasKey = !meta.requiresKey || settings.apiKey.trim().length > 0
  const host = providerHost(settings)
  const access = useAccess(settings)
  const ready = hasKey && access !== false
  const style = resolveStyle(settings)
  const { persona } = settings
  const who = [persona.role, persona.industry].filter((s) => s.trim()).join(' · ')

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {ready ? 'You’re ready to comment' : 'One step left: add your AI key'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {ready
            ? 'Click into any comment box on LinkedIn or reply box on X, and the Write with AI pill appears.'
            : 'InlineAI writes with your own AI key. It takes about two minutes, and free keys work.'}
        </p>
      </div>

      <QuipSays mood={ready ? 'happy' : 'idle'} title="Everything stays on your computer">
        Your key, your voice and your saved styles live in this browser only, never synced and never
        sent to us. There is no InlineAI server. When you ask for a comment, I send just that post
        to {meta.displayName}, and nothing else.
      </QuipSays>

      <ul className="space-y-2.5">
        {!hasKey ? (
          <Step
            status="todo"
            title="Add your AI key"
            detail={`${meta.displayName} is selected. Saved only in this browser.`}
            action="Add key"
            onAction={() => go('ai')}
          />
        ) : access === false ? (
          <Step
            status="todo"
            title={`Allow InlineAI to contact ${host}`}
            detail="Chrome needs your OK once for this provider."
            action="Allow"
            onAction={() => go('ai')}
          />
        ) : (
          <Step
            status="done"
            title={`Connected to ${meta.displayName}`}
            detail={
              meta.requiresKey
                ? 'Your key is saved in this browser only.'
                : 'Runs on this computer.'
            }
            action="Change"
            onAction={() => go('ai')}
          />
        )}
        <Step
          status="done"
          title={`Writing as ${style.name}`}
          detail={lengthLabel(settings.wordLimit)}
          action="Change"
          onAction={() => go('voice')}
        />
        <Step
          status={who || persona.name.trim() ? 'done' : 'optional'}
          title={
            who ? `You: ${who}` : persona.name.trim() ? `You: ${persona.name}` : 'Add who you are'
          }
          detail={
            who || persona.name.trim()
              ? 'Used in every comment so it sounds like you.'
              : 'Optional. Your role and field make comments sound like you.'
          }
          action={who || persona.name.trim() ? 'Edit' : 'Add'}
          onAction={() => go('voice')}
        />
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant={ready ? 'default' : 'outline'}>
          <a href="https://www.linkedin.com/feed/" target="_blank" rel="noreferrer">
            Open LinkedIn <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href="https://x.com/home" target="_blank" rel="noreferrer">
            Open X <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Button>
      </div>

      <div className="rounded-xl border bg-muted/40 px-4 py-3 text-sm">
        <p className="font-medium">How to use it</p>
        <ol className="mt-1.5 space-y-1 text-muted-foreground">
          <li>1. Click into a comment box and press the pill, or Alt+Shift+W.</li>
          <li>2. Use the arrow to pick an angle, or type a few words and press Expand.</li>
          <li>3. Read it, edit it, post it yourself. InlineAI never posts for you.</li>
        </ol>
        <button
          type="button"
          onClick={() => go('page')}
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Change how InlineAI appears <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}

/** Whether Chrome lets the extension call the chosen provider (null while checking). */
function useAccess(settings: Settings): boolean | null {
  const [access, setAccess] = useState<boolean | null>(null)
  const { providerId, baseUrlOverride } = settings
  useEffect(() => {
    let alive = true
    const check = () => {
      hasHostAccess({ providerId, baseUrlOverride }).then((v) => alive && setAccess(v))
    }
    check()
    chrome.permissions?.onAdded?.addListener(check)
    return () => {
      alive = false
      chrome.permissions?.onAdded?.removeListener(check)
    }
  }, [providerId, baseUrlOverride])
  return access
}
