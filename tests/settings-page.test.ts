import { readFileSync } from 'node:fs'
import { OPEN_PAGE_KEY, SETTINGS_PAGES, isSettingsPage } from '@/options/useSettingsPage'
import { describe, expect, it } from 'vitest'

describe('settings pages', () => {
  it('knows every page in the sidebar and rejects anything else', () => {
    expect(SETTINGS_PAGES).toEqual(['home', 'ai', 'voice', 'page', 'privacy', 'advanced'])
    expect(isSettingsPage('ai')).toBe(true)
    expect(isSettingsPage('settings')).toBe(false)
    expect(isSettingsPage(undefined)).toBe(false)
  })

  it('uses the same hand-off key as the service worker', () => {
    const worker = readFileSync('src/background/service-worker.ts', 'utf8')
    expect(worker).toContain(`SETTINGS_PAGE_KEY = '${OPEN_PAGE_KEY}'`)
  })
})
