#!/usr/bin/env node
// Nothing that is drawn moves because of a loading sign or a late answer. Parts of the library are put through such a
// change in Chrome, and every layout shift the browser reports is a finding.
// PLAYWRIGHT_PATH=<playwright-core> node site/ui-checks/no-shift.mjs
import { createRequire } from 'node:module'
import { serve } from './lib-checks.mjs'

/** In the page: each case draws a part, waits, changes it as a late answer does, and lists what moved. */
async function cases(base) {
  const lib = name => import(base + 'ui/lib/' + name + '.js')
  for (const name of ['tokens', 'ui', 'react', 'desktop', 'mark', 'spinner', 'column-list', 'tab-strip', 'welcome', 'log-list', 'virtual-list', 'list-foot', 'action-bar', 'progress-button', 'prompt', 'prompt-chips', 'menu']) {
    await new Promise(done => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: base + 'ui/lib/' + name + '.css', onload: done, onerror: done })))
  }
  document.body.className = 'rx2'
  document.body.replaceChildren()
  const moved = []
  new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) for (const source of entry.sources) moved.push({ node: source.node?.className || source.node?.nodeName || '?', from: [source.previousRect.x, source.previousRect.y, source.previousRect.width, source.previousRect.height].map(Math.round).join(','), to: [source.currentRect.x, source.currentRect.y, source.currentRect.width, source.currentRect.height].map(Math.round).join(',') }) }).observe({ type: 'layout-shift', buffered: false })
  const wait = ms => new Promise(done => setTimeout(done, ms)), out = {}
  const stage = () => { const el = document.createElement('div'); el.style.cssText = 'width:640px;padding:16px;display:grid;gap:12px'; document.body.replaceChildren(el); return el }
  const under = text => Object.assign(document.createElement('p'), { textContent: text || 'What stands under it' })
  async function run(name, draw) {
    const host = stage(), change = await draw(host)
    await wait(500)
    moved.length = 0
    await change()
    await wait(900)
    out[name] = moved.splice(0)
  }
  const { dom } = await lib('core'), { spinner, spin } = await lib('spinner')
  await run('area sign, then content of the same box', host => {
    const part = dom({ view: (p, h) => h('section', { style: { height: '160px' } }, p.busy ? h('span', { key: 'w', className: 'ui-spinner', 'data-area': '' }, spin(h, 32)) : h('div', { key: 'c', style: { height: '160px' } }, 'Ready')), defaults: { busy: true } })()
    host.append(part, under())
    return () => part.update({ busy: false })
  })
  await run('spinner with words: working, then done', host => {
    const sign = spinner({ label: 'Publishing', showLabel: true })
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:center'
    row.append(sign, Object.assign(document.createElement('span'), { textContent: 'beside it' }))
    host.append(row, under())
    return () => sign.update({ state: 'done' })
  })
  const { welcomeActions } = await lib('welcome')
  await run('main action: idle, then busy', host => {
    const actions = welcomeActions({ primary: { label: 'Check required tools' }, secondary: { label: 'Continue without' } })
    host.append(actions, under())
    return () => actions.update({ primary: { label: 'Check required tools', busy: true }, secondary: { label: 'Continue without' } })
  })
  const { columnList } = await lib('column-list')
  const columns = [{ id: 'size', label: 'Size', sortable: true, align: 'end', width: 90 }], rows = [1, 2, 3, 4].map(i => ({ id: 'r' + i, title: 'Row ' + i, cells: [i * 10 + ' MB'] }))
  await run('list: refresh with its rows in place', host => {
    const list = columnList({ label: 'Files', columns, rows, sort: { column: 'size', order: 'down' }, onSort() {} })
    host.append(list, under())
    return async () => { list.update({ loading: true }); await wait(350); list.update({ loading: false }) }
  })
  await run('list: the same number of rows arrives', host => {
    const list = columnList({ label: 'Files', columns, rows: [], loading: 4 })
    host.append(list, under())
    return () => list.update({ rows, loading: false })
  })
  const { tabStrip } = await lib('tab-strip')
  await run('tabs: another tab is chosen', host => {
    const tabs = [{ id: 'a', label: 'New chat', closable: true }, { id: 'b', label: 'Harbour launch plan', closable: true }, { id: 'c', label: 'Ten letter', closable: true }]
    const options = { label: 'Open chats', tabs, selected: 'a', labels: { close: name => 'Close ' + name, add: 'New tab', more: 'More tabs' }, onSelect() {}, onClose() {}, onAdd() {} }
    const strip = tabStrip(options)
    host.append(strip, under())
    return () => strip.update({ ...options, selected: 'b' })
  })
  const { logList } = await lib('log-list')
  await run('log: new lines arrive while it is read', host => {
    const lines = n => Array.from({ length: n }, (_, i) => ({ id: 'l' + i, time: '14:' + String(i).padStart(2, '0'), part: 'Hub', text: 'line ' + i }))
    const log = logList({ label: 'Lines', lines: lines(30), live: true })
    log.style.height = '200px'
    host.append(log, under())
    return () => log.update({ lines: lines(34) })
  })
  // The composer of a chat: what was said stands above it, and nothing of it or of the composer moves when a reply starts or ends.
  const ui = await lib('index'), { actionBar } = await lib('action-bar')
  const said = () => under('What was said before, above the composer')
  await run('chat composer: a reply starts', host => {
    const box = ui.promptBox({ value: 'Write the next post', onSend() {} })
    host.append(said(), box, under())
    return () => box.update({ onStop() {} })
  })
  await run('chat composer: a reply ends', host => {
    const box = ui.promptBox({ value: 'Write the next post', onSend() {}, onStop() {} })
    host.append(said(), box, under())
    return () => box.update({ onStop: null })
  })
  await run('chat composer: Send is held back', host => {
    const box = ui.promptBox({ value: 'Write the next post', onSend() {} })
    host.append(said(), box, under())
    return () => box.update({ canSend: false })
  })
  await run('composer: a line appears beside Send', host => {
    const form = ui.composer({ value: 'Write the next post', onSend() {} })
    host.append(said(), form, under())
    return () => form.setNote('Choose a model first')
  })
  const buttons = busy => ({ label: 'Publish', start: [{ id: 'back', label: 'Back' }], end: [{ id: 'check', label: 'Check', busy }, { id: 'go', label: 'Publish', tone: 'primary', disabled: busy }], pinned: false })
  await run('toolbar: a button starts to work', host => {
    const bar = actionBar(buttons(false))
    host.append(said(), bar, under())
    return () => bar.update(buttons(true))
  })
  await run('toolbar: a reason appears before the buttons', host => {
    const bar = actionBar(buttons(false))
    host.append(said(), bar, under())
    return () => bar.update({ ...buttons(false), reason: 'Enter the six digits.' })
  })
  return out
}

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core')
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true, timeout: 12000 }), { server, url } = await serve()
let failed = 0
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } }), errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(url)
  const found = await page.evaluate(cases, url)
  for (const [name, moved] of Object.entries(found)) {
    console.log((moved.length ? 'MOVED  ' : 'still  ') + name)
    for (const one of moved) { failed++; console.log('         ' + one.node + '  ' + one.from + ' -> ' + one.to) }
  }
  for (const error of errors) { failed++; console.log('ERROR  ' + error) }
} finally { await browser.close(); server.close() }
process.exit(failed ? 1 : 0)
