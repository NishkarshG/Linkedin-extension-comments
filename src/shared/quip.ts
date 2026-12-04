// Quip, the InlineAI mascot: a speech bubble that only speaks when asked.
// One source of truth for every surface: the React popup/options (via
// components/quip.tsx) and the content-script pill (plain SVG string, no React).

export type QuipMood = 'idle' | 'writing' | 'happy' | 'angry' | 'skip'

/** `full` has pupils, cheeks and a mouth (32px and up); `simple` reads at 16 to 20px. */
export type QuipDetail = 'full' | 'simple'

export const QUIP_COLORS = {
  violet: '#5B4FE9',
  violetShade: '#4337C9',
  violetDark: '#7C72FF',
  ink: '#1E1A4D',
  blush: '#FF8FB1',
  spark: '#FFC23D',
  red: '#E5484D',
  redShade: '#B4232A',
  redInk: '#3A0A0D',
  grey: '#8C88B8',
} as const

const BODY =
  'M30 20H90C105 20 112 28 112 43V65C112 80 105 88 90 88H54L36 103C33 105.5 29.5 103.5 30.5 100L34 88H30C15 88 8 80 8 65V43C8 28 15 20 30 20Z'
const SHADE = 'M112 52V65C112 80 105 88 90 88H54L50 91.5C60 84 96 86 104 70C109 61 110 56 112 52Z'
const SPARK = 'M10 0C11 7 13 9 20 10C13 11 11 13 10 20C9 13 7 11 0 10C7 9 9 7 10 0Z'

// Keyframes travel with the SVG so it animates in a Shadow DOM or a React page alike.
const STYLE =
  '<style>' +
  '.qb{animation:qb 4.5s infinite;transform-box:fill-box;transform-origin:center}' +
  '@keyframes qb{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}' +
  '.qd{animation:qd 1s infinite;transform-box:fill-box}' +
  '.qd2{animation-delay:.15s}.qd3{animation-delay:.3s}' +
  '@keyframes qd{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-9px)}}' +
  '.qs{animation:qs 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
  '@keyframes qs{0%,100%{transform:scale(1)}50%{transform:scale(.65) rotate(20deg)}}' +
  '.qa{animation:qa 2.2s infinite;transform-box:fill-box;transform-origin:center bottom}' +
  '@keyframes qa{0%,70%,100%{transform:translateX(0) rotate(0)}74%{transform:translateX(-4px) rotate(-3deg)}' +
  '78%{transform:translateX(4px) rotate(3deg)}82%{transform:translateX(-3px) rotate(-2deg)}86%{transform:translateX(2px)}}' +
  '@media (prefers-reduced-motion:reduce){.qb,.qd,.qs,.qa{animation:none}}' +
  '</style>'

function body(fill: string, shade: string | null, highlight: boolean): string {
  let s = `<path d="${BODY}" fill="${fill}"/>`
  if (shade) s += `<path d="${SHADE}" fill="${shade}"/>`
  if (highlight)
    s += '<rect x="18" y="28" width="22" height="7" rx="3.5" fill="#fff" opacity=".28"/>'
  return s
}

function face(mood: QuipMood, detail: QuipDetail, ink: string): string {
  const C = QUIP_COLORS
  if (detail === 'simple') {
    switch (mood) {
      case 'writing':
        return '<circle class="qd" cx="38" cy="55" r="10" fill="#fff"/><circle class="qd qd2" cx="60" cy="55" r="10" fill="#fff"/><circle class="qd qd3" cx="82" cy="55" r="10" fill="#fff"/>'
      case 'happy':
        return '<path d="M35 60Q46 42 57 60M63 60Q74 42 85 60" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>'
      case 'angry':
        return '<path d="M28 36L56 50M92 36L64 50" stroke="#fff" stroke-width="10" stroke-linecap="round"/><ellipse cx="46" cy="61" rx="9" ry="7" fill="#fff"/><ellipse cx="74" cy="61" rx="9" ry="7" fill="#fff"/>'
      case 'skip':
        return `<ellipse cx="46" cy="56" rx="10" ry="8" fill="#fff"/><ellipse cx="74" cy="56" rx="10" ry="8" fill="#fff"/><path d="M34 46H58M62 46H86" stroke="${C.grey}" stroke-width="9"/>`
      default:
        return '<g class="qb"><ellipse cx="45" cy="54" rx="10" ry="13" fill="#fff"/><ellipse cx="75" cy="54" rx="10" ry="13" fill="#fff"/></g>'
    }
  }
  const cheeks = `<ellipse cx="33" cy="68" rx="6" ry="3.5" fill="${C.blush}" opacity=".8"/><ellipse cx="87" cy="68" rx="6" ry="3.5" fill="${C.blush}" opacity=".8"/>`
  switch (mood) {
    case 'writing':
      return '<circle class="qd" cx="40" cy="55" r="7" fill="#fff"/><circle class="qd qd2" cx="60" cy="55" r="7" fill="#fff"/><circle class="qd qd3" cx="80" cy="55" r="7" fill="#fff"/>'
    case 'happy':
      return `<path d="M38 56Q46 44 54 56M66 56Q74 44 82 56" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>${cheeks}<path d="M50 67Q60 78 70 67Z" stroke="${ink}" stroke-width="3" fill="${ink}" stroke-linejoin="round"/>`
    case 'angry':
      return `<path d="M33 37L55 47M87 37L65 47" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><path d="M37 50Q46 47 55 53Q55 63 46 63Q37 63 37 54Z" fill="#fff"/><path d="M83 50Q74 47 65 53Q65 63 74 63Q83 63 83 54Z" fill="#fff"/><circle cx="48" cy="57" r="4.4" fill="${ink}"/><circle cx="72" cy="57" r="4.4" fill="${ink}"/><rect x="47" y="69" width="26" height="10" rx="4" fill="#fff" stroke="${ink}" stroke-width="2.5"/><path d="M53.5 69V79M60 69V79M66.5 69V79" stroke="${ink}" stroke-width="2"/>`
    case 'skip':
      return `<ellipse cx="46" cy="54" rx="8" ry="7" fill="#fff"/><ellipse cx="74" cy="54" rx="8" ry="7" fill="#fff"/><circle cx="51" cy="55" r="4" fill="${ink}"/><circle cx="79" cy="55" r="4" fill="${ink}"/><path d="M38 48H54M66 48H82" stroke="${C.grey}" stroke-width="6"/><path d="M53 72H67" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`
    default:
      return `<g class="qb"><ellipse cx="46" cy="52" rx="8" ry="10.5" fill="#fff"/><ellipse cx="74" cy="52" rx="8" ry="10.5" fill="#fff"/><circle cx="48" cy="55" r="4.6" fill="${ink}"/><circle cx="76" cy="55" r="4.6" fill="${ink}"/><circle cx="49.6" cy="53" r="1.6" fill="#fff"/><circle cx="77.6" cy="53" r="1.6" fill="#fff"/></g>${cheeks}<path d="M54 70Q60 75 66 70" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  }
}

export interface QuipSvgOptions {
  mood?: QuipMood
  detail?: QuipDetail
  size?: number
  /** Brighter violet for dark backgrounds. */
  onDark?: boolean
  /** Small twinkling spark (happy moments, hero art). */
  spark?: boolean
}

/** Quip as an SVG string. */
export function quipSvg({
  mood = 'idle',
  detail = 'full',
  size = 24,
  onDark = false,
  spark = false,
}: QuipSvgOptions = {}): string {
  const C = QUIP_COLORS
  const angry = mood === 'angry'
  const fill = angry ? C.red : mood === 'skip' ? C.grey : onDark ? C.violetDark : C.violet
  const shade = detail === 'full' && mood !== 'skip' ? (angry ? C.redShade : C.violetShade) : null
  const ink = angry ? C.redInk : C.ink
  const inner = body(fill, shade, detail === 'full' && mood !== 'skip') + face(mood, detail, ink)
  const sparkSvg = spark
    ? `<svg class="qs" x="94" y="0" width="22" height="22" viewBox="0 0 20 20"><path d="${SPARK}" fill="${C.spark}"/></svg>`
    : ''
  const wrapped = angry ? `<g class="qa">${inner}</g>` : inner
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true" focusable="false" style="overflow:visible;display:block">${STYLE}${wrapped}${sparkSvg}</svg>`
}
