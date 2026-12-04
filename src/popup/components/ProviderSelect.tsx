import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PROVIDERS } from '@/llm/types'
import { PROVIDER_IDS, type ProviderId } from '@/shared/types'

interface Props {
  value: ProviderId
  onChange: (provider: ProviderId) => void
}

export function ProviderSelect({ value, onChange }: Props) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="inlineai-provider">Provider</Label>
      <Select value={value} onValueChange={(v) => onChange(v as ProviderId)}>
        <SelectTrigger id="inlineai-provider">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PROVIDER_IDS.map((id) => (
            <SelectItem key={id} value={id}>
              {PROVIDERS[id].displayName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
