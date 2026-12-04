import { PROVIDERS } from '@/llm/types'
import manifest from '@/manifest'
import { describe, expect, it } from 'vitest'
import { ALLOWED_CONNECT, EXTENSION_PAGES_CSP } from '../scripts/network-policy.mjs'

/** Would the CSP source `allowed` let the extension connect to `url`? */
function allows(allowed: string, url: string): boolean {
  const u = new URL(url)
  const [scheme, rest = ''] = allowed.split('://')
  const [host, port] = rest.split(':')
  return u.protocol === `${scheme}:` && u.hostname === host && (port === '*' || !u.port)
}

describe('network lock', () => {
  it('lets the extension reach every provider it offers', () => {
    for (const p of Object.values(PROVIDERS)) {
      expect(ALLOWED_CONNECT.some((a) => allows(a, p.baseUrl))).toBe(true)
    }
  })

  it('matches the hosts users can grant, and nothing more', () => {
    const optional = (manifest as { optional_host_permissions: string[] }).optional_host_permissions
    const hosts = optional.map((o) => o.replace('/*', ''))
    expect(ALLOWED_CONNECT.map((a) => a.replace(/:\*$/, '')).sort()).toEqual(hosts.sort())
  })

  it('allows no wildcard host, so the key cannot be sent anywhere else', () => {
    expect(EXTENSION_PAGES_CSP).toContain("connect-src 'self' https://api.openai.com")
    expect(EXTENSION_PAGES_CSP).not.toMatch(/connect-src[^;]*(\s\*|https:(\s|;|$))/)
    expect(allows('https://api.anthropic.com', 'https://evil.example/collect')).toBe(false)
  })
})
