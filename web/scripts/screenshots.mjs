// Dev-only: capture full-page screenshots at several widths and check for
// horizontal overflow. Uses a locally installed Chrome over the DevTools
// protocol, so it needs no extra npm packages.
//
//   npm run build && npx vite preview --port 4180 --strictPort &
//   node scripts/screenshots.mjs http://localhost:4180/eda-box/ out-dir
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

const BASE = process.argv[2] ?? 'http://localhost:4180/eda-box/'
const OUT = process.argv[3] ?? '/tmp/eda-shots'
const CHROME = process.env.CHROME ?? 'google-chrome'
const WIDTHS = [375, 390, 768, 1024, 1440]
const PAGES = [
  { name: 'home', path: '' },
  { name: 'cookbook', path: 'cookbook' },
]
const PORT = 9333
// THEME=light or THEME=dark emulates the system setting (no stored choice).
const THEME = process.env.THEME ?? 'dark'

mkdirSync(OUT, { recursive: true })
const chrome = spawn(
  CHROME,
  ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, 'about:blank'],
  { stdio: 'ignore' },
)

async function target() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      const list = await res.json()
      const page = list.find((t) => t.type === 'page')
      if (page) return page.webSocketDebuggerUrl
    } catch {
      /* not up yet */
    }
    await sleep(200)
  }
  throw new Error('Chrome did not start')
}

const ws = new WebSocket(await target())
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let seq = 0
const pending = new Map()
const listeners = []
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data)
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg)
    pending.delete(msg.id)
  } else if (msg.method) {
    for (const l of listeners) l(msg)
  }
})
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++seq
    pending.set(id, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result)))
    ws.send(JSON.stringify({ id, method, params }))
  })
const once = (method) => new Promise((r) => listeners.push((m) => m.method === method && r(m)))

await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: THEME }] })

const results = []
for (const page of PAGES) {
  for (const width of WIDTHS) {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: width < 768,
    })
    const loaded = once('Page.loadEventFired')
    await send('Page.navigate', { url: BASE + page.path })
    await loaded
    await sleep(600) // fonts and layout settle
    const { result } = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const doc = document.documentElement
        const wide = [...document.querySelectorAll('body *')]
          .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) })
          .filter((el) => !el.closest('.code-body, .table-wrap, .cmd-line code, .cli-cmd, .sr-only, .site-nav, .skip-link'))
          .slice(0, 5)
          .map((el) => el.tagName.toLowerCase() + '.' + [...el.classList].join('.'))
        return { scrollWidth: doc.scrollWidth, innerWidth, height: doc.scrollHeight, wide }
      })()`,
    })
    const info = result.value
    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height: info.height, scale: 1 },
    })
    const file = `${OUT}/${page.name}-${THEME}-${width}.png`
    writeFileSync(file, Buffer.from(shot.data, 'base64'))
    const overflow = info.scrollWidth > info.innerWidth
    results.push({ page: page.name, width, height: info.height, overflow, wide: info.wide })
    console.log(
      `${THEME.padEnd(5)} ${page.name.padEnd(8)} ${String(width).padStart(4)}px  height ${String(info.height).padStart(5)}  ` +
        `${overflow ? 'OVERFLOW' : 'no overflow'}${info.wide.length ? '  wide: ' + info.wide.join(', ') : ''}`,
    )
  }
}

ws.close()
chrome.kill()
process.exit(results.some((r) => r.overflow) ? 1 : 0)
