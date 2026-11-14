import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { hasHostAccess, providerHost, requestHostAccess } from '@/llm/permissions'
import { testConnection } from '@/llm/test-connection'
import { PROVIDERS, type Settings } from '@/llm/types'
import { Check, ExternalLink, Eye, EyeOff, Loader2, ShieldCheck, X } from 'lucide-react'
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
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3 w-3" /> Stored only on this device. Never synced.
          </p>
        </div>
      ) : (
        <Alert className="py-2.5 text-xs text-muted-foreground">
          No API key needed for a local model. Make sure Ollama is running.
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={runTest} disabled={status.kind === 'testing'}>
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
