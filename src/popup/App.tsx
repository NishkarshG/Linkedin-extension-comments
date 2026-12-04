import { Quip } from '@/components/quip'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { PROVIDERS } from '@/llm/types'
import type { ProviderId } from '@/shared/types'
import { REPO_URL } from '@/shared/types'
import { resetSettings } from '@/storage/storage'
import { Github, Settings2 } from 'lucide-react'
import { ApiKeyInput } from './components/ApiKeyInput'
import { ModelSelect } from './components/ModelSelect'
import { PersonaCard } from './components/PersonaCard'
import { ProviderSelect } from './components/ProviderSelect'
import { StyleLengthCard } from './components/StyleLengthCard'
import { changeProvider } from './useProviderChange'
import { useSettings } from './useSettings'

export default function App() {
  const { settings, loaded, update } = useSettings()
  const meta = PROVIDERS[settings.providerId]
  const needsKey = meta.requiresKey && settings.apiKey.trim().length === 0

  function openOptions() {
    chrome.runtime.openOptionsPage()
  }

  async function handleReset() {
    if (!confirm('Reset all InlineAI settings, including your API key?')) return
    await resetSettings()
    await update({})
  }

  return (
    <div className="w-[360px] bg-background text-foreground">
      <header className="flex items-center gap-3 px-4 pb-3 pt-4">
        <Quip
          size={36}
          mood={loaded && needsKey ? 'idle' : 'happy'}
          className="animate-quip-float"
        />
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="text-[15px] font-semibold tracking-tight">InlineAI</h1>
          <p className="text-xs text-muted-foreground">Thoughtful replies on LinkedIn and X</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={openOptions}
          aria-label="Open full settings"
          className="text-muted-foreground"
        >
          <Settings2 className="h-4 w-4" />
        </Button>
      </header>

      <div className="space-y-4 px-4 pb-4">
        {loaded && needsKey && (
          <Alert variant="info" className="flex items-start gap-2.5">
            <Quip size={22} mood="idle" detail="simple" className="mt-0.5 animate-quip-wave" />
            <div>
              <p className="text-[13px] font-medium leading-tight">Add an API key to wake me up</p>
              <p className="mt-1 text-xs leading-snug opacity-80">
                Pick a provider, paste your key, then click into any comment or reply box.
              </p>
            </div>
          </Alert>
        )}

        <div className="space-y-3.5 rounded-xl border bg-card p-3.5 shadow-sm">
          <ProviderSelect
            value={settings.providerId}
            onChange={(providerId: ProviderId) => changeProvider(settings, update, providerId)}
          />
          <ModelSelect
            provider={settings.providerId}
            model={settings.model}
            onChange={(model) => update({ model })}
          />
          <Separator />
          <ApiKeyInput settings={settings} onChange={(apiKey) => update({ apiKey })} />
        </div>

        <StyleLengthCard settings={settings} update={update} />

        <PersonaCard persona={settings.persona} onChange={(patch) => update({ persona: patch })} />
      </div>

      <Separator />
      <footer className="flex items-center gap-1 px-2 py-1.5 text-xs">
        <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            <Github className="h-3.5 w-3.5" /> GitHub
          </a>
        </Button>
        <Button variant="ghost" size="sm" onClick={openOptions} className="text-muted-foreground">
          What's sent
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          Reset
        </Button>
      </footer>
    </div>
  )
}
