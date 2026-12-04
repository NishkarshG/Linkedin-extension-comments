import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { hasHostAccess, providerHost, requestHostAccess } from '@/llm/permissions'
import { testConnection } from '@/llm/test-connection'
import { PROVIDERS, type Settings } from '@/llm/types'
import {
  ArrowRight,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Server,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface Props {
  settings: Settings
  onChange: (apiKey: string) => void
}

type Status =
  | { kind: 'idle' }
  | { kind: 'testing' }
  | { kind: 'ok'; msg: string }
  | { kind: 'err'; msg: string }

export function ApiKeyInput({ settings, onChange }: Props) {
  const [show, setShow] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const abortRef = useRef<AbortController | null>(null)
  const meta = PROVIDERS[settings.providerId]
  const access = useHostAccess(settings)
  const host = providerHost(settings)

  async function runTest() {
    // Asking first keeps the click's user gesture; resolves at once if already granted.
    if (!(await requestHostAccess(settings))) {
      setStatus({ kind: 'err', msg: `Access to ${host} was not granted.` })
      return
    }
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setStatus({ kind: 'testing' })
    const result = await testConnection(settings, controller.signal)
    if (controller.signal.aborted) return
    setStatus(
      result.ok ? { kind: 'ok', msg: result.message } : { kind: 'err', msg: result.message },
    )
  }

  return (
    <div className="space-y-2.5">
      {access === false && (
        <Alert variant="info" className="flex items-center justify-between gap-3 py-2.5">
          <span className="min-w-0 break-words text-xs leading-snug">
            InlineAI needs your permission to contact <strong>{host}</strong>.
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void requestHostAccess(settings)}
            className="h-7 shrink-0"
          >
            Allow
          </Button>
        </Alert>
      )}

      {meta.requiresKey ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="inlineai-api-key">API key</Label>
            {meta.keyHelpUrl && (
              <a
                href={meta.keyHelpUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Get a key <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="relative">
            <Input
              id="inlineai-api-key"
              type={show ? 'text' : 'password'}
              value={settings.apiKey}
              placeholder="sk-…"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              onChange={(e) => {
                onChange(e.target.value)
                setStatus({ kind: 'idle' })
              }}
              className="pr-10 font-mono text-[13px] tracking-tight"
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label={show ? 'Hide API key' : 'Show API key'}
              onClick={() => setShow((s) => !s)}
              className="absolute right-0.5 top-1/2 h-8 w-8 -translate-y-1/2 text-muted-foreground"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
          <KeyPath host={host} />
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] leading-snug text-muted-foreground">
              <strong className="font-medium text-foreground">Tip:</strong> make a key just for
              InlineAI and give it a small spending limit, like $5. With the default models a
              comment usually costs well under a cent.
            </p>
            {settings.apiKey && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onChange('')
                  setStatus({ kind: 'idle' })
                }}
                className="-mr-2 -mt-1 h-7 shrink-0 px-2 text-xs text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove key
              </Button>
            )}
          </div>
        </div>
      ) : (
        <Alert className="py-2.5 text-xs text-muted-foreground">
          No API key needed for a local model. Make sure Ollama is running.
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={runTest} disabled={status.kind === 'testing'}>
          {status.kind === 'testing' ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Testing…
            </>
          ) : (
            'Test connection'
          )}
        </Button>
        {status.kind === 'ok' && (
          <Badge variant="success">
            <Check className="h-3 w-3" /> {status.msg}
          </Badge>
        )}
        {status.kind === 'err' && (
          <Badge variant="destructive" className="max-w-full whitespace-normal">
            <X className="h-3 w-3 shrink-0" /> {status.msg}
          </Badge>
        )}
      </div>
    </div>
  )
}

/**
 * Where the key goes, drawn as a path: this browser → the provider, with
 * InlineAI's (non-existent) server crossed out. Chrome enforces the path
 * through the manifest's connect-src lock (scripts/network-policy.mjs).
 */
function KeyPath({ host }: { host: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5">
      <div
        className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 text-[11px] font-medium"
        aria-hidden="true"
      >
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-background px-1.5 py-0.5 shadow-sm ring-1 ring-border">
          <KeyRound className="h-3 w-3 text-primary" /> This browser
        </span>
        <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />
        <span className="inline-flex min-w-0 items-center gap-1 rounded-md bg-background px-1.5 py-0.5 shadow-sm ring-1 ring-border">
          <Server className="h-3 w-3 shrink-0 text-primary" />
          <span className="break-all">{host}</span>
        </span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-muted-foreground">
          <X className="h-3 w-3 text-destructive" /> No InlineAI server
        </span>
      </div>
      <p className="mt-2 flex gap-1.5 text-[11px] leading-snug text-muted-foreground">
        <ShieldCheck className="mt-px h-3 w-3 shrink-0 text-primary" />
        <span>
          Your key is saved only in this browser, never synced, and sent only to {host}. InlineAI
          has no server, and Chrome blocks this extension from contacting any other site.
        </span>
      </p>
    </div>
  )
}

/** Whether the extension may call the selected provider; tracks grants live. */
function useHostAccess(settings: Settings): boolean | null {
  const [access, setAccess] = useState<boolean | null>(null)
  const { providerId, baseUrlOverride } = settings
  useEffect(() => {
    let alive = true
    const check = (): void => {
      hasHostAccess({ providerId, baseUrlOverride }).then((v) => {
        if (alive) setAccess(v)
      })
    }
    check()
    chrome.permissions.onAdded.addListener(check)
    chrome.permissions.onRemoved.addListener(check)
    return () => {
      alive = false
      chrome.permissions.onAdded.removeListener(check)
      chrome.permissions.onRemoved.removeListener(check)
    }
  }, [providerId, baseUrlOverride])
  return access
}
