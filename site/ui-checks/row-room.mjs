#!/usr/bin/env node
// A row keeps its words on the line of its column and reaches out of it with its fill; every part of the library that clips
// or scrolls gives it that room inside itself. Each kind of row is put into each such part in Chrome, 320 and 640 wide,
// light and dark, with its chosen row and a row under the pointer, and measured:
//   cut    the fill is cut by a parent that clips or scrolls
//   room   less than 8 px from the start of the fill to its first content
//   line   the words of the row are not on the line of the column (the start of a paragraph beside the list)
// PLAYWRIGHT_PATH=<playwright-core> node site/ui-checks/row-room.mjs [--all] [folder for pictures]
import { createRequire } from 'node:module'
import { serve } from './lib-checks.mjs'

async function build(base, width, sheet) {
  if (!document.body.dataset.ready) {
    for (const name of ['tokens', 'ui', 'desktop', 'spinner', 'inputs', 'page', 'column-list', 'list-detail', 'dialog', 'wizard', 'virtual-list', 'tree']) await new Promise(done => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: base + 'ui/lib/' + name + '.css', onload: done, onerror: done })))
    document.body.dataset.ready = ''
  }
  document.body.className = 'rx2'
  document.body.style.cssText = 'margin:0;padding:16px;display:flex;flex-wrap:wrap;gap:16px;align-items:start;background:var(--rx-bg)'
  for (const old of document.querySelectorAll('dialog')) old.remove()
  document.body.replaceChildren()
  const lib = name => import(base + 'ui/lib/' + name + '.js')
  const { radioGroup } = await lib('inputs'), { itemList } = await lib('page'), { columnList } = await lib('column-list'), { listDetail } = await lib('list-detail'), { dialog } = await lib('dialog'), { wizard } = await lib('wizard'), { tree } = await lib('tree'), ui = await lib('index')
  const el = (tag, css, ...kids) => { const node = document.createElement(tag); if (css.startsWith('.')) node.className = css.slice(1); else node.style.cssText = css; node.append(...kids); return node }
  // The rows, each with the line of its column above it.
  const rows = {
    'item list': () => itemList({ label: 'Sites', whole: true, onOpen() {}, items: ['One', 'Two', 'Three'].map((title, i) => ({ id: 'i' + i, title: 'Site ' + title, meta: ['Published'], current: i === 1 })) }),
    'item list, files': () => itemList({ label: 'Files', kind: 'files', size: 'small', whole: true, onOpen() {}, items: ['One', 'Two', 'Three'].map((title, i) => ({ id: 'f' + i, title: 'File ' + title, current: i === 1 })) }),
    'column list': () => columnList({ label: 'Macs', columns: [], rows: ['One', 'Two', 'Three'].map((title, i) => ({ id: 'c' + i, title: 'Mac ' + title, current: i === 1, onPress() {} })) }),
    'tree': () => tree({ label: 'Files', items: [{ id: 'a', label: 'src', children: [{ id: 'b', label: 'main.ts', meta: '2 KB' }] }, { id: 'c', label: 'notes.md' }], expanded: ['a'], selected: 'b', onSelect() {}, onToggle() {} }),
    'navigation': () => ui.navList(ui.navRow('Overview', 'file', false, () => {}), ui.navRow('Sites', 'folder', true, () => {}), ui.navRow('Models', 'settings', false, () => {}), { place: 'page' }),
    'text button': () => { const p = el('p', 'margin:0'); p.append(ui.button('Show the log', { tone: 'text', onPress() {} }), ' after a step'); return p },
    'choices': () => radioGroup({ label: 'Store', labelHidden: true, items: [{ value: 'a', label: 'SQLite' }, { value: 'b', label: 'Postgres' }], value: 'a', onChange() {} }),
  }
  const content = name => { const box = el('div', 'display:grid;gap:8px;min-inline-size:0'); box.dataset.rows = name; box.append(Object.assign(el('p', 'margin:0'), { textContent: 'The line of the column', className: 'line' }), rows[name]()); return box }
  const all = () => { const box = el('div', 'display:grid;gap:16px;min-inline-size:0'); for (const name of Object.keys(rows)) box.append(content(name)); return box }
  // The parts that clip or scroll.
  const frame = (name, inner) => { const box = el('section', 'inline-size:' + width + 'px;block-size:520px;display:flex;flex-direction:column;flex:none;outline:1px dashed var(--ui-stroke)'); box.dataset.host = name; box.append(inner); return box }
  const hosts = []
  hosts.push(frame('page', el('div', '.ui-page', el('div', '.ui-page-body', all()))))
  hosts.push(frame('wizard', wizard({ label: 'Set up', steps: [{ id: 'one', label: 'Choose', content: all() }, { id: 'two', label: 'Install', content: 'Text' }], step: 'one', labels: {}, onContinue() {} })))
  hosts.push(frame('list beside a detail', listDetail({ label: 'Rows', detailLabel: 'Detail', open: true, list: all(), detail: el('p', 'margin:0', 'Detail') })))
  hosts.push(frame('detail beside a list', listDetail({ label: 'Rows', detailLabel: 'Detail', open: true, list: el('p', 'margin:0', 'List'), detail: all() })))
  if (!sheet) document.body.append(...hosts)
  else {
  const sheet = dialog({ title: 'Dialog', content: all(), open: true, onClose() {} })
  document.body.append(sheet)
  sheet.querySelector('.ui-dialog-body')?.setAttribute('data-host', 'dialog')
  if (sheet.querySelector('.ui-dialog-panel, dialog')) (sheet.querySelector('.ui-dialog-panel') || sheet.querySelector('dialog')).style.inlineSize = width + 'px'
  }
  await new Promise(done => setTimeout(done, 500))
  // Every row that can show a fill, to be pointed at one by one.
  return [...document.querySelectorAll('[data-rows] :is(.ui-item-row, .ui-col-row, .ri-choice, .ui-tree .ui-virtual-row, .r-nav, .r-button[data-tone=text])')].map((row, i) => { row.dataset.n = String(i); return i })
}

function measure(n) {
  const row = document.querySelector('[data-n="' + n + '"]'), style = getComputedStyle(row), out = []
  const painted = node => { const s = getComputedStyle(node); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent' }
  // The fill may be on the row or on a part that covers it.
  const fill = painted(row) ? row : [...row.querySelectorAll('*')].find(x => painted(x) && x.getBoundingClientRect().width > row.getBoundingClientRect().width * .8)
  if (!fill) return out
  // A fill may reach past its box as a shadow without blur, as that of a plain column row does.
  const rect = fill.getBoundingClientRect(), box = { left: rect.left, right: rect.right }, rtl = style.direction === 'rtl'
  for (const shadow of getComputedStyle(fill).boxShadow.split(/,(?![^(]*\))/)) {
    const color = shadow.match(/rgba?\([^)]*\)|color\([^)]*\)/)?.[0] || '', sizes = shadow.replace(color, '').match(/-?[\d.]+px/g)?.map(parseFloat)
    if (!sizes || /inset/.test(shadow) || /, 0\)$|\/ 0\)$/.test(color) || sizes[2]) continue
    box.left = Math.min(box.left, rect.left + sizes[0]); box.right = Math.max(box.right, rect.right + sizes[0])
  }
  out.push({ kind: 'fill', rows: row.closest('[data-rows]').dataset.rows })
  const rows = row.closest('[data-rows]'), host = row.closest('[data-host]'), where = { rows: rows.dataset.rows, host: host?.dataset.host || '?' }
  const found = (kind, detail) => out.push({ kind, ...where, detail })
  for (let parent = fill.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    const s = getComputedStyle(parent)
    if (/visible/.test(s.overflowX)) continue
    const p = parent.getBoundingClientRect(), left = p.left + parent.clientLeft, right = left + parent.clientWidth
    const over = Math.max(left - box.left, box.right - right)
    if (over > .5) { found('cut', Math.round(over * 10) / 10 + ' px by ' + (String(parent.className).split(' ')[0] || parent.localName)); break }
  }
  let first = Infinity, edge = null
  const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    let r
    if (node.nodeType === 3) { if (!node.data.trim()) continue; const range = document.createRange(); range.selectNodeContents(node); r = range.getBoundingClientRect() }
    else if (/^(svg|img|input)$/.test(node.localName)) r = node.getBoundingClientRect()
    else continue
    if (!r.width || !r.height) continue
    const gap = rtl ? box.right - r.right : r.left - box.left
    if (gap < first) { first = gap; edge = rtl ? r.right : r.left }
  }
  // A text button is words in a sentence: its fill is 6 around them, as a selection is, and is only checked for a cut.
  if (first < 7.5 && rows.dataset.rows !== 'text button') found('room', Math.round(first * 10) / 10 + ' px')
  const line = rows.querySelector('.line').getBoundingClientRect(), off = Math.round((edge - (rtl ? line.right : line.left)) * 10) / 10
  // A row of choices is a control: it stays inside its column with its fill, so its circle stands 12 inside.
  if (Math.abs(off) > .5 && rows.dataset.rows !== 'choices') found(/^item list|^navigation|^tree/.test(rows.dataset.rows) ? 'in' : 'line', off + ' px from the line of the column')
  return out
}

const args = process.argv.slice(2), all = args.includes('--all'), folder = args.find(x => !x.startsWith('--'))
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core')
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true, timeout: 12000 }), { server, url } = await serve()
const seen = new Map()
let measured = 0
const fills = new Set(), inside = new Set()
try {
  // The dialog is modal and lies over the rest, so it has a pass of its own: under it no row could be pointed at.
  for (const scheme of ['light', 'dark']) for (const width of [320, 640]) for (const sheet of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 2800, height: 1300 }, colorScheme: scheme })
    page.on('pageerror', error => { console.log('error  ' + error.message); seen.set('error ' + error.message, 1) })
    await page.goto(url)
    const rows = await page.evaluate(`(${build})(${JSON.stringify(url)}, ${width}, ${sheet})`)
    for (const n of rows) {
      // Pointed at, so a row shows the fill it has under the pointer; a chosen row has one already.
      await page.locator('[data-n="' + n + '"]').hover({ force: true, timeout: 2000 }).catch(() => {})
      for (const one of await page.evaluate(`(${measure})(${n})`)) {
        if (one.kind === 'fill') { fills.add(one.rows); continue }
        // Said once and not a fault: the list is its own column, so its words stand inside it.
        if (one.kind === 'in') { if (!inside.has(one.rows)) { inside.add(one.rows); console.log('note ' + one.rows + ': a column of its own, its words stand ' + one.detail.replace(' from the line of the column', '') + ' inside the line') } continue }
        const key = one.kind + ' · ' + one.rows + ' in ' + one.host
        if (all || !seen.has(key)) console.log(one.kind.padEnd(5) + one.rows.padEnd(18) + ' in ' + one.host.padEnd(22) + one.detail + '  (' + width + ', ' + scheme + ')')
        seen.set(key, (seen.get(key) || 0) + 1)
      }
      measured++
    }
    if (folder && scheme === 'light') await page.screenshot({ path: folder + '/row-room-' + width + (sheet ? '-dialog' : '') + '.png' })
    await page.close()
  }
} finally { await browser.close(); server.close() }
for (const name of ['item list', 'item list, files', 'column list', 'tree', 'navigation', 'text button', 'choices']) if (!fills.has(name)) { console.log('none ' + name + ' showed no fill: nothing was measured for it'); seen.set('none ' + name, 1) }
console.log(measured + ' rows measured. ' + (seen.size ? seen.size + ' kinds of finding' : 'Every row has its room and stands on the line of its column'))
process.exit(seen.size || !measured ? 1 : 0)
