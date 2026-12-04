import { Quip } from '@/components/quip'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { Settings, SettingsPatch } from '@/llm/types'
import { COMMENT_ANGLES, type CommentAngle, type EntryStyle } from '@/shared/types'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

/** A tiny drawing of a comment box, so each choice shows what it looks like. */
function MiniBox({ children, below }: { children?: ReactNode; below?: ReactNode }) {
  return (
    <div className="space-y-1.5 rounded-lg bg-muted/60 p-2.5" aria-hidden="true">
      <div className="flex h-8 items-center justify-between gap-2 rounded-full border bg-card pl-3 pr-1 text-[11px] text-muted-foreground">
        <span className="truncate">Add a comment…</span>
        {children}
      </div>
      {below}
    </div>
  )
}

function MiniPill({ arrow }: { arrow: boolean }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-stretch whitespace-nowrap text-[10px] font-semibold text-foreground">
      <span
        className={cn(
          'inline-flex items-center gap-1 border bg-card pl-1.5 pr-2',
          arrow ? 'rounded-l-full' : 'rounded-full',
        )}
      >
        <Quip size={13} detail="simple" /> Write with AI
      </span>
      {arrow && (
        <span className="-ml-px inline-flex items-center rounded-r-full border bg-card px-1 text-muted-foreground">
          <ChevronDown className="h-3 w-3" />
        </span>
      )}
    </span>
  )
}

const STYLES: Array<{
  id: EntryStyle
  title: string
  body: string
  badge?: string
  preview: (arrow: boolean) => ReactNode
}> = [
  {
    id: 'pill',
    title: 'Pill in the box',
    body: 'The pill appears in the corner when you click into a comment box. One click writes; the arrow lets you pick an angle.',
    badge: 'Default',
    preview: (arrow) => (
      <MiniBox>
        <MiniPill arrow={arrow} />
      </MiniBox>
    ),
  },
  {
    id: 'chips',
    title: 'Pill and angle chips',
    body: 'The pill, plus a row of angles under the box. Best if you almost always choose what kind of comment to write.',
    preview: () => (
      <MiniBox
        below={
          <div className="flex flex-wrap gap-1">
            {COMMENT_ANGLES.slice(0, 3).map((a) => (
              <span
                key={a.id}
                className="rounded-full border bg-card px-2 py-0.5 text-[10px] font-semibold text-primary"
              >
                {a.label}
              </span>
            ))}
          </div>
        }
      >
        <MiniPill arrow={false} />
      </MiniBox>
    ),
  },
  {
    id: 'shortcut',
    title: 'Keyboard shortcut only',
    body: 'Nothing appears until you press Alt+Shift+W in a comment box. For people who find any button distracting.',
    preview: () => (
      <MiniBox>
        <span className="mr-1 rounded border bg-card px-1.5 py-0.5 font-mono text-[10px] text-foreground">
          Alt+Shift+W
        </span>
      </MiniBox>
    ),
  },
]

export function EntrySettings({
  settings,
  update,
}: {
  settings: Settings
  update: (patch: SettingsPatch) => Promise<Settings>
}) {
  const arrow = settings.showAngleMenu
  return (
    <div className="space-y-5">
      <RadioGroup
        value={settings.entryStyle}
        onValueChange={(v) => update({ entryStyle: v as EntryStyle })}
        className="grid gap-3"
        aria-label="How InlineAI appears in comment boxes"
      >
        {STYLES.map((s) => {
          const id = `entry-${s.id}`
          const selected = settings.entryStyle === s.id
          return (
            <Label
              key={s.id}
              htmlFor={id}
              className={cn(
                'flex cursor-pointer flex-col-reverse gap-3 rounded-xl border bg-card p-3 text-foreground transition-colors hover:border-primary/60 sm:flex-row sm:items-center',
                selected && 'border-primary ring-1 ring-primary',
              )}
            >
              <span className="flex flex-1 items-start gap-2.5">
                <RadioGroupItem id={id} value={s.id} className="mt-0.5" />
                <span className="space-y-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium leading-none">
                    {s.title}
                    {s.badge && <Badge variant="secondary">{s.badge}</Badge>}
                  </span>
                  <span className="block text-xs font-normal leading-snug text-muted-foreground">
                    {s.body}
                  </span>
                </span>
              </span>
              <span className="block w-full shrink-0 sm:w-[250px]">
                {s.preview(s.id === 'pill' && arrow)}
              </span>
            </Label>
          )
        })}
      </RadioGroup>

      <Separator />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="opt-default-angle">What one click writes</Label>
          <Select
            value={settings.defaultAngle}
            onValueChange={(v) => update({ defaultAngle: v as CommentAngle })}
          >
            <SelectTrigger id="opt-default-angle">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Best fit for the post</SelectItem>
              {COMMENT_ANGLES.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-[11px] text-muted-foreground">
            Also used by the keyboard shortcut. "Best fit" lets InlineAI choose, and can skip spam
            and bait (see Helpful extras below).
          </p>
        </div>

        {settings.entryStyle === 'pill' && (
          <div className="flex items-start justify-between gap-4 rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label htmlFor="opt-angle-menu" className="text-sm text-foreground">
                Angle arrow on the pill
              </Label>
              <p className="text-xs leading-snug text-muted-foreground">
                Turn off for the plainest pill. One click still writes.
              </p>
            </div>
            <Switch
              id="opt-angle-menu"
              checked={settings.showAngleMenu}
              onCheckedChange={(showAngleMenu) => update({ showAngleMenu })}
            />
          </div>
        )}
      </div>
    </div>
  )
}
