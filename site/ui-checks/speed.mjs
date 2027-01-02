#!/usr/bin/env node
// How fast the parts that hold many things are, with 100, 1,000 and 50,000 of them: the first drawing, one changed row,
// a new order, frames while scrolling, memory, and what the page does at rest. Measured in Chrome.
// PLAYWRIGHT_PATH=<playwright-core> node site/ui-checks/speed.mjs [--json] [--check] [part ...]
// --check compares with speed-budget.json and fails on a number over its budget.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { serve } from './lib-checks.mjs'

/** In the page: draws one part with `n` things and measures it. Returns numbers in ms, nodes and MB. */
async function measure(base, part, n) {
  const lib = name => import(base + 'ui/lib/' + name + '.js')
  if (!document.body.dataset.ready) {
    for (const name of ['tokens', 'ui', 'react', 'desktop', 'mark', 'spinner', 'column-list', 'virtual-list', 'page', 'menu', 'charts', 'log-list', 'nav']) {
      await new Promise(done => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: base + 'ui/lib/' + name + '.css', onload: done, onerror: done })))
    }
    document.body.className = 'rx2'
    document.body.dataset.ready = ''
  }
  const frame = () => new Promise(done => requestAnimationFrame(() => done(performance.now())))
  const painted = async () => { await frame(); await frame() }
  const host = document.createElement('div')
  host.style.cssText = 'width:900px;height:600px;display:flex;flex-direction:column;overflow:auto'
  document.body.replaceChildren(host)
  await painted()
  const words = i => 'Site number ' + i + ' of the seeded set'
  const columns = [{ id: 'posts', label: 'Posts', sortable: true, align: 'end', width: 110 }, { id: 'state', label: 'State', width: 120 }]
  const row = i => ({ id: 'r' + i, title: words(i), meta: 'site-' + i + '.example', cells: [String((i * 7919) % 100000), i % 3 ? 'Live' : 'Paused'] })
  const rows = Array.from({ length: n }, (_, i) => row(i))
  const make = {
    async columnList() {
      const { columnList } = await lib('column-list')
      const el = columnList({ label: 'Sites', columns, rows, onSort() {} })
      return { el, change: () => { const next = rows.slice(); next[3] = { ...rows[3], title: 'Changed' }; el.update({ rows: next }) }, sort: () => el.update({ rows: rows.slice().reverse() }) }
    },
    async virtualColumnList() {
      const { virtualColumnList } = await lib('column-list')
      const el = virtualColumnList({ label: 'Sites', columns, rows, onSort() {} })
      el.style.cssText = 'flex:1;min-height:0'
      return { el, change: () => { const next = rows.slice(); next[3] = { ...rows[3], title: 'Changed' }; el.update({ rows: next }) }, sort: () => el.update({ rows: rows.slice().reverse() }) }
    },
    async itemList() {
      const { itemList } = await lib('page')
      const items = rows.map(r => ({ id: r.id, title: r.title, detail: r.meta }))
      const el = itemList({ label: 'Sites', items, onOpen() {} })
      return { el, change: () => { const next = items.slice(); next[3] = { ...items[3], title: 'Changed' }; el.update({ items: next }) }, sort: () => el.update({ items: items.slice().reverse() }) }
    },
    async navList() {
      const ui = await lib('index')
      const el = ui.navList(...rows.map((r, i) => ui.navRow(r.title, 'globe', i === 3, () => {})))
      return { el, change: () => el.children[3]?.replaceWith(ui.navRow('Changed', 'globe', true, () => {})) }
    },
    async dataTable() {
      const ui = await lib('index')
      const el = ui.dataTable('Sites', ['Name', 'Address', 'Posts'], rows.map(r => [r.title, r.meta, r.cells[0]]))
      return { el }
    },
    async menu() {
      const { menu } = await lib('menu')
      const anchor = host.appendChild(Object.assign(document.createElement('button'), { textContent: 'Open' }))
      const items = rows.map(r => ({ id: r.id, label: r.title, checked: false }))
      const options = { label: 'Sites', items, anchor: null, search: { placeholder: 'Search', empty: 'Nothing' }, onSelect() {}, onClose() {} }
      const el = menu(options)
      return { el, open: () => el.update({ ...options, anchor }), change: () => { const next = items.slice(); next[3] = { ...items[3], checked: true }; el.update({ ...options, anchor, items: next }) } }
    },
    async chart() {
      const ui = await lib('charts')
      const el = ui.chart({ kind: 'line', label: 'Visits', headline: 'Total', note: 'Seeded', labels: rows.map((_, i) => String(i)), values: rows.map((_, i) => (i * 7919) % 997) })
      return { el }
    },
    async logList() {
      const { logList } = await lib('log-list')
      const lines = rows.map((r, i) => ({ id: r.id, time: '14:' + String(i % 60).padStart(2, '0'), part: 'Hub', text: r.title }))
      const el = logList({ label: 'Lines', lines })
      el.style.cssText = 'flex:1;min-height:0'
      return { el, change: () => { const next = lines.slice(); next[3] = { ...lines[3], text: 'Changed' }; el.update({ lines: next }) } }
    },
  }
  const out = { part, n }
  const memory = () => performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0
  const before = memory()
  let t = performance.now()
  const made = await make[part]()
  host.append(made.el)
  if (made.open) made.open()
  made.el.getBoundingClientRect()
  out.build = performance.now() - t
  await painted()
  out.first = performance.now() - t
  out.nodes = document.body.querySelectorAll('*').length
  out.mb = Math.max(0, memory() - before)
  const timed = async fn => { const start = performance.now(); fn(); made.el.getBoundingClientRect(); const work = performance.now() - start; await painted(); return [work, performance.now() - start] }
  if (made.change) [out.changeWork, out.change] = await timed(made.change)
  if (made.sort) [out.sortWork, out.sort] = await timed(made.sort)
  // Scrolling: forty steps of 400, one per frame; the longest frame and how many were longer than 20 ms.
  const scroller = [made.el, ...made.el.querySelectorAll('*'), host].find(el => el.scrollHeight > el.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(el).overflowY))
  if (scroller) {
    const frames = []
    let last = await frame()
    for (let i = 0; i < 40; i++) { scroller.scrollTop += 400; const now = await frame(); frames.push(now - last); last = now }
    out.frameMax = Math.max(...frames)
    out.framesLong = frames.filter(ms => ms > 20).length
  }
  return out
}

const args = process.argv.slice(2), json = args.includes('--json'), check = args.includes('--check')
const PARTS = ['columnList', 'virtualColumnList', 'itemList', 'navList', 'dataTable', 'menu', 'chart', 'logList']
const parts = args.filter(a => !a.startsWith('--')).length ? args.filter(a => !a.startsWith('--')) : PARTS
const SIZES = (process.env.SIZES || '100,1000,50000').split(',').map(Number)
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core')
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true, timeout: 12000, args: ['--enable-precise-memory-info'] }), { server, url } = await serve()
const results = []
try {
  for (const part of parts) {
    let slow = false
    for (const n of SIZES) {
      if (slow) { results.push({ part, n, skipped: 'the size before took too long' }); continue }
      const page = await browser.newPage({ viewport: { width: 1000, height: 700 } })
      await page.goto(url)
      const client = await page.context().newCDPSession(page)
      await client.send('Performance.enable')
      const metric = async name => (await client.send('Performance.getMetrics')).metrics.find(m => m.name === name).value
      let one
      try { one = await Promise.race([page.evaluate(`(${measure})(${JSON.stringify(url)}, ${JSON.stringify(part)}, ${n})`), new Promise((_, no) => setTimeout(() => no(new Error('over 60 s')), 60000))]) }
      catch (error) { one = { part, n, failed: String(error.message).slice(0, 120) } }
      if (!one.failed) {
        // At rest for a second: the time the page spends in tasks, and how often it lays out.
        const [task, layouts] = [await metric('TaskDuration'), await metric('LayoutCount')]
        await page.waitForTimeout(1000)
        one.restMs = ((await metric('TaskDuration')) - task) * 1000
        one.restLayouts = (await metric('LayoutCount')) - layouts
      }
      results.push(one)
      if (one.failed || one.first > 4000) slow = true
      await page.close()
    }
  }
} finally { await browser.close(); server.close() }
const round = value => typeof value === 'number' ? Math.round(value * 10) / 10 : value
if (json) console.log(JSON.stringify(results.map(one => Object.fromEntries(Object.entries(one).map(([k, v]) => [k, round(v)])))))
else {
  const keys = ['build', 'first', 'changeWork', 'sortWork', 'frameMax', 'framesLong', 'nodes', 'mb', 'restMs', 'restLayouts']
  console.log(['part', 'n', ...keys].join('\t'))
  for (const one of results) console.log([one.part, one.n, ...(one.failed || one.skipped ? [one.failed || one.skipped] : keys.map(key => one[key] === undefined ? '-' : round(one[key])))].join('\t'))
}
let over = 0
if (check) {
  const budget = JSON.parse(readFileSync(new URL('./speed-budget.json', import.meta.url), 'utf8'))
  for (const one of results) for (const [key, most] of Object.entries(budget[one.part + ' ' + one.n] || {})) {
    if (one[key] === undefined || one[key] > most) { over++; console.log('OVER  ' + one.part + ' ' + one.n + ' ' + key + ' ' + round(one[key]) + ' > ' + most) }
  }
}
process.exit(over ? 1 : 0)
