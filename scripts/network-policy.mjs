/**
 * network-policy.mjs
 *
 * The only places InlineAI's own pages and service worker may connect to:
 * the supported AI providers and a model running on this computer. It is
 * written into the built manifest as a Content Security Policy, so Chrome
 * blocks any other request, including one to a server of ours (we have none).
 */

export const ALLOWED_CONNECT = [
  'https://api.openai.com',
  'https://api.anthropic.com',
  'https://generativelanguage.googleapis.com',
  'https://openrouter.ai',
  'https://api.groq.com',
  'http://localhost:*',
  'http://127.0.0.1:*',
]

export const EXTENSION_PAGES_CSP = [
  "script-src 'self'",
  "object-src 'self'",
  `connect-src 'self' ${ALLOWED_CONNECT.join(' ')}`,
].join('; ')
