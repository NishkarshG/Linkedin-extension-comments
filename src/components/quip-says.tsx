import { Quip } from '@/components/quip'
import { cn } from '@/lib/utils'
import type { QuipMood } from '@/shared/quip'
import type { ReactNode } from 'react'

/**
 * Quip talking to the user: the mascot with a speech bubble beside it. Used
 * once per settings page to explain one thing in plain words (mostly privacy),
 * so the mascot guides rather than decorates.
 */
export function QuipSays({
  mood = 'idle',
  title,
  children,
  className,
}: {
  mood?: QuipMood
  title?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-end gap-3', className)}>
      <Quip size={44} mood={mood} label="InlineAI" className="mb-1 shrink-0" />
      <div className="relative min-w-0 flex-1 rounded-2xl rounded-bl-md border border-primary/20 bg-primary/5 px-4 py-3 text-sm leading-relaxed">
        {title && <p className="font-semibold text-foreground">{title}</p>}
        <div className={cn('text-muted-foreground', title && 'mt-0.5')}>{children}</div>
      </div>
    </div>
  )
}
