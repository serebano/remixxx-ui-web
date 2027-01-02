#!/usr/bin/env node
// Nothing in a pane touches the line that divides it from the next pane. Every page of the explorer is opened in Chrome, in
// both directions of writing, and for each pane beside a line the nearest thing inside it is measured against the line.
// PLAYWRIGHT_PATH=<playwright-core> node site/ui-checks/pane-gap.mjs [least]   (least: the gap in CSS pixels, 12 unless given)
import { createRequire } from 'node:module'
import { serve } from './lib-checks.mjs'

const PAGES = ['playground', 'examples', 'navigation', 'panels', 'chat', 'workspace-kit', 'monitoring', 'collections', 'runs', 'controls', 'wizard']
// The pane that ends at a line, and where the line is: on the pane itself, or on the pane after it.
const PANES = [
  ['.ui-list-detail[data-open] .ui-list-detail-list', 'next'],
  ['.ui-desk[data-layout=list] .ui-desk-rail', 'own'],
]

function measure(panes) {
  const out = []
  for (const [selector, line] of panes) for (const pane of document.querySelectorAll(selector)) {
    const box = pane.getBoundingClientRect()
    if (!box.width || !box.height || getComputedStyle(pane).visibility === 'hidden') continue
    const rtl = getComputedStyle(pane).direction === 'rtl'
    const edge = line === 'own' ? (rtl ? box.left : box.right) : (rtl ? pane.nextElementSibling.getBoundingClientRect().right : pane.nextElementSibling.getBoundingClientRect().left)
    let near = Infinity, what = ''
    for (const el of pane.querySelectorAll('*')) {
      const r = el.getBoundingClientRect(), style = getComputedStyle(el)
      if (!r.width || !r.height || style.visibility === 'hidden' || r.bottom < box.top || r.top > box.bottom) continue
      // Only what is drawn counts: a fill, a frame or words of its own.
      const drawn = style.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(style.borderInlineEndWidth) > 0 || [...el.childNodes].some(node => node.nodeType === 3 && node.data.trim())
      if (!drawn) continue
      const gap = rtl ? r.left - edge : edge - r.right
      if (gap < near) { near = gap; what = (el.className && String(el.className).split(' ')[0]) || el.localName }
    }
    if (near !== Infinity) out.push({ selector, rtl, gap: Math.round(near * 10) / 10, what })
  }
  return out
}

const least = Number(process.argv[2] ?? 12)
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core')
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true, timeout: 12000 }), { server, url } = await serve()
let bad = 0, seen = 0
/** In the page: a list with a chosen row beside an open detail, as wide as given. */
async function stage(base, dir, width) {
  for (const name of ['tokens', 'ui', 'desktop', 'spinner', 'column-list', 'list-detail']) await new Promise(done => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: base + 'ui/lib/' + name + '.css', onload: done, onerror: done })))
  document.documentElement.dir = dir
  document.body.className = 'rx2'
  const { listDetail } = await import(base + 'ui/lib/list-detail.js'), { columnList } = await import(base + 'ui/lib/column-list.js')
  const rows = Array.from({ length: 40 }, (_, i) => ({ id: 'r' + i, title: 'A site with a rather long name, number ' + i, current: i === 1, onPress() {} }))
  const host = document.createElement('div')
  host.style.cssText = 'width:' + width + 'px;height:400px'
  host.append(listDetail({ label: 'Sites', detailLabel: 'Site', open: true, list: columnList({ label: 'Sites', columns: [], rows }), detail: Object.assign(document.createElement('p'), { textContent: 'The site' }) }))
  document.body.replaceChildren(host)
  await new Promise(done => setTimeout(done, 500))
}
try {
  for (const dir of ['ltr', 'rtl']) for (const width of [1200, 920]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto(url)
    await page.evaluate(`(${stage})(${JSON.stringify(url)}, ${JSON.stringify(dir)}, ${width})`)
    for (const one of await page.evaluate(`(${measure})(${JSON.stringify(PANES)})`)) {
      seen++
      const ok = one.gap >= least - .5
      if (!ok) bad++
      console.log((ok ? 'apart  ' : 'TOUCH  ') + dir + ' built ' + width + '  ' + one.selector + '  ' + one.gap + ' px  (' + one.what + ')')
    }
    await page.close()
  }
  for (const dir of ['ltr', 'rtl']) for (const id of PAGES) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto(url + 'ui/index.html#' + id)
    await page.evaluate(dir => { document.documentElement.dir = dir }, dir)
    await page.waitForTimeout(700)
    for (const one of await page.evaluate(`(${measure})(${JSON.stringify(PANES)})`)) {
      seen++
      const ok = one.gap >= least - .5
      if (!ok) bad++
      console.log((ok ? 'apart  ' : 'TOUCH  ') + dir + ' ' + id + '  ' + one.selector + '  ' + one.gap + ' px  (' + one.what + ')')
    }
    await page.close()
  }
} finally { await browser.close(); server.close() }
if (!seen) console.log('no pane beside a line was found')
process.exit(bad || !seen ? 1 : 0)
