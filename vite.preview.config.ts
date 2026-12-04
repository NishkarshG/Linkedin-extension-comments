import { URL, fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { type Plugin, defineConfig } from 'vite'

// Local design preview: serves the real popup, options page and content
// script on plain web pages with faked chrome.* APIs (see preview/chrome-mock.ts).
// Run with `pnpm preview:ui`, then open http://localhost:5174
const root = fileURLToPath(new URL('./preview', import.meta.url))
const projectRoot = fileURLToPath(new URL('.', import.meta.url))

/**
 * The content script only starts on linkedin.com or x.com. Each sample page
 * sets window.__INLINEAI_PREVIEW_HOST__ so it can pretend to be one of them.
 * Preview only: the extension build never sees this.
 */
function previewHost(): Plugin {
  return {
    name: 'inlineai-preview-host',
    transform(code, id) {
      if (!id.endsWith('/src/content/index.ts')) return null
      return code.replace(
        'platformFor(location.hostname)',
        'platformFor(window.__INLINEAI_PREVIEW_HOST__ || location.hostname)',
      )
    },
  }
}

export default defineConfig({
  root,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '/src': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  plugins: [previewHost(), react()],
  css: { postcss: projectRoot },
  server: {
    port: 5174,
    strictPort: true,
    fs: { allow: [projectRoot] },
  },
})
