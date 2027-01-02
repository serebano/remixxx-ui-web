// The menu, without a browser: node --test site/ui-menu.test.mjs
// The DOM is jsdom with popovers added. jsdom, React 19 and react-dom come from UI_DEPS, then node_modules
// next to this file, then the dashboard of the Tauri worktree. Without them every test is skipped with a note.
// jsdom has no layout: place, flipping, scrolling, the top layer and real keys are checked by the page
// browser page named in the contract document, site/ui-shell.md.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const deps = [process.env.UI_DEPS, join(here, 'node_modules'), resolve(here, '../node_modules')]
  .find(dir => dir && ['jsdom', 'react', 'react-dom'].every(name => existsSync(join(dir, name, 'package.json'))))
const skip = deps ? false : 'jsdom and React 19 not found: set UI_DEPS to a node_modules folder with jsdom, react and react-dom'
const sleep = ms => new Promise(done => setTimeout(done, ms))
const tick = () => sleep(0)
/** Waits for a fact, not for a time: a slow machine needs longer. */
const until = async (seen, limit = 4000) => { for (const end = Date.now() + limit; !seen() && Date.now() < end;) await sleep(20) }

let menu, Menu, w, doc, React, act, createRoot, server, temp
const heard = []
/** Listeners on the document and the window that are in place now, without those React adds once for itself. */
const listening = () => heard.filter(type => !/^(test|mouseover|mouseout)$/.test(type)).length
if (deps) {
  temp = mkdtempSync(join(tmpdir(), 'remixxx-menu-'))
  symlinkSync(deps, join(temp, 'node_modules'), 'dir')
  cpSync(new URL('./ui/lib/', import.meta.url), join(temp, 'lib'), { recursive: true })
  const need = createRequire(join(temp, 'package.json'))
  w = new (need('jsdom').JSDOM)('<!doctype html><html lang="en"><body><main class="rx2" data-theme="dark"></main></body></html>', { pretendToBeVisual: true }).window
  doc = w.document
  Object.assign(w.HTMLElement.prototype, {
    showPopover() {
      if (this.matches(':popover-open')) throw new Error('InvalidStateError: the popover is already shown')
      if (!this.isConnected) throw new Error('InvalidStateError: the popover is not in the document')
      this._shown = this.parentNode
    },
    hidePopover() {
      if (!this.matches(':popover-open')) throw new Error('InvalidStateError: the popover is not shown')
      this._shown = null
    },
  })
  const matches = w.Element.prototype.matches
  w.Element.prototype.matches = function (selector) {
    if (selector === ':modal') return !!this._modal && this.isConnected
    if (selector === ':popover-open') return !!this._shown && this.isConnected && this._shown === this.parentNode
    if (selector === ':focus-visible') return w.keyboard === true && doc.activeElement === this
    return matches.call(this, selector)
  }
  // Every listener on the document and the window is counted: a closed menu must leave none.
  for (const target of [doc, w]) {
    const add = target.addEventListener.bind(target)
    target.addEventListener = (type, fn, options) => {
      heard.push(type)
      options?.signal?.addEventListener('abort', () => heard.splice(heard.indexOf(type), 1))
      return add(type, fn, options)
    }
  }
  Object.assign(globalThis, { window: w, document: doc, requestAnimationFrame: w.requestAnimationFrame.bind(w), MutationObserver: w.MutationObserver, getComputedStyle: w.getComputedStyle.bind(w), AbortController: w.AbortController, AbortSignal: w.AbortSignal, innerWidth: 1024, innerHeight: 768, IS_REACT_ACT_ENVIRONMENT: true })
  React = need('react')
  act = React.act
  createRoot = need('react-dom/client').createRoot
  server = need('react-dom/server')
  ;({ menu } = await import(pathToFileURL(join(temp, 'lib', 'menu.js')).href))
  ;({ Menu } = await import(pathToFileURL(join(temp, 'lib', 'react-shell.js')).href))
  test.after(() => { rmSync(temp, { recursive: true, force: true }); w.close() })
}
const main = () => doc.querySelector('main')
const el = (tag, props, ...kids) => { const node = Object.assign(doc.createElement(tag), props); node.append(...kids); return node }
const key = (target, name, more) => { const event = new w.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }); target.dispatchEvent(event); return event }
const pointer = (target, type, more = {}) => target.dispatchEvent(Object.assign(new w.Event(type, { bubbles: true, cancelable: true }), { pointerType: 'mouse', button: 0, clientX: 0, clientY: 0, ...more }))
const $ = (sel, root = doc) => root.querySelector(sel)
const $$ = (sel, root = doc) => [...root.querySelectorAll(sel)]
const item = text => $$('.ui-menu-item').find(node => $('.ui-menu-text', node)?.firstChild.data === text)
const active = () => doc.activeElement
const labels = (level = 0) => $$(`.ui-menu[data-level="${level}"] .ui-menu-item`).map(node => $('.ui-menu-text', node).firstChild.data)
const made = []
if (deps) test.afterEach(async () => {
  for (const view of made.splice(0)) await (view.dispose ? view.dispose() : view.unmount())
  await sleep(0)
  main().replaceChildren()
  doc.body.querySelectorAll('body > :not(main)').forEach(node => node.remove())
  w.keyboard = false
})

const ITEMS = [
  { id: 'chat', label: 'Chat', hint: 'Talk to a model', glyph: 'message', shortcut: '⌘T' },
  { id: 'terminal', label: 'Terminal', glyph: 'terminal', disabled: true, detail: 'Soon' },
  { kind: 'group', label: 'Panel layout', select: 'one', items: [
    { id: 'side', label: 'Side by side', checked: true },
    { id: 'stacked', label: 'Stacked', checked: false },
  ] },
  { kind: 'group', items: [{ id: 'wrap', label: 'Wrap lines', checked: true }] },
  { kind: 'separator' },
  { kind: 'submenu', id: 'recent', label: 'Recent folders', glyph: 'folder', items: [{ id: 'folder:app', label: 'app' }, { id: 'folder:site', label: 'site', endGlyph: 'external' }] },
  { id: 'close-all', label: 'Close all tabs', tone: 'danger' },
]
/** A DOM menu on a button, in the page. The host does what a host does: it closes on both events. */
function setup(more = {}) {
  const log = [], button = main().appendChild(el('button', { type: 'button', tabIndex: 0 }, 'New tab'))
  const view = menu({ label: 'New tab', items: ITEMS, anchor: null, onSelect: id => { log.push(id); view.update({ anchor: null }) }, onClose: () => { log.push('close'); view.update({ anchor: null }) }, ...more })
  main().append(view)
  made.push(view)
  return { view, button, log, open: async (anchor = button) => { view.update({ anchor }); await tick() } }
}

test('states: signs that are spoken', { skip }, async () => {
  const items = [
    { id: 'a', label: 'Write', glyph: 'file', mark: { state: 'pending', label: 'working' } },
    { id: 'b', label: 'Build', glyph: 'file', mark: { state: 'error', label: 'failed' } },
    { id: 'c', label: 'Trip', glyph: 'file', mark: { state: 'asks', label: 'needs an answer' } },
    { id: 'd', label: 'Garden', glyph: 'file', mark: { state: 'unread', label: 'something new' } },
  ]
  await setup({ items }).open()
  assert.deepEqual(['Write', 'Build', 'Trip', 'Garden'].map(name => [item(name).textContent, $('.ui-menu-sign', item(name)).dataset.sign, $$('svg', item(name)).length]),
    [['Write, working', 'pending', 5], ['Build, failed', 'error', 1], ['Trip, needs an answer', 'asks', 1], ['Garden, something new', 'unread', 1]])
})

test('typed actions: attributes, and what onSelect gets after the ID', { skip }, async () => {
  const heard = [], items = [
    { id: 'stop', label: 'Stop', action: 'jobs.stop', args: { job: 7 } },
    { id: 'again', label: 'Again', args: { all: true } },
    { id: 'plain', label: 'Plain' },
    { kind: 'submenu', id: 'more', label: 'More', items: [{ id: 'move', label: 'Move', action: 'tabs.move' }] },
  ]
  const { view, open } = setup({ items, onSelect: (...args) => heard.push(args) })
  await open()
  assert.deepEqual(['Stop', 'Again', 'Plain'].map(name => [item(name).dataset.action, item(name).dataset.args]), [['jobs.stop', '{"job":7}'], ['again', '{"all":true}'], [undefined, undefined]])
  for (const name of ['Stop', 'Again', 'Plain']) item(name).click()
  key(item('More'), 'Enter')
  item('More').click()
  await tick()
  item('Move').click()
  assert.deepEqual(heard, [['stop', { action: 'jobs.stop', args: { job: 7 } }], ['again', { action: 'again', args: { all: true } }], ['plain'], ['move', { action: 'tabs.move', args: undefined }]])
  assert.throws(() => menu({ label: 'x', items: [{ id: 'a', label: 'A', args: { n: 1n } }], anchor: view, onSelect() {}, onClose() {} }), /must be plain JSON/)
})

test('a switch: a checkbox for assistive technology, chosen like every item, and the menu can stay open', { skip }, async () => {
  let on = { notes: true, tasks: false }
  const items = () => [{ kind: 'group', label: 'Sources', select: 'one', items: [{ id: 'notes', label: 'Notes', switch: on.notes }, { id: 'tasks', label: 'Tasks', switch: on.tasks }, { id: 'mail', label: 'Mail', switch: false, disabled: true }] }]
  const { view, open, log } = setup({ items: items(), onSelect(id) { log.push(id); on = { ...on, [id]: !on[id] }; view.update({ items: items() }) } })
  await open()
  assert.deepEqual($$('.ui-menu-item').map(node => [node.getAttribute('role'), node.getAttribute('aria-checked'), $$('.ui-menu-switch', node).length, $$('[data-mark=check]', node).length]),
    [['menuitemcheckbox', 'true', 1, 0], ['menuitemcheckbox', 'false', 1, 0], ['menuitemcheckbox', 'false', 1, 0]], 'also in a group whose items exclude each other')
  assert.ok($('.ui-menu').hasAttribute('data-switches'))
  $('.ui-menu').focus()
  key(active(), 'ArrowDown'); key(active(), 'ArrowDown')
  const row = item('Tasks')
  assert.equal(active(), row)
  key(row, ' ')
  await tick()
  assert.deepEqual([log.join(), item('Tasks') === row, active() === row, row.getAttribute('aria-checked')], ['tasks', true, true, 'true'])
  key(row, 'ArrowDown'); key(active(), 'Enter')
  assert.equal(log.join(), 'tasks', 'a disabled one does nothing')
  view.update({ items: ITEMS })
  await tick()
  assert.ok(!$('.ui-menu').hasAttribute('data-switches'), 'other menus keep their paddings')
})

test('a stepper: one stop for the up and down arrows, its buttons are items, and a new value is spoken', { skip }, async () => {
  let zoom = 100
  const items = () => [{ id: 'find', label: 'Find' }, { kind: 'separator' },
    { kind: 'stepper', label: 'Zoom', value: zoom + '%', less: { id: 'out', label: 'Zoom out', disabled: zoom <= 50 }, more: { id: 'in', label: 'Zoom in', action: 'view.zoom', args: { by: 25 } }, reset: { id: 'reset', label: 'Actual size', disabled: zoom === 100 } },
    { kind: 'separator' }, { id: 'print', label: 'Print' }]
  const heardIds = [], { view, open } = setup({ items: items(), onSelect(...args) { heardIds.push(args); zoom = args[0] === 'in' ? zoom + 25 : args[0] === 'out' ? zoom - 25 : 100; view.update({ items: items() }) } })
  await open()
  const line = $('.ui-menu-line'), named = name => $('[aria-label="' + name + '"]'), say = () => $('.ui-menu-say[role=status]').textContent
  assert.deepEqual([line.getAttribute('role'), line.getAttribute('aria-label'), $$('[role=menuitem]', line).map(node => node.getAttribute('aria-label')).join()], ['group', 'Zoom 100%', 'Zoom out,Zoom in,Actual size'])
  assert.ok($$('.ui-menu-text, .ui-menu-value', line).every(node => node.getAttribute('aria-hidden') === 'true'), 'the group already says them')
  assert.equal(say(), '')
  $('.ui-menu').focus()
  const go = async (...names) => { for (const name of names) key(active(), name); await tick(); return active().getAttribute('aria-label') ?? active().textContent }
  assert.equal(await go('ArrowDown', 'ArrowDown'), 'Zoom out')
  assert.equal(await go('ArrowRight'), 'Zoom in')
  assert.equal(await go('ArrowRight'), 'Actual size')
  assert.equal(await go('ArrowRight'), 'Actual size', 'the end of the row')
  assert.equal(await go('ArrowLeft'), 'Zoom in')
  assert.equal(await go('ArrowDown'), 'Print', 'the rest of the row is passed over')
  assert.equal(await go('ArrowUp'), 'Zoom out', 'and entered at its start')
  assert.equal(await go('ArrowUp'), 'Find')
  const more = named('Zoom in')
  assert.deepEqual([more.dataset.action, more.dataset.args], ['view.zoom', '{"by":25}'])
  assert.equal(await go('ArrowDown', 'ArrowRight', 'Enter'), 'Zoom in')
  assert.deepEqual(heardIds, [['in', { action: 'view.zoom', args: { by: 25 } }]])
  assert.deepEqual([named('Zoom in') === more, $('.ui-menu-value').textContent, say(), named('Actual size').getAttribute('aria-disabled')], [true, '125%', 'Zoom 125%', null])
  view.update({ anchor: null })
  await until(() => !$('.ui-menu'))
  await open()
  assert.equal(say(), '', 'an old change is not spoken again')
})

test('a head is not an item, and a group title can have a button the menu does not start at', { skip }, async () => {
  const items = [{ kind: 'head', label: 'Report', glyph: 'file' }, { kind: 'separator' },
    { kind: 'group', label: 'Show', action: { id: 'defaults', label: 'Restore defaults', glyph: 'reset' }, items: [{ id: 'pinned', label: 'Pinned', checked: true }] }, { id: 'archive', label: 'Archive' }]
  const { button, open, log } = setup({ items })
  w.keyboard = true
  button.focus()
  await open()
  const head = $('.ui-menu-head'), group = $('.ui-menu-group')
  assert.deepEqual([head.textContent, head.getAttribute('aria-hidden'), $$('svg', head).length, head.hasAttribute('tabindex')], ['Report', 'true', 1, false])
  assert.equal(doc.getElementById(group.getAttribute('aria-labelledby')).textContent, 'Show', 'the button is not part of the name of the group')
  assert.equal(active(), item('Pinned'), 'the keyboard starts at the first item')
  key(active(), 'ArrowUp')
  assert.deepEqual([active().getAttribute('role'), active().getAttribute('aria-label')], ['menuitem', 'Restore defaults'])
  key(active(), 'ArrowUp')
  assert.equal(active(), item('Archive'))
  key(active(), 'Home'); key(active(), 'Enter')
  await tick()
  assert.equal(log.join(), 'defaults')
})

test('the size of the second lines is written on the menu, and nothing for the usual one', { skip }, async () => {
  const { view, open } = setup()
  await open()
  const seen = []
  for (const hintSize of ['small', 'medium', 'body', 'body-compact', 'large', 'roomy', undefined]) { view.update({ hintSize }); await tick(); seen.push($('.ui-menu-root').getAttribute('data-hints')) }
  assert.deepEqual(seen, [null, 'medium', 'body', 'body-compact', 'large', 'roomy', null])
})

test('placed from its far edge with its exact width, on whole device pixels', { skip }, async () => {
  const read = w.getComputedStyle, ratio = Object.getOwnPropertyDescriptor(w, 'devicePixelRatio')
  w.getComputedStyle = (node, ...more) => node.classList?.contains('ui-menu') ? { getPropertyValue: key => read.call(w, node).getPropertyValue(key), direction: 'ltr', width: '161.1640625px', height: '309.9375px' } : read.call(w, node, ...more)
  Object.defineProperty(w, 'devicePixelRatio', { configurable: true, value: 2 })
  try {
    const { button, open } = setup({ align: 'end', within: { getBoundingClientRect: () => ({ left: 0, top: 0, right: 1728, bottom: 1024 }) } })
    button.getBoundingClientRect = () => ({ left: 1371.75, right: 1453.75, top: 336, bottom: 364, width: 82, height: 28 })
    await open()
    assert.equal($('.ui-menu').style.left, '1291.5px', 'and not 1292, where the rounded width of 161 would put it')
  } finally {
    w.getComputedStyle = read
    ratio ? Object.defineProperty(w, 'devicePixelRatio', ratio) : delete w.devicePixelRatio
  }
})

test('align: center puts the menu on the middle of its anchor, in both directions of text, and inside the window', { skip }, async () => {
  const read = w.getComputedStyle
  let direction = 'ltr'
  w.getComputedStyle = (node, ...more) => node.classList?.contains('ui-menu') ? { getPropertyValue: key => key === '--ui-menu-edge' ? '7px' : '', direction, width: '200px', height: '300px' } : read.call(w, node, ...more)
  try {
    const { view, button, open } = setup({ align: 'center', within: { getBoundingClientRect: () => ({ left: 0, top: 0, right: 1000, bottom: 800 }) } })
    const at = async (left, width, align = 'center') => {
      view.update({ anchor: null }); await sleep(0)
      button.getBoundingClientRect = () => ({ left, right: left + width, top: 100, bottom: 128, width, height: 28 })
      view.update({ align }); await open()
      return parseFloat($('.ui-menu').style.left)
    }
    for (direction of ['ltr', 'rtl']) {
      assert.equal(await at(450, 100), 400, direction)
      assert.equal($('.ui-menu').style.transformOrigin, 'center top')
      assert.equal(await at(300, 400), 400, direction + ', a wide anchor')
      assert.equal(await at(10, 40), 7, direction + ', at the left edge')
      assert.equal(await at(950, 40), 793, direction + ', at the right edge')
    }
    direction = 'ltr'
    assert.equal(await at(450, 100, 'start'), 451, 'the others stand as before')
    assert.equal(await at(450, 100, 'end'), 349)
  } finally { w.getComputedStyle = read }
})

test('a submenu is level with its item to the fraction of a point', { skip }, async () => {
  const read = w.getComputedStyle, rect = w.Element.prototype.getBoundingClientRect, ratio = Object.getOwnPropertyDescriptor(w, 'devicePixelRatio')
  const box = (top, height) => ({ left: 20, right: 240, width: 220, top, bottom: top + height, height })
  w.getComputedStyle = (node, ...more) => node.classList?.contains('ui-menu') ? { getPropertyValue: () => '', direction: 'ltr', width: '220px', height: '200px' } : read.call(w, node, ...more)
  // The surface is still at 98 % of its size: its row at 91.6875 is seen at 89.85375.
  w.Element.prototype.getBoundingClientRect = function () { return this.classList.contains('ui-menu') ? box(42, 196) : this.classList.contains('ui-menu-item') ? box(42 + 91.6875 * .98, 28) : rect.call(this) }
  Object.defineProperty(w, 'devicePixelRatio', { configurable: true, value: 2 })
  try {
    const { button, open } = setup({ within: { getBoundingClientRect: () => ({ left: 0, top: 0, right: 1728, bottom: 1024 }) } })
    button.getBoundingClientRect = () => ({ left: 19, right: 200, top: 9, bottom: 42, width: 181, height: 33 })
    await open()
    item('Recent folders').dispatchEvent(new w.MouseEvent('pointermove', { bubbles: true, clientX: 50, clientY: 140 }))
    await tick()
    const [root, sub] = $$('.ui-menu')
    assert.equal(parseFloat(sub.style.top) - parseFloat(root.style.top), 91.5, 'not 92, and not where the smaller surface shows it')
  } finally {
    w.getComputedStyle = read
    w.Element.prototype.getBoundingClientRect = rect
    ratio ? Object.defineProperty(w, 'devicePixelRatio', ratio) : delete w.devicePixelRatio
  }
})

for (const search of [undefined, { placeholder: 'Find', empty: 'None' }]) test('above its anchor a menu keeps the distance it keeps below, and its submenu is level with ' + (search ? 'its item, field first' : 'the end of its item'), { skip }, async () => {
  const read = w.getComputedStyle, rect = w.Element.prototype.getBoundingClientRect
  const box = (top, height) => ({ left: 20, right: 240, width: 220, top, bottom: top + height, height })
  w.getComputedStyle = (node, ...more) => node.classList?.contains('ui-menu') ? { getPropertyValue: () => '', direction: 'ltr', width: '220px', height: node.dataset.level === '1' ? '69px' : '200px' } : read.call(w, node, ...more)
  // The root stands at 400 to 600; the item with the submenu at 540 to 568. The submenu is 69 high and its last row ends 6 above its end.
  w.Element.prototype.getBoundingClientRect = function () {
    if (this.classList.contains('ui-menu')) return this.dataset.level === '1' ? box(0, 69) : box(400, 200)
    if (this.classList.contains('ui-menu-item')) return this.closest('.ui-menu').dataset.level === '1' ? box(34.5, 28.5) : box(540, 28)
    return rect.call(this)
  }
  try {
    const { button, open } = setup({ side: 'top', items: [{ kind: 'submenu', id: 'recent', label: 'Recent folders', search, items: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] }], within: { getBoundingClientRect: () => ({ left: 0, top: 0, right: 1728, bottom: 1024 }) } })
    button.getBoundingClientRect = () => ({ left: 19, right: 200, top: 600, bottom: 632, width: 181, height: 32 })
    await open()
    // The margin of the surface is the whole distance (5 with the styles, nothing here): the menu ends where the anchor begins, not a point into it.
    assert.equal(parseFloat($('.ui-menu').style.top), 400)
    item('Recent folders').dispatchEvent(new w.MouseEvent('pointermove', { bubbles: true, clientX: 50, clientY: 550 }))
    await tick()
    assert.equal(parseFloat($$('.ui-menu')[1].style.top), search ? 540 : 400 + 168 - 63, search ? 'the field is level with the item' : 'the last row of the submenu ends where the item ends')
  } finally {
    w.getComputedStyle = read
    w.Element.prototype.getBoundingClientRect = rect
  }
})

test('search: the line under the field can be left out', { skip }, async () => {
  const { view, open } = setup({ search: { placeholder: 'Find', empty: 'None' } })
  await open()
  const seen = []
  for (const line of [undefined, true, false, 'flush']) { view.update({ search: { placeholder: 'Find', empty: 'None', line } }); await tick(); seen.push($('.ui-menu').dataset.search) }
  assert.deepEqual(seen, ['', '', 'plain', 'flush'])
})

test('a sample of type stands before the label, on an item and on a submenu, and is not read', { skip }, async () => {
  const preview = { text: 'Aa', color: 'rgb(1, 2, 3)', background: 'rgb(4, 5, 6)' }
  const { open } = setup({ items: [{ id: 'one', label: 'One', preview }, { id: 'two', label: 'Two', glyph: 'edit', preview }, { kind: 'submenu', id: 'more', label: 'More', preview, items: [{ id: 'x', label: 'X' }] }] })
  await open()
  const all = $$('.ui-menu-preview')
  assert.deepEqual(all.map(x => [x.textContent, x.style.color, x.style.background, x.getAttribute('aria-hidden')]), Array(2).fill(['Aa', 'rgb(1, 2, 3)', 'rgb(4, 5, 6)', 'true']), 'the glyph of Two wins')
  assert.ok(all[1].closest('[aria-haspopup]'))
})

test('indent: a label without a sign stands under those that have one, on an item and on a submenu, and only then', { skip }, async () => {
  await setup({ items: [
    { id: 'a', label: 'Garden', indent: true }, { id: 'b', label: 'Kitchen', glyph: 'folder', indent: true }, { id: 'c', label: 'Choose' },
    { kind: 'submenu', id: 'd', label: 'More', indent: true, items: [{ id: 'e', label: 'x' }] },
  ] }).open()
  assert.deepEqual(['Garden', 'Kitchen', 'Choose', 'More'].map(name => [item(name).firstElementChild.className, $$('.ui-menu-room', item(name)).length]).map(([first, n]) => [first === 'ui-menu-room', n]), [[true, 1], [false, 0], [false, 0], [true, 1]])
  assert.equal(item('Garden').textContent, 'Garden')
})
test('a round button in a capsule: the menu hangs from the capsule and ends level with the button', { skip }, async () => {
  const place = async rim => {
    const { button, view, open } = setup({ align: 'end', width: 200, within: { getBoundingClientRect: () => ({ left: 0, top: 0, right: 1728, bottom: 1024 }) } })
    if (rim) button.style.setProperty('--ui-menu-rim', rim)
    button.getBoundingClientRect = () => ({ left: 1622, right: 1650, top: 56, bottom: 84, width: 28, height: 28 })
    await open()
    const at = ['left', 'top'].map(k => parseFloat($$('.ui-menu').at(-1).style[k]))
    view.update({ anchor: null }); await tick()
    return at
  }
  const plain = await place(), round = await place('2px')
  assert.deepEqual([round[0] - plain[0], round[1] - plain[1]], [1, 2])
})

test('a round button in a capsule: from right to left, and beside it, the menu keeps to the capsule too', { skip }, async () => {
  const place = async (rim, options, direction) => {
    const { button, view, open } = setup({ width: 200, ...options, within: { getBoundingClientRect: () => ({ left: 0, top: 0, right: 1728, bottom: 1024 }) } })
    if (rim) button.style.setProperty('--ui-menu-rim', rim)
    button.getBoundingClientRect = () => ({ left: 800, right: 828, top: 56, bottom: 84, width: 28, height: 28 })
    const own = globalThis.window.getComputedStyle
    globalThis.window.getComputedStyle = function (node, ...rest) {
      const look = own.call(this, node, ...rest)
      return new Proxy(look, { get: (o, k) => k === 'direction' ? direction : typeof o[k] === 'function' ? o[k].bind(o) : o[k] })
    }
    try {
      await open()
      const x = parseFloat($$('.ui-menu').at(-1).style.left)
      view.update({ anchor: null }); await tick()
      return x
    } finally { globalThis.window.getComputedStyle = own }
  }
  const moved = async (options, direction = 'ltr') => await place('2px', options, direction) - await place(undefined, options, direction)
  assert.deepEqual([await moved({ align: 'end' }), await moved({ align: 'start' })], [1, 0])
  assert.deepEqual([await moved({ align: 'end' }, 'rtl'), await moved({ align: 'start' }, 'rtl')], [-1, 0])
  assert.deepEqual([await moved({ side: 'end' }), await moved({ side: 'start' })], [2, -2])
})

test('ground: solid is written on its own level only', { skip }, async () => {
  const sub = ground => [{ kind: 'submenu', id: 'sub', label: 'Sub', ground, items: [{ id: 'x', label: 'X' }] }]
  const { view, open } = setup({ items: sub('solid') })
  await open()
  key($('.ui-menu'), 'ArrowDown'); key(active(), 'ArrowRight'); await tick()
  const seen = () => $$('.ui-menu').map(node => node.getAttribute('data-ground')).join()
  assert.equal(seen(), ',solid')
  view.update({ ground: 'solid', items: sub() }); await tick()
  assert.equal(seen(), 'solid,')
})

test('labels: medium is written on the menu, and nothing for the usual weight', { skip }, async () => {
  const { view, open } = setup()
  await open()
  const seen = []
  for (const labels of [undefined, 'medium', undefined]) { view.update({ labels }); await tick(); seen.push($('.ui-menu-root').getAttribute('data-labels')) }
  assert.deepEqual(seen, [null, 'medium', null])
  const css = readFileSync(new URL('./ui/lib/menu.css', import.meta.url), 'utf8')
  assert.ok(css.indexOf('[data-labels=medium] .ui-menu-text > small') > css.lastIndexOf('font: inherit; color: var(--ui-secondary)'), 'the weight of a description comes after the rules that inherit the font')
  // The mark and the room without it are as far from the label, so a menu is as wide whatever is chosen.
  const heavy = '\n:where(.ui-menu-root[data-labels=medium]) .ui-menu-item' // no stronger than the rules of a bar, which come later
  assert.ok(css.includes(heavy + '[aria-checked=false]:not([data-lines], [data-switch], [data-pin]) { padding-inline-end: calc(var(--ui-menu-item-pad) + 60px / 7 + var(--ui-icon)) }'))
  assert.ok(css.includes(heavy + ':not([data-lines]) > [data-mark=check] { margin-inline-start: calc(60px / 7 - var(--ui-menu-item-gap)) }'))
})

test('marks: chosen is written on the menu, places it again, and only then leaves out the room of a missing mark', { skip }, async () => {
  const { view, open } = setup()
  await open()
  const seen = []
  for (const marks of [undefined, 'chosen', undefined]) { view.update({ marks }); await tick(); seen.push($('.ui-menu-root').getAttribute('data-marks')) }
  assert.deepEqual(seen, [null, 'chosen', null])
  const css = readFileSync(new URL('./ui/lib/menu.css', import.meta.url), 'utf8'), rule = '.ui-menu-item[aria-checked=false]:not([data-lines], [data-switch], [data-pin]) { padding-inline-end: '
  assert.ok(css.includes('\n' + rule + 'calc('), 'the room stays without the option')
  assert.ok(css.includes('\n:where(.ui-menu-root[data-marks=chosen]) ' + rule + 'var(--ui-menu-item-pad) }'))
})

test('keys: capsule is written on the menu, and nothing for plain keys', { skip }, async () => {
  const { view, open } = setup()
  await open()
  const seen = []
  for (const keys of [undefined, 'capsule', undefined]) { view.update({ keys }); await tick(); seen.push($('.ui-menu-root').getAttribute('data-keys')) }
  assert.deepEqual(seen, [null, 'capsule', null])
})

test('a pin is a second target of the row: beside its item, reached with right, and never choosing the item', { skip }, async () => {
  const on = { page: true, slides: false }
  const items = () => [{ id: 'page', label: 'Page', pin: { id: 'pin-page', label: 'Pin Page', checked: on.page } }, { id: 'plain', label: 'Plain' }, { id: 'slides', label: 'Slides', pin: { id: 'pin-slides', label: 'Pin Slides', checked: on.slides } },
    { kind: 'submenu', id: 'sub', label: 'Sub', pin: { id: 'no', label: 'Pin Sub', checked: true }, items: [{ id: 'x', label: 'X' }] }]
  const log = [], { view, open } = setup({ items: items(), onSelect: id => { log.push(id); if (id.startsWith('pin-')) { on[id.slice(4)] = !on[id.slice(4)]; view.update({ items: items() }) } } })
  await open()
  const pin = name => $$('[data-pin]').find(node => node.getAttribute('aria-label') === name)
  assert.equal($$('[data-pin]').length, 2, 'an item with a submenu has none')
  assert.deepEqual([pin('Pin Page').getAttribute('role'), pin('Pin Page').getAttribute('aria-checked'), pin('Pin Slides').getAttribute('aria-checked'), pin('Pin Page').parentNode.getAttribute('role')], ['menuitemcheckbox', 'true', 'false', 'none'])
  assert.equal(item('Page').contains(pin('Pin Page')), false)
  key($('.ui-menu'), 'ArrowDown'); assert.equal(active(), item('Page'))
  key(active(), 'ArrowRight'); assert.equal(active(), pin('Pin Page'))
  key(active(), 'ArrowRight'); assert.equal(active(), pin('Pin Page'), 'the end of the row')
  key(active(), 'ArrowDown'); assert.equal(active(), item('Plain'), 'a row without a pin has only its item')
  key(active(), 'ArrowDown'); assert.equal(active(), item('Slides'))
  key(active(), 'ArrowRight'); key(active(), 'Enter'); await tick()
  assert.deepEqual([log.join(), pin('Pin Slides').getAttribute('aria-checked'), active() === pin('Pin Slides')], ['pin-slides', 'true', true], 'the menu stays, and so does the focus')
  key(active(), 'ArrowLeft'); assert.equal(active(), item('Slides'))
  key(active(), 'p'); assert.equal(active(), item('Page'), 'a letter finds items, not pins')
  pointer(pin('Pin Page'), 'pointermove', { clientX: 9, clientY: 9 }); pointer(pin('Pin Page'), 'pointerdown'); pointer(pin('Pin Page'), 'pointerup'); await tick()
  assert.equal(log.join(), 'pin-slides,pin-page')
  view.update({ items: items().filter(x => x.id !== 'plain') }); await tick()
  key($('.ui-menu'), 'Home'); key(active(), 'ArrowRight'); key(active(), 'ArrowDown')
  assert.equal(active(), pin('Pin Slides'), 'up and down stay among the pins')
})

test('a mouse that rests on the list marks nothing between two arrow keys or after a letter, and marks when it moves', { skip }, async () => {
  for (const use of ['ArrowDown', 'letter', null]) {
    const { view, open } = setup({ search: { placeholder: 'Find', empty: 'None' } })
    await open()
    const input = $('.ui-menu-input'), on = () => $('.ui-menu [data-active]')
    if (use === 'letter') { input.value = 'a'; input.dispatchEvent(new w.Event('input', { bubbles: true })); await tick() }
    else if (use) key(input, use)
    const now = on(), other = $$('.ui-menu-item').find(node => node !== now && !node.hasAttribute('aria-disabled'))
    pointer(other, 'pointermove', { clientX: 60, clientY: 120 })
    pointer(other, 'pointermove', { clientX: 60, clientY: 120 })
    assert.equal(on(), use ? now : other, use ? use + ': the mouse rests' : 'without a key the first move counts')
    pointer(other, 'pointermove', { clientX: 61, clientY: 120 })
    assert.equal(on(), other, 'then it moves')
    view.update({ anchor: null }); await sleep(0); $$('.ui-menu-root').forEach(node => node.remove())
  }
})

test('a submenu with a search field: typing filters it alone, up and down move, left and Escape close only it', { skip }, async () => {
  const log = [], items = [
    { kind: 'submenu', id: 'use', label: 'Use plugins', width: 240, search: { placeholder: 'Search plugins', empty: 'No plugins', line: false, count: n => n + ' plugins' },
      items: [{ id: 'maps', label: 'Maps' }, { id: 'mail', label: 'Mail' }, { id: 'notes', label: 'Notes' }] },
    { id: 'files', label: 'Attach files' },
  ]
  const { open } = setup({ items, onSelect: id => log.push(id), onClose: () => log.push('close') })
  await open()
  const field = () => $('.ui-menu-input'), marked = () => $('.ui-menu[data-level="1"] [data-active]'), said = () => $('.ui-menu-say[role=status]').textContent
  const type = async text => { field().value = text; field().dispatchEvent(new w.Event('input', { bubbles: true })); await tick() }
  const press = async name => { key(active(), name); await tick() }
  await press('Home'); await press('ArrowRight')
  const input = field()
  assert.equal(active(), input, 'focus is in the field')
  assert.equal(marked(), item('Maps'))
  assert.equal(input.getAttribute('aria-activedescendant'), marked().id)
  assert.equal($('.ui-menu[data-level="1"]').style.inlineSize, '240px')
  await type('ma')
  assert.deepEqual([labels(0), labels(1), said()], [['Use plugins', 'Attach files'], ['Maps', 'Mail'], '2 plugins'])
  await press('ArrowDown')
  assert.equal(marked(), item('Mail'))
  await press('ArrowDown')
  assert.deepEqual([marked() === item('Maps'), active() === input], [true, true], 'it stays in the list')
  await type('x')
  assert.deepEqual([labels(1), said()], [[], 'No plugins'])
  await type('mai')
  input.setSelectionRange(3, 3)
  await press('ArrowLeft')
  assert.equal($$('.ui-menu').length, 2, 'left moves the caret while there is text before it')
  await press('Enter')
  assert.deepEqual(log, ['mail'])
  await press('Escape')
  assert.deepEqual([$$('.ui-menu').length, active() === item('Use plugins'), log], [1, true, ['mail']], 'only the submenu closed')
  await press('ArrowRight')
  assert.deepEqual([field().value, labels(1).length, said()], ['', 3, ''], 'it starts empty again')
  await press('ArrowLeft')
  assert.deepEqual([$$('.ui-menu').length, active() === item('Use plugins')], [1, true])
  // The mouse opens it and leaves the focus on the item, as for every submenu. On the list below the field it goes to the field.
  pointer(item('Use plugins'), 'pointermove', { clientX: 4, clientY: 5 }); pointer(item('Use plugins'), 'pointermove', { clientX: 5, clientY: 5 }); await tick()
  assert.equal(active(), item('Use plugins'))
  pointer(item('Notes'), 'pointermove', { clientX: 90, clientY: 60 }); await tick()
  assert.deepEqual([active() === field(), marked() === item('Notes')], [true, true])
})

test('search: the number of items left is announced where the host gives the words', { skip }, async () => {
  const { open } = setup({ search: { placeholder: 'Find', empty: 'None', count: n => n + ' left' } })
  await open()
  const said = () => $('.ui-menu-say[role=status]').textContent, input = $('.ui-menu-input')
  assert.equal(said(), '')
  input.value = 'chat'; input.dispatchEvent(new w.Event('input', { bubbles: true })); await tick()
  assert.equal(said(), labels().length + ' left')
})

test('closed: no items are built and nothing listens on the document', { skip }, async () => {
  const { view, button, open } = setup(), before = listening()
  assert.equal(view.outerHTML, '<div class="ui-menu-root" popover="manual"></div>')
  assert.equal(listening(), before, 'no listener while closed')
  await open()
  assert.equal(listening() - before, 3, 'pointerdown and scroll on the document, resize on the window')
  assert.ok(view.matches(':popover-open'))
  assert.deepEqual([button.getAttribute('aria-haspopup'), button.getAttribute('aria-expanded')], ['menu', 'true'])
  assert.equal($$('.ui-menu').length, 1, 'the submenu is not built before it opens')
  view.update({ anchor: null })
  await until(() => !view.childNodes.length)
  assert.equal(listening(), before)
  assert.equal(view.childNodes.length, 0)
  assert.equal(view.matches(':popover-open'), false)
  assert.equal(button.getAttribute('aria-expanded'), 'false')
})

test('markup: roles, names, states and the parts of a row', { skip }, async () => {
  const { open } = setup()
  await open()
  const surface = $('.ui-menu')
  assert.deepEqual([surface.getAttribute('role'), surface.getAttribute('aria-label'), surface.tabIndex], ['menu', 'New tab', -1])
  assert.deepEqual($$('.ui-menu-item').map(node => node.getAttribute('role')), ['menuitem', 'menuitem', 'menuitemradio', 'menuitemradio', 'menuitemcheckbox', 'menuitem', 'menuitem'])
  assert.deepEqual($$('[aria-checked]').map(node => node.getAttribute('aria-checked')), ['true', 'false', 'true'])
  const [first, second] = $$('.ui-menu-group')
  assert.equal(doc.getElementById(first.getAttribute('aria-labelledby')).textContent, 'Panel layout')
  assert.equal(second.hasAttribute('aria-labelledby'), false)
  assert.equal($$('[role=separator]').length, 1)
  const chat = item('Chat'), soon = item('Terminal'), sub = item('Recent folders'), danger = item('Close all tabs')
  assert.equal($('small', chat).textContent, 'Talk to a model')
  assert.equal($('.ui-menu-keys', chat).textContent, '⌘T')
  assert.equal(chat.firstChild.localName, 'svg')
  assert.deepEqual([soon.getAttribute('aria-disabled'), $('.ui-menu-detail', soon).textContent], ['true', 'Soon'])
  assert.deepEqual([sub.getAttribute('aria-haspopup'), sub.getAttribute('aria-expanded'), !!$('[data-mark=more]', sub)], ['menu', 'false', true])
  assert.equal(danger.dataset.tone, 'danger')
  assert.equal($$('[data-mark=check]').length, 2, 'a check mark on the two checked items only')
  assert.ok($$('.ui-menu-item').every(node => node.tabIndex === -1))
})

test('markup: a note in the name, a swatch, the warning tone and the name of the search field', { skip }, async () => {
  const { open } = setup({ search: { placeholder: 'Work in', label: 'Search places', empty: 'None' }, items: [
    { id: 'cloud', label: 'Cloud', note: 'Default space' }, { kind: 'submenu', id: 'sub', label: 'Theme', note: 'Dark', items: [] },
    { id: 'blue', label: 'Blue', swatch: 'rgb(1, 2, 3)', dot: 'red' }, { id: 'full', label: 'Full access', hint: 'Without asking', tone: 'warning', checked: true }] })
  await open()
  assert.deepEqual([$('.ui-menu-input').placeholder, $('.ui-menu-input').getAttribute('aria-label')], ['Work in', 'Search places'])
  assert.deepEqual($$('.ui-menu-text').slice(0, 2).map(node => node.textContent), ['Cloud Default space', 'Theme Dark'])
  const dots = $$('.ui-menu-dot')
  assert.deepEqual([dots.length, dots[0].style.background, dots[0].hasAttribute('data-swatch')], [1, 'rgb(1, 2, 3)', true])
  assert.equal($$('.ui-menu-item').at(-1).dataset.tone, 'warning')
})

test('opening: no item is marked after a pointer, the first one after the keyboard', { skip }, async () => {
  const a = setup()
  await a.open()
  assert.equal(active(), $('.ui-menu'), 'the menu itself has focus, so the keys work')
  assert.equal($('[data-active]'), null)
  a.view.update({ anchor: null })
  await until(() => !$('.ui-menu', a.view))
  w.keyboard = true
  a.button.focus()
  await a.open()
  assert.equal(active(), item('Chat'))
  assert.ok(item('Chat').hasAttribute('data-active'))
})

test('keyboard: arrows, Home, End and letters pass through every item, disabled ones too', { skip }, async () => {
  const { open, log } = setup()
  await open()
  const menuEl = $('.ui-menu')
  assert.equal(key(menuEl, 'ArrowDown').defaultPrevented, true)
  assert.equal(active(), item('Chat'))
  key(active(), 'ArrowDown')
  assert.equal(active(), item('Terminal'), 'a disabled item is reached')
  key(active(), 'Enter')
  assert.deepEqual(log, [], 'and cannot be chosen')
  key(active(), 'End')
  assert.equal(active(), item('Close all tabs'))
  key(active(), 'ArrowDown')
  assert.equal(active(), item('Chat'), 'it wraps')
  key(active(), 'ArrowUp')
  assert.equal(active(), item('Close all tabs'))
  key(active(), 'Home')
  assert.equal(active(), item('Chat'))
  key(active(), 's')
  assert.equal(active(), item('Side by side'))
  key(active(), 's')
  assert.equal(active(), item('Stacked'), 'the same letter again goes to the next one')
  await sleep(650)
  key(active(), 'c'); key(active(), 'l')
  assert.equal(active(), item('Close all tabs'), 'letters typed quickly are one word')
  assert.equal($$('[data-active]').length, 1)
  assert.equal(key(active(), 'x', { metaKey: true }).defaultPrevented, false, 'a shortcut of the host is left alone')
  key(active(), ' ')
  assert.deepEqual(log, [], 'a space within the typed word is a letter')
  await sleep(650)
  key(active(), ' ')
  assert.deepEqual(log, ['close-all'])
})

test('submenu: built when it opens, entered and left with the arrows, kept by its ID', { skip }, async () => {
  const { view, open, log } = setup()
  await open()
  const parent = item('Recent folders')
  parent.focus()
  key($('.ui-menu'), 'End'); key(active(), 'ArrowUp')
  assert.equal(active(), parent)
  key(active(), 'ArrowRight')
  await tick()
  assert.equal($$('.ui-menu').length, 2)
  const sub = $('.ui-menu[data-level="1"]')
  assert.deepEqual([sub.getAttribute('aria-label'), parent.getAttribute('aria-expanded')], ['Recent folders', 'true'])
  assert.equal(active(), item('app'), 'focus is on its first item')
  assert.ok($('[data-mark=end]', item('site')))
  // New items while it is open: the submenu and the focus stay.
  view.update({ items: [{ id: 'new', label: 'New' }, ...ITEMS.slice(0, 5), { ...ITEMS[5], items: [{ id: 'folder:lib', label: 'lib' }, ...ITEMS[5].items] }, ITEMS[6]] })
  await tick()
  assert.deepEqual(labels(1), ['lib', 'app', 'site'])
  assert.equal($('.ui-menu[data-level="1"]'), sub, 'the same element')
  assert.equal(active(), item('app'))
  key(active(), 'ArrowLeft')
  await tick()
  assert.equal($$('.ui-menu').length, 1)
  assert.equal(active(), item('Recent folders'))
  key(active(), 'Enter')
  await tick()
  key(active(), 'Escape')
  await tick()
  assert.deepEqual([$$('.ui-menu').length, active() === item('Recent folders'), log.length], [1, true, 0], 'Escape closes the submenu only')
  key(active(), 'ArrowRight')
  await tick()
  key(active(), 'ArrowDown'); key(active(), 'Enter')
  assert.deepEqual(log, ['folder:app'])
  // The submenu leaves with its item.
  await until(() => !$('.ui-menu'))
  await open()
  key($('.ui-menu'), 'End'); key(active(), 'ArrowUp'); key(active(), 'ArrowRight')
  await tick()
  view.update({ items: ITEMS.filter(x => x.kind !== 'submenu') })
  await tick()
  assert.equal($$('.ui-menu').length, 1)
  assert.ok(view.contains(active()), 'focus stays in the menu')
})

test('right to left: the arrows of a submenu change sides', { skip }, async () => {
  const { open } = setup()
  main().dir = 'rtl'
  main().style.direction = 'rtl'
  await open()
  item('Recent folders').focus()
  key($('.ui-menu'), 'End'); key(active(), 'ArrowUp')
  const rtl = w.getComputedStyle($('.ui-menu')).direction === 'rtl'
  key(active(), rtl ? 'ArrowLeft' : 'ArrowRight')
  await tick()
  assert.equal($$('.ui-menu').length, 2)
  key(active(), rtl ? 'ArrowRight' : 'ArrowLeft')
  await tick()
  assert.equal($$('.ui-menu').length, 1)
  main().removeAttribute('dir'); main().style.direction = ''
})

test('closing: Escape, Tab, a press outside and focus that leaves ask the host, a press on the anchor does not', { skip }, async () => {
  const { view, button, open, log } = setup({ onClose: () => log.push('close') })
  const other = main().appendChild(el('button', { type: 'button' }, 'Other'))
  await open()
  assert.equal(key($('.ui-menu'), 'Escape').defaultPrevented, true)
  key($('.ui-menu'), 'Tab')
  pointer(other, 'pointerdown')
  assert.deepEqual(log, ['close', 'close', 'close'])
  pointer(button, 'pointerdown')
  pointer($('.ui-menu'), 'pointerdown')
  assert.equal(log.length, 3, 'the anchor and the menu are not outside')
  other.focus()
  assert.equal(log.length, 4, 'focus that left')
  $('.ui-menu').focus()
  button.focus()
  assert.equal(log.length, 4, 'focus on the anchor is the host’s business')
  assert.ok(view.matches(':popover-open'), 'nothing closes until the host says so')
})

test('focus returns to the anchor, unless something else took it or the anchor is gone', { skip }, async () => {
  const { view, button, open } = setup()
  const field = main().appendChild(el('input', {}))
  await open()
  key($('.ui-menu'), 'ArrowDown')
  view.update({ anchor: null })
  await tick()
  assert.equal(active(), button)
  assert.equal(view.inert, true, 'a closing menu takes no input')
  assert.ok(view.hasAttribute('data-closing'))
  assert.deepEqual(labels().length, 7, 'and keeps its items while it fades')
  await until(() => !$('.ui-menu'))
  await open()
  field.focus()     // as a dialog opened from onSelect would
  view.update({ anchor: null })
  await tick()
  assert.equal(active(), field, 'focus that went elsewhere is left alone')
  await until(() => !$('.ui-menu'))
  // A point: back to what had focus when it opened.
  field.focus()
  await open({ x: 40, y: 60 })
  assert.equal(active(), $('.ui-menu'))
  assert.equal(button.hasAttribute('aria-haspopup'), true)
  assert.equal(button.getAttribute('aria-expanded'), 'false', 'a point names no element')
  view.update({ anchor: null })
  await tick()
  assert.equal(active(), field)
  await until(() => !$('.ui-menu'))
  await open()
  button.remove()
  view.update({ anchor: null })
  await tick()
  assert.notEqual(active(), button, 'the anchor is gone: focus is left alone')
  await until(() => !$('.ui-menu'))
  assert.equal(active(), doc.body)
})

test('a closing menu keeps its place and items, and opens again from where it is', { skip }, async () => {
  const { view, open } = setup()
  await open()
  const surface = $('.ui-menu')
  view.update({ anchor: null, items: [{ id: 'x', label: 'Other' }] })
  await tick()
  assert.deepEqual(labels().length, 7, 'whatever items say by then')
  await open()
  assert.equal($('.ui-menu'), surface, 'the same surface')
  assert.deepEqual([view.inert, view.hasAttribute('data-closing'), view.matches(':popover-open')], [false, false, true])
  assert.deepEqual(labels(), ['Other'], 'with the items of now')
  assert.equal(active(), surface)
  await sleep(300)
  assert.ok(view.matches(':popover-open'), 'the fade that was interrupted closes nothing')
})

test('pointer: the opening press never chooses, a drag and release does, a finger chooses what it went down on', { skip }, async () => {
  const { open, log } = setup({ onSelect: id => log.push(id) })
  await open()
  const chat = item('Chat'), stacked = item('Stacked'), soon = item('Terminal')
  pointer(chat, 'pointerup')
  assert.deepEqual(log, [], 'the release of the press that opened it, without a drag')
  pointer(chat, 'pointermove', { clientX: 10, clientY: 10 })
  assert.ok(chat.hasAttribute('data-active'))
  assert.equal(active(), chat, 'the item under the pointer has focus')
  pointer(stacked, 'pointermove', { clientX: 12, clientY: 80 })
  assert.deepEqual([chat.hasAttribute('data-active'), stacked.hasAttribute('data-active')], [false, true])
  pointer(stacked, 'pointerup', { clientX: 12, clientY: 80 })
  assert.deepEqual(log, ['stacked'], 'press on the anchor, drag, release on an item')
  pointer(soon, 'pointermove', { clientX: 12, clientY: 40 })
  assert.equal($('[data-active]'), null, 'the pointer marks no disabled item')
  pointer(soon, 'pointerup')
  assert.deepEqual(log, ['stacked'])
  pointer(chat, 'pointerdown', { pointerType: 'touch' }); pointer(stacked, 'pointerup', { pointerType: 'touch' })
  assert.deepEqual(log, ['stacked'], 'a finger that came up elsewhere chooses nothing')
  pointer(chat, 'pointerdown', { pointerType: 'touch' }); pointer(chat, 'pointerup', { pointerType: 'touch' })
  assert.deepEqual(log, ['stacked', 'chat'])
  item('Wrap lines').click()
  assert.deepEqual(log, ['stacked', 'chat', 'wrap'], 'a click without a pointer, as assistive technology sends')
  pointer($('.ui-menu'), 'pointerleave', { relatedTarget: doc.body })
  assert.equal($('[data-active]'), null)
})

test('pointer: an item with a submenu opens it at once, and the pointer may cross other items on its way there', { skip }, async () => {
  const { open } = setup()
  await open()
  const parent = item('Recent folders'), other = item('Close all tabs')
  pointer(parent, 'pointermove', { clientX: 20, clientY: 100 })
  await tick()
  assert.equal($$('.ui-menu').length, 2)
  assert.equal(active(), parent, 'focus stays on the item that opened it')
  // jsdom lays nothing out, so the submenu is a point at 0,0: a move up and to the left aims at it.
  pointer(other, 'pointermove', { clientX: 10, clientY: 50 })
  await tick()
  assert.equal($$('.ui-menu').length, 2, 'on the way to the submenu')
  pointer(other, 'pointermove', { clientX: 30, clientY: 120 })
  await tick()
  assert.equal($$('.ui-menu').length, 1, 'away from it')
  assert.equal(active(), other)
  pointer(parent, 'pointermove', { clientX: 20, clientY: 100 })
  await tick()
  pointer(other, 'pointermove', { clientX: 10, clientY: 50 })
  await until(() => $$('.ui-menu').length === 1)
  assert.equal($$('.ui-menu').length, 1, 'resting on the other item closes it after a moment')
})

test('search: typing filters by label and hint, the arrows move, Enter chooses', { skip }, async () => {
  const sites = Array.from({ length: 40 }, (_, i) => ({ id: 's' + i, label: 'Site ' + i, hint: i === 7 ? 'archive' : undefined }))
  const { view, open, log } = setup({ items: [{ kind: 'group', label: 'Sites', items: sites }, { kind: 'separator' }, { id: 'new', label: 'New site…' }], search: { placeholder: 'Find a site', empty: 'No site found' } })
  await open()
  const input = $('.ui-menu-input')
  assert.equal(active(), input)
  assert.deepEqual([input.placeholder, input.getAttribute('aria-label')], ['Find a site', 'Find a site'])
  assert.equal(input.getAttribute('aria-activedescendant'), item('Site 0').id, 'the first item is marked')
  input.value = 'site 1'
  input.dispatchEvent(new w.Event('input', { bubbles: true }))
  await tick()
  assert.deepEqual(labels(), ['Site 1', ...Array.from({ length: 10 }, (_, i) => 'Site 1' + i)])
  assert.equal($$('[role=separator]').length, 0, 'a separator with nothing after it leaves')
  key(input, 'ArrowDown')
  assert.equal(active(), input, 'focus stays in the field')
  assert.equal(input.getAttribute('aria-activedescendant'), item('Site 10').id)
  assert.equal(key(input, 'a').defaultPrevented, false, 'letters are typed, not searched in the items')
  input.value = 'ARCH'
  input.dispatchEvent(new w.Event('input', { bubbles: true }))
  await tick()
  assert.deepEqual(labels(), ['Site 7'], 'the hint counts, case does not')
  key(input, 'Enter')
  assert.deepEqual(log, ['s7'])
  await until(() => !$('.ui-menu'))
  await open()
  assert.equal($('.ui-menu-input').value, '', 'empty at every opening')
  $('.ui-menu-input').value = 'zzz'
  $('.ui-menu-input').dispatchEvent(new w.Event('input', { bubbles: true }))
  await tick()
  assert.equal($('.ui-menu-note').textContent, 'No site found')
  assert.equal($('.ui-menu-say').textContent, 'No site found')
  // With onSearch the host filters.
  const asked = []
  view.update({ search: { placeholder: 'Find', empty: 'None', onSearch: text => asked.push(text) } })
  await tick()
  assert.equal(labels().length, 41, 'the menu filters nothing itself')
  $('.ui-menu-input').value = 'Zz'
  $('.ui-menu-input').dispatchEvent(new w.Event('input', { bubbles: true }))
  assert.deepEqual(asked, ['Zz'])
})

test('search: opened again while it fades, it starts empty, with every row, at the top', { skip }, async () => {
  const items = [{ id: 'maps', label: 'Maps' }, { id: 'mail', label: 'Mail' }, { id: 'notes', label: 'Notes' }]
  const { view, button } = setup({ items, search: { placeholder: 'Find', empty: 'None', count: n => n + ' results' } })
  const type = async text => { $('.ui-menu-input').value = text; $('.ui-menu-input').dispatchEvent(new w.Event('input', { bubbles: true })); await tick() }
  view.update({ anchor: button })
  await tick()
  const surface = $('.ui-menu'), input = $('.ui-menu-input')
  for (const [text, left] of [['ma', ['Maps', 'Mail']], ['zzz', []]]) {
    await type(text)
    assert.deepEqual(labels(), left)
    key(input, 'ArrowDown')
    surface.scrollTop = 40
    view.update({ anchor: null })
    // The menu changes in a microtask: no timer comes between, so not the end of the fade either.
    await null
    assert.ok(view.hasAttribute('data-closing'))
    assert.deepEqual([input.value, labels()], [text, left], 'nothing changes while it fades')
    view.update({ anchor: button })
    await null
    assert.deepEqual([view.hasAttribute('data-closing'), $('.ui-menu') === surface, $('.ui-menu-input') === input], [false, true, true], 'the same surface')
    assert.deepEqual([input.value, labels(), surface.scrollTop, $('.ui-menu-say').textContent], ['', ['Maps', 'Mail', 'Notes'], 0, ''])
    assert.deepEqual([active(), $$('[data-active]').length, input.getAttribute('aria-activedescendant')], [input, 1, item('Maps').id])
  }
  await type('no')
  assert.deepEqual(labels(), ['Notes'], 'and it is searched as before')
})

test('React: a searched menu that is opened again while it fades starts empty', { skip }, async () => {
  const button = main().appendChild(el('button', { type: 'button' }, 'New tab'))
  let set
  function App() {
    const [anchor, setAnchor] = React.useState(null)
    set = setAnchor
    return h(Menu, { label: 'T', items: [{ id: 'maps', label: 'Maps' }, { id: 'notes', label: 'Notes' }], search: { placeholder: 'Find', empty: 'None' }, anchor, onSelect() {}, onClose() {} })
  }
  await mount(h(React.StrictMode, null, h(App)))
  const type = text => act(async () => { Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call($('.ui-menu-input'), text); $('.ui-menu-input').dispatchEvent(new w.Event('input', { bubbles: true })) })
  await act(async () => set(button))
  const surface = $('.ui-menu')
  for (let i = 0; i < 2; i++) {
    await type('no')
    assert.deepEqual(labels(), ['Notes'])
    act(() => set(null))
    assert.ok($('.ui-menu-root').hasAttribute('data-closing'))
    act(() => set(button))
    assert.deepEqual([$('.ui-menu') === surface, $('.ui-menu-input').value, labels()], [true, '', ['Maps', 'Notes']])
  }
  // The fade ends between the request of the host and the render: outside act(), as an update that is not from an event.
  await type('no')
  await act(async () => set(null))
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  try {
    set(button)
    surface.dispatchEvent(Object.assign(new w.Event('transitionend', { bubbles: true }), { propertyName: 'opacity' }))
    await until(() => $('.ui-menu-root')?.matches(':popover-open') && labels().length === 2)
    assert.deepEqual([$('.ui-menu') === surface, $('.ui-menu-input').value, labels()], [true, '', ['Maps', 'Notes']])
    assert.deepEqual($$('[data-active]').map(row => row.id), [item('Maps').id], 'one mark')
  } finally { globalThis.IS_REACT_ACT_ENVIRONMENT = true }
})

for (const how of ['the fade ends in the task that opens it again', 'reduced motion: it closes and opens in one task']) test('search: it starts fresh in the surface of before, ' + how, { skip }, async () => {
  const { view, button } = setup({ items: [{ id: 'maps', label: 'Maps' }, { id: 'mail', label: 'Mail' }, { id: 'notes', label: 'Notes' }], search: { placeholder: 'Find', empty: 'None' } })
  const media = w.matchMedia
  if (how.startsWith('reduced')) w.matchMedia = () => ({ matches: true })
  try {
    view.update({ anchor: button })
    await tick()
    const surface = $('.ui-menu'), input = $('.ui-menu-input')
    input.value = 'ma'
    input.dispatchEvent(new w.Event('input', { bubbles: true }))
    await tick()
    key(input, 'ArrowDown')
    surface.scrollTop = 40
    view.update({ anchor: null })
    await null
    view.update({ anchor: button })
    if (!how.startsWith('reduced')) surface.dispatchEvent(Object.assign(new w.Event('transitionend', { bubbles: true }), { propertyName: 'opacity' }))
    await tick()
    assert.equal($('.ui-menu'), surface)
    assert.deepEqual([view.matches(':popover-open'), input.value, labels(), surface.scrollTop], [true, '', ['Maps', 'Mail', 'Notes'], 0])
    assert.deepEqual([$$('[data-active]').map(row => row.id), active()], [[item('Maps').id], input])
  } finally { w.matchMedia = media }
})

for (const mode of ['StrictMode', 'Activity']) test('React: a searched menu mounted open works after it was detached and attached without a render, ' + mode, { skip }, async () => {
  const button = main().appendChild(el('button', { type: 'button' }, 'New tab')), errors = [], heardError = event => { errors.push(event.message); event.preventDefault() }
  const view = h(Menu, { label: 'T', items: [{ id: 'maps', label: 'Maps' }, { id: 'mail', label: 'Mail' }, { id: 'notes', label: 'Notes' }], search: { placeholder: 'Find', empty: 'None' }, anchor: button, onSelect() {}, onClose() {} })
  const app = mode === 'StrictMode' ? () => h(React.StrictMode, null, view) : shown => h(React.Activity, { mode: shown ? 'visible' : 'hidden' }, view)
  const root = await mount(app(true))
  if (mode === 'Activity') for (const shown of [false, true]) await act(async () => root.render(app(shown)))
  w.addEventListener('error', heardError)
  try {
    const input = $('.ui-menu-input'), marked = () => $$('[data-active]').map(row => row.id)
    assert.deepEqual([active() === input, marked()], [true, [item('Maps').id]])
    await act(async () => { key(input, 'ArrowDown') })
    assert.deepEqual(marked(), [item('Mail').id])
    await act(async () => { Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(input, 'no'); input.dispatchEvent(new w.Event('input', { bubbles: true })) })
    assert.deepEqual([labels(), marked(), errors], [['Notes'], [item('Notes').id], []])
  } finally { w.removeEventListener('error', heardError) }
})

test('submenu: a press on its item while a submenu of it is open keeps its text and its rows', { skip }, async () => {
  const { open } = setup({ items: [{ kind: 'submenu', id: 'use', label: 'Use', search: { placeholder: 'Find', empty: 'None' }, items: [{ kind: 'submenu', id: 'best', label: 'Best', items: [{ id: 'one', label: 'One' }] }, { id: 'beta', label: 'Beta' }, { id: 'last', label: 'Last' }] }, { id: 'other', label: 'Other' }] })
  await open()
  const use = item('Use')
  pointer(use, 'pointermove', { clientX: 5, clientY: 5 })
  pointer(use, 'pointermove', { clientX: 15, clientY: 5 })
  await tick()
  const input = $('.ui-menu-input')
  input.value = 'be'
  input.dispatchEvent(new w.Event('input', { bubbles: true }))
  await tick()
  pointer(item('Best'), 'pointermove', { clientX: 90, clientY: 30 })
  await tick()
  assert.deepEqual([$$('.ui-menu').length, labels(1)], [3, ['Best', 'Beta']])
  for (const type of ['pointermove', 'pointerdown', 'pointerup']) pointer(use, type, { clientX: 16, clientY: 6 })
  await tick()
  assert.deepEqual([$$('.ui-menu').length, input.value, labels(1)], [2, 'be', ['Best', 'Beta']])
})

test('a list that is cut: after new items the keyboard starts at the chosen item, not at a pin that is set', { skip }, async () => {
  const sizes = { scrollHeight: 400, clientHeight: 100 }, P = w.HTMLElement.prototype, before = {}
  for (const name in sizes) { before[name] = Object.getOwnPropertyDescriptor(P, name); Object.defineProperty(P, name, { configurable: true, get: () => sizes[name] }) }
  try {
    const items = [{ id: 'a', label: 'Ay', pin: { id: 'pin:a', label: 'Unpin', checked: true } }, { id: 'b', label: 'Bee', checked: true }, { id: 'c', label: 'Cee' }]
    const { view, open } = setup({ items, maxHeight: 100 })
    await open()
    view.update({ items: [...items, { id: 'd', label: 'Dee' }] })
    await tick()
    key($('.ui-menu'), 'ArrowDown')
    assert.equal(active(), item('Bee'))
  } finally { for (const name in sizes) before[name] ? Object.defineProperty(P, name, before[name]) : delete P[name] }
})

test('busy: a row with the text, aria-busy and a status that says it', { skip }, async () => {
  const { view, open } = setup({ items: [], busy: 'Loading folders…' })
  await open()
  assert.equal($('.ui-menu').getAttribute('aria-busy'), 'true')
  assert.equal($('.ui-menu-note').textContent, 'Loading folders…')
  assert.deepEqual([$('.ui-menu-say').getAttribute('role'), $('.ui-menu-say').textContent], ['status', 'Loading folders…'])
  view.update({ items: [{ id: 'a', label: 'app' }], busy: undefined })
  await tick()
  assert.equal($('.ui-menu').hasAttribute('aria-busy'), false)
  assert.equal($('.ui-menu-note'), null)
  assert.equal($('.ui-menu-say').textContent, '')
})

test('a menu made open places itself, and one opened from a modal dialog lives in it', { skip }, async () => {
  const button = main().appendChild(el('button', { type: 'button' }, 'Open'))
  const free = menu({ label: 'Free', items: ITEMS, anchor: button, onSelect() {}, onClose() {} })
  made.push(free)
  await tick()
  assert.equal(free.parentNode, main(), 'in the themed root of its anchor')
  assert.ok(free.matches(':popover-open'))
  free.update({ anchor: null })
  await until(() => !free.parentNode)
  assert.equal(free.parentNode, null, 'and it leaves again')
  const box = main().appendChild(el('dialog', {}, el('button', { type: 'button' }, 'In dialog')))
  box._modal = true
  const { view, open } = setup()
  await open(box.firstChild)
  assert.equal(view.parentNode, box)
  view.update({ anchor: null })
  await until(() => view.parentNode === main())
  assert.equal(view.parentNode, main(), 'back where the host put it')
})

test('a list that is cut opens at its checked item, and the keyboard starts there', { skip }, async () => {
  const proto = w.HTMLElement.prototype, sizes = {
    offsetTop() { return this.getAttribute('aria-checked') === 'true' ? 1032 : 0 },
    offsetHeight() { return this.classList.contains('ui-menu') ? 300 : 28 },
    scrollHeight() { return 28 * this.querySelectorAll('.ui-menu-item').length },
    clientHeight() { return 300 },
  }, kept = Object.keys(sizes).map(name => [name, Object.getOwnPropertyDescriptor(proto, name)])
  for (const [name, get] of Object.entries(sizes)) Object.defineProperty(proto, name, { configurable: true, get })
  const rows = (n, at) => Array.from({ length: n }, (_, i) => ({ id: 't' + i, label: 'Time ' + i, checked: i === at }))
  try {
    //    items, checked, height limit, key: scrolled to, marked after the key
    for (const [n, at, maxHeight, key, top, marked] of [
      [96, 36, 300, 'ArrowDown', 1032 - 136, 'Time 36'], [96, 36, 300, 'ArrowUp', 1032 - 136, 'Time 36'],
      [96, -1, 300, 'ArrowDown', 0, 'Time 0'], [5, 3, 300, 'ArrowDown', 0, 'Time 0'], [96, 36, undefined, 'ArrowDown', 0, 'Time 0'],
    ]) {
      const el = menu({ label: 'Time', items: rows(n, at), anchor: { x: 10, y: 10 }, maxHeight, onSelect() {}, onClose() {} }), what = JSON.stringify([n, at, maxHeight, key])
      doc.querySelector('main').append(el)
      await tick()
      const surface = el.querySelector('.ui-menu')
      assert.equal(surface.scrollTop, top, what)
      assert.equal(el.querySelector('[data-active]'), null, what)
      surface.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
      assert.equal(el.querySelector('[data-active]')?.textContent, marked, what)
      el.remove()
      await tick()
    }
  } finally {
    for (const [name, was] of kept) was ? Object.defineProperty(proto, name, was) : delete proto[name]
  }
})
test('a change under an open menu keeps its scroll place, and it stays at its edge when an item grows', { skip }, async () => {
  const { view, open } = setup({ items: Array.from({ length: 40 }, (_, i) => ({ id: 'n' + i, label: 'Entry ' + i })) })
  await open()
  const surface = $('.ui-menu'), limit = []
  // As in a browser: without its height limit the list is not cut, so it has no scroll place.
  Object.defineProperty(surface.style, 'maxBlockSize', { configurable: true, get: () => limit.at(-1) ?? '', set(value) { limit.push(value); if (!value) surface.scrollTop = 0 } })
  surface.scrollTop = 200
  const rows = more => Array.from({ length: 40 }, (_, i) => ({ id: 'n' + i, label: 'Entry ' + i, ...(i === 3 ? more : {}) }))
  for (const [what, items] of [['an item leaves', rows().slice(1)], ['a sign comes', rows({ mark: { state: 'unread', label: 'new' } })], ['a label grows', rows({ label: 'A much longer entry' })]]) {
    limit.length = 0
    view.update({ items })
    await tick()
    assert.ok(limit.length, what + ': the menu is placed again')
    assert.equal(surface.scrollTop, 200, what)
  }
})

test('points: focus goes back to what had it when the menu opened at the last one', { skip }, async () => {
  const { view, button } = setup(), other = main().appendChild(el('button', { type: 'button' }, 'Other'))
  button.focus()
  view.update({ anchor: { x: 10, y: 10 } })
  await tick()
  view.update({ anchor: null })
  await tick()
  other.focus()
  view.update({ anchor: { x: 90, y: 10 } })
  await tick()
  assert.ok(view.contains(active()))
  view.update({ anchor: null })
  await tick()
  assert.equal(active(), other)
})

test('opened again while it fades: the keyboard starts at what is chosen now', { skip }, async () => {
  const proto = w.HTMLElement.prototype, sizes = {
    offsetHeight() { return this.classList.contains('ui-menu') ? 300 : 28 },
    offsetTop() { return this.dataset.i ? 28 * this.dataset.i : 0 },
    scrollHeight() { return 28 * this.querySelectorAll('.ui-menu-item').length },
    clientHeight() { return 300 },
  }, kept = Object.keys(sizes).map(name => [name, Object.getOwnPropertyDescriptor(proto, name)])
  for (const [name, get] of Object.entries(sizes)) Object.defineProperty(proto, name, { configurable: true, get })
  const rows = at => Array.from({ length: 96 }, (_, i) => ({ id: 't' + i, label: 'Time ' + i, checked: i === at }))
  try {
    const { view, open } = setup({ items: rows(36), maxHeight: 300 })
    await open()
    view.update({ anchor: null, items: rows(70) })
    await tick()
    await open()
    assert.equal($('.ui-menu').scrollTop, 28 * 70 - 136)
    key(active(), 'ArrowDown')
    assert.equal(active().textContent, 'Time 70')
  } finally {
    for (const [name, was] of kept) was ? Object.defineProperty(proto, name, was) : delete proto[name]
  }
})

test('menu at a point: the release of the opening press chooses only after a moment and a drag', { skip }, async () => {
  // A host that does not close on the press outside, as one whose state is rendered later.
  const { view, log, open } = setup({ onSelect: id => log.push(id), onClose() {} })
  const release = (x, y) => pointer(item('Chat'), 'pointerup', { clientX: x, clientY: y })
  await open({ x: 50, y: 50 })
  release(57, 50)
  await sleep(320)
  release(52, 52)
  assert.deepEqual(log, [], 'a quick click that drifts, and a release at the place of the press')
  release(57, 50)
  assert.deepEqual(log, ['chat'], 'held and dragged')
  // Moved to the point of the next right click: that press is a new opening one.
  pointer(doc.body, 'pointerdown')
  view.update({ anchor: { x: 200, y: 90 } })
  await tick()
  release(207, 90)
  assert.deepEqual(log, ['chat'])
  // A press of its own chooses as in every menu.
  await sleep(260)
  pointer(item('Chat'), 'pointerdown'); release(200, 90)
  assert.deepEqual(log, ['chat', 'chat'])
})

test('opened again while it fades: the release of that press does not choose', { skip }, async () => {
  const { view, log, open } = setup()
  await open()
  await sleep(200)
  view.update({ anchor: null })
  await sleep(80)
  await open()
  pointer(item('Chat'), 'pointerup')
  assert.deepEqual(log, [], 'the menu lies over its anchor in a low window')
  await sleep(260)
  pointer(item('Chat'), 'pointerup')
  assert.deepEqual(log, ['chat'])
})

test('opened again while it fades: no old mark and no old submenu', { skip }, async () => {
  const { view, button, open } = setup()
  button.focus()
  w.keyboard = true
  await open()
  key(active(), 'End')
  key(active(), 'ArrowUp')
  key(active(), 'ArrowRight')
  await tick()
  assert.equal($$('.ui-menu').length, 2)
  view.update({ anchor: null })
  await tick()
  w.keyboard = false
  await open()
  assert.deepEqual([$$('.ui-menu').length, $$('[data-active]').length, active() === $('.ui-menu')], [1, 0, true])
})

test('a mark without words adds none', { skip }, async () => {
  await setup({ items: [{ id: 'a', label: 'Write', mark: { state: 'unread', label: '' } }] }).open()
  assert.equal(item('Write').textContent, 'Write')
})

test('dispose: listeners, popover and ARIA state are gone', { skip }, async () => {
  const before = listening(), { view, button, open } = setup()
  await open()
  view.dispose()
  assert.equal(listening(), before)
  assert.equal(view.matches(':popover-open'), false)
  assert.equal(button.getAttribute('aria-expanded'), 'false')
  assert.equal(view.signal.aborted, true)
})

test('1,000 items: one view, and moving the pointer renders nothing', { skip }, async () => {
  const items = Array.from({ length: 1000 }, (_, i) => ({ id: 'i' + i, label: 'Item ' + i }))
  const { open } = setup({ items })
  let made = 0
  const create = doc.createElement
  doc.createElement = function (...args) { made++; return create.apply(this, args) }
  try {
    await open()
    assert.equal($$('.ui-menu-item').length, 1000)
    assert.ok(made < 2100, `one row and one label element per item (${made})`)
    made = 0
    for (let i = 0; i < 50; i++) pointer($$('.ui-menu-item')[i], 'pointermove', { clientX: 20, clientY: i * 28 })
    await tick()
    assert.equal(made, 0)
    assert.equal($$('[data-active]').length, 1)
  } finally { doc.createElement = create }
})

// ---- React
const h = (...args) => React.createElement(...args)
async function mount(element) {
  const host = main().appendChild(doc.createElement('div')), view = createRoot(host)
  await act(async () => view.render(element))
  let gone = false
  made.push({ unmount: async () => { if (!gone) { gone = true; await act(async () => view.unmount()) } } })
  return { host, render: next => act(async () => view.render(next)) }
}
const strip = html => html.replace(/ (id|aria-labelledby|aria-controls|aria-activedescendant)="[^"]*"/g, '').replace(/ style="[^"]*"/g, '').replace(/ data-active=""/g, '')

test('React: the same markup as the DOM form, nothing when closed, nothing on the server', { skip }, async () => {
  const button = main().appendChild(el('button', { type: 'button' }, 'New tab'))
  const props = { label: 'New tab', items: ITEMS, onSelect() {}, onClose() {} }
  assert.equal(server.renderToString(h(Menu, { ...props, anchor: null })), '')
  const page = await mount(h(Menu, { ...props, anchor: null }))
  assert.equal(page.host.innerHTML, '')
  await page.render(h(Menu, { ...props, anchor: button, id: 'tabs', className: 'mine' }))
  const react = $('.ui-menu-root', page.host)
  assert.deepEqual([react.id, react.className, react.matches(':popover-open')], ['tabs', 'ui-menu-root mine', true])
  const { view, open } = setup()
  await open()
  assert.equal(strip(react.innerHTML), strip(view.innerHTML))
  assert.equal(button.getAttribute('aria-expanded'), 'true')
})

test('React and StrictMode: keys, submenu, select and close through props', { skip }, async () => {
  const button = main().appendChild(el('button', { type: 'button', tabIndex: 0 }, 'New tab')), log = []
  let set
  function App() {
    const [anchor, setAnchor] = React.useState(null)
    set = setAnchor
    return h(Menu, { label: 'New tab', items: ITEMS, anchor, onSelect: id => { log.push(id); setAnchor(null) }, onClose: () => { log.push('close'); setAnchor(null) } })
  }
  const before = listening()
  await mount(h(React.StrictMode, null, h(App)))
  w.keyboard = true
  button.focus()
  await act(async () => set(button))
  assert.equal(listening() - before, 3, 'one set of listeners, also after the second mount of StrictMode')
  assert.equal(active(), item('Chat'))
  await act(async () => { key(active(), 'End'); key(active(), 'ArrowUp') })
  await act(async () => { key(active(), 'ArrowRight') })
  assert.equal($$('.ui-menu').length, 2)
  assert.equal(active(), item('app'))
  await act(async () => { key(active(), 'Enter') })
  assert.deepEqual(log, ['folder:app'])
  assert.equal(active(), button, 'focus is back on the anchor')
  await act(() => until(() => !$('.ui-menu-root')))
  assert.equal($('.ui-menu-root'), null)
  assert.equal(listening(), before)
  await act(async () => set({ x: 10, y: 10 }))
  await act(async () => { pointer(doc.body, 'pointerdown') })
  assert.deepEqual(log, ['folder:app', 'close'])
})

test('the package: an entry with types and code, its styles, and a pure React export', { skip: false }, () => {
  const lib = new URL('./ui/lib/', import.meta.url), read = name => readFileSync(new URL(name, lib), 'utf8')
  const pack = JSON.parse(read('package.json'))
  assert.deepEqual(pack.exports['./menu'], { types: './menu.d.ts', default: './menu.js' })
  assert.equal(pack.exports['./menu.css'], './menu.css')
  assert.match(read('menu.js'), /export const menu = \/\* @__PURE__ \*\/ dom\(definition\)/)
  assert.match(read('react-shell.js'), /export const Menu = \/\* @__PURE__ \*\/ react\(menu, React\)/)
  // Colours and sizes come from tokens: the style sheet of the menu states no colour of its own.
  const css = read('menu.css')
  assert.equal(/#[0-9a-f]{3,8}\b|rgba?\(/i.test(css), false)
  for (const name of css.match(/--ui-menu-[a-z-]+/g)) if (!/room|max/.test(name)) assert.ok(read('tokens.css').includes(name + ':'), name + ' is a token')
  // The spoken words after a label are absolute: only a positioned parent cuts them, or a long label makes the menu scroll sideways.
  assert.match(css, /\.ui-menu-text \{ position: relative;[^}]*overflow: hidden/)
  // Only opacity and transform move.
  assert.deepEqual(css.match(/transition: [^;}]+/g).map(rule => rule.trim()), ['transition: opacity var(--ui-motion-fast) linear, transform var(--ui-motion-fast) var(--ui-ease)', 'transition: transform var(--ui-motion-fast) var(--ui-ease)', 'transition: none'])
})

test('a bar: items in one line with a character each, named by their label, and the arrows along the line move through it', { skip }, async () => {
  const { open, log } = setup({ label: 'Choose a reaction', layout: 'bar', rows: 'large', items: [{ id: 'heart', label: 'Heart', char: '\u2764' }, { id: 'up', label: 'Thumbs up', char: '+', checked: true }, { id: 'more', label: 'More reactions', glyph: 'face' }] })
  await open()
  const bar = $('.ui-menu')
  assert.deepEqual([bar.getAttribute('data-layout'), bar.getAttribute('aria-orientation'), $('.ui-menu-root').getAttribute('data-rows')], ['bar', 'horizontal', 'large'])
  assert.deepEqual($$('.ui-menu-item').map(node => [node.getAttribute('role'), node.title, $('.ui-menu-char', node)?.textContent ?? null, $('.ui-menu-char', node)?.getAttribute('aria-hidden') ?? null]),
    [['menuitem', 'Heart', '\u2764', 'true'], ['menuitemcheckbox', 'Thumbs up', '+', 'true'], ['menuitem', 'More reactions', null, null]])
  assert.equal(key(bar, 'ArrowRight').defaultPrevented, true)
  assert.equal(active(), item('Heart'))
  key(active(), 'ArrowRight')
  key(active(), 'ArrowRight')
  assert.equal(active(), item('More reactions'))
  key(active(), 'ArrowRight')
  assert.equal(active(), item('Heart'), 'it wraps')
  key(active(), 'ArrowLeft')
  assert.equal(active(), item('More reactions'))
  key(active(), 'Enter')
  assert.deepEqual(log, ['more'])
  const css = readFileSync(new URL('./ui/lib/menu.css', import.meta.url), 'utf8')
  assert.match(css, /\.ui-menu\[data-layout=bar\] \.ui-menu-item \{ flex: none; justify-content: center; inline-size: 36px; min-block-size: 36px;/)
  assert.match(css, /\.ui-menu-root\[data-rows=large\] \{ --ui-menu-item: 36px \}/)
})

// The symbol picker shares this page: it needs real focus and keys, and is what a menu-like popover of the host holds.
test('symbol picker: three groups of toggle buttons with one Tab stop each; arrows move the focus, a press chooses', { skip }, async () => {
  const { symbolPicker } = await import(pathToFileURL(join(temp, 'lib', 'symbol-picker.js')).href)
  const log = [], symbols = ['folder', 'file', 'star', 'pencil', 'braces'].map(glyph => ({ id: glyph, label: glyph, glyph })).concat({ id: 'plant', label: 'Plant', char: '*' })
  const view = symbolPicker({ label: 'Marker', labels: { kinds: 'Kind', colors: 'Colour', symbols: 'Symbols' }, columns: 3, kinds: [{ id: 'emoji', label: 'Emoji' }, { id: 'icons', label: 'Icons' }], kind: 'icons', onKind: id => log.push('kind ' + id),
    search: { placeholder: 'Search symbols' }, onSearch: text => log.push('search ' + text), colors: [{ id: 'red', label: 'Red', value: 'red' }, { id: 'blue', label: 'Blue', value: 'blue' }], color: 'blue', onColor: id => log.push('color ' + id),
    symbols, value: 'file', onSelect: id => log.push('symbol ' + id), empty: 'Nothing found' })
  main().append(view)
  made.push(view)
  assert.deepEqual([view.getAttribute('role'), view.getAttribute('aria-label')], ['group', 'Marker'])
  assert.deepEqual($$('[role=group]', view).map(node => [node.className, node.getAttribute('aria-label'), $$('button', node).filter(b => b.tabIndex === 0).map(b => b.title || b.textContent).join()]),
    [['ui-symbols-kinds', 'Kind', 'Icons'], ['ui-symbols-colors', 'Colour', 'Blue'], ['ui-symbols-grid', 'Symbols', 'file']], 'the chosen one of each group is its Tab stop')
  const grid = $('.ui-symbols-grid', view), cell = name => $(`button[title="${name}"]`, grid)
  assert.deepEqual([cell('file').getAttribute('aria-pressed'), cell('star').getAttribute('aria-pressed'), cell('Plant').textContent, $('.ui-symbols-search', view).getAttribute('aria-label')], ['true', 'false', '*', 'Search symbols'])
  cell('file').focus()
  assert.equal(key(cell('file'), 'ArrowDown').defaultPrevented, true)
  assert.equal(active(), cell('braces'), 'a line down in a grid of three')
  key(active(), 'ArrowRight')
  assert.equal(active(), cell('Plant'))
  key(active(), 'ArrowRight')
  assert.equal(active(), cell('Plant'), 'it stops at the end')
  key(active(), 'Home')
  assert.deepEqual([active(), cell('folder').tabIndex, cell('file').tabIndex], [cell('folder'), 0, -1])
  assert.deepEqual(log, [], 'moving chooses nothing')
  active().click()
  $('.ui-symbols-colors button', view).click()
  $('.ui-symbols-kinds button', view).click()
  assert.deepEqual(log, ['symbol folder', 'color red', 'kind emoji'])
  view.update({ symbols: [], value: undefined })
  await tick()
  assert.deepEqual([$('.ui-symbols-grid', view), $('.ui-symbols-empty', view).textContent, $('.ui-symbols-empty', view).getAttribute('role')], [null, 'Nothing found', 'status'])
  const { SymbolPicker } = await import(pathToFileURL(join(temp, 'lib', 'react-shell.js')).href)
  const html = server.renderToStaticMarkup(React.createElement(SymbolPicker, { label: 'Marker', labels: { kinds: 'Kind', colors: 'Colour', symbols: 'Symbols' }, symbols, value: 'file' }))
  assert.match(html, /^<div class="ui-symbols" role="group" aria-label="Marker"><div class="ui-symbols-grid" role="group" aria-label="Symbols" data-columns="8" style="--ui-symbol-columns:8"><button type="button" aria-pressed="false" aria-label="folder" title="folder" tabindex="-1">/)
  const css = readFileSync(new URL('./ui/lib/symbol-picker.css', import.meta.url), 'utf8')
  assert.match(css, /:where\(\.ui-symbols\) \{ inline-size: 336px; max-inline-size: 100% \}/, 'the width has no weight: a host sets its own')
})

test('a held key: Enter or Space that opened a searched submenu types and chooses nothing in it, and turns a pin once', { skip }, async () => {
  const log = [], { open } = setup({ onSelect: id => log.push(id), items: [
    { kind: 'submenu', id: 'use', label: 'Use', search: { placeholder: 'Find', empty: 'None' }, items: [{ id: 'maps', label: 'Maps' }] },
    { id: 'page', label: 'Page', pin: { id: 'pin', label: 'Pin Page', checked: false } }] })
  const press = (name, repeat) => { const event = new w.KeyboardEvent('keydown', { key: name, repeat, bubbles: true, cancelable: true }); active().dispatchEvent(event); return event.defaultPrevented }
  const up = name => active().dispatchEvent(new w.KeyboardEvent('keyup', { key: name, bubbles: true, cancelable: true }))
  await open()
  for (const name of ['Enter', ' ']) {
    press('Home'); press(name, false); await tick()
    assert.equal(active(), $('.ui-menu-input'), 'the focus is in the field')
    assert.deepEqual([press(name, true), press(name, true), log.length], [true, true, 0], JSON.stringify(name) + ' still down')
    up(name); press('Escape'); await tick()
  }
  for (const name of ['Enter', ' ']) {
    press('End'); press('ArrowRight'); press(name, false); press(name, true); press(name, true); up(name)
    assert.deepEqual(log.splice(0), ['pin'])
  }
})


test('a note: not an item, part of the description of its menu, and it wraps without widening it', { skip }, async () => {
  const { open } = setup({ items: [{ kind: 'note', label: 'Connect an account to see your places' }, { id: 'connect', label: 'Connect' }] })
  await open()
  const note = $('.ui-menu-about'), menu = note.closest('.ui-menu')
  assert.deepEqual([note.textContent, menu.getAttribute('aria-describedby') === note.id, note.getAttribute('aria-hidden'), labels().join()],
    ['Connect an account to see your places', true, 'true', 'Connect'])
  const css = readFileSync(new URL('./ui/lib/menu.css', import.meta.url), 'utf8')
  assert.match(css, /\.ui-menu-about \{[^}]*inline-size: 0;\s*min-inline-size: 100%/)
})

test('a submenu with maxHeight is no higher than it', { skip }, async () => {
  const { open } = setup({ items: [{ kind: 'submenu', id: 'themes', label: 'Themes', maxHeight: 332, items: [{ id: 'one', label: 'One' }] }] })
  await open()
  item('Themes').dispatchEvent(new w.MouseEvent('pointermove', { bubbles: true, clientX: 50, clientY: 140 }))
  await tick()
  assert.equal($('.ui-menu[data-level="1"]').style.maxBlockSize, '332px')
})

test('ground: solid has the fainter line in dark, and the usual one in light and with more contrast', () => {
  const css = name => readFileSync(new URL('./ui/lib/' + name, import.meta.url), 'utf8')
  assert.match(css('tokens.css'), /--ui-menu-solid-shadow: 0 0 0 \.5px light-dark\(var\(--ui-menu-ring\), var\(--ui-hairline\)\), 0 4px 8px #0000001f;/)
  assert.match(css('menu.css'), /@media not \(prefers-contrast: more\) \{ \.ui-menu\[data-ground=solid\] \{ --ui-menu-shadow: var\(--ui-menu-solid-shadow\) \} \}/)
})

test('a row is as high as its line with 5 above and below, so a long menu ends where it should', () => {
  const css = name => readFileSync(new URL('./ui/lib/' + name, import.meta.url), 'utf8')
  const row = +css('tokens.css').match(/--ui-menu-item: ([\d.]+)px/)[1], whole = more => +(row + more).toFixed(3)
  assert.equal(row, +(13 * 1.42857 + 10).toFixed(4))
  // Eleven rows with four lines between them, on a screen of two pixels per point, as an engine lays them out there.
  assert.equal(Math.round((11 * Math.floor(row * 128) / 128 + 4 * 9 + 12) * 2) / 2, 362.5)
  const [, large] = css('menu.css').match(/data-hints=large\] \.ui-menu-item\[data-lines\] \{ min-block-size: calc\(var\(--ui-menu-item\) \+ ([\d.]+)px\)/)
  const [, pair] = css('menu.css').match(/\.ui-menu-pair > \.ui-menu-item:first-child \{[^}]*calc\(var\(--ui-menu-item\) - ([\d.]+)px\)/)
  assert.deepEqual([whole(+large), whole(-pair)], [54, 28])
})

test('a group title is 26.3125 high, so the rows under it and the end of the menu stand right', () => {
  assert.match(readFileSync(new URL('./ui/lib/menu.css', import.meta.url), 'utf8'), /\n\.ui-menu-label \{[^}]*block-size: 26\.3125px;/)
})

test('a group caption and a second action beside a disabled choice', { skip }, async () => {
  const log = [], { open } = setup({ items: [{ kind: 'group', label: 'Accounts', detail: 'On this device',
    items: [{ id: 'one', label: 'Work', disabled: true, trailing: { id: 'login', label: 'Sign in' } }] }],
    onSelect: id => log.push(id) })
  await open()
  assert.equal($('.ui-menu-caption').textContent, 'On this device')
  key($('.ui-menu'), 'Home')
  key(active(), 'Enter')
  key(active(), 'ArrowRight')
  assert.equal(active().textContent, 'Sign in')
  key(active(), 'Enter')
  key(active(), 'ArrowLeft')
  assert.equal(active(), item('Work'))
  assert.deepEqual(log, ['login'])
})

test('many items: a menu with a search field draws the first two hundred and says how many more there are', { skip }, async () => {
  const items = Array.from({ length: 50000 }, (_, i) => ({ id: 's' + i, label: 'Site ' + i }))
  const { view, open } = setup({ items, search: { placeholder: 'Find', empty: 'None' } })
  const start = performance.now()
  await open()
  assert.ok(performance.now() - start < 1500, 'opens without drawing fifty thousand rows')
  assert.equal($$('.ui-menu-item').length, 200)
  assert.equal($('.ui-menu-about').textContent, '49,800 more. Search to find them.')
  // The search looks through all of them, not only through what is drawn.
  const field = $('.ui-menu input')
  const type = async text => { field.value = text; field.dispatchEvent(new w.Event('input', { bubbles: true })); await tick() }
  await type('Site 49999')
  assert.deepEqual($$('.ui-menu-item').map(row => row.textContent), ['Site 49999'])
  assert.equal($('.ui-menu-about'), null)
  // The host sets the number and the words.
  view.update({ search: { placeholder: 'Find', empty: 'None', most: 3, more: left => left + ' hidden' } })
  await type('')
  assert.deepEqual([$$('.ui-menu-item').length, $('.ui-menu-about').textContent], [3, '49997 hidden'])
})

test('an item takes a title, and a foot stays after the rows: last for the keys, never hidden by a search', { skip }, async () => {
  const items = Array.from({ length: 40 }, (_, i) => ({ id: 'f' + i, label: 'Folder ' + i, title: '/work/sites/folder-' + i }))
  const log = []
  const { open } = setup({ items, search: { placeholder: 'Find', empty: 'None', count: n => n + ' found' }, foot: [{ id: 'open', label: 'Open a folder…', glyph: 'folder' }], onSelect: id => log.push(id) })
  await open()
  assert.equal($$('.ui-menu-item')[3].title, '/work/sites/folder-3')
  const foot = $('.ui-menu-foot')
  assert.equal(foot.parentNode, $('.ui-menu'))
  assert.equal(foot, $('.ui-menu').lastElementChild, 'the foot is the last part of the surface')
  assert.equal($('.ui-menu').dataset.foot, '1')
  assert.deepEqual([...foot.children].map(row => [row.className, row.getAttribute('role'), row.textContent]), [['ui-menu-item', 'menuitem', 'Open a folder…']])
  // Up from the first row lands on it: it is the last row for the keys.
  key($('.ui-menu input'), 'ArrowUp')
  assert.equal($('.ui-menu-item[data-active]').textContent, 'Open a folder…')
  // A search that finds nothing says so above the foot, and the foot is still there.
  const field = $('.ui-menu input')
  const type = async text => { field.value = text; field.dispatchEvent(new w.Event('input', { bubbles: true })); await tick() }
  await type('nothing like this')
  assert.deepEqual($$('.ui-menu-item').map(row => row.textContent), ['Open a folder…'])
  assert.equal($('.ui-menu-note').textContent, 'None')
  assert.equal($('.ui-menu-say[role=status]').textContent, 'None')
  await type('Folder 39')
  assert.deepEqual($$('.ui-menu-item').map(row => row.textContent), ['Folder 39', 'Open a folder…'])
  assert.equal($('.ui-menu-say[role=status]').textContent, '1 found', 'the foot is not counted as a result')
  $('.ui-menu-foot .ui-menu-item').click()
  assert.deepEqual(log, ['open'])
  const sheet = readFileSync(new URL('./ui/lib/menu.css', import.meta.url), 'utf8')
  assert.match(sheet, /\.ui-menu-foot \{\n  position: sticky;\n  inset-block-end: calc\(-1 \* var\(--ui-menu-pad\)\);/)
  assert.match(sheet, /\.ui-menu\[data-foot\] \{ scroll-padding-block-end: calc\(var\(--ui-menu-item\) \+ var\(--ui-menu-pad\) \+ 9px\) \}/)
})

test('a long text at the end of a row shortens before the name does', () => {
  const sheet = readFileSync(new URL('./ui/lib/menu.css', import.meta.url), 'utf8')
  assert.match(sheet, /\.ui-menu-keys, \.ui-menu-detail \{ flex: 0 1000 auto; overflow: hidden; text-overflow: ellipsis \}\n\.ui-menu-detail \{ min-inline-size: 0 \}/)
  assert.match(sheet, /\.ui-menu-text \{ position: relative; flex: 1 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis;/)
})
