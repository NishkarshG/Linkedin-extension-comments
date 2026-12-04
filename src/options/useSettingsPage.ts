import { useCallback, useEffect, useState } from 'react'

/** The pages of the settings dashboard, in sidebar order. */
export const SETTINGS_PAGES = ['home', 'ai', 'voice', 'page', 'privacy', 'advanced'] as const
export type SettingsPage = (typeof SETTINGS_PAGES)[number]

/**
 * Key in chrome.storage.session where the service worker leaves the page to
 * open, for example "ai" when the pill reports a missing API key. Session
 * storage is cleared when the browser closes.
 */
export const OPEN_PAGE_KEY = 'inlineai:settingsPage'

export function isSettingsPage(v: unknown): v is SettingsPage {
  return typeof v === 'string' && (SETTINGS_PAGES as readonly string[]).includes(v)
}

function fromHash(): SettingsPage {
  const h = window.location.hash.slice(1)
  return isSettingsPage(h) ? h : 'home'
}

/**
 * The current settings page, kept in the URL hash (#ai, #voice, …) so the
 * back button works and a page can be linked to directly.
 */
export function useSettingsPage(): [SettingsPage, (p: SettingsPage) => void] {
  const [page, setPage] = useState<SettingsPage>(fromHash)

  const go = useCallback((p: SettingsPage) => {
    if (window.location.hash.slice(1) !== p) window.location.hash = p
    setPage(p)
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const onHash = () => setPage(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // A page requested by the extension (the pill's "add your key" error), both
  // when this tab opens and when it is already open and gets focused again.
  useEffect(() => {
    const session = chrome.storage?.session
    if (!session) return
    const take = (value: unknown) => {
      if (!isSettingsPage(value)) return
      go(value)
      void session.remove(OPEN_PAGE_KEY)
    }
    session
      .get(OPEN_PAGE_KEY)
      .then((r) => take(r[OPEN_PAGE_KEY]))
      .catch(() => {})
    const onChanged = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'session' && OPEN_PAGE_KEY in changes) take(changes[OPEN_PAGE_KEY].newValue)
    }
    chrome.storage.onChanged.addListener(onChanged)
    return () => chrome.storage.onChanged.removeListener(onChanged)
  }, [go])

  return [page, go]
}
