import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Settings, SettingsPatch } from '@/llm/types'
import { LENGTH_PRESETS } from '@/options/LengthSettings'
import { BUILT_IN_STYLES, MY_STYLE_ID, findBuiltInStyle, resolveStyle } from '@/shared/styles'

interface Props {
  settings: Settings
  update: (patch: SettingsPatch) => Promise<Settings>
}

/** Quick switches in the popup. Editing styles happens on the settings page. */
export function StyleLengthCard({ settings, update }: Props) {
  const style = resolveStyle(settings)
  const summary =
    findBuiltInStyle(style.id)?.summary ??
    (style.id === MY_STYLE_ID ? 'Your own voice notes and samples.' : 'One of your saved styles.')
  const limit = settings.wordLimit
  const isPreset = LENGTH_PRESETS.some((p) => p.words === limit)

  return (
    <div className="space-y-2 rounded-xl border bg-card p-3.5 shadow-sm">
      <div className="grid grid-cols-[1fr_auto] gap-2.5">
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="inlineai-style">Writing as</Label>
          <Select value={style.id} onValueChange={(writingStyle) => update({ writingStyle })}>
            <SelectTrigger id="inlineai-style">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={MY_STYLE_ID}>My style</SelectItem>
              {settings.customStyles.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name.trim() || 'Untitled style'}
                </SelectItem>
              ))}
              <SelectSeparator />
              {BUILT_IN_STYLES.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-[118px] space-y-1.5">
          <Label htmlFor="inlineai-length">Length</Label>
          <Select value={String(limit)} onValueChange={(v) => update({ wordLimit: Number(v) })}>
            <SelectTrigger id="inlineai-length">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LENGTH_PRESETS.map((p) => (
                <SelectItem key={p.words} value={String(p.words)}>
                  {p.words === 0 ? 'Auto' : `${p.label} · ${p.words}`}
                </SelectItem>
              ))}
              {!isPreset && <SelectItem value={String(limit)}>Custom · {limit}</SelectItem>}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-xs leading-snug text-muted-foreground">{summary}</p>
    </div>
  )
}
