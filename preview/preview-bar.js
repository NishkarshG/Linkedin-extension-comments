// Shared controls for the sample pages: dark page toggle, error/skip simulation,
// "Post" button enabling, and auto-sizing the popup frame to its content.
const html = document.documentElement
const params = new URLSearchParams(location.search)
const theme = document.getElementById('theme')
if (params.get('theme') === 'dark') {
  html.dataset.theme = 'dark'
  theme?.setAttribute('aria-pressed', 'true')
}
theme?.addEventListener('click', () => {
  const dark = html.dataset.theme !== 'dark'
  html.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-pressed', String(dark))
  params.set('theme', dark ? 'dark' : 'light')
  history.replaceState(null, '', `?${params}`)
})
for (const btn of document.querySelectorAll('[data-mode]')) {
  const mode = btn.getAttribute('data-mode')
  if (params.get('mode') === mode) btn.setAttribute('aria-pressed', 'true')
  btn.addEventListener('click', () => {
    params.get('mode') === mode ? params.delete('mode') : params.set('mode', mode)
    location.search = params.toString()
  })
}
document.addEventListener('input', (e) => {
  const box = e.target.closest?.('[contenteditable="true"]')
  const submit = box?.closest('form, [data-composer]')?.querySelector('button')
  if (submit) submit.disabled = !box.textContent.trim()
})
const frame = document.querySelector('iframe[data-autosize]')
if (frame) {
  const fit = () => {
    const doc = frame.contentDocument
    const root = doc?.getElementById('root')
    if (root?.firstElementChild) frame.style.height = `${root.firstElementChild.scrollHeight}px`
  }
  frame.addEventListener('load', () => {
    fit()
    new frame.contentWindow.ResizeObserver(fit).observe(frame.contentDocument.body)
  })
}
