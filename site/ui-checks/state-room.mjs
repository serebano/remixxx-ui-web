#!/usr/bin/env node
// A coloured state never touches the edge of its column, a line or a clip. Every page of the explorer is opened in Chrome,
// light and dark, and each row or button that shows a chosen state with a fill is measured:
//   cut     its fill reaches past the box of a parent that clips or scrolls, so its corners and its room are cut off
//   edge    less than 4 px from its fill to the edge of a parent that scrolls
//   room    less than 8 px from the start of its fill to its first content
// PLAYWRIGHT_PATH=<playwright-core> node site/ui-checks/state-room.mjs [--all]   (--all lists every finding, not one for each kind of part)
import { createRequire } from 'node:module'
import { serve } from './lib-checks.mjs'

const PAGES = ['playground', 'examples', 'buttons', 'forms', 'navigation', 'panels', 'menus', 'feedback', 'chat', 'composer', 'code', 'workspace-kit', 'monitoring', 'collections', 'runs', 'controls', 'wizard']
const STATES = '[aria-selected=true], [aria-current]:not([aria-current=false]), [data-selected], [data-current], [aria-checked=true], [aria-pressed=true], [data-active], label:has(> input:checked)'
/** Parts whose chosen state is a fill over the whole width by design: a row of a table under its heads, a line of code. */
// A segmented control that scrolls in a narrow bar has no edge of its own: its first segment begins where it begins.
const WHOLE = /^(ui-col-row|ui-virtual-row|ui-code-line|ui-log-row|rd-|r-switch|ui-review-row|ui-diff)/

function measure(selector) {
  const out = []
  const painted = style => style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent'
  for (const el of document.querySelectorAll(selector)) {
    const style = getComputedStyle(el), box = el.getBoundingClientRect()
    if (!painted(style) || box.width < 24 || box.height < 12 || style.visibility === 'hidden' || !el.checkVisibility?.()) continue
    const name = String(el.className?.baseVal ?? el.className ?? '').split(' ')[0] || el.localName, rtl = style.direction === 'rtl'
    const found = kind => out.push({ kind, name, detail: '' })
    // The nearest parent that clips or scrolls.
    let parent = el.parentElement
    while (parent && parent !== document.body && /visible/.test(getComputedStyle(parent).overflowX)) parent = parent.parentElement
    if (parent && parent !== document.body) {
      const p = parent.getBoundingClientRect(), left = p.left + parent.clientLeft, right = left + parent.clientWidth, scrolls = /auto|scroll/.test(getComputedStyle(parent).overflowY + getComputedStyle(parent).overflowX)
      const start = box.left - left, end = right - box.right
      if (start < -.5 || end < -.5) { found('cut'); out.at(-1).detail = Math.round(Math.min(start, end) * 10) / 10 + ' px in ' + (String(parent.className).split(' ')[0] || parent.localName) }
      else if (scrolls && !parent.matches('.r-segments') && (start < 3.5 || end < 3.5)) { found('edge'); out.at(-1).detail = Math.round(Math.min(start, end) * 10) / 10 + ' px in ' + (String(parent.className).split(' ')[0] || parent.localName) }
    }
    // The first thing drawn inside it, from the start of its fill.
    let first = Infinity
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      let r
      if (node.nodeType === 3) { if (!node.data.trim()) continue; const range = document.createRange(); range.selectNodeContents(node); r = range.getBoundingClientRect() }
      else if (/^(svg|img|input)$/.test(node.localName)) r = node.getBoundingClientRect()
      else continue
      if (!r.width || !r.height) continue
      first = Math.min(first, rtl ? box.right - r.right : r.left - box.left)
    }
    if (first !== Infinity && first < 7.5 && box.width > 60) { found('room'); out.at(-1).detail = Math.round(first * 10) / 10 + ' px' }
  }
  return out
}

const all = process.argv.includes('--all')
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core')
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true, timeout: 12000 }), { server, url } = await serve()
const seen = new Map()
try {
  for (const scheme of ['light', 'dark']) for (const width of [1440, 700]) for (const id of PAGES) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme })
    await page.goto(url + 'ui/index.html#' + id)
    await page.waitForTimeout(600)
    for (const one of await page.evaluate(`(${measure})(${JSON.stringify(STATES)})`)) {
      if (WHOLE.test(one.name)) continue
      const key = one.kind + ' ' + one.name
      if (all || !seen.has(key)) console.log(one.kind.padEnd(5) + ' ' + one.name + '  ' + one.detail + '  (' + id + ', ' + width + ', ' + scheme + ')')
      seen.set(key, (seen.get(key) || 0) + 1)
    }
    await page.close()
  }
} finally { await browser.close(); server.close() }
console.log(seen.size ? seen.size + ' kinds of finding' : 'every chosen state has its room')
process.exit(seen.size ? 1 : 0)
