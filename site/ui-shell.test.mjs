// core.js and the virtual list, without a browser: node --test site/ui-shell.test.mjs
// The React tests need React 19 and react-dom. They look in UI_DEPS, then in node_modules next to this
// file and in the dashboard of the Tauri worktree, and are skipped with a note when none is there.
// What needs real layout (pixels, both engines, StrictMode in a browser) is in the page named in ui-shell.md.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tinyDom } from './ui-checks/tiny-dom.mjs'
import { dom, h } from './ui/lib/core.js'
import { virtualList, definition } from './ui/lib/virtual-list.js'

const here = fileURLToPath(new URL('.', import.meta.url))
const deps = [process.env.UI_DEPS, join(here, 'node_modules'), resolve(here, '../node_modules')]
  .find(dir => dir && existsSync(join(dir, 'react/package.json')) && existsSync(join(dir, 'react-dom/package.json')))
const page = () => { const env = tinyDom(); globalThis.document = env.document; return env }
const tick = () => new Promise(done => setTimeout(done, 0))

const Icon = hh => hh('svg', { className: 'ui-icon', viewBox: '0 0 24 24', 'aria-hidden': true }, hh('path', { d: 'M4 12h16' }))
const Row = { defaults: { tone: 'ghost' }, view: (p, hh) => hh('button', { type: 'button', className: 'r-button r-nav', 'data-tone': p.tone, 'aria-current': p.selected ? 'page' : undefined, disabled: p.disabled, onClick: p.onPress, style: p.indent ? { paddingLeft: p.indent } : undefined }, p.glyph && Icon(hh), p.text, p.badge != null && hh('small', null, p.badge)) }

test('a definition becomes a DOM factory that changes in place', async () => {
  const env = page(), row = dom(Row), presses = []
  let views = 0
  const counted = dom({ ...Row, view: (p, hh) => (views++, Row.view(p, hh)) })
  const el = counted({ text: 'Inbox', glyph: 'message', selected: true, onPress: () => presses.push('first') })
  assert.equal(el.outerHTML, '<button type="button" class="r-button r-nav" data-tone="ghost" aria-current="page"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"></path></svg>Inbox</button>')
  const [svg, text] = el.childNodes, made = env.count.created, listeners = env.count.listeners
  el.update({ text: 'Inbox (2)' })
  el.update({ selected: false, badge: 2, onPress: () => presses.push('second') })
  assert.equal(views, 1, 'nothing runs before the task ends')
  await tick()
  assert.equal(views, 2, 'several updates in one task give one change')
  assert.equal(el.outerHTML, '<button type="button" class="r-button r-nav" data-tone="ghost"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"></path></svg>Inbox (2)<small>2</small></button>')
  assert.ok(el.childNodes[0] === svg && el.childNodes[1] === text, 'the element and its children are the same nodes')
  assert.equal(env.count.created - made, 1, 'only the badge was made')
  assert.equal(env.count.listeners, listeners, 'a new handler is not attached again')
  el.dispatchEvent({ type: 'click' })
  assert.deepEqual(presses, ['second'], 'the handler is read when the event arrives')
  el.update({ selected: false, text: 'Inbox (2)' })
  await tick()
  assert.equal(views, 2, 'equal values do nothing')
  el.update({ tone: 'solid', disabled: true, indent: '12px' })
  await tick()
  assert.match(el.outerHTML, /data-tone="solid" disabled="" style="paddingLeft:12px"/)
  el.update({ tone: undefined, disabled: undefined, indent: undefined, glyph: undefined })
  await tick()
  assert.equal(el.outerHTML, '<button type="button" class="r-button r-nav" data-tone="ghost">Inbox (2)<small>2</small></button>', 'undefined restores the default')
  assert.equal(el.childNodes[0], text)
  assert.equal(row({ text: 'x' }).signal.aborted, false)
})

test('keyed children keep their nodes, foreign content is moved in and disposed on the way out', async () => {
  const env = page(), disposed = []
  const content = name => Object.assign(document.createElement('span'), { dispose: () => disposed.push(name) })
  const nodes = { a: content('a'), b: content('b'), c: content('c') }
  const List = { view: (p, hh) => hh('ul', null, p.items.map(id => hh('li', { key: id }, nodes[id] ?? id)), p.footer) }
  const el = dom(List)({ items: [1, 2, 3, 4, 5, 6, 'a', 'b'], footer: 'end' })
  const before = [...el.childNodes], moves = env.count.inserted
  el.update({ items: [3, 4, 5, 6, 'a', 'b', 7, 8, 'c'] })
  await tick()
  assert.deepEqual(el.children.map(li => li.textContent || li.firstChild.localName), ['3', '4', '5', '6', 'span', 'span', '7', '8', 'span'])
  for (let i = 2; i < 8; i++) assert.equal(el.childNodes[i - 2], before[i], 'a row that stays is the same element')
  assert.equal(el.childNodes.at(-1), before.at(-1), 'the text after the rows is the same node')
  assert.equal(env.count.inserted - moves, 3 + 3, 'three rows with their content came in, and nothing that stayed was moved')
  el.update({ items: ['b', 'a', 3] })
  await tick()
  assert.deepEqual(disposed, ['c'])
  assert.ok(el.children[0].firstChild === nodes.b && el.children[1].firstChild === nodes.a)
  const signal = el.signal
  el.dispose()
  el.dispose()
  assert.deepEqual(disposed.sort(), ['a', 'b', 'c'], 'content still held is disposed once')
  assert.ok(signal.aborted)
})

// A host as an app would write it: its own data, and the list told about each change.
function host(env, options = {}) {
  const data = Array.from({ length: options.count ?? 10000 }, (_, i) => ({ id: 'k' + i, text: 'Sample row ' + (i + 1) }))
  const log = { rendered: [], active: [], selected: [] }
  let active = options.active
  const list = virtualList({
    label: 'Sample rows', role: 'listbox', rowHeight: 20, ...options, count: data.length,
    rowKey: i => data[i].id, renderRow: i => (log.rendered.push(i), data[i].text),
    rowState: i => ({ label: data[i].text, disabled: i === 7, selected: i === 2 }),
    ...(active === undefined ? {} : { active, onActiveChange: i => { log.active.push(i); list.update({ active: active = i }) } }),
    onSelect: i => log.selected.push(i),
  })
  env.document.body.append(list)
  const rows = () => list.firstElementChild.children, indexes = () => rows().map(row => +row.dataset.index)
  const scroll = async y => { list.scrollTop = y; env.count.scrollReads = 0; list.dispatchEvent({ type: 'scroll' }); await tick() }
  const key = async (name, target = env.document.activeElement ?? list) => { const event = { type: 'keydown', key: name, timeStamp: (host.time += 100), preventDefault() { event.defaultPrevented = true } }; target.dispatchEvent(event); await tick(); return event }
  return { list, data, log, rows, indexes, scroll, key, get active() { return active } }
}
host.time = 0
const top = row => +row.style.transform.match(/translateY\((-?[\d.]+)px\)/)[1]

test('virtual list: a window of rows, with roles, that follows the scroll position', async () => {
  const env = page(), v = host(env, { initialRows: 12, active: 0 }), { list } = v
  assert.equal(v.rows().length, 12, 'before the size is known it shows initialRows')
  assert.equal(list.getAttribute('role'), 'listbox')
  assert.equal(list.getAttribute('aria-label'), 'Sample rows')
  assert.equal(list.firstElementChild.style.height, '200000px')
  const first = v.rows()[0]
  assert.equal(first.outerHTML, `<div id="${list.rowId(0)}" class="ui-virtual-row" role="option" data-index="0" aria-setsize="10000" aria-posinset="1" aria-selected="false" data-active="" tabindex="0" style="transform:translateY(0px)">Sample row 1</div>`)
  assert.equal(v.rows()[2].getAttribute('aria-selected'), 'true')
  assert.equal(v.rows()[7].getAttribute('aria-disabled'), 'true')
  assert.equal(v.rows()[1].tabIndex, -1)
  env.resize([list, 600])
  await tick()
  assert.deepEqual([v.indexes()[0], v.indexes().at(-1)], [0, 45], '30 rows in view and 15 after them')
  assert.equal(v.rows()[0], first, 'rows already shown are kept')
  const called = v.log.rendered.length, made = env.count.created, kept = v.rows().slice(10)
  await v.scroll(40)
  assert.equal(env.count.scrollReads, 1, 'the scroll position is read once per scroll event')
  assert.equal(v.log.rendered.length, called, 'a small scroll renders nothing')
  assert.equal(env.count.created, made)
  await v.scroll(200)
  assert.deepEqual([v.indexes()[0], v.indexes().at(-1)], [0, 55])
  assert.equal(env.count.created - made, 10, 'only the rows that came in were made')
  assert.deepEqual(v.log.rendered.slice(called), [46, 47, 48, 49, 50, 51, 52, 53, 54, 55], 'renderRow runs once per row that comes in')
  for (const row of kept) assert.ok(row.parentNode === list.firstElementChild, 'no row in view was rebuilt')
  await v.scroll(100000)
  assert.deepEqual([v.indexes()[0], v.indexes()[1], v.indexes().at(-1)], [0, 4985, 5045], 'the active row stays mounted, the window is around row 5000')
  assert.equal(top(v.rows()[1]), 4985 * 20)
  assert.equal(list.rowId(5000), v.rows().find(row => row.dataset.index === '5000').id)
  assert.equal(list.rowId(200), undefined)
  list.dispose()
  assert.equal(env.count.listeners, 0, 'no listener is left')
  assert.equal(env.observers.size, 0, 'no observer is left')
})

test('virtual list: keyboard, selection and the row that holds focus', async () => {
  const env = page(), v = host(env, { active: 0 }), { list } = v
  env.resize([list, 600])
  await tick()
  v.rows()[0].focus()
  assert.ok((await v.key('ArrowDown')).defaultPrevented)
  await v.key('ArrowDown')
  assert.deepEqual(v.log.active, [1, 2])
  assert.equal(env.document.activeElement.dataset.index, '2', 'focus moves with the active row')
  assert.deepEqual(v.rows().filter(row => row.tabIndex === 0).map(row => row.dataset.index), ['2'], 'one Tab stop')
  await v.key('PageDown')
  assert.equal(v.active, 31)
  assert.equal(list._top, 32 * 20 - 600, 'the active row is scrolled into view')
  await v.key('Enter')
  assert.deepEqual(v.log.selected, [31])
  await v.key('Home')
  for (let i = 0; i < 7; i++) await v.key('ArrowDown')
  await v.key('Enter')
  assert.deepEqual(v.log.selected, [31], 'Enter does not select a disabled row')
  v.rows()[7].dispatchEvent({ type: 'click' })
  assert.deepEqual(v.log.selected, [31], 'nor does a click')
  for (const letter of 'sample row 43') await v.key(letter)
  assert.equal(v.active, 42, 'typing letters finds a row by its label')
  await v.key('End')
  assert.equal(v.active, 9999)
  assert.equal(list._top, 200000 - 600)
  await v.key('ArrowDown')
  assert.equal(v.log.active.at(-1), 9999, 'it stops at the last row')
  v.rows().find(row => row.dataset.index === '9990').dispatchEvent({ type: 'click' })
  await tick()
  assert.deepEqual([v.active, v.log.selected.at(-1)], [9990, 9990], 'a click moves the active row and selects')
  // the row that holds focus stays when it scrolls away, and so do rows inside a text selection
  const held = v.rows().find(row => row.dataset.index === '9995')
  held.focus()
  env.document.selection = { isCollapsed: false, anchorNode: v.rows().find(row => row.dataset.index === '9985').firstChild, focusNode: v.rows().find(row => row.dataset.index === '9987').firstChild }
  env.document.listeners.get('selectionchange')[0]()
  list.scrollToIndex(3000, 'start')
  await tick()
  assert.equal(list._top, 60000)
  assert.deepEqual(v.indexes().filter(i => i < 2900 || i > 3100), [9985, 9986, 9987, 9990, 9995])
  assert.ok(held.parentNode && env.document.activeElement === held)
})

test('virtual list: splice keeps the view still and moves the active row, count works at the end', async () => {
  const env = page(), v = host(env, { active: 3010 }), { list, data } = v
  env.resize([list, 600])
  await tick()
  list.scrollToIndex(3000, 'start')
  await tick()
  const mark = v.rows().find(row => row.dataset.index === '3002'), id = mark.id
  data.splice(10, 7)
  list.splice(10, 7, 0)
  data.splice(3, 0, ...Array.from({ length: 40 }, (_, i) => ({ id: 'n' + i, text: 'New row' })))
  list.splice(3, 0, 40)
  assert.equal(mark.dataset.index, '3002', 'nothing changes before the frame')
  env.frame()
  await tick()
  assert.equal(mark.parentNode, list.firstElementChild)
  assert.deepEqual([mark.id, mark.dataset.index, mark.getAttribute('aria-posinset'), mark.getAttribute('aria-setsize')], [id, '3035', '3036', '10033'])
  assert.equal(top(mark) - list._top, 40, 'the row is where it was in the view')
  assert.deepEqual(v.log.active, [3003, 3043], 'the active row is reported at its new index')
  list.update({ count: 10033 })
  await tick()
  assert.equal(v.rows().at(-1).getAttribute('aria-setsize'), '10033')
  data.length = 9000
  list.update({ count: 9000 })
  await tick()
  assert.equal(list.firstElementChild.style.height, '180000px', 'a new count removes rows at the end')
  // A row above the view is removed with the active row in it.
  data.splice(3043, 1)
  list.splice(3043, 1, 0)
  env.frame()
  await tick()
  assert.equal(v.log.active.at(-1), 3043, 'the row after a removed active row takes its place')
})

test('virtual list: a log that follows its end', async () => {
  const env = page(), v = host(env, { count: 0, role: 'list', followEnd: true, overflow: 'scroll' }), { list, data } = v
  assert.equal(list.tabIndex, 0, 'a list without keyboard rows can still be scrolled with the keyboard')
  env.resize([list, 200])
  for (let i = 0; i < 50; i++) { data.push({ id: 'l' + i, text: 'line ' + i }); list.update({ count: data.length }) }
  await tick()
  assert.equal(list._top, 50 * 20 - 200, 'it stays at the end')
  assert.equal(v.rows().at(-1).getAttribute('role'), 'listitem')
  assert.equal(v.rows().at(-1).tabIndex, -1)
  assert.equal(list.getAttribute('data-overflow'), 'scroll')
  env.resize([v.rows()[0], 20, 900], [v.rows()[1], 20, 640])
  await tick()
  assert.equal(list.firstElementChild.style.width, '', 'a new width is not applied in the round of the observer that reported it')
  env.frame()
  await tick()
  assert.equal(list.firstElementChild.style.width, '900px', 'the widest row shown so far sets the width, in the next frame')
  // the oldest line leaves and a new one arrives, both through splice
  data.shift(); data.push({ id: 'l50', text: 'line 50' })
  list.splice(0, 1, 0)
  list.splice(data.length - 1, 0, 1)
  env.frame()
  await tick()
  assert.deepEqual([list._top, v.rows().at(-1).textContent, v.rows().at(-1).getAttribute('aria-posinset')], [800, 'line 50', '50'])
  await v.scroll(300)
  for (let i = 51; i < 60; i++) { data.push({ id: 'l' + i, text: 'line ' + i }); list.update({ count: data.length }) }
  await tick()
  assert.equal(list._top, 300, 'it stays where the user scrolled to')
})

test('virtual list: measured heights come from the observer and rows above keep the view still', async () => {
  const env = page(), v = host(env, { measured: true, rowHeight: 20 }), { list } = v
  env.resize([list, 400])
  await tick()
  assert.equal(list.getAttribute('data-measured'), '')
  env.resize(...v.rows().map((row, i) => [row, 30 + i % 3 * 10]))
  await tick()
  assert.deepEqual(v.rows().slice(0, 5).map(top), [0, 30, 70, 120, 150])
  const shown = v.rows().length
  assert.equal(list.firstElementChild.style.height, (v.rows().reduce((sum, row, i) => sum + 30 + i % 3 * 10, 0) + (10000 - shown) * 20) + 'px', 'rows not yet shown count with the estimate')
  list.scrollToIndex(5000, 'start')
  await tick()
  const at = list._top, mark = v.rows().find(row => row.dataset.index === '5000'), y = top(mark)
  assert.equal(y, at)
  const above = v.rows().filter(row => +row.dataset.index < 5000)
  env.resize(...above.map(row => [row, 50]))
  await tick()
  assert.equal(top(mark) - list._top, 0, 'rows measured above move the scroll position with them')
  assert.equal(list._top, at + above.length * 30)
  list.update({ measured: false })
  await tick()
  assert.equal(list.firstElementChild.style.height, '200000px')
})

test('virtual list: several selected rows are reported as intents, and the host keeps the selection', async () => {
  const env = page(), intents = [], opened = []
  const v = host(env, { active: 4, onSelectRows: intent => intents.push(intent) }), { list } = v
  list.update({ onSelect: i => opened.push(i) })
  env.resize([list, 600])
  await tick()
  assert.equal(list.getAttribute('aria-multiselectable'), 'true')
  const row = i => v.rows().find(item => item.dataset.index === String(i)), both = { metaKey: true, ctrlKey: true }
  const press = (i, type = 'click', more = {}) => { const event = { type, preventDefault() { event.defaultPrevented = true }, ...more }; row(i).dispatchEvent(event); return event }
  press(9)
  await tick()
  assert.deepEqual([intents.splice(0), v.active, opened], [[{ kind: 'replace', index: 9 }], 9, []], 'a click replaces and does not open')
  press(12, 'click', both)
  assert.deepEqual(intents.splice(0), [{ kind: 'toggle', index: 12 }])
  await tick()
  assert.ok(press(20, 'mousedown', { shiftKey: true }).defaultPrevented, 'Shift+click selects no text')
  press(20, 'click', { shiftKey: true })
  await tick()
  assert.deepEqual([intents.splice(0), env.document.activeElement?.dataset.index], [[{ kind: 'extend', from: 12, to: 20 }], '20'], 'the range starts at the last toggle, and focus follows the click')
  press(7)
  assert.deepEqual(intents.splice(0), [], 'a disabled row is not picked')
  await tick()
  press(20, 'dblclick')
  assert.deepEqual(opened, [20], 'a double click opens')
  await v.key('Enter')
  assert.deepEqual([opened, v.active], [[20], 7], 'Enter does not open a disabled row')
  opened.length = 0
  // keys
  row(7).focus()
  await v.key('ArrowDown')
  assert.deepEqual(intents.splice(0), [{ kind: 'replace', index: 8 }])
  const shifted = { type: 'keydown', key: 'ArrowDown', shiftKey: true, timeStamp: 9e6, preventDefault() {} }
  env.document.activeElement.dispatchEvent(shifted)
  await tick()
  env.document.activeElement.dispatchEvent({ ...shifted, timeStamp: 9e6 + 1 })
  await tick()
  assert.deepEqual(intents.splice(0), [{ kind: 'extend', from: 8, to: 9 }, { kind: 'extend', from: 8, to: 10 }], 'Shift with a key extends from the last replace')
  env.document.activeElement.dispatchEvent({ type: 'keydown', key: ' ', timeStamp: 9e6 + 5000, preventDefault() {} })
  env.document.activeElement.dispatchEvent({ type: 'keydown', key: 'a', ...both, timeStamp: 9e6 + 5001, preventDefault() {} })
  assert.deepEqual(intents.splice(0), [{ kind: 'toggle', index: 10 }, { kind: 'all' }])
  // the start of a range stays with its row through splice, and is the active row when its row is gone
  v.data.splice(0, 3)
  list.splice(0, 3, 0)
  env.frame()
  await tick()
  press(15, 'click', { shiftKey: true })
  assert.deepEqual(intents.splice(0), [{ kind: 'extend', from: 7, to: 15 }])
  await tick()
  v.data.splice(7, 1)
  list.splice(7, 1, 0)
  env.frame()
  await tick()
  press(3, 'click', { shiftKey: true })
  assert.deepEqual(intents.splice(0), [{ kind: 'extend', from: 14, to: 3 }])
})

test('virtual list: tree keys, the menu of a row, controls inside rows, ranges and refresh', async () => {
  const env = page(), log = { expanded: [], menu: [], active: [], selected: [], ranges: [], rendered: [] }
  const nodes = Array.from({ length: 400 }, (_, i) => ({ id: 'n' + i, level: i % 10 ? 2 : 1, open: i % 20 === 0 }))
  let active = 10
  const list = virtualList({
    label: 'Files', role: 'tree', count: nodes.length, rowHeight: 20, rowKey: i => nodes[i].id, active,
    renderRow(i) {
      log.rendered.push(i)
      if (i !== 3) return 'Node ' + i
      const button = document.createElement('button')
      button.append('More')
      return button
    },
    rowState: i => ({ level: nodes[i].level, ...(nodes[i].level === 1 ? { expanded: nodes[i].open } : {}) }),
    onActiveChange: i => { log.active.push(i); list.update({ active: active = i }) },
    onSelect: i => log.selected.push(i),
    onExpandedChange: (i, open) => log.expanded.push([i, open]),
    onMenu: (i, anchor) => log.menu.push([i, anchor]),
    onRangeChange: (first, last) => log.ranges.push([first, last]),
  })
  env.document.body.append(list)
  assert.deepEqual(log.ranges, [], 'no range before a row is shown')
  env.resize([list, 400])
  await tick()
  assert.deepEqual(log.ranges, [[0, 30]], 'the range is reported when rows are shown')
  const rows = () => list.firstElementChild.children, row = i => rows().find(item => item.dataset.index === String(i))
  const key = async (name, more = {}) => { const event = { type: 'keydown', key: name, timeStamp: (host.time += 1000), preventDefault() {}, ...more }; env.document.activeElement.dispatchEvent(event); await tick() }
  assert.deepEqual([row(10).getAttribute('role'), row(10).getAttribute('aria-level'), row(10).getAttribute('aria-expanded'), row(11).getAttribute('aria-expanded')], ['treeitem', '1', 'false', null])
  row(10).focus()
  await key('ArrowRight')
  assert.deepEqual(log.expanded, [[10, true]], 'Right opens a closed branch')
  nodes[10].open = true
  list.refresh(10)
  await tick()
  assert.equal(row(10).getAttribute('aria-expanded'), 'true')
  await key('ArrowRight')
  assert.equal(active, 11, 'Right on an open branch goes to its first child')
  await key('ArrowRight')
  assert.equal(active, 11, 'Right on a leaf does nothing')
  await key('ArrowDown')
  await key('ArrowLeft')
  assert.equal(active, 10, 'Left on a leaf goes to its parent')
  await key('ArrowLeft')
  assert.deepEqual(log.expanded, [[10, true], [10, false]], 'Left closes an open branch')
  await key('F10', { shiftKey: true })
  assert.deepEqual(log.menu, [[10, row(10)]], 'Shift+F10 asks for the menu at the row')
  const press = (target, type, more = {}) => { const event = { type, target, preventDefault() { event.defaultPrevented = true }, ...more }; target.dispatchEvent(event); return event }
  assert.ok(press(row(5), 'contextmenu', { clientX: 40, clientY: 90 }).defaultPrevented)
  assert.deepEqual(log.menu[1], [5, { x: 40, y: 90 }], 'a right click asks for the menu at the pointer')
  press(row(3).firstChild, 'click')
  assert.deepEqual([log.selected, active], [[], 10], 'a click on a button in a row neither selects nor moves the active row')
  press(row(4), 'click')
  await tick()
  assert.deepEqual([log.selected, active], [[4], 4])
  // rows that arrive in pages: the range, then refresh for the rows that came
  const called = log.rendered.length
  list.refresh(500, 600)
  list.refresh(6, 8)
  await tick()
  assert.deepEqual(log.rendered.slice(called), [6, 7, 8], 'refresh renders only shown rows of the range')
  list.scrollTop = 2000
  list.dispatchEvent({ type: 'scroll' })
  list.scrollTop = 4000
  list.dispatchEvent({ type: 'scroll' })
  await tick()
  assert.deepEqual(log.ranges, [[0, 30]], 'at most one report per frame')
  env.frame()
  await tick()
  assert.deepEqual(log.ranges, [[0, 30], [190, 230]])
  list.dispose()
  assert.equal(env.count.listeners, 0)
})

test('virtual list: a focused placeholder keeps focus when its page arrives', async () => {
  const env = page(), loaded = new Map, log = []
  let active = 3
  const list = virtualList({
    label: 'Sample sites', role: 'listbox', rowHeight: 20, count: 100000, active, onActiveChange: i => list.update({ active: active = i }),
    rowKey: i => loaded.get(i)?.id ?? 'wait-' + i, renderRow: i => (log.push(i), loaded.get(i)?.text ?? 'Loading'), rowState: i => ({ label: loaded.get(i)?.text }),
  })
  env.document.body.append(list)
  env.resize([list, 600])
  await tick()
  const row = i => list.firstElementChild.children.find(item => item.dataset.index === String(i)), waiting = row(3)
  waiting.focus()
  for (let i = 0; i < 50; i++) loaded.set(i, { id: 'site-' + i, text: 'Sample site ' + (i + 1) })
  const called = log.length
  list.refresh(0, 49)
  // Chrome reports focus as lost, to nothing, when the focused element is taken out.
  waiting.dispatchEvent({ type: 'focusout', relatedTarget: null })
  await tick()
  assert.equal(log.length - called, 46, 'the shown rows of the page are rendered again')
  assert.notEqual(row(3), waiting, 'the row with its real key is a new element')
  assert.equal(row(3).textContent, 'Sample site 4')
  assert.equal(env.document.activeElement, row(3), 'and focus is on it')
  const event = { type: 'keydown', key: 'ArrowDown', timeStamp: 1e7, preventDefault() {} }
  env.document.activeElement.dispatchEvent(event)
  await tick()
  assert.deepEqual([active, env.document.activeElement], [4, row(4)], 'so the keyboard goes on')
  // focus that the user moved elsewhere is not taken back
  const other = env.document.createElement('input')
  env.document.body.append(other)
  other.focus()
  loaded.set(4, { id: 'site-4b', text: 'Renamed' })
  list.refresh(4)
  await tick()
  assert.equal(env.document.activeElement, other)
  // nor is focus that left for nothing, as after a press where nothing takes focus
  row(5).focus()
  env.document.activeElement = env.document.body
  row(5).dispatchEvent({ type: 'focusout', relatedTarget: null })
  list.scrollTop = 4000
  list.dispatchEvent({ type: 'scroll' })
  await tick()
  list.scrollTop = 4400
  list.dispatchEvent({ type: 'scroll' })
  await tick()
  assert.equal(env.document.activeElement, env.document.body)
  assert.equal(row(5), undefined, 'and its row is no longer kept')
  list.dispose()
})

test('virtual list: a range without an earlier click starts at the row that was active and stays there', async () => {
  const env = page(), intents = [], v = host(env, { active: 4, onSelectRows: intent => intents.push(intent) }), { list } = v
  env.resize([list, 600])
  await tick()
  v.rows()[4].focus()
  const down = async () => { env.document.activeElement.dispatchEvent({ type: 'keydown', key: 'ArrowDown', shiftKey: true, timeStamp: (host.time += 1000), preventDefault() {} }); await tick() }
  await down()
  await down()
  await down()
  assert.deepEqual(intents.splice(0), [{ kind: 'extend', from: 4, to: 5 }, { kind: 'extend', from: 4, to: 6 }, { kind: 'extend', from: 4, to: 7 }], 'Shift+Down three times selects four rows')
  // the row of the anchor is removed: the active row takes over, once
  v.data.splice(4, 1)
  list.splice(4, 1, 0)
  env.frame()
  await tick()
  await down()
  await down()
  assert.deepEqual(intents.splice(0), [{ kind: 'extend', from: 6, to: 7 }, { kind: 'extend', from: 6, to: 8 }])
  list.dispose()
})

test('virtual list: a control made of a span with a tabindex, and a label, keep their clicks', async () => {
  const env = page(), log = { active: [], selected: [], pressed: 0 }
  const content = i => {
    const box = document.createElement('span'), pin = document.createElement('span'), icon = document.createElement('svg'), name = document.createElement('label'), text = document.createElement('span')
    pin.setAttribute('role', 'button')
    pin.setAttribute('tabindex', '-1')
    pin.addEventListener('click', () => log.pressed++)
    pin.append(icon)
    text.append('Sample chat ' + i)
    box.append(pin, name, text)
    return box
  }
  const list = virtualList({ label: 'Chats', role: 'tree', count: 100, rowKey: i => 'c' + i, rowHeight: 20, renderRow: content, active: 0, onActiveChange: i => log.active.push(i), onSelect: i => log.selected.push(i) })
  env.document.body.append(list)
  env.resize([list, 400])
  await tick()
  const [pin, name, text] = list.firstElementChild.children[3].firstChild.children
  pin.firstChild.dispatchEvent({ type: 'click' })
  name.dispatchEvent({ type: 'click' })
  assert.deepEqual(log, { active: [], selected: [], pressed: 1 }, 'neither selects nor moves the active row')
  text.dispatchEvent({ type: 'click' })
  assert.deepEqual(log, { active: [3], selected: [3], pressed: 1 }, 'the text beside them does')
  list.dispose()
})

test('virtual list: a typed letter looks at 10,000 rows, not at all of them', async () => {
  const env = page()
  let active = 0, asked = 0
  const label = i => i === 9000 ? 'Quince' : i === 40000 ? 'Zucchini' : 'Sample row ' + i
  const list = virtualList({ label: 'Sample rows', role: 'listbox', count: 3e6, rowKey: i => 'k' + i, rowHeight: 20, renderRow: label, rowState: i => (asked++, { label: label(i) }), active, onActiveChange: i => list.update({ active: active = i }) })
  env.document.body.append(list)
  env.resize([list, 600])
  await tick()
  await tick()
  const type = async (letter, timeStamp) => { asked = 0; list.firstElementChild.querySelector(`[data-index="${active}"]`).dispatchEvent({ type: 'keydown', key: letter, timeStamp, preventDefault() {} }); const calls = asked; await tick(); return calls }
  assert.ok(await type('z', 1e5) <= 10001, 'no more than 10,000 rows are asked for their label')
  assert.equal(active, 0, 'a row further away is not found')
  assert.ok(await type('q', 2e5) <= 10001)
  assert.equal(active, 9000, 'a row within them is')
  list.dispose()
})

test('virtual list: a refresh after a splice in the same frame reaches the row it names', async () => {
  const env = page(), v = host(env), { list, data } = v
  env.resize([list, 600])
  await tick()
  await v.scroll(2000)
  assert.deepEqual([v.indexes()[0], v.indexes().at(-1)], [85, 145])
  // ten rows arrive above, and the row that is now at 150 gets new text: it was shown before, at 140
  data.unshift(...Array.from({ length: 10 }, (_, i) => ({ id: 'n' + i, text: 'New row' })))
  list.splice(0, 0, 10)
  data[150].text = 'Renamed'
  list.refresh(150)
  env.frame()
  await tick()
  const row = v.rows().find(item => item.dataset.index === '150')
  assert.equal(row.id, list.rowId(150))
  assert.equal(row.textContent, 'Renamed')
  // rows leave at the end, and the host refreshes a range that reached past them
  await v.scroll(data.length * 20 - 600)
  data.length -= 5
  list.splice(data.length, 5, 0)
  list.refresh(data.length - 3, data.length + 4)
  env.frame()
  await tick()
  assert.equal(v.rows().at(-1).textContent, data.at(-1).text)
  list.dispose()
})

test('virtual list: Left in a tree passes over rows that are not loaded', async () => {
  const env = page()
  // row 0 is level 1, row 1 level 2, the rest level 3. Rows 100 to 899 are not loaded: rowState gives no level for them.
  const loaded = new Set(Array.from({ length: 1000 }, (_, i) => i).filter(i => i < 100 || i >= 900))
  let active = 950
  const list = virtualList({
    label: 'Chats', role: 'tree', count: 1000, rowHeight: 20, rowKey: i => 'k' + i, renderRow: i => 'Sample chat ' + i, active,
    rowState: i => loaded.has(i) ? { level: Math.min(i + 1, 3), ...(i < 2 ? { expanded: true } : {}) } : {},
    onActiveChange: i => list.update({ active: active = i }), onExpandedChange() {},
  })
  env.document.body.append(list)
  env.resize([list, 400])
  await tick()
  const left = async key => { const row = list.firstElementChild.children.find(item => item.dataset.index === String(active)); row.focus(); row.dispatchEvent({ type: 'keydown', key: key ?? 'ArrowLeft', timeStamp: (host.time += 1000), preventDefault() {} }); await tick() }
  await left()
  assert.equal(active, 1, 'the parent is the nearest row above with a known smaller level, 800 unloaded rows further up')
  await left('ArrowRight')
  assert.equal(active, 2, 'Right on an open branch goes to its first child')
  // no loaded row above has a smaller level: nothing moves
  loaded.delete(0)
  loaded.delete(1)
  list.update({ active: active = 950 })
  await tick()
  await left()
  assert.equal(active, 950)
  // an open branch whose first child is not loaded keeps the active row
  loaded.add(1)
  loaded.delete(2)
  list.update({ active: active = 1 })
  await tick()
  await left('ArrowRight')
  assert.equal(active, 1)
  list.dispose()
})

test('virtual list: the menu of a row is asked for on a button inside it, and the own menu stays where it is needed', async () => {
  for (const role of ['tree', 'list']) {
    const env = page(), menus = []
    const content = i => {
      const box = document.createElement('span'), fold = document.createElement('button'), icon = document.createElement('svg'), field = document.createElement('input'), link = document.createElement('a'), text = document.createElement('span'), taken = document.createElement('button')
      fold.append(icon)
      link.append('Open')
      text.append('Sample chat ' + i)
      taken.addEventListener('contextmenu', event => event.preventDefault())
      box.append(fold, field, link, text, taken)
      return box
    }
    const list = virtualList({ label: 'Chats', role, count: 100, rowKey: i => 'c' + i, rowHeight: 20, renderRow: content, ...(role === 'tree' ? { active: 0 } : {}), onMenu: (i, anchor) => menus.push([i, anchor]) })
    env.document.body.append(list)
    env.resize([list, 400])
    await tick()
    const row = list.firstElementChild.children[3], [fold, field, link, text, taken] = row.firstChild.children
    const send = (target, type, more = {}) => { const event = { type, timeStamp: (host.time += 2000), preventDefault() { event.defaultPrevented = true }, ...more }; target.dispatchEvent(event); return event }
    assert.ok(send(fold.firstChild, 'contextmenu', { clientX: 12, clientY: 70 }).defaultPrevented)
    assert.deepEqual(menus.splice(0), [[3, { x: 12, y: 70 }]], role + ': a right click on a button in a row asks for the menu of the row')
    assert.ok(send(fold, 'keydown', { key: 'F10', shiftKey: true }).defaultPrevented)
    send(fold, 'keydown', { key: 'ContextMenu' })
    assert.deepEqual(menus.splice(0), [[3, row], [3, row]], role + ': so do Shift+F10 and the menu key, anchored at the row')
    for (const [target, why] of [[field, 'a text field'], [link, 'a link'], [taken, 'a handler that prevented the event']]) {
      const click = send(target, 'contextmenu', { clientX: 1, clientY: 1 })
      assert.ok(target === taken || !click.defaultPrevented, why)
      if (target !== taken) assert.ok(!send(target, 'keydown', { key: 'F10', shiftKey: true }).defaultPrevented, why)
    }
    env.document.selection = { isCollapsed: false, anchorNode: text.firstChild, focusNode: text.firstChild }
    assert.ok(!send(text, 'contextmenu', { clientX: 1, clientY: 1 }).defaultPrevented, 'selected text in the row keeps the own menu, to copy it')
    assert.ok(send(list.firstElementChild.children[5], 'contextmenu', { clientX: 4, clientY: 5 }).defaultPrevented, 'another row does not')
    assert.deepEqual(menus.splice(0), [[5, { x: 4, y: 5 }]], role + ': nothing else asked for a menu')
    list.dispose()
  }
})

test('virtual list: a move key without Shift leaves one row selected, also where the active row cannot move', async () => {
  const env = page(), intents = [], v = host(env, { count: 30, active: 0, onSelectRows: intent => intents.push(intent) }), { list } = v
  env.resize([list, 600])
  await tick()
  v.rows()[0].focus()
  const key = async (name, more = {}) => { env.document.activeElement.dispatchEvent({ type: 'keydown', key: name, timeStamp: (host.time += 1000), preventDefault() {}, ...more }); await tick() }
  for (const name of ['Home', 'ArrowUp', 'PageUp']) await key(name)
  assert.deepEqual([intents.splice(0), v.log.active], [[{ kind: 'replace', index: 0 }, { kind: 'replace', index: 0 }, { kind: 'replace', index: 0 }], []], 'at the first row')
  await key('End')
  intents.length = 0
  for (const name of ['End', 'ArrowDown', 'PageDown']) await key(name)
  assert.deepEqual(intents.splice(0), [{ kind: 'replace', index: 29 }, { kind: 'replace', index: 29 }, { kind: 'replace', index: 29 }], 'at the last row')
  await key('ArrowDown', { shiftKey: true })
  assert.deepEqual(intents, [], 'with Shift there is nothing to extend')
  list.dispose()
})

test('virtual list: aria-multiselectable only with the roles that allow it', () => {
  page()
  const made = role => virtualList({ label: 'Sample rows', role, count: 3, rowKey: i => 'k' + i, rowHeight: 20, renderRow: i => 'Sample row', active: 0, onSelectRows() {} })
  assert.deepEqual(['listbox', 'tree', 'list', undefined].map(role => made(role).getAttribute('aria-multiselectable')), ['true', 'true', null, null])
})

test('virtual list: example 8 of ui-shell.md shows the newest line at its limit', async () => {
  const env = page(), limit = 50, lines = []
  let next = 0
  const log = virtualList({ label: 'Install log', count: 0, rowKey: index => String(lines[index]?.id ?? index), rowHeight: 20, overflow: 'scroll', renderRow: index => lines[index]?.text ?? '', followEnd: true })
  env.document.body.append(log)
  env.resize([log, 200])
  const add = text => {
    lines.push({ id: next++, text })
    if (lines.length > limit) {
      lines.shift()
      log.splice(0, 1, 0)
      log.splice(lines.length - 1, 0, 1)
    } else log.update({ count: lines.length })
  }
  for (let i = 0; i < 70; i++) { add('line ' + i); env.frame(); await tick() }
  const last = () => log.firstElementChild.children.at(-1)
  assert.deepEqual([last().textContent, last().getAttribute('aria-setsize'), log.firstElementChild.style.height, log._top], ['line 69', '50', '1000px', 800], 'the newest line is shown at the end, and the list has all its rows')
  // a reader who scrolled up stays on the same lines while the log goes on
  log.scrollTop = 400
  log.dispatchEvent({ type: 'scroll' })
  await tick()
  const read = log.firstElementChild.children.find(row => +row.style.transform.match(/-?[\d.]+/)[0] === 400).textContent
  for (let i = 70; i < 75; i++) { add('line ' + i); env.frame(); await tick() }
  assert.equal(log.firstElementChild.children.find(row => +row.style.transform.match(/-?[\d.]+/)[0] === log._top).textContent, read)
  assert.match(readFileSync(new URL('./ui-shell.md', import.meta.url), 'utf8'), /log\.splice\(0, 1, 0\)\n\s+log\.splice\(lines\.length - 1, 0, 1\)/, 'this is what the example says')
  log.dispose()
})

test('virtual list: millions of rows are reached through a scroll area of the height the engine allows', async () => {
  for (const tallest of [33554428, 16777214, 4194303]) {
    const env = page(), n = 2e6, v = host(env, { count: 0 }), { list } = v
    env.count.tallest = tallest
    v.data.length = 0
    list.update({ count: n, rowKey: i => 'r' + i, renderRow: i => 'Row ' + i, rowState: () => ({}) })
    env.resize([list, 600])
    await tick()
    await tick()
    const sizer = list.firstElementChild, limit = Math.floor(tallest / 2), far = n * 20 - 600, room = limit - 600
    const shownAt = i => top(v.rows().find(row => row.dataset.index === String(i))) - list._top
    const first = () => +v.rows().find(row => top(row) - list._top >= 0).dataset.index
    assert.equal(sizer.style.height, limit + 'px', 'the scroll area is half of what the engine was measured to allow')
    assert.equal(list.children.length, 1, 'the probe is gone')
    list.scrollToIndex(n - 1, 'end')
    await tick()
    assert.equal(list._top, room, 'the last row is at the end of the scroll area')
    assert.equal(shownAt(n - 1), 580)
    list.scrollToIndex(1e6, 'start')
    await tick()
    assert.equal(shownAt(1e6), 0)
    assert.ok(Math.abs(list._top / room - 1e6 * 20 / far) < .01, 'the scroll position is about where the row is in proportion')
    assert.ok(Number.isInteger(list._top), 'and a whole pixel, which no engine rounds')
    // the wheel moves the rows by what it scrolled
    const scroll = async (y, timeStamp) => { list.scrollTop = y; list.dispatchEvent({ type: 'scroll', timeStamp }); await tick() }
    list.dispatchEvent({ type: 'wheel', timeStamp: 5000 })
    await scroll(list._top + 120, 5010)
    assert.ok(Math.abs(shownAt(1e6 + 6)) < 1e-6, 'six rows further after 120 pixels')
    await scroll(list._top + 5000, 5020)
    assert.ok(Math.abs(shownAt(1e6 + 256)) < 1e-6, 'a long wheel step too')
    // a position the engine rounded is not taken for the scroll bar
    await scroll(list._top + .4, 9000)
    assert.ok(Math.abs(shownAt(1e6 + 256) + .4) < 1e-6, 'less than a pixel moves the rows by as much')
    // the scroll bar moves them in proportion
    await scroll(room / 4, 9100)
    assert.ok(Math.abs(first() - n / 4) < n * .01, 'a quarter of the way down the bar is about a quarter of the rows: ' + first())
    await scroll(0, 9200)
    assert.equal(shownAt(0), 0, 'the top of the bar is the first row')
    await scroll(room, 9300)
    assert.equal(shownAt(n - 1), 580, 'the end of the bar is the last row')
    // near both ends every row is reached pixel for pixel, also after the bar was used
    await scroll(room - 300, 9400)
    assert.ok(Math.abs(shownAt(n - 1) - 880) < 1e-6, '300 pixels before the end of the bar is 300 pixels before the last row')
    let seen = first()
    for (let i = 1; i <= 3; i++) { await scroll(room - 300 + i * 100, 9400 + i); assert.equal(first() - seen, 5, 'steps of 100 pixels are five rows'); seen = first() }
    await scroll(300, 9500)
    assert.ok(Math.abs(shownAt(15)) < 1e-6)
    // the wheel carries on where the scroll area ends before the rows do
    list.scrollToIndex(1e6, 'start')
    await tick()
    const before = list._top
    for (let i = 1; i * 50000 < room - before + 50000; i++) { list.dispatchEvent({ type: 'wheel', timeStamp: 2e4 + i }); await scroll(Math.min(room, list._top + 50000), 2e4 + i) }
    assert.ok(first() < n - 1000 && list._top < room - 1000, 'at the end of the scroll area the rows are not at their end, and there is room again: ' + first())
    assert.ok(Math.abs(first() - 1e6 - (room - before) / 20) < 2600, 'and the rows moved by what was scrolled: ' + first())
    list.dispose()
  }
})

test('virtual list: a list under a million pixels is never measured', async () => {
  const env = page(), v = host(env), { list } = v
  env.count.tallest = 1000
  env.resize([list, 600])
  await tick()
  list.scrollToIndex(9999)
  await tick()
  assert.equal(list.firstElementChild.style.height, '200000px')
  assert.equal(v.indexes().at(-1), 9999)
})

test('React: the same definition renders on the server and matches the DOM form', { skip: deps ? false : 'React 19 not found: set UI_DEPS to a node_modules folder with react and react-dom' }, async () => {
  const temp = mkdtempSync(join(tmpdir(), 'remixxx-shell-'))
  try {
    symlinkSync(deps, join(temp, 'node_modules'), 'dir')
    cpSync(new URL('./ui/lib/', import.meta.url), join(temp, 'lib'), { recursive: true })
    const need = createRequire(join(temp, 'package.json')), React = need('react'), { renderToStaticMarkup, renderToString } = need('react-dom/server')
    const core = await import(pathToFileURL(join(temp, 'lib/core.js'))), shell = await import(pathToFileURL(join(temp, 'lib/react-shell.js')))
    page()
    const props = { text: 'Inbox', glyph: 'message', selected: true, onPress() {} }
    assert.equal(renderToStaticMarkup(React.createElement(core.react(Row, React), props)), dom(Row)(props).outerHTML, 'one definition, the same markup in both forms')
    const data = Array.from({ length: 500 }, (_, i) => 'Sample row ' + (i + 1))
    const options = { label: 'Sample rows', role: 'listbox', count: data.length, rowKey: i => 'k' + i, rowHeight: 20, initialRows: 12, renderRow: i => data[i], rowState: i => ({ selected: i === 2 }), active: 0, onActiveChange() {} }
    delete globalThis.document
    const strict = renderToString(React.createElement(React.StrictMode, null, React.createElement(shell.VirtualList, { ...options, id: 'results', className: 'mine' })))
    assert.equal((strict.match(/role="option"/g) ?? []).length, 12, 'the server renders initialRows rows, without a document')
    assert.match(strict, /^<div id="results" class="ui-virtual-list mine" role="listbox" aria-label="Sample rows" tabindex="-1" data-overflow="clip" style="--ui-virtual-row:20px">/)
    const server = renderToStaticMarkup(React.createElement(shell.VirtualList, options))
    page()
    const list = virtualList(options), plain = text => text.replace(/id="[^"]*-(k\d+)"/g, 'id="$1"')
    assert.equal(plain(server), plain(list.outerHTML), 'the React form and the DOM form of the list give the same markup')
    assert.equal(shell.VirtualList.length, 1)
    assert.match(readFileSync(new URL('./ui/lib/react-shell.js', import.meta.url), 'utf8'), /^"use client"/)
  } finally {
    rmSync(temp, { recursive: true, force: true })
    delete globalThis.document
  }
})

test('the entries exist and import nothing but each other', () => {
  const pkg = JSON.parse(readFileSync(new URL('./ui/lib/package.json', import.meta.url), 'utf8'))
  assert.deepEqual(pkg.exports['./virtual-list'], { types: './virtual-list.d.ts', default: './virtual-list.js' })
  assert.deepEqual(pkg.exports['./react-shell'], { types: './react-shell.d.ts', default: './react-shell.js' })
  assert.deepEqual(pkg.exports['./core'], { types: './core.d.ts', default: './core.js' })
  assert.equal(pkg.exports['./virtual-list.css'], './virtual-list.css')
  const imports = file => [...readFileSync(new URL('./ui/lib/' + file, import.meta.url), 'utf8').matchAll(/from\s+["']([^"']+)["']/g)].map(match => match[1])
  assert.deepEqual(imports('core.js'), [])
  assert.deepEqual(imports('virtual-list.js'), ['./core.js'])
  const shell = imports('react-shell.js')
  assert.ok(['./core.js', './thread.js', './virtual-list.js', 'react'].every(name => shell.includes(name)) && shell.every(name => name === 'react' || /^\.\/[\w-]+\.js$/.test(name)), 'react-shell.js imports React and files of this folder only: ' + shell)
  assert.deepEqual(imports('progress-button.js'), ['./core.js'])
  assert.deepEqual(imports('nav.js'), ['./core.js'])
  assert.equal(typeof h, 'function')
  assert.equal(typeof definition.view, 'function')
})

test('a bundle with one React component holds only that one: nothing is read from an object while a module loads', () => {
  const lib = new URL('./ui/lib/', import.meta.url)
  for (const file of readdirSync(lib).filter(name => /^react.*\.js$/.test(name))) for (const [line, call] of readFileSync(new URL(file, lib), 'utf8').matchAll(/^export const \w+ = (.*)$/gm)) {
    if (!/\breact\(/.test(call)) continue
    assert.match(call, /^\/\* @__PURE__ \*\/ /, file + ': ' + line)
    // The body of a function runs later. Before that a read such as thread.view keeps its whole module.
    assert.doesNotMatch(call.replace(/=> [\w.]+\([^)]*\)/g, '=> 0'), /\w\.\w/, file + ': ' + line)
  }
})

test('virtual list: measured heights go with their rows through a new order, so the first row in view stays', async () => {
  const env = page(), v = host(env, { measured: true, rowHeight: 20, count: 400, active: 12 }), { list, data } = v
  env.resize([list, 400])
  await tick()
  // Rows of three heights, none of them the estimate: 64, 44 and 28.
  const high = id => [64, 44, 28][+id.slice(1) % 3], keyOf = row => row.id.slice(row.id.lastIndexOf('-') + 1)
  const measuredOnce = new Set()
  const measure = async () => { env.resize(...v.rows().map(row => (measuredOnce.add(data[+row.dataset.index].id), [row, high(data[+row.dataset.index].id)]))); await tick() }
  await measure()
  await v.scroll(64 + 44 + 28 + 64 + 10)
  await measure()
  const first = v.rows().find(row => top(row) <= list._top && top(row) + high(data[+row.dataset.index].id) > list._top)
  assert.equal(first.dataset.index, '4', 'row 4 is the first in view, 10 px of it scrolled past')
  const key = data[4].id, past = list._top - top(first)
  assert.equal(past, 10)
  // A new list: the first two rows are gone to the end, so every row moves up by two, to indexes that held other heights.
  data.push(...data.splice(0, 2))
  const where = new Map(data.map((item, i) => [item.id, i]))
  list.moved(name => where.get(name) ?? -1)
  await tick()
  const now = v.rows().find(row => +row.dataset.index === where.get(key))
  assert.equal(where.get(key), 2)
  assert.equal(list._top - top(now), past, 'the same row is first in view, with the part that was scrolled past')
  assert.equal(top(now), 28 + 64, 'above it stand two rows with the heights they were measured with: not the estimate, not those of the rows that stood there')
  assert.deepEqual(v.log.active.at(-1), where.get('k12'), 'the chosen row is reported where it went')
  // The rows that went to the end keep their heights there.
  assert.equal(list.firstElementChild.style.height, (data.reduce((sum, item) => sum + (measuredOnce.has(item.id) ? high(item.id) : 20), 0)) + 'px')
})
