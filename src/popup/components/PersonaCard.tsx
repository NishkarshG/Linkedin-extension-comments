import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { Persona } from '@/llm/types'
import { ChevronDown, UserRound } from 'lucide-react'
import { useState } from 'react'

interface Props {
  persona: Persona
  onChange: (patch: Partial<Persona>) => void
  /** Start expanded (the full settings page), collapsed in the small popup. */
  defaultOpen?: boolean
  /** Drop the outer border when the parent already provides a card. */
  bare?: boolean
}

const FIELDS: Array<{
  key: keyof Persona
  label: string
  placeholder: string
  textarea?: boolean
  rows?: number
  hint?: string
}> = [
  { key: 'name', label: 'Name', placeholder: 'Optional' },
  { key: 'role', label: 'Role', placeholder: 'e.g. Product Designer' },
  { key: 'expertise', label: 'Expertise', placeholder: 'One sentence on what you know best' },
  { key: 'industry', label: 'Industry', placeholder: 'Optional, e.g. fintech' },
  {
    key: 'voiceNotes',
    label: 'Voice notes',
    placeholder: 'e.g. British, dry humour, allergic to corporate jargon',
    textarea: true,
  },
  {
    key: 'voiceSamples',
    label: 'Voice samples',
    placeholder: 'Paste 3 to 5 comments you wrote yourself, one per line',
    textarea: true,
    rows: 4,
    hint: 'The AI copies how you write (length, tone, emoji), never what you said.',
  },
]

export function PersonaCard({ persona, onChange, defaultOpen = false, bare = false }: Props) {
  const [open, setOpen] = useState(defaultOpen)
  const filled = Object.values(persona).filter((v) => v.trim().length > 0).length

  const fields = FIELDS.map((f) => {
    const fieldId = `inlineai-persona-${String(f.key)}`
    return (
      <div key={f.key} className={cn('space-y-1.5', bare && f.textarea && 'sm:col-span-2')}>
        <Label htmlFor={fieldId}>{f.label}</Label>
        {f.textarea ? (
          <Textarea
            id={fieldId}
            value={persona[f.key]}
            placeholder={f.placeholder}
            rows={f.rows ?? 2}
            onChange={(e) => onChange({ [f.key]: e.target.value })}
            className="resize-none"
          />
        ) : (
          <Input
            id={fieldId}
            value={persona[f.key]}
            placeholder={f.placeholder}
            onChange={(e) => onChange({ [f.key]: e.target.value })}
          />
        )}
        {f.hint && <p className="text-[11px] text-muted-foreground">{f.hint}</p>}
      </div>
    )
  })

  // On the settings page the surrounding card already has the title: show the fields only.
  if (bare) return <div className="grid gap-4 sm:grid-cols-2">{fields}</div>

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="overflow-hidden rounded-lg border bg-card"
    >
      <CollapsibleTrigger className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
          <UserRound className="h-4 w-4" />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-medium">Your voice</span>
          <span className="block text-xs text-muted-foreground">So replies sound like you</span>
        </span>
        {filled > 0 ? (
          <Badge variant="secondary">
            {filled}/{FIELDS.length}
          </Badge>
        ) : (
          <Badge variant="outline">Optional</Badge>
        )}
        <ChevronDown
          className={cn(
            'h-4 w-4 text-muted-foreground transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-3 border-t px-3.5 py-3.5">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Shapes the angle of your comments. A designer notices design decisions; a CFO notices unit
          economics. Every field is optional.
        </p>
        {fields}
      </CollapsibleContent>
    </Collapsible>
  )
}
