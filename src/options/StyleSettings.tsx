import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { type CustomStyle, MAX_CUSTOM_STYLES, type Settings, type SettingsPatch } from '@/llm/types'
import { BUILT_IN_STYLES, MY_STYLE_ID, newCustomStyle, resolveStyle } from '@/shared/styles'
import { Copy, Plus, Trash2 } from 'lucide-react'

interface Props {
  settings: Settings
  update: (patch: SettingsPatch) => Promise<Settings>
}

/** First example line of a style, shown as a taste of how it sounds. */
function firstSample(samples: string): string {
  return samples.split('\n').find((l) => l.trim().length > 0) ?? ''
}

function StyleOption({
  id,
  name,
  summary,
  sample,
  badge,
  selected,
  action,
}: {
  id: string
  name: string
  summary: string
  sample?: string
  badge?: string
  selected: boolean
  action?: React.ReactNode
}) {
  const inputId = `style-${id}`
  return (
    <div
      className={cn(
        'relative flex flex-col gap-2 rounded-xl border bg-card p-3 transition-colors hover:border-primary/60',
        selected && 'border-primary ring-1 ring-primary',
      )}
    >
      <Label htmlFor={inputId} className="flex cursor-pointer items-start gap-2.5 text-foreground">
        <RadioGroupItem id={inputId} value={id} className="mt-0.5" />
        <span className="min-w-0 flex-1 space-y-1">
          <span className="flex flex-wrap items-center gap-1.5 text-sm font-medium leading-none">
            {name}
            {badge && <Badge variant="secondary">{badge}</Badge>}
          </span>
          <span className="block text-xs font-normal leading-snug text-muted-foreground">
            {summary}
          </span>
        </span>
      </Label>
      {sample && (
        <p className="rounded-md bg-muted/60 px-2.5 py-1.5 text-xs italic leading-snug text-muted-foreground">
          “{sample}”
        </p>
      )}
      {action && <div className="flex justify-end">{action}</div>}
    </div>
  )
}

export function StyleSettings({ settings, update }: Props) {
  const active = resolveStyle(settings)
  const custom = settings.customStyles
  const full = custom.length >= MAX_CUSTOM_STYLES
  const editing = custom.find((s) => s.id === active.id)

  function addStyle(from?: Partial<CustomStyle>) {
    if (full) return
    const style = newCustomStyle(from)
    void update({ customStyles: [...custom, style], writingStyle: style.id })
  }

  function editStyle(id: string, patch: Partial<CustomStyle>) {
    void update({ customStyles: custom.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
  }

  function deleteStyle(style: CustomStyle) {
    if (!confirm(`Delete the style "${style.name || 'Untitled style'}"?`)) return
    void update({
      customStyles: custom.filter((s) => s.id !== style.id),
      ...(settings.writingStyle === style.id ? { writingStyle: MY_STYLE_ID } : {}),
    })
  }

  const mySample = firstSample(settings.persona.voiceSamples)

  return (
    <div className="space-y-5">
      <RadioGroup
        value={active.id}
        onValueChange={(writingStyle) => update({ writingStyle })}
        className="grid gap-3 sm:grid-cols-2"
        aria-label="Writing style"
      >
        <StyleOption
          id={MY_STYLE_ID}
          name="My style"
          badge="Default"
          summary={
            settings.persona.voiceNotes.trim() || mySample
              ? 'Your own voice notes and samples from “Your voice” above.'
              : 'Fill in “Your voice” above, or start from one of the styles below.'
          }
          sample={mySample}
          selected={active.id === MY_STYLE_ID}
        />
        {custom.map((s) => (
          <StyleOption
            key={s.id}
            id={s.id}
            name={s.name.trim() || 'Untitled style'}
            badge="Saved"
            summary={s.voiceNotes.trim() || 'No voice notes yet.'}
            sample={firstSample(s.voiceSamples)}
            selected={active.id === s.id}
          />
        ))}
        {BUILT_IN_STYLES.map((s) => (
          <StyleOption
            key={s.id}
            id={s.id}
            name={s.name}
            summary={s.summary}
            sample={firstSample(s.voiceSamples)}
            selected={active.id === s.id}
            action={
              <Button
                variant="ghost"
                size="sm"
                disabled={full}
                onClick={() =>
                  addStyle({
                    name: `${s.name} (my version)`,
                    voiceNotes: s.voiceNotes,
                    voiceSamples: s.voiceSamples,
                  })
                }
                className="h-7 text-xs text-muted-foreground"
              >
                <Copy className="h-3.5 w-3.5" /> Copy and edit
              </Button>
            }
          />
        ))}
      </RadioGroup>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" disabled={full} onClick={() => addStyle()}>
          <Plus className="h-4 w-4" /> New style
        </Button>
        <p className="text-xs text-muted-foreground">
          {full
            ? `You can save up to ${MAX_CUSTOM_STYLES} styles. Delete one to add another.`
            : 'Built-in styles are starting points. Copy one to make it yours.'}
        </p>
      </div>

      {editing && (
        <div className="space-y-4 rounded-xl border border-primary/40 bg-primary/5 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Edit “{editing.name.trim() || 'Untitled style'}”</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => deleteStyle(editing)}
              className="h-7 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="style-edit-name">Name</Label>
            <Input
              id="style-edit-name"
              value={editing.name}
              maxLength={40}
              placeholder="e.g. Founder me"
              onChange={(e) => editStyle(editing.id, { name: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="style-edit-notes">Voice notes</Label>
            <Textarea
              id="style-edit-notes"
              rows={2}
              className="resize-none"
              value={editing.voiceNotes}
              placeholder="e.g. Short, direct, no emoji, a little dry"
              onChange={(e) => editStyle(editing.id, { voiceNotes: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="style-edit-samples">Example comments</Label>
            <Textarea
              id="style-edit-samples"
              rows={4}
              className="resize-none"
              value={editing.voiceSamples}
              placeholder="Three to five comments in this style, one per line"
              onChange={(e) => editStyle(editing.id, { voiceSamples: e.target.value })}
            />
            <p className="text-[11px] text-muted-foreground">
              The AI copies how these sound (length, tone, emoji), never what they say.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
