import { cn } from '@/lib/utils'
import { type QuipSvgOptions, quipSvg } from '@/shared/quip'
import { useEffect, useMemo, useState } from 'react'

/** True while the OS is in dark mode (the popup and options follow it). */
function usePrefersDark(): boolean {
  const query = '(prefers-color-scheme: dark)'
  const [dark, setDark] = useState(() => window.matchMedia?.(query).matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia?.(query)
    if (!mq) return
    const on = (e: MediaQueryListEvent) => setDark(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return dark
}

interface QuipProps extends Omit<QuipSvgOptions, 'onDark'> {
  className?: string
  /** Accessible name; omit when the mascot is decorative. */
  label?: string
}

/** Quip, the InlineAI mascot, for React surfaces (popup and options page). */
export function Quip({ className, label, size = 32, mood, spark, detail }: QuipProps) {
  const onDark = usePrefersDark()
  const resolved = detail ?? (size < 28 ? 'simple' : 'full')
  const html = useMemo(
    () => quipSvg({ mood, spark, detail: resolved, size, onDark }),
    [mood, spark, resolved, size, onDark],
  )
  return (
    <span
      className={cn('inline-flex shrink-0', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: static SVG built from constants
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
