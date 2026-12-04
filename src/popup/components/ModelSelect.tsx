import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PROVIDERS, isRetiredModel, resolveModel } from '@/llm/types'
import type { ProviderId } from '@/shared/types'
import { useState } from 'react'

interface Props {
  provider: ProviderId
  model: string
  onChange: (model: string) => void
}

const CUSTOM = '__custom__'

export function ModelSelect({ provider, model, onChange }: Props) {
  const meta = PROVIDERS[provider]
  const list = meta.models === 'freeform' ? null : meta.models
  const effective = resolveModel({ providerId: provider, model })
  const retired = model.trim().length > 0 && isRetiredModel(model.trim())
  // Providers retire models often, so any provider can take a typed model id.
  // Remembered per provider, so switching provider resets it without an effect.
  const [customFor, setCustomFor] = useState<ProviderId | null>(null)
  const customMode = customFor === provider
  const isCustom = list !== null && (customMode || !list.includes(effective))

  return (
    <div className="space-y-1.5">
      <Label htmlFor="inlineai-model">Model</Label>
      {list === null ? (
        <Input
          id="inlineai-model"
          value={model}
          placeholder={meta.defaultModel}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="font-mono text-[13px]"
        />
      ) : (
        <Select
          value={isCustom ? CUSTOM : effective}
          onValueChange={(v) => {
            if (v === CUSTOM) {
              setCustomFor(provider)
            } else {
              setCustomFor(null)
              onChange(v)
            }
          }}
        >
          <SelectTrigger id="inlineai-model" className="font-mono text-[13px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {list.map((m) => (
              <SelectItem key={m} value={m} className="font-mono text-[13px]">
                {m}
                {m === meta.defaultModel && (
                  <span className="ml-2 font-sans text-[11px] text-muted-foreground">default</span>
                )}
              </SelectItem>
            ))}
            <SelectSeparator />
            <SelectItem value={CUSTOM}>Custom model id…</SelectItem>
          </SelectContent>
        </Select>
      )}
      {isCustom && (
        <Input
          aria-label="Custom model id"
          value={list?.includes(model) ? '' : model}
          placeholder="Exact model id from your provider"
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="font-mono text-[13px]"
        />
      )}
      {retired && (
        <p className="text-xs leading-snug text-destructive">
          {model} has been retired by the provider, so {meta.defaultModel} is used instead.
        </p>
      )}
      {meta.note && <p className="text-xs leading-snug text-muted-foreground">{meta.note}</p>}
    </div>
  )
}
