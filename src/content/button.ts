import { type QuipMood, quipSvg } from '@/shared/quip'
import {
  COMMENT_ANGLES,
  type CommentAngle,
  type DraftMode,
  SKIP_REASONS,
  type SkipReason,
} from '@/shared/types'
import styles from './styles.css?inline'

const CHEVRON_SVG =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'

/** Which extra controls the pill shows (from the "How Quip appears" settings). */
export interface ButtonOptions {
  /** The small arrow that opens the angle menu. */
  angleMenu: boolean
  /** A row of angle chips under the comment box. */
  chips: boolean
}

/** How long Quip stays happy after writing a comment, or shrugs at a skipped post. */
const MOOD_MS = 1600

/** Hover pause before Quip's hint appears. */
const HINT_DELAY_MS = 450

/** How long the skip notice (reason and "Write anyway") stays up. */
const SKIP_NOTICE_MS = 7000

export type ButtonState = 'default' | 'loading' | 'error'

/** Menu items shown only when the box holds the user's own words. */
const DRAFT_ACTIONS: Array<{ id: DraftMode; label: string; hint: string }> = [
  { id: 'expand', label: 'Expand my notes', hint: 'Turn what you typed into a full comment' },
  { id: 'polish', label: 'Polish my comment', hint: 'Keep your words, fix the wording' },
]

/** Room the "Expand" pill needs beside the box before it falls back to the icon. */
const EXPAND_PILL_WIDTH = 86

/**
 * A single floating "Write with AI" pill rendered inside a Shadow DOM and
 * positioned next to whichever comment input is currently active.
 */
export class InlineButton {
  private readonly host: HTMLDivElement
  private readonly wrap: HTMLDivElement
  private readonly group: HTMLDivElement
  private readonly pill: HTMLButtonElement
  private readonly more: HTMLButtonElement
  private readonly menu: HTMLDivElement
  private readonly chipsRow: HTMLDivElement
  private angleHandler: ((angle: CommentAngle) => void) | null = null
  private draftHandler: ((mode: DraftMode) => void) | null = null
  private writeAnywayHandler: (() => void) | null = null
  /** Tells the pill whether the box holds the user's own words (not an AI comment). */
  private draftChecker: ((target: HTMLElement) => boolean) | null = null
  private draftMode = false
  private readonly draftSection: HTMLDivElement
  private options: ButtonOptions = { angleMenu: true, chips: false }
  private readonly iconEl: HTMLSpanElement
  private readonly labelEl: HTMLSpanElement
  private readonly tooltip: HTMLDivElement
  /** Quip's own hover hint (the browser's title tooltip drops below and gets cut off). */
  private readonly hint: HTMLDivElement
  private hintTimer: number | null = null
  private target: HTMLElement | null = null
  private clickHandler: (() => void) | null = null
  private state: ButtonState = 'default'
  private mood: QuipMood = 'idle'
  private tooltipTimer: number | null = null
  private successTimer: number | null = null
  private readonly reposition = (): void => this.position()
  /** Once the box has text, the pill moves out of the way so it never covers it. */
  private readonly onTargetInput = (): void => this.position()

  constructor() {
    this.host = document.createElement('div')
    this.host.setAttribute('data-inlineai-host', '')
    this.host.style.cssText =
      'position:fixed;z-index:2147483600;top:0;left:0;display:none;margin:0;padding:0;'

    const root = this.host.attachShadow({ mode: 'open' })

    const style = document.createElement('style')
    style.textContent = styles

    this.wrap = document.createElement('div')
    this.wrap.className = 'wrap'
    this.group = document.createElement('div')
    this.group.className = 'group'

    this.pill = document.createElement('button')
    this.pill.className = 'pill'
    this.pill.type = 'button'
    this.pill.setAttribute('data-state', 'default')
    this.pill.setAttribute('aria-label', 'Write a comment with AI (Alt+Shift+W)')
    this.pill.setAttribute('aria-keyshortcuts', 'Alt+Shift+W')

    this.iconEl = document.createElement('span')
    this.iconEl.className = 'icon'
    this.iconEl.innerHTML = this.quip('idle')

    this.labelEl = document.createElement('span')
    this.labelEl.className = 'label'
    this.labelEl.textContent = 'Write with AI'

    this.hint = document.createElement('div')
    this.hint.className = 'hint'
    this.hint.setAttribute('aria-hidden', 'true')

    this.tooltip = document.createElement('div')
    this.tooltip.className = 'tooltip'
    this.tooltip.setAttribute('role', 'status')

    // The arrow half of the split pill: opens the angle menu.
    this.more = document.createElement('button')
    this.more.className = 'more'
    this.more.type = 'button'
    this.more.setAttribute('aria-label', 'Choose what kind of comment to write')
    this.more.setAttribute('aria-haspopup', 'menu')
    this.more.setAttribute('aria-expanded', 'false')
    this.more.innerHTML = CHEVRON_SVG

    this.menu = document.createElement('div')
    this.menu.className = 'menu'
    this.menu.setAttribute('role', 'menu')
    this.menu.hidden = true
    // With the user's own words in the box: expand or polish them first, then the
    // angles, which then expand the notes in that direction.
    this.draftSection = document.createElement('div')
    this.draftSection.className = 'menu-section'
    this.draftSection.setAttribute('role', 'none')
    this.draftSection.hidden = true
    for (const action of DRAFT_ACTIONS) {
      const item = document.createElement('button')
      item.type = 'button'
      item.className = 'menu-item'
      item.setAttribute('role', 'menuitem')
      item.dataset.draft = action.id
      const title = document.createElement('span')
      title.className = 'menu-title'
      title.textContent = action.label
      const hint = document.createElement('span')
      hint.className = 'menu-hint'
      hint.textContent = action.hint
      item.append(title, hint)
      this.draftSection.append(item)
    }
    const angleLabel = document.createElement('div')
    angleLabel.className = 'menu-label'
    angleLabel.setAttribute('role', 'none')
    angleLabel.textContent = 'Or expand them as'
    this.draftSection.append(angleLabel)
    this.menu.append(this.draftSection)
    for (const angle of COMMENT_ANGLES) {
      const item = document.createElement('button')
      item.type = 'button'
      item.className = 'menu-item'
      item.setAttribute('role', 'menuitem')
      item.dataset.angle = angle.id
      const title = document.createElement('span')
      title.className = 'menu-title'
      title.textContent = angle.label
      const hint = document.createElement('span')
      hint.className = 'menu-hint'
      hint.textContent = angle.hint
      item.append(title, hint)
      this.menu.append(item)
    }

    // Optional row of angle chips under the comment box.
    this.chipsRow = document.createElement('div')
    this.chipsRow.className = 'chips'
    this.chipsRow.setAttribute('role', 'group')
    this.chipsRow.setAttribute('aria-label', 'Write a comment with AI')
    this.chipsRow.hidden = true
    for (const angle of COMMENT_ANGLES) {
      const chip = document.createElement('button')
      chip.type = 'button'
      chip.className = 'chip'
      chip.dataset.angle = angle.id
      chip.title = angle.hint
      chip.textContent = angle.label
      this.chipsRow.append(chip)
    }

    this.pill.append(this.iconEl, this.labelEl)
    this.group.append(this.pill, this.more)
    this.wrap.append(this.group, this.menu, this.tooltip, this.hint)
    root.append(style, this.wrap, this.chipsRow)
    document.body.appendChild(this.host)

    // Keep the comment input focused when any control is pressed.
    for (const el of [this.pill, this.more, this.menu, this.chipsRow, this.tooltip]) {
      el.addEventListener('mousedown', (e) => e.preventDefault())
    }
    this.pill.addEventListener('mouseenter', () => this.scheduleHint('pill'))
    this.more.addEventListener('mouseenter', () => this.scheduleHint('more'))
    for (const el of [this.pill, this.more]) {
      el.addEventListener('mouseleave', () => this.hideHint())
      el.addEventListener('mousedown', () => this.hideHint())
    }
    this.pill.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      this.closeMenu()
      this.clickHandler?.()
    })
    this.more.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      if (this.menu.hidden) this.openMenu()
      else this.closeMenu()
    })
    const pick = (e: Event): void => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-angle],[data-draft]')
      if (!el) return
      e.preventDefault()
      e.stopPropagation()
      this.closeMenu()
      if (el.dataset.draft) this.draftHandler?.(el.dataset.draft as DraftMode)
      else this.angleHandler?.(el.dataset.angle as CommentAngle)
    }
    this.menu.addEventListener('click', pick)
    this.chipsRow.addEventListener('click', pick)
    this.menu.addEventListener('keydown', (e) => this.onMenuKey(e))
  }

  onClick(handler: () => void): void {
    this.clickHandler = handler
  }

  /** Called with the angle when the user picks one from the menu or a chip. */
  onAngle(handler: (angle: CommentAngle) => void): void {
    this.angleHandler = handler
  }

  /** Called when the user presses "Write anyway" on a skipped post. */
  onWriteAnyway(handler: () => void): void {
    this.writeAnywayHandler = handler
  }

  /** Called when the user picks "Expand my notes" or "Polish my comment". */
  onDraftAction(handler: (mode: DraftMode) => void): void {
    this.draftHandler = handler
  }

  /** How to tell the user's own words from an AI comment we wrote. */
  setDraftChecker(checker: (target: HTMLElement) => boolean): void {
    this.draftChecker = checker
    this.position()
  }

  /** True while the pill offers to expand the user's notes. */
  isDraftMode(): boolean {
    return this.draftMode
  }

  /** Show or hide the angle arrow and the chips row. */
  configure(options: ButtonOptions): void {
    this.options = options
    this.more.hidden = !options.angleMenu
    this.wrap.classList.toggle('split', options.angleMenu)
    if (!options.angleMenu) this.closeMenu()
    this.chipsRow.hidden = !options.chips || !this.target
    this.position()
  }

  private openMenu(): void {
    if (this.state === 'loading') return
    this.menu.hidden = false
    this.more.setAttribute('aria-expanded', 'true')
    this.menuItems()[0]?.focus()
  }

  private closeMenu(): void {
    if (this.menu.hidden) return
    this.menu.hidden = true
    this.more.setAttribute('aria-expanded', 'false')
  }

  /** Menu items that are currently shown. */
  private menuItems(): HTMLButtonElement[] {
    return [...this.menu.querySelectorAll<HTMLButtonElement>('.menu-item')].filter(
      (el) => !el.closest('[hidden]'),
    )
  }

  private onMenuKey(e: KeyboardEvent): void {
    const items = this.menuItems()
    const at = items.indexOf(e.composedPath()[0] as HTMLButtonElement)
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      this.closeMenu()
      this.target?.focus()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      items[(at + step + items.length) % items.length]?.focus()
    }
  }

  isMenuOpen(): boolean {
    return !this.menu.hidden
  }

  attachTo(target: HTMLElement, isDark: boolean): void {
    // Remove first so repeated focus events never stack duplicate listeners.
    window.removeEventListener('scroll', this.reposition, true)
    window.removeEventListener('resize', this.reposition)
    this.target?.removeEventListener('input', this.onTargetInput)
    this.target = target
    target.addEventListener('input', this.onTargetInput)
    this.setTheme(isDark)
    this.host.style.display = 'block'
    this.chipsRow.hidden = !this.options.chips
    this.position()
    requestAnimationFrame(() => this.pill.classList.add('enter'))
    window.addEventListener('scroll', this.reposition, true)
    window.addEventListener('resize', this.reposition)
  }

  hide(): void {
    this.host.style.display = 'none'
    this.pill.classList.remove('enter')
    this.closeMenu()
    this.chipsRow.hidden = true
    this.target?.removeEventListener('input', this.onTargetInput)
    this.target = null
    window.removeEventListener('scroll', this.reposition, true)
    window.removeEventListener('resize', this.reposition)
    this.clearTooltip()
  }

  destroy(): void {
    this.target?.removeEventListener('input', this.onTargetInput)
    window.removeEventListener('scroll', this.reposition, true)
    window.removeEventListener('resize', this.reposition)
    this.clearTooltip()
    if (this.successTimer) clearTimeout(this.successTimer)
    this.host.remove()
  }

  contains(node: Node | null): boolean {
    return node != null && this.host.contains(node)
  }

  isVisible(): boolean {
    return this.host.style.display !== 'none'
  }

  getTarget(): HTMLElement | null {
    return this.target
  }

  getState(): ButtonState {
    return this.state
  }

  setTheme(isDark: boolean): void {
    const next = isDark ? 'dark' : 'light'
    if (this.host.getAttribute('data-theme') === next) return
    this.host.setAttribute('data-theme', next)
    // Quip uses a brighter violet on dark pages; redraw the current face.
    this.setMood(this.mood)
  }

  setState(state: ButtonState): void {
    this.state = state
    this.pill.setAttribute('data-state', state)
    this.wrap.setAttribute('data-state', state)
    this.chipsRow.toggleAttribute('data-busy', state === 'loading')
    for (const chip of this.chipsRow.children)
      (chip as HTMLButtonElement).disabled = state === 'loading'
    if (state === 'loading') this.closeMenu()
    if (this.successTimer) {
      clearTimeout(this.successTimer)
      this.successTimer = null
    }
    if (state === 'loading') {
      this.setMood('writing')
      this.labelEl.textContent = 'Writing…'
    } else if (state === 'error') {
      this.setMood('angry')
      this.labelEl.textContent = this.idleLabel()
    } else {
      this.setMood('idle')
      this.labelEl.textContent = this.idleLabel()
    }
    this.position()
  }

  /** Quip's face in the pill, drawn at pill size. */
  private quip(mood: QuipMood): string {
    const onDark = this.host?.getAttribute('data-theme') === 'dark'
    return quipSvg({ mood, detail: 'simple', size: 18, onDark })
  }

  private setMood(mood: QuipMood): void {
    this.mood = mood
    this.pill.setAttribute('data-mood', mood)
    this.iconEl.innerHTML = this.quip(mood)
  }

  /**
   * Quip looks away: the post is spam, bait or a sensitive topic. Says why, and
   * offers "Write anyway" so the user always stays in charge.
   */
  showSkip(reason: SkipReason): void {
    this.setState('default')
    this.setMood('skip')
    const { label, why } = SKIP_REASONS[reason]
    const text = document.createElement('span')
    text.className = 'skip-reason'
    const title = document.createElement('span')
    title.textContent = label
    // Why it matters: revealed on hover, so the notice stays short.
    const detail = document.createElement('span')
    detail.className = 'skip-why'
    detail.textContent = why
    text.append(title, detail)
    const anyway = document.createElement('button')
    anyway.type = 'button'
    anyway.className = 'skip-anyway'
    anyway.textContent = 'Write anyway'
    anyway.setAttribute('aria-label', `${label}. ${why} Write anyway`)
    anyway.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      this.clearTooltip()
      this.writeAnywayHandler?.()
    })
    this.hideHint()
    this.tooltip.replaceChildren(text, anyway)
    this.tooltip.classList.add('show', 'interactive')
    this.clearTooltipTimer()
    // Long enough to read and decide; hovering keeps it open.
    const hideLater = (): void => {
      this.tooltipTimer = window.setTimeout(() => this.clearTooltip(), SKIP_NOTICE_MS)
    }
    this.tooltip.onmouseenter = () => this.clearTooltipTimer()
    this.tooltip.onmouseleave = hideLater
    hideLater()
    this.successTimer = window.setTimeout(() => {
      if (this.state === 'default') this.setMood('idle')
    }, MOOD_MS * 2)
  }

  showError(message: string): void {
    this.setState('error')
    this.pill.classList.remove('shake')
    // Force reflow so the animation can replay.
    void this.pill.offsetWidth
    this.pill.classList.add('shake')
    this.hideHint()
    this.resetTooltip()
    this.tooltip.textContent = message
    this.tooltip.classList.add('show')
    this.clearTooltipTimer()
    this.tooltipTimer = window.setTimeout(() => {
      this.tooltip.classList.remove('show')
      if (this.state === 'error') this.setState('default')
    }, 4000)
  }

  showInfo(message: string, ms = 3000): void {
    this.hideHint()
    this.resetTooltip()
    this.tooltip.textContent = message
    this.tooltip.classList.add('show')
    this.clearTooltipTimer()
    this.tooltipTimer = window.setTimeout(() => this.tooltip.classList.remove('show'), ms)
  }

  flashSuccess(): void {
    this.setState('default')
    this.setMood('happy')
    this.successTimer = window.setTimeout(() => {
      if (this.state === 'default') this.setMood('idle')
    }, MOOD_MS)
  }

  private idleLabel(): string {
    return this.draftMode ? 'Expand' : 'Write with AI'
  }

  /** Switch between writing from scratch and working from the user's words. */
  private setDraftMode(on: boolean): void {
    if (this.draftMode === on) return
    this.draftMode = on
    this.draftSection.hidden = !on
    if (this.state !== 'loading') this.labelEl.textContent = this.idleLabel()
    this.pill.setAttribute(
      'aria-label',
      on
        ? 'Expand your notes into a comment with AI (Alt+Shift+W)'
        : 'Write a comment with AI (Alt+Shift+W)',
    )
    this.more.setAttribute(
      'aria-label',
      on ? 'Expand, polish or pick an angle' : 'Choose what kind of comment to write',
    )
  }

  private position(): void {
    if (!this.target) return
    const r = this.target.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) {
      // Never drop the target mid-generation: the pill is the only cancel control.
      if (this.state !== 'loading') this.hide()
      return
    }
    // An empty box has room for the full pill in its top right corner. Once the
    // box holds text, the full pill would sit on top of the first line, so it
    // shrinks to an icon and moves just outside the box's right edge.
    const hasText = (this.target.textContent ?? '').trim().length > 0
    // The user's own words (not an AI comment we wrote): offer to expand them.
    const draft = hasText && this.state !== 'loading' && (this.draftChecker?.(this.target) ?? false)
    this.setDraftMode(draft)
    this.pill.classList.toggle('compact', hasText)
    // Beside the box there is usually room for "Expand"; if not, just Quip's face.
    const arrowWidth = this.options.angleMenu ? 24 : 0
    const roomForLabel = r.right + 6 + EXPAND_PILL_WIDTH + arrowWidth <= window.innerWidth - 8
    this.pill.classList.toggle('expand', draft && roomForLabel)
    // Chips only while the box is empty: once there is a comment, the site's own
    // Post / Reply button under the box must never be covered.
    this.chipsRow.hidden = !this.options.chips || hasText || this.state === 'loading'
    const groupRect = this.group.getBoundingClientRect()
    const arrow = this.options.angleMenu ? 24 : 0
    const pw = groupRect.width || (hasText ? 30 : 128) + arrow
    const ph = groupRect.height || 30
    let left = r.right - pw - 10
    let top = r.top + 6
    if (hasText) {
      const outside = r.right + 6
      left = outside + pw <= window.innerWidth - 8 ? outside : r.right - pw - 4
      top = r.top + 4
    }
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8))
    top = Math.max(8, Math.min(top, window.innerHeight - ph - 8))
    this.host.style.left = `${left}px`
    this.host.style.top = `${top}px`

    // The chips row sits just under the box, left aligned with it.
    if (!this.chipsRow.hidden) {
      const chipsTop = Math.min(r.bottom + 6, window.innerHeight - 40)
      this.chipsRow.style.left = `${Math.max(8, r.left) - left}px`
      this.chipsRow.style.top = `${chipsTop - top}px`
      this.chipsRow.style.maxWidth = `${Math.max(200, r.width)}px`
    }
  }

  /** Show the hover hint after a short pause, unless something else is on screen. */
  private scheduleHint(part: 'pill' | 'more'): void {
    this.hideHint()
    this.hintTimer = window.setTimeout(() => {
      this.hintTimer = null
      if (this.state === 'loading' || !this.menu.hidden) return
      if (this.tooltip.classList.contains('show')) return
      // Kept quiet on purpose: the pill already says what it does, so the hint
      // is just the shortcut. The label is added only when the pill is Quip's face.
      const parts: Node[] = []
      if (part === 'more') {
        parts.push(
          document.createTextNode(this.draftMode ? 'Expand, polish or angle' : 'Pick an angle'),
        )
      } else {
        const iconOnly =
          this.pill.classList.contains('compact') && !this.pill.classList.contains('expand')
        if (iconOnly) parts.push(document.createTextNode('Write with AI'))
        const keys = document.createElement('kbd')
        keys.textContent = 'Alt+Shift+W'
        parts.push(keys)
      }
      this.hint.replaceChildren(...parts)
      this.hint.classList.add('show')
    }, HINT_DELAY_MS)
  }

  private hideHint(): void {
    if (this.hintTimer) {
      clearTimeout(this.hintTimer)
      this.hintTimer = null
    }
    this.hint.classList.remove('show')
  }

  private clearTooltipTimer(): void {
    if (this.tooltipTimer) {
      clearTimeout(this.tooltipTimer)
      this.tooltipTimer = null
    }
  }

  private clearTooltip(): void {
    this.clearTooltipTimer()
    this.tooltip.classList.remove('show')
    this.resetTooltip()
  }

  /** Back to a plain, non-clickable tooltip. */
  private resetTooltip(): void {
    this.tooltip.classList.remove('interactive')
    this.tooltip.onmouseenter = null
    this.tooltip.onmouseleave = null
  }
}
