#!/usr/bin/env node
// The context of the agent field is always the same button, and its menu always opens. Measured in Chrome:
//   the button is as high as the model button, with or without a reading and with or without sizes to choose
//   a reading that comes late moves nothing beside it
//   the menu opens with nothing to choose, says why, and its row opens the models
//   narrow: the word leaves first, the percent and the arrow stay
//   a menu with a foot keeps it in view while the rows scroll
// PLAYWRIGHT_PATH=<playwright-core> node site/ui-checks/context-button.mjs [folder for pictures]
import { createRequire } from 'node:module'
import { serve } from './lib-checks.mjs'

async function cases(base) {
  for (const name of ['tokens', 'ui', 'desktop', 'spinner', 'menu', 'agent-field', 'agent']) await new Promise(done => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: base + 'ui/lib/' + name + '.css', onload: done, onerror: done })))
  document.body.className = 'rx2'
  document.body.style.cssText = 'margin:0;padding:24px;padding-top:320px;background:var(--rx-bg)'
  const { factsLine } = await import(base + 'ui/lib/agent-field.js'), { menu } = await import(base + 'ui/lib/menu.js')
  const { sampleSources } = await import(base + 'ui/agent-field-example.js')
  const wait = ms => new Promise(done => setTimeout(done, ms)), out = {}, faults = []
  const fault = (name, text) => faults.push(name + ': ' + text)
  const agent = sampleSources().find(s => s.contexts?.length > 1 && s.state === 'ready')
  const props = change => ({ sources: [{ ...structuredClone(agent), ...change }], chosen: agent.id, onChange() {} })
  const host = document.createElement('div')
  host.style.cssText = 'width:760px'
  document.body.append(host)
  const box = el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 } }
  const fact = key => host.querySelector('[data-fact="' + key + '"]')
  const shape = () => [...fact('context').children].map(x => x.getAttribute('class') || x.localName).join(' ')

  // 1. Four states, one button.
  const states = { chosen: {}, fixed: { contexts: null }, unread: { context: null }, 'fixed and unread': { contexts: null, context: null } }
  let line
  for (const [name, change] of Object.entries(states)) {
    line?.remove()
    host.append(line = factsLine(props(change)))
    await wait(120)
    const model = box(fact('model')), context = box(fact('context'))
    out[name] = { height: context.h, model: model.h, width: context.w, parts: shape(), words: fact('context').textContent, popup: fact('context').getAttribute('aria-haspopup') }
    if (context.h !== model.h) fault(name, 'the button is ' + context.h + ' high, the model button ' + model.h)
    if (fact('context').localName !== 'button' || shape() !== 'span ui-agent-bar ui-agent-percent svg') fault(name, 'not the same button: ' + shape())
  }
  const widths = new Set(Object.values(out).map(x => x.width))
  if (widths.size > 1) fault('states', 'the button has ' + widths.size + ' widths: ' + [...widths].join(', '))

  // 2. A reading that comes late.
  line.remove()
  host.append(line = factsLine(props({ context: null })))
  await wait(120)
  const before = [...line.children].map(box)
  line.update(props({}))
  await wait(120)
  const after = [...line.children].map(box)
  out.late = { moved: before.filter((b, i) => b.x !== after[i].x || b.w !== after[i].w).length, of: before.length }
  if (out.late.moved) fault('late reading', out.late.moved + ' of ' + out.late.of + ' parts moved')

  // 3. The menu of a context that cannot be chosen, opened with the keyboard, and the row to the models.
  line.remove()
  const models = agent.models.map((m, i) => ({ ...m, context: (i + 1) * 200000 }))
  host.append(line = factsLine(props({ contexts: null, context_note: null, models, model: models[0].id, context: { used: 31400, size: 200000 } })))
  await wait(120)
  fact('context').focus()
  fact('context').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
  await wait(300)
  const surface = document.querySelector('.ui-menu')
  out.menu = { open: !!surface && fact('context').getAttribute('aria-expanded') === 'true', label: surface?.getAttribute('aria-label'), lines: [...(surface?.children || [])].map(x => x.textContent.trim()).filter(Boolean), bar: !!surface?.querySelector('[role=meter], [role=progressbar], .ui-agent-bar') }
  if (!out.menu.open) fault('menu', 'it did not open with nothing to choose')
  if (!out.menu.bar) fault('menu', 'no bar above the amounts')
  window.shot?.('context-menu')
  await wait(50)
  out.ready = true
  return { out, faults }
}

async function after(base) {
  const wait = ms => new Promise(done => setTimeout(done, ms)), out = {}, faults = []
  const host = document.querySelector('.ui-agent-facts').parentNode, fact = key => host.querySelector('[data-fact="' + key + '"]')
  const row = [...document.querySelectorAll('.ui-menu .ui-menu-item')].find(x => /Choose a model/.test(x.textContent))
  if (!row) faults.push('menu: no row that opens the models')
  row?.click()
  await wait(400)
  const surface = document.querySelector('.ui-menu')
  out.models = { open: fact('model').getAttribute('aria-expanded') === 'true', context: fact('context').getAttribute('aria-expanded'), label: surface?.getAttribute('aria-label'), focus: document.activeElement?.dataset.fact || document.activeElement?.className }
  if (!out.models.open) faults.push('menu: the row did not open the models')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  fact('model').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  await wait(300)

  // 4. Narrow: the word leaves first; the percent and the arrow stay.
  host.style.width = '230px'
  await wait(400)
  const parts = [...fact('context').children].map(x => [x.getAttribute('class') || x.localName, !x.hidden])
  out.narrow = { hidden: fact('context').hidden, parts: parts.map(([name, shown]) => name + (shown ? '' : ' (gone)')).join(', ') }
  if (fact('context').hidden || parts[0][1] || !parts[2][1] || !parts[3][1]) faults.push('narrow: ' + out.narrow.parts)

  // 5. A menu with a foot: forty rows, the foot in view before and after scrolling to the end.
  host.style.width = '760px'
  const { menu } = await import(base + 'ui/lib/menu.js')
  const button = Object.assign(document.createElement('button'), { textContent: 'Folders', className: 'r-button' })
  document.body.style.paddingTop = '24px'
  host.before(button)
  const view = menu({ label: 'Folders', anchor: null, maxHeight: 320, items: Array.from({ length: 40 }, (_, i) => ({ id: 'f' + i, label: 'Folder ' + i, title: '/work/sites/folder-' + i })), foot: [{ id: 'open', label: 'Open a folder…', glyph: 'folder' }], onSelect() {}, onClose() {} })
  document.body.append(view)
  view.update({ anchor: button })
  await wait(400)
  const list = view.querySelector('.ui-menu'), foot = view.querySelector('.ui-menu-foot')
  const seen = () => { const a = list.getBoundingClientRect(), b = foot.getBoundingClientRect(); return Math.round((a.bottom - b.bottom) * 10) / 10 }
  const start = seen()
  list.scrollTop = list.scrollHeight
  await wait(100)
  const last = [...list.querySelectorAll(':scope > .ui-menu-item')].at(-1).getBoundingClientRect(), f = foot.getBoundingClientRect()
  out.foot = { scrolls: list.scrollHeight > list.clientHeight, fromEndAtStart: start, fromEndAtEnd: seen(), lastRowAboveFoot: Math.round((f.top - last.bottom) * 10) / 10, title: list.querySelector('.ui-menu-item').title }
  if (!out.foot.scrolls) faults.push('foot: the menu does not scroll')
  if (start !== 0 || seen() !== 0) faults.push('foot: not at the end of the menu: ' + start + ', ' + seen())
  if (out.foot.lastRowAboveFoot < 0) faults.push('foot: it covers the last row by ' + -out.foot.lastRowAboveFoot)
  list.scrollTop = 0
  return { out, faults }
}

const folder = process.argv[2]
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core')
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true, timeout: 12000 }), { server, url } = await serve()
let failed = 0
try {
  for (const scheme of folder ? ['light', 'dark'] : ['light']) {
    const page = await browser.newPage({ viewport: { width: 900, height: 700 }, colorScheme: scheme, deviceScaleFactor: 2 })
    page.on('pageerror', error => { failed++; console.log('error  ' + error.message) })
    await page.goto(url)
    const first = await page.evaluate(`(${cases})(${JSON.stringify(url)})`)
    if (folder) await page.screenshot({ path: folder + '/context-fixed-' + scheme + '.png' })
    const second = await page.evaluate(`(${after})(${JSON.stringify(url)})`)
    if (folder) await page.screenshot({ path: folder + '/menu-foot-' + scheme + '.png' })
    if (scheme === 'light') for (const [name, value] of Object.entries({ ...first.out, ...second.out })) if (name !== 'ready') console.log(name.padEnd(17) + JSON.stringify(value))
    for (const text of [...first.faults, ...second.faults]) { failed++; console.log('FAULT  ' + scheme + '  ' + text) }
    await page.close()
  }
} finally { await browser.close(); server.close() }
console.log(failed ? failed + ' faults' : 'the context button and the foot of a menu are as they should be')
process.exit(failed ? 1 : 0)
