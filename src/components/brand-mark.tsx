import { cn } from '@/lib/utils'

/**
 * The static InlineAI logo: the extension's toolbar icon (assets/brand/icon*.svg),
 * a violet tile with a white speech bubble. Use it wherever the product name
 * appears; Quip, the animated mascot, is for talking to the user.
 */
export function BrandMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 128 128"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <rect width="128" height="128" rx="30" fill="#5B4FE9" />
      <g transform="translate(14 14) scale(0.8333)">
        <path
          d="M30 20H90C105 20 112 28 112 43V65C112 80 105 88 90 88H54L36 103C33 105.5 29.5 103.5 30.5 100L34 88H30C15 88 8 80 8 65V43C8 28 15 20 30 20Z"
          fill="#fff"
        />
        <ellipse cx="45" cy="54" rx="9" ry="12" fill="#5B4FE9" />
        <ellipse cx="75" cy="54" rx="9" ry="12" fill="#5B4FE9" />
      </g>
    </svg>
  )
}
