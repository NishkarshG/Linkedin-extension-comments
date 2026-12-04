import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

// ---------------------------------------------------------------------------
// Flat 2D icons for the settings page titles.
//
// Solid, filled shapes (not line icons) in Quip's violet with a few warm
// accents, sitting on a soft tinted disc. No gradients, bevels or shadows:
// depth comes only from a second, lighter tone on each shape. The disc uses
// the theme's primary colour, so it adapts to dark mode.
// ---------------------------------------------------------------------------

export type SectionIconName =
  | 'key'
  | 'person'
  | 'palette'
  | 'ruler'
  | 'cursor'
  | 'sliders'
  | 'eye'
  | 'scroll'

const C = {
  violet: '#5B4FE9',
  deep: '#3F34C4',
  light: '#8C84FF',
  soft: '#C9C4FF',
  paper: '#FFFFFF',
  ink: '#1F1870',
  pink: '#FF7AA2',
  amber: '#FFC14D',
  mint: '#3FCFA9',
}

/** Four-point sparkle. */
const Sparkle = ({
  x,
  y,
  s = 1,
  fill = C.amber,
}: { x: number; y: number; s?: number; fill?: string }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0-4C.5-1.2 1.2-.5 4 0 1.2.5.5 1.2 0 4-.5 1.2-1.2.5-4 0-1.2-.5-.5-1.2 0-4Z"
    fill={fill}
  />
)

const ICONS: Record<SectionIconName, ReactNode> = {
  key: (
    <>
      <g transform="rotate(-38 24 24)">
        <rect x="21" y="21" width="22" height="6" rx="3" fill={C.violet} />
        <rect x="32.5" y="24" width="4" height="8" rx="1.6" fill={C.deep} />
        <rect x="38.5" y="24" width="4" height="6" rx="1.6" fill={C.deep} />
        <path
          fillRule="evenodd"
          d="M4 24a10 10 0 1 0 20 0a10 10 0 1 0-20 0ZM10 24a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z"
          fill={C.violet}
        />
        {/* Lighter tone on the upper half of the bow. */}
        <path d="M5.4 19A10 10 0 0 1 22.6 19L17.2 21.6A4 4 0 0 0 10.8 21.6Z" fill={C.light} />
      </g>
      <Sparkle x={38} y={10} s={1.2} />
      <Sparkle x={32} y={5.5} s={0.6} fill={C.pink} />
    </>
  ),

  person: (
    <>
      <path
        d="M6.5 40c0-7.6 6-12.5 13.5-12.5S33.5 32.4 33.5 40a2 2 0 0 1-2 2h-23a2 2 0 0 1-2-2Z"
        fill={C.violet}
      />
      <path d="M8 36.5c1.6-5 6.2-8 12-8 2.2 0 4.2.4 6 1.2-8.2.4-13.7 3.6-18 6.8Z" fill={C.light} />
      <circle cx="20" cy="16.5" r="8" fill={C.violet} />
      <path d="M13 14.5a7.5 7.5 0 0 1 12.5-4.4c-5.2-.6-9.6 1.2-12.5 4.4Z" fill={C.light} />
      {/* Speech bubble: the voice. */}
      <path
        d="M31.5 5h10A3.5 3.5 0 0 1 45 8.5v5.5a3.5 3.5 0 0 1-3.5 3.5h-4.8l-4 3.4.6-3.4h-1.8A3.5 3.5 0 0 1 28 14V8.5A3.5 3.5 0 0 1 31.5 5Z"
        fill={C.pink}
      />
      {[32.4, 36.5, 40.6].map((cx) => (
        <circle key={cx} cx={cx} cy="11.3" r="1.4" fill={C.paper} />
      ))}
    </>
  ),

  palette: (
    <>
      <path
        d="M24 5.5C13 5.5 4.5 13.5 4.5 23.5S12.2 41.5 22 41.5c3.2 0 4.5-2.3 3.5-4.8-1-2.8.8-5.2 3.8-5.2h3.6c6.5 0 10.6-3.8 10.6-10C43.5 12.8 35 5.5 24 5.5Z"
        fill={C.violet}
      />
      <path
        d="M6.8 19.5C8.9 11.8 15.7 7.5 24 7.5c4 0 7.6 1 10.4 2.8C24.6 8.6 12.7 11 6.8 19.5Z"
        fill={C.light}
      />
      <circle cx="16" cy="32" r="3.2" fill={C.soft} />
      <circle cx="13.5" cy="21.5" r="3.6" fill={C.pink} />
      <circle cx="20" cy="13.8" r="3.6" fill={C.amber} />
      <circle cx="29.5" cy="13.2" r="3.6" fill={C.mint} />
      <circle cx="35.5" cy="21" r="3.6" fill={C.paper} />
    </>
  ),

  ruler: (
    <g transform="rotate(-35 24 24)">
      <rect x="2.5" y="16.5" width="43" height="15" rx="3.5" fill={C.violet} />
      <path d="M2.5 24V20a3.5 3.5 0 0 1 3.5-3.5h36a3.5 3.5 0 0 1 3.5 3.5v4Z" fill={C.light} />
      {[8, 13, 18, 23, 28, 33, 38].map((x, i) => (
        <rect
          key={x}
          x={x - 0.9}
          y="16.5"
          width="1.8"
          height={i % 2 === 0 ? 7.5 : 5}
          rx="0.9"
          fill={C.paper}
        />
      ))}
      <circle cx="40.5" cy="27.5" r="1.6" fill={C.deep} />
    </g>
  ),

  cursor: (
    <>
      <path
        d="M14.2 12.6c-.5-1.6 1-3 2.6-2.4l22.6 8.6c1.8.7 1.7 3.2-.1 3.8l-8.5 2.8 7 7c1 1 1 2.6 0 3.6l-1.6 1.6c-1 1-2.6 1-3.6 0l-7-7-2.8 8.5c-.6 1.8-3.1 1.9-3.8.1Z"
        fill={C.violet}
      />
      <path d="M16.6 13.2 33 19.4l-11.8 3.9-2.5 7.6Z" fill={C.light} />
      {/* Click burst. */}
      <g fill={C.amber}>
        <rect x="10.2" y="2.5" width="3" height="6" rx="1.5" transform="rotate(-15 11.7 5.5)" />
        <rect x="2.8" y="9.7" width="6" height="3" rx="1.5" transform="rotate(15 5.8 11.2)" />
        <rect x="3.6" y="2.9" width="3" height="5.6" rx="1.5" transform="rotate(-45 5.1 5.7)" />
      </g>
    </>
  ),

  sliders: (
    <>
      <rect x="4" y="12.5" width="40" height="7" rx="3.5" fill={C.soft} />
      <rect x="4" y="28.5" width="40" height="7" rx="3.5" fill={C.soft} />
      <rect x="4" y="12.5" width="15" height="7" rx="3.5" fill={C.light} />
      <rect x="4" y="28.5" width="29" height="7" rx="3.5" fill={C.light} />
      <circle cx="17" cy="16" r="7" fill={C.violet} />
      <circle cx="17" cy="16" r="3" fill={C.paper} />
      <circle cx="31" cy="32" r="7" fill={C.violet} />
      <circle cx="31" cy="32" r="3" fill={C.paper} />
    </>
  ),

  eye: (
    <>
      <path
        d="M2.5 24C7.8 14.4 15.2 9.5 24 9.5S40.2 14.4 45.5 24C40.2 33.6 32.8 38.5 24 38.5S7.8 33.6 2.5 24Z"
        fill={C.violet}
      />
      <path
        d="M8 24c4.2-6.6 9.6-10 16-10s11.8 3.4 16 10c-4.2 6.6-9.6 10-16 10S12.2 30.6 8 24Z"
        fill={C.paper}
      />
      <circle cx="24" cy="24" r="8" fill={C.light} />
      <circle cx="24" cy="24" r="4.2" fill={C.ink} />
      <circle cx="21.6" cy="21.4" r="1.9" fill={C.paper} />
      <Sparkle x={41} y={8} s={1} />
    </>
  ),

  scroll: (
    <>
      <rect x="10" y="8" width="27" height="31" rx="2" fill={C.paper} />
      <rect x="10" y="8" width="5" height="31" fill={C.soft} />
      {[16, 21.5, 27, 32.5].map((y, i) => (
        <rect key={y} x="18" y={y} width={i % 2 ? 11 : 15} height="2.6" rx="1.3" fill={C.light} />
      ))}
      <rect x="6.5" y="4" width="32" height="8" rx="4" fill={C.violet} />
      <rect x="9" y="5.6" width="13" height="2.2" rx="1.1" fill={C.light} />
      <rect x="10" y="36" width="32" height="8" rx="4" fill={C.violet} />
      <rect x="12.5" y="37.6" width="13" height="2.2" rx="1.1" fill={C.light} />
      <circle cx="38.5" cy="40" r="2.2" fill={C.deep} />
    </>
  ),
}

/** A flat, filled 2D icon on a tinted disc, for section titles. */
export function SectionIcon({
  name,
  size = 44,
  className,
}: {
  name: SectionIconName
  size?: number
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn('shrink-0 overflow-visible', className)}
    >
      <circle cx="24" cy="24" r="23" style={{ fill: 'hsl(var(--primary) / 0.1)' }} />
      <g transform="translate(24 24) scale(0.78) translate(-24 -24)">{ICONS[name]}</g>
    </svg>
  )
}
