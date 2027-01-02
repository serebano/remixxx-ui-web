// The controls of react.js: markup on the server, and one element for as long as a control stands: node --test site/ui-react-controls.test.mjs
// jsdom, React 19 and react-dom come from UI_DEPS or node_modules. Without them these tests are skipped with a note.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { edited, unbuilt } from './ui-checks/react-src/built.mjs'

const here = fileURLToPath(new URL('.', import.meta.url))
const deps = [process.env.UI_DEPS, join(here, 'node_modules'), resolve(here, '../node_modules')]
  .find(dir => dir && ['jsdom', 'react', 'react-dom'].every(name => existsSync(join(dir, name, 'package.json'))))
const skip = deps ? false : 'jsdom and React 19 not found: set UI_DEPS to a node_modules folder with jsdom, react and react-dom'
let w, doc, React, createRoot, hydrateRoot, server, ui, R, S
const observers = new Set
if (deps) {
  const temp = mkdtempSync(join(tmpdir(), 'remixxx-react-controls-'))
  symlinkSync(deps, join(temp, 'node_modules'), 'dir')
  cpSync(new URL('./ui/lib/', import.meta.url), join(temp, 'lib'), { recursive: true })
  const need = createRequire(join(temp, 'package.json'))
  w = new (need('jsdom').JSDOM)('<!doctype html><html lang="en"><body class="rx2"></body></html>', { pretendToBeVisual: true }).window
  doc = w.document
  w.ResizeObserver = class { constructor(run) { this.run = run; observers.add(this) } observe() {} unobserve() {} disconnect() { observers.delete(this) } }
  // jsdom has no popovers. These few calls are what the list of a select uses.
  const matches = w.Element.prototype.matches
  Object.assign(w.HTMLElement.prototype, {
    showPopover() { this._shown = true }, scrollIntoView() {},
    hidePopover() { this._shown = false; this.dispatchEvent(Object.assign(new w.Event('beforetoggle'), { newState: 'closed' })) },
  })
  w.Element.prototype.matches = function (selector) { return selector === ':popover-open' ? !!this._shown && this.isConnected : matches.call(this, selector) }
  Object.assign(globalThis, { window: w, document: doc, Option: w.Option, Event: w.Event, AbortController: w.AbortController, AbortSignal: w.AbortSignal, Node: w.Node, Element: w.Element, HTMLElement: w.HTMLElement, ResizeObserver: w.ResizeObserver, getComputedStyle: w.getComputedStyle.bind(w), CSS: { supports: () => true }, IS_REACT_ACT_ENVIRONMENT: true })
  React = need('react'); ({ createRoot, hydrateRoot } = need('react-dom/client')); server = need('react-dom/server')
  ui = { ...await import(pathToFileURL(join(temp, 'lib/index.js')).href), ...await import(pathToFileURL(join(temp, 'lib/components.js')).href) }
  R = await import(pathToFileURL(join(temp, 'lib/react.js')).href)
  S = await import(pathToFileURL(join(temp, 'lib/react-shell.js')).href)
  test.after(() => { rmSync(temp, { recursive: true, force: true }); w.close() })
}
const h = (...args) => React.createElement(...args), act = fn => React.act(async () => fn()), no = () => {}
const html = (name, props) => server.renderToString(h(R[name], props))
async function mount(element) {
  const host = doc.body.appendChild(doc.createElement('div')), root = createRoot(host)
  await act(() => root.render(element))
  return { host, $: selector => host.querySelector(selector), render: next => act(() => root.render(next)), leave: async () => { await act(() => root.unmount()); host.remove() } }
}

test('the shipped React files are what their source gives: change ui-checks/react-src and run its build.mjs', () => {
  assert.deepEqual(edited(), [], 'changed by hand since the last build')
  assert.deepEqual(unbuilt(), [], 'changed without a build')
  // A source that was never built is noticed: one more export, one file more.
  const copy = mkdtempSync(join(tmpdir(), 'remixxx-react-src-'))
  try {
    cpSync(new URL('./ui-checks/react-src/', import.meta.url), copy, { recursive: true })
    const dir = pathToFileURL(copy + '/')
    assert.deepEqual(unbuilt(dir), [])
    appendFileSync(join(copy, 'react.tsx'), 'export const More = 1;\n'); appendFileSync(join(copy, 'more.d.ts'), 'export {}\n')
    assert.deepEqual(unbuilt(dir).sort(), ['more.d.ts', 'react.tsx'])
  } finally { rmSync(copy, { recursive: true, force: true }) }
})

test('Field needs no className, Check can be disabled, and a bar with a value has a name', { skip }, async () => {
  const { host, $, leave } = await mount([
    h(R.Field, { key: 1, label: 'Name', value: '', placeholder: '', onChange: no }), h(R.Field, { key: 2, label: 'Code', value: '', placeholder: '', onChange: no, className: 'mine' }),
    h(R.Check, { key: 3, label: 'Keep', checked: true, onChange: no, disabled: true }), h(R.Check, { key: 4, label: 'Send', checked: false, onChange: no }),
  ])
  assert.deepEqual([...host.querySelectorAll('.r-field')].map(el => el.className), ['r-field', 'r-field mine'])
  assert.deepEqual([$('[aria-label=Keep]').disabled, $('[aria-label=Keep]').checked, $('[aria-label=Send]').disabled], [true, true, false])
  assert.match(html('Progress', { value: 30, label: 'Download' }), /<progress[^>]*aria-label="Download"/)
  assert.match(html('Progress', { value: 30 }), /<progress[^>]*aria-label="Progress"/)
  await leave()
})

test('an icon of React is the element icon() makes: its line is an attribute that reads the token, so every rule of a host wins', { skip }, () => {
  // icon() writes the ends of the line as attributes, React as a style. The width is what a host sets, and it is an attribute in both.
  const host = doc.createElement('div'), attributes = svg => [...svg.attributes].flatMap(a => a.name === 'style' ? a.value.split(';').filter(Boolean).map(part => part.replace(/:\s*/, '=').trim()) : a.name + '=' + a.value).sort()
  host.innerHTML = html('Icon', { name: 'check', size: 16 })
  assert.deepEqual(attributes(host.querySelector('svg')), attributes(ui.icon('check', 16)))
  // The arrow of a select and the glyph of a tab are drawn by the same function. The spinner is the mark, not an icon.
  const drawn = html('Spinner', { label: 'L' }) + html('Select', { label: 'L', items: items(two), value: 'a', onChange: no }) + html('PageTabs', { ...choice, options: [{ ...two[0], glyph: 'chat' }] })
  const icons = drawn.match(/<svg viewBox=[^>]*>/g)
  assert.ok(/class="ui-mark ui-spin/.test(drawn) && icons.length === 3 && icons.every(svg => svg.includes('stroke-width="var(--ui-icon-stroke, 1.5)"') && !/style="[^"]*stroke-width/.test(svg)), icons.join())
})

test('a log has its lines on the server', { skip }, () => {
  const lines = Array.from({ length: 200 }, (_, i) => ({ id: 'l' + i, text: 'line ' + i })), draw = n => server.renderToString(h(S.LogList, { label: 'Log', lines: lines.slice(0, n) }))
  assert.equal(draw(20).match(/class="ui-log-row"/g).length, 20)
  assert.equal(draw(200).match(/class="ui-log-row"/g).length, 30)
})

// ---- One element, on the server and through every change ----
const two = [{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }], renamed = [{ id: 'a', label: 'Alpha 2' }, two[1]], three = [...two, { id: 'c', label: 'Gamma' }]
const items = options => options.map(o => ({ value: o.id, label: o.label }))
const choice = { label: 'L', options: two, value: 'a', onChange: no }, text = { label: 'L', value: 'typed', placeholder: 'p', onChange: no }
const columns = [{ id: 'n', header: 'Name', cell: row => row.n, sortable: true }]
const tableProps = { rows: [{ n: 'x' }], columns, rowId: row => row.n, label: 'L', noun: 'rows', total: 30, page: 2, totalPages: 3, onPageChange: no, empty: '', onSortChange: no, sort: { id: 'n', dir: 'asc' } }
// Name, the element that must stay, props, what the server draws, and the changes one by one.
const controls = [
  ['Spinner', '[role=status]', { label: 'L' }, /role="status".*<svg.*<\/svg><\/span>L</, { label: 'M' }],
  ['Toggle', 'input', { label: 'L', checked: true, onChange: no }, /<input[^>]*role="switch"[^>]*checked=""/, { checked: false }, { label: 'M' }],
  ['Check', 'input', { label: 'L', checked: true, onChange: no }, /<input[^>]*type="checkbox"[^>]*checked=""/, { checked: false }, { label: 'M' }, { disabled: false }],
  ['Field', 'input', text, /<input[^>]*value="typed"/, { value: 'other' }, { placeholder: 'z' }, { label: 'M' }, { className: 'mine' }, { onSubmit: no }],
  ['Search', 'input', text, /<input[^>]*type="search"[^>]*value="typed"/, { value: 'other' }, { placeholder: 'z' }, { label: 'M' }],
  ['FilterSearch', 'input', { ...text, onCommit: no }, /<input[^>]*type="search"[^>]*value="typed"/, { value: 'other' }, { placeholder: 'z' }, { label: 'M' }],
  ['Select', 'select', { label: 'L', items: items(two), value: 'b', onChange: no }, /<option value="a">Alpha<\/option><option value="b" selected="">Beta/, { value: 'a' }, { items: items(two) }, { items: items(renamed) }, { items: items(three) }, { label: 'M' }, { align: 'end' }, { fit: true }],
  ['FilterSelect', 'select', { ...choice, value: 'b' }, /<option value="a">Alpha<\/option><option value="b" selected="">Beta/, { value: 'a' }, { options: renamed }, { options: three }, { label: 'M' }, { all: 'All' }, { align: 'end' }, { fit: true }],
  ['PageTabs', 'button', choice, /aria-pressed="true"[^>]*>Alpha.*aria-pressed="false"[^>]*>Beta.*<select/, { options: renamed }, { options: three }, { label: 'M' }, { look: 'pills' }, { panel: 'p' }],
  ['PageTabs', 'select', choice, /<option value="a" selected="">/, { value: 'b' }, { options: renamed }, { options: three }, { label: 'M' }],
  ['Segments', 'button', choice, /aria-pressed="true"[^>]*>Alpha.*aria-pressed="false"[^>]*>Beta/, { value: 'b' }, { options: renamed }, { options: three }, { label: 'M' }],
  ['Meter', 'meter', { label: 'L', value: 3 }, /<meter[^>]*value="3"/, { value: 4 }, { label: 'M' }, { color: 'red' }],
  ['Progress', 'progress', { label: 'L', percent: 3 }, /L<\/strong>.*3%.*<progress[^>]*value="3"/, { percent: 4 }, { label: 'M' }, { hint: 'h' }],
  ['Distribution', '[role=img]', { label: 'L', segments: [{ value: 1, color: 'red', description: 'one' }] }, /aria-label="L, one".*title="one"/, { segments: [{ value: 2, color: 'red', description: 'two' }] }, { height: 4 }, { label: 'M' }],
  ['Trend', 'svg', { label: 'L', values: [1, 2] }, /<svg[^>]*aria-label="L".*<desc>1, 2<\/desc><polyline[^>]*points="2,29 118,3"/, { values: [1, 3, 2] }, { label: 'M' }],
  ['TrendBars', 'svg', { label: 'L', values: [1, 2] }, /<rect[^>]*height="15".*<rect[^>]*height="30"/, { values: [1, 3, 2] }, { label: 'M' }],
  ['DataTable', '[aria-label="Next page"]', tableProps, /<option value="n:asc" selected="">.*Previous page.*aria-current="page"/s, { rows: [{ n: 'y' }] }, { total: 60, totalPages: 6 }, { page: 1 }],
]

for (const [name, selector, props, markup, ...changes] of controls) {
  test(name + ' ' + selector + ': drawn on the server, then one element with its focus and its text', { skip }, async () => {
    const sent = html(name, props)
    assert.match(sent, markup)
    for (const change of changes) {
      const { host, $, render, leave } = await mount(h(R[name], props)), said = Object.keys(change).join()
      const before = $(selector), focuses = before.matches('input, select, button')
      if (focuses) { await act(() => before.focus()); assert.ok(doc.activeElement === before) }
      if (before.matches('input:not([type=checkbox])')) before.setSelectionRange(2, 3)
      await render(h(R[name], { ...props, ...change }))
      assert.ok($(selector) === before, said + ': another element')
      if (focuses) assert.ok(doc.activeElement === before, said + ': the focus left')
      if (before.matches('input:not([type=checkbox])')) assert.deepEqual([before.value, change.value ? 2 : before.selectionStart], [change.value ?? 'typed', 2], said)
      // What a change gives is what a fresh element would have.
      const fresh = await mount(h(R[name], { ...props, ...change }))
      assert.equal(drawn(host), drawn(fresh.host), said)
      await fresh.leave(); await leave()
    }
    // The server's elements are taken over as they are.
    const host = doc.body.appendChild(doc.createElement('div')), wrong = []
    host.innerHTML = sent
    const before = host.querySelector(selector); let root
    await act(() => { root = hydrateRoot(host, h(R[name], props), { onRecoverableError: error => wrong.push(error.message) }) })
    assert.ok(host.querySelector(selector) === before); assert.deepEqual(wrong, [])
    await act(() => root.unmount()); host.remove()
  })
}

// An element as text: attributes in order of name, without the counters in IDs, and an icon by its path alone.
function drawn(node) {
  if (node.nodeType === 3) return node.data
  const name = node.localName, skipped = ['style', 'value', 'checked', 'selected', 'disabled', 'aria-controls']
  if (name === 'svg' && node.querySelector('path')) return '<' + node.querySelector('path').getAttribute('d') + (node.classList.length ? ' ' + node.classList : '') + '>'
  const attributes = [...node.attributes].filter(a => !skipped.includes(a.name) && !(a.name === 'class' && !a.value.trim()) && !(name === 'button' && a.name === 'tabindex' && a.value === '0')).map(a => a.name + '=' + (a.name === 'id' ? '' : a.value.trim())).sort()
  // The list of a select gets its name when it opens.
  if (node.getAttribute('role') === 'listbox') return '<list>'
  const state = ['value', 'checked', 'disabled', 'selected'].filter(key => key in node && name !== 'button').map(key => node[key])
  const style = Array.from(node.style).filter(key => !key.includes('anchor')).sort().map(key => key + ':' + node.style.getPropertyValue(key))
  return `<${[name, ...attributes, ...state, ...style].join(' ')}>${[...node.childNodes].map(drawn).join('')}</${name}>`
}

test('the React controls have the markup of the plain ones', { skip }, async () => {
  const pages = items(two), pair = (react, plain, own = '.rd-inline-host > *, .rd-control-host > *') => [react, plain, own]
  const trend = kind => { const el = ui.sparkline('L', [1, 4, 2], kind); el.style.width = '100%'; el.style.height = (kind === 'bars' ? 20 : 32) + 'px'; el.setAttribute('preserveAspectRatio', 'none'); return el }
  const meter = ui.stackedMeter('L', [{ value: 1, color: 'red', description: 'one' }, { value: 3, color: 'blue', description: 'two' }]); meter.style.height = '16px'
  const marked = (el, ...classes) => { el.classList.add(...classes); return el }
  const roving = bar => { [...bar.children].forEach((button, i) => { button.tabIndex = i ? -1 : 0 }); return bar }
  for (const [react, plain, own] of [
    pair(h(R.Toggle, { label: 'L', checked: true, onChange: no }), ui.toggle('L', true)),
    pair(h(R.Check, { label: 'L', checked: true, onChange: no }), ui.checkbox('L', true)),
    pair(h(R.Field, { ...text }), ui.field('L', { value: 'typed', placeholder: 'p' })),
    pair(h(R.Field, { ...text, onSubmit: no }), ui.field('L', { value: 'typed', placeholder: 'p', search: true })),
    pair(h(R.Search, text), marked(ui.searchField('L', { value: 'typed', placeholder: 'p' }), 'rd-search'), '.r-search'),
    pair(h(R.Search, { ...text, className: 'mine', glyph: false }), marked(ui.searchField('L', { value: 'typed', placeholder: 'p', glyph: false }), 'rd-search', 'mine'), '.r-search'),
    pair(h(R.FilterSearch, { ...text, onCommit: no }), marked(ui.searchField('L', { value: 'typed', placeholder: 'p' }), 'rd-filter-search', 'rd-control-host'), '.r-search'),
    pair(h(R.Select, { label: 'L', items: pages, value: 'b', onChange: no, fit: true, align: 'end' }), ui.select('L', pages, 'b', null, { fit: true, align: 'end' })),
    pair(h(R.FilterSelect, { ...choice, value: 'b' }), ui.select('L', pages, 'b')),
    pair(h(R.PageTabs, choice), ui.pageTabs('L', pages, 'a')),
    pair(h(R.PageTabs, { ...choice, look: 'pills', panel: 'p' }), ui.pageTabs('L', pages, 'a', null, { look: 'pills', panel: 'p' })),
    // A count that is still to come holds its room in both forms, and one that is there has the same room.
    pair(h(R.PageTabs, { ...choice, countDigits: 3, options: [{ id: 'a', label: 'Alpha', count: null }, { id: 'b', label: 'Beta', count: 12 }] }), ui.pageTabs('L', [{ value: 'a', label: 'Alpha', count: null }, { value: 'b', label: 'Beta', count: 12 }], 'a', null, { countDigits: 3 })),
    pair(h(R.Segments, choice), roving(ui.segmented('L', pages, 'a'))),
    pair(h(R.Meter, { label: 'L', value: 3 }), ui.meterBar('L', 3)),
    pair(h(R.Progress, { label: 'L', percent: 120, hint: 'h' }), ui.progressRow('L', 120, 'h')),
    pair(h(R.Distribution, { label: 'L', segments: [{ value: 1, color: 'red', description: 'one' }, { value: NaN, color: 'red', description: 'none' }, { value: 3, color: 'blue', description: 'two' }] }), meter),
    pair(h(R.Trend, { label: 'L', values: [1, 4, 2] }), trend('line')),
    pair(h(R.TrendBars, { label: 'L', values: [1, 4, 2] }), trend('bars')),
  ]) {
    doc.body.append(plain)
    const { $, leave } = await mount(react)
    assert.equal(drawn($(own)), drawn(plain))
    plain.dispose?.(); plain.remove(); await leave()
  }
})

// ---- What a press, a key and a typed letter do ----
const press = (el, key, more) => act(() => el.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more })))
const click = el => act(() => el.click())
const type = (input, value) => act(() => { input.value = value; input.dispatchEvent(new w.Event('input', { bubbles: true })) })
const wait = ms => act(() => new Promise(done => setTimeout(done, ms)))
const state = (host, attribute = 'aria-pressed') => [...host.querySelectorAll('.r-segments > button')].map(b => (b.getAttribute(attribute) === 'true' ? '*' : '') + (b.tabIndex ? '' : '!') + b.textContent).join(' ')

test('a press on Segments and PageTabs shows at once, and the host has the last word', { skip }, async () => {
  const before = observers.size
  for (const name of ['Segments', 'PageTabs']) {
    const seen = [], props = { label: 'L', options: three, value: 'a', onChange: v => seen.push(v) }
    const { host, $, render, leave } = await mount(h(R[name], props)), [a, b, c] = host.querySelectorAll('button')
    assert.equal(state(host), '*!Alpha Beta Gamma')
    await click(b)
    assert.deepEqual([state(host), seen], ['Alpha *!Beta Gamma', ['b']], name)
    // A host that says no gives its value with new options, one that says yes gives the new value.
    await render(h(R[name], { ...props, options: [...three] })); assert.equal(state(host), '*!Alpha Beta Gamma')
    await click(b); await render(h(R[name], { ...props, value: 'b' })); await render(h(R[name], props)); assert.equal(state(host), '*!Alpha Beta Gamma')
    // Arrow keys, both ends, a key with a modifier, and right to left.
    await act(() => a.focus()); await press(a, 'ArrowLeft'); assert.deepEqual([state(host), doc.activeElement === c], ['Alpha Beta *!Gamma', true])
    await press(c, 'Home'); await press(a, 'End', { metaKey: true }); assert.deepEqual([state(host), doc.activeElement === a], ['*!Alpha Beta Gamma', true])
    host.dir = 'rtl'; await press(a, 'ArrowLeft'); assert.ok(doc.activeElement === b)
    // The button with the focus leaves: the focus stays in the bar.
    await render(h(R[name], { ...props, options: [three[0], three[2]], value: 'c' })); assert.ok(doc.activeElement === c && b !== c)
    assert.equal(name === 'PageTabs' ? $('select').value : 'c', 'c')
    await leave()
  }
  assert.equal(observers.size, before)
})

test('PageTabs: a press on the shown page says nothing, a new page takes the focus along, and the select stands for a bar without room', { skip }, async () => {
  const seen = [], props = { label: 'L', options: two, value: 'a', onChange: v => seen.push(v), panel: 'p' }
  const { host, $, render, leave } = await mount(h(R.PageTabs, props)), [a, b] = host.querySelectorAll('button'), root = $('.rd-page-tabs')
  await click(a); assert.deepEqual([seen, state(host, 'aria-selected')], [[], '*!Alpha Beta'])
  await act(() => a.focus()); await render(h(R.PageTabs, { ...props, value: 'b' })); assert.ok(doc.activeElement === b)
  const widths = (bar, box) => { $('.r-segments').getBoundingClientRect = () => ({ width: bar }); root.getBoundingClientRect = () => ({ width: box }); return act(() => { for (const o of observers) o.run() }) }
  await widths(300, 200); assert.ok(root.hasAttribute('data-menu') && doc.activeElement === $('select'))
  await render(h(R.PageTabs, { ...props, value: 'b', label: 'M' })); assert.ok(root.hasAttribute('data-menu') && doc.activeElement === $('select'))
  await press($('select'), 'ArrowDown'); await press($('[role=listbox]'), 'Home'); await press($('[role=listbox]'), 'Enter')
  assert.deepEqual([seen, state(host, 'aria-selected')], [['a'], '*!Alpha Beta'])
  await widths(100, 200); assert.ok(!root.hasAttribute('data-menu') && doc.activeElement === a)
  await leave()
})

test('Loading is the sign of a page or an area: the mark at 32 px in the middle, its label spoken, equal to the plain one', { skip }, () => {
  const box = doc.createElement('div'); box.innerHTML = server.renderToString(h('p', null, h(R.Loading, { label: 'Loading sites' })))
  const [mine, plain] = [box.querySelector('[role=status]'), ui.loading('Loading sites')]
  assert.ok(!box.querySelector('div'))
  assert.deepEqual([mine.className, mine.textContent, mine.querySelector('svg').getAttribute('width'), mine.lastChild.className], ['rk-loading', 'Loading sites', '32', 'rd-said'])
  assert.deepEqual([plain.className, plain.textContent, plain.querySelector('svg').getAttribute('width'), plain.lastChild.className, plain.getAttribute('role')], ['rk-loading', 'Loading sites', '32', 'rd-said', 'status'])
  assert.equal(box.querySelector('[role=status]').querySelector('svg').getAttribute('width'), '32')
  assert.match(readFileSync(new URL('./ui/lib/blocks.css', import.meta.url), 'utf8'), /\.rk-loading \{ display: grid; place-items: center;[^}]*inline-size: 100%; block-size: 100%/)
})
test('the spinner is the plain one with a span, so server markup of a paragraph can hold it', { skip }, () => {
  const box = doc.createElement('div'); box.innerHTML = server.renderToString(h('p', null, h(R.Spinner, { label: 'L' })))
  assert.equal(box.children.length, 1); assert.ok(!box.querySelector('div'))
  const [mine, plain] = [box.querySelector('[role=status]'), ui.spinner('L')]
  assert.deepEqual([mine.className, mine.textContent, mine.querySelector('svg').getAttribute('class')], [plain.className, plain.textContent, plain.querySelector('svg').getAttribute('class')])
})

test('tabs and segments keep their icon when the label changes, and the select has the labels alone', { skip }, async () => {
  const icons = [{ id: 'a', label: 'Chat', glyph: 'chat' }, { id: 'b', label: 'Images' }]
  for (const [name, plain] of [['PageTabs', ui.pageTabs], ['Segments', ui.segmented]]) {
    const props = { label: 'L', options: icons, value: 'a', onChange: no }, { $, render, leave } = await mount(h(R[name], props))
    const button = $('button'), svg = button.querySelector('svg')
    assert.match(html(name, props), /<button[^>]*><svg[^>]*width="16"[^>]*><path[^>]*><\/path><\/svg>Chat<\/button><button[^>]*>Images</)
    assert.equal(drawn(button), drawn(plain('L', [{ value: 'a', label: 'Chat', glyph: 'chat' }], 'a').querySelector('button')))
    await render(h(R[name], { ...props, options: [{ ...icons[0], label: 'Chat (2)' }, { ...icons[1], glyph: 'image' }] }))
    assert.ok(button.querySelector('svg') === svg && button.isConnected); assert.equal(button.textContent, 'Chat (2)')
    assert.ok(button.nextElementSibling.querySelector('svg'))
    if (name === 'PageTabs') assert.deepEqual([...$('select').children].map(option => option.innerHTML), ['Chat (2)', 'Images'])
    await leave()
  }
})

test('Select waits for the host, FilterSelect goes ahead, and an open list follows new options', { skip }, async () => {
  const seen = [], pages = items(three)
  const choose = async (input, value) => { input.value = value; await act(() => input.dispatchEvent(new w.Event('change', { bubbles: true }))) }
  let it = await mount(h(R.Select, { label: 'L', items: pages, value: 'a', onChange: v => seen.push(v), placeholder: true }))
  await choose(it.$('select'), 'c'); assert.deepEqual([seen, it.$('select').value, it.$('option').disabled], [['c'], 'a', true])
  await it.render(h(R.Select, { label: 'L', items: pages, value: 'gone', onChange: no })); assert.equal(it.$('select').selectedIndex, -1)
  await it.leave()
  it = await mount(h(R.FilterSelect, { label: 'L', options: ['draft', 'live'], all: 'All', value: '', onChange: v => seen.push(v) }))
  assert.deepEqual([...it.$('select').options].map(o => o.text), ['All', 'Draft', 'Live'])
  await choose(it.$('select'), 'live'); assert.deepEqual([seen, it.$('select').value], [['c', 'live'], 'live'])
  await press(it.$('select'), 'ArrowDown')
  await it.render(h(R.FilterSelect, { label: 'L', options: ['draft', 'live', 'old'], all: 'All', value: 'live', onChange: no }))
  assert.deepEqual([[...it.host.querySelectorAll('[role=option]')].map(o => o.textContent), it.$('[role=listbox]').matches(':popover-open')], [['All', 'Draft', 'Live', 'Old'], true])
  await it.leave()
})

test('Search: a composed text goes out once, at its end, and the field is never left stuck', { skip }, async () => {
  const changes = [], sent = []
  const props = value => ({ label: 'L', value, placeholder: '', clearLabel: 'Clear', onChange: v => changes.push(v), onSubmit: () => sent.push('send') })
  const { $, host, render, leave } = await mount(h('div', null, h(R.Search, props('')), h('input', { className: 'other' })))
  const again = value => render(h('div', null, h(R.Search, props(value)), h('input', { className: 'other' })))
  const input = $('input[type=search]'), other = $('.other')
  const compose = (el, kind) => act(() => el.dispatchEvent(new w.CompositionEvent(kind, { bubbles: true })))
  const during = (el, value) => act(() => { el.value = value; el.dispatchEvent(new w.InputEvent('input', { bubbles: true, isComposing: true })) })
  // Nothing on the way, one report at the end; the Enter that takes a candidate sends nothing.
  await compose(input, 'compositionstart'); await during(input, 'n'); await during(input, 'ni'); await during(input, '你')
  await press(input, 'Enter', { isComposing: true })
  const key = new w.KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true })
  await act(() => input.dispatchEvent(key))
  assert.deepEqual([changes, sent, key.defaultPrevented], [[], [], false])
  await compose(input, 'compositionend')
  assert.deepEqual(changes.splice(0), ['你'])
  await type(input, '你'); assert.deepEqual(changes, [], 'the input some browsers send after the end is not a second report')
  await type(input, '你好'); assert.deepEqual(changes.splice(0), ['你好'])
  // A composition that ends in another field is not a search.
  await again('你好')
  await compose(other, 'compositionstart'); await during(other, 'secret'); await compose(other, 'compositionend')
  assert.deepEqual(changes, [])
  // The focus is lost and no end comes: the next ordinary text is reported.
  await compose(input, 'compositionstart'); await during(input, '你好n')
  await act(() => { input.focus(); input.blur() })
  await type(input, 'next'); assert.deepEqual(changes.splice(0), ['next'])
  // The same value from the host leaves a text that is composed alone; another value wins, and the late end reports nothing.
  await again('next')
  await compose(input, 'compositionstart'); await during(input, 'nextd')
  await again('next'); assert.equal(input.value, 'nextd')
  await again('replacement'); assert.equal(input.value, 'replacement')
  await compose(input, 'compositionend')
  assert.deepEqual([changes, input.value], [[], 'replacement'])
  // Clear during a composition: empty at once, one report.
  await compose(input, 'compositionstart'); await during(input, 'replacementx')
  await click(host.querySelector('button'))
  assert.deepEqual([changes.splice(0), input.value], [[''], ''])
  await compose(input, 'compositionend'); assert.deepEqual(changes, [])
  await leave()
})

test('text fields: letters stay until the host renders, Enter sends, Escape clears', { skip }, async () => {
  const seen = [], note = what => v => seen.push(v === undefined ? what : what + ' ' + v)
  for (const [name, more] of [['Field', {}], ['Search', { clearLabel: 'Clear' }]]) {
    const props = { label: 'L', value: 'a', placeholder: '', onChange: note('change'), onSubmit: note('send'), ...more }
    const { $, render, leave } = await mount(h(R[name], props)), input = $('input')
    await type(input, 'ab'); assert.equal(input.value, 'ab')
    await press(input, 'Enter'); await press(input, 'Enter', { isComposing: true })
    assert.deepEqual(seen.splice(0), ['change ab', 'send'], name)
    if (more.clearLabel) {
      await press(input, 'Escape'); await act(() => input.blur()); await click($('button'))
      assert.deepEqual([seen.splice(0), doc.activeElement === input], [['change ', 'change '], true])
    }
    await render(h(R[name], props)); assert.equal(input.value, 'a')
    if (name === 'Search') {
      // With and without its button the field is the same element: the focus and the caret stay.
      await type(input, 'ab'); await act(() => { input.focus(); input.setSelectionRange(1, 1) })
      await render(h(R.Search, { ...props, value: 'ab', clearLabel: undefined }))
      assert.deepEqual([$('input') === input && doc.activeElement === input, $('input').selectionStart, $('input').value], [true, 1, 'ab'])
    }
    await leave()
  }
})

test('FilterSearch: commits after a pause, not while a word is composed, and an old answer does not erase a newer draft', { skip }, async () => {
  const seen = [], draw = value => h(React.StrictMode, null, h(R.FilterSearch, { label: 'L', value, placeholder: '', onCommit: v => seen.push(v) }))
  const { $, render, leave } = await mount(draw('')), input = $('input')
  await type(input, 'on'); await press(input, 'Enter'); assert.deepEqual(seen, ['on'])
  await type(input, 'one'); await render(draw('on')); assert.equal(input.value, 'one')
  await wait(320); assert.deepEqual(seen, ['on', 'one'])
  const compose = kind => act(() => input.dispatchEvent(new w.Event(kind, { bubbles: true })))
  await compose('compositionstart'); await type(input, 'one x'); await wait(320); assert.equal(seen.length, 2)
  await compose('compositionend'); await wait(320); assert.equal(seen[2], 'one x')
  await render(draw('')); assert.equal(input.value, '')
  await type(input, 'late'); await leave(); await wait(320); assert.equal(seen.length, 3)
})

test('switches: Toggle goes ahead of the host, Check waits for it, and nothing warns in StrictMode', { skip }, async () => {
  const seen = [], warned = [], log = console.error; console.error = (...args) => warned.push(String(args[0]))
  const change = v => seen.push(v)
  const { $, leave } = await mount(h(React.StrictMode, null, h(R.Toggle, { label: 'T', checked: false, onChange: change }), h(R.Check, { label: 'C', checked: false, onChange: change }),
    controls.map(([name, , props], i) => h(R[name], { key: i, ...props }))))
  await click($('[role=switch]')); await click($('[type=checkbox]:not([role])'))
  console.error = log
  assert.deepEqual([seen, $('[role=switch]').checked, $('[type=checkbox]:not([role])').checked, warned], [[true, true], true, false, []])
  await leave()
})

test('segments that scroll bring the chosen and the focused one into view, and only the bar scrolls', { skip }, async () => {
  const { showSegment } = await import(new URL('./ui/lib/segment-view.js', import.meta.url))
  const bar = ui.segmented('L', [1, 2, 3, 4].map(n => ({ label: 'n' + n, value: n })), 4)
  // Four segments of 100 in a box of 150.
  let left = 0
  Object.defineProperties(bar, { scrollWidth: { value: 400 }, clientWidth: { value: 150 }, scrollLeft: { get: () => left, set: x => { left = Math.max(0, Math.min(250, x)) } } })
  bar.getBoundingClientRect = () => ({ left: 0, right: 150, width: 150 })
  ;[...bar.children].forEach((el, i) => { el.getBoundingClientRect = () => ({ left: i * 100 - left, right: i * 100 + 100 - left, width: 100 }) })
  showSegment(bar)
  assert.equal(left, 250)
  bar.children[1].click()
  assert.equal(left, 76)
  showSegment(bar, bar.children[1])
  assert.equal(left, 76, 'what is in view stays where it is')
  showSegment(bar, bar.children[2])
  assert.equal(left, 174, 'a bit of the next one shows')
})

test('a bar scrolled by hand stays there when the host draws again, and follows another choice or other labels', { skip }, async () => {
  const options = (...names) => names.map((label, i) => ({ id: 'o' + i, label })), draw = (value, ...names) => h(R.Segments, { label: 'L', options: options(...names), value, onChange: no })
  const { $, render, leave } = await mount(draw('o3', 'A', 'B', 'C', 'D')), bar = $('.r-segments')
  let left = 0
  Object.defineProperties(bar, { scrollWidth: { value: 400 }, clientWidth: { value: 150 }, scrollLeft: { get: () => left, set: x => { left = Math.max(0, Math.min(250, x)) } } })
  bar.getBoundingClientRect = () => ({ left: 0, right: 150, width: 150 })
  ;[...bar.children].forEach((el, i) => { el.getBoundingClientRect = () => ({ left: i * 100 - left, right: i * 100 + 100 - left, width: 100 }) })
  await render(draw('o3', 'A', 'B', 'C', 'D'))
  assert.equal(left, 0, 'the same labels in a new list')
  await render(draw('o3', 'A', 'B', 'C', 'Delta'))
  assert.equal(left, 250, 'other labels, the same width of the bar')
  left = 0
  await render(draw('o2', 'A', 'B', 'C', 'Delta'))
  assert.equal(left, 174, 'another choice')
  await leave()
})

test('a class of the host sets the height of Search, and FilterSearch keeps the class of its old wrapper', { skip }, () => {
  const html = el => server.renderToStaticMarkup(el)
  assert.match(html(h(R.FilterSearch, { label: 'L', value: '', placeholder: 'p', onCommit() {} })), /class="r-search rd-filter-search rd-control-host"/)
  assert.match(html(h(R.Search, { label: 'L', value: '', placeholder: 'p', onChange() {} })), /class="r-search rd-search"/)
})

test('a step of a path that is cut says its whole name under the pointer, and stays the same button', { skip }, async () => {
  const { pathGroup } = await import(pathToFileURL(join(fileURLToPath(new URL('./ui/lib/', import.meta.url)), 'blocks.js')))
  const seen = [], steps = ['projects', 'settings-panel.js'].map(name => ui.button(name, { onPress: () => seen.push(name) })), path = pathGroup('Path', steps)
  assert.deepEqual(steps.map(step => step.dir), ['auto', 'auto'])
  let wide = 40
  for (const step of steps) Object.defineProperties(step, { scrollWidth: { get: () => 100 }, clientWidth: { get: () => wide } })
  const over = step => step.dispatchEvent(new w.Event('pointerover', { bubbles: true }))
  over(steps[0]); assert.equal(steps[0].title, 'projects')
  steps[0].textContent = 'renamed'; over(steps[0]); assert.equal(steps[0].title, 'renamed'); steps[0].textContent = 'projects'
  steps[0].click(); assert.deepEqual([seen, path.contains(steps[0])], [['projects'], true])
  wide = 100; over(steps[0]); assert.ok(!steps[0].hasAttribute('title'))
  steps[1].title = 'From the host'; over(steps[1]); assert.equal(steps[1].title, 'From the host')
})

test('a long path in a narrow bar: the steps between go into a menu that presses them, and come back', { skip }, async () => {
  const { pathGroup } = await import(pathToFileURL(join(fileURLToPath(new URL('./ui/lib/', import.meta.url)), 'blocks.js')))
  const names = ['home', 'work', 'notes', 'reports', 'spring.md'], seen = [], before = new Set(observers)
  const steps = names.map(name => ui.button(name, { onPress: () => seen.push(name) })), path = pathGroup('Path', steps), bar = ui.toolbar(path)
  const mine = [...observers].filter(o => !before.has(o)); assert.equal(mine.length, 1)
  let room = 5
  const shown = () => [...path.children].filter(el => !el.matches('[hidden], [data-folded], [hidden] + .rk-slash')).map(el => el.matches('.rk-fold') ? '…' : el.textContent).join('')
  Object.defineProperty(bar, 'clientWidth', { get: () => room * 100 }); Object.defineProperty(path, 'offsetWidth', { get: () => shown().split('/').length * 100 })
  for (const step of steps) Object.defineProperties(step, { scrollWidth: { get: () => 100 }, clientWidth: { get: () => shown().split('/').length > room ? 20 : 100 } })
  doc.body.append(bar)
  const tick = () => new Promise(r => setTimeout(r)), frame = () => new Promise(r => w.requestAnimationFrame(r)), at = async n => { room = n; const was = shown(); mine[0].run(); assert.equal(shown(), was, 'not while the observer reports'); await frame() }
  await at(5); assert.equal(shown(), 'home/work/notes/reports/spring.md'); assert.ok(!path.querySelector('.rk-fold'), 'no menu before it is needed')
  await at(4); assert.equal(shown(), 'home/…/reports/spring.md')
  const rows = () => [...path.querySelectorAll('.rk-fold .r-menu .r-button')], trigger = () => path.querySelector('.rk-fold > .r-button')
  assert.deepEqual([rows().map(row => row.textContent), trigger().getAttribute('aria-label'), trigger().getAttribute('aria-haspopup')], [['work', 'notes'], 'More of the path', 'menu'])
  rows()[1].click(); assert.deepEqual(seen, ['notes'])
  const same = trigger(); steps[3].focus(); await at(3); assert.equal(shown(), 'home/…/spring.md'); assert.ok(doc.activeElement === trigger() && trigger() !== same, 'the focus goes to the menu')
  await at(1); assert.equal(shown(), 'home/…/spring.md', 'the first and the last step always stay')
  await at(9); assert.equal(shown(), 'home/work/notes/reports/spring.md'); assert.ok(doc.activeElement === steps[1])
  await at(4); steps[1].textContent = 'renamed'; await at(4); await tick(); await frame(); assert.equal(rows()[0].textContent, 'renamed', 'a new name is enough')
  steps[1].disabled = true; await tick(); await frame(); assert.deepEqual(rows().map(row => row.disabled), [true, false])
  steps[1].disabled = false; await tick(); await frame(); assert.deepEqual(rows().map(row => row.disabled), [false, false])
  // A bar that changes its width while the menu is open keeps the focus in the path.
  rows()[1].focus(); await at(3); assert.ok(doc.activeElement === trigger(), 'another menu: its button')
  rows()[1].focus(); const row = rows()[1]; await at(3 - 1); assert.ok(doc.activeElement === row, 'the same menu: where it was')
  let shut = 0; trigger().setAttribute('aria-expanded', 'true'); path.querySelector('.r-menu').hidePopover = () => shut++
  await at(9); assert.ok(shut === 1 && doc.activeElement === steps[1], 'no menu any more: closed, and the first step that was in it')
  // hidden belongs to the host: such a step is in no menu, and it stays hidden when there is room.
  steps[1].hidden = true; await at(3); assert.equal(shown(), 'home/notes/reports/spring.md'.replace('notes/reports', '…')); assert.deepEqual(rows().map(row => row.textContent), ['notes', 'reports'])
  await at(9); assert.deepEqual([shown(), steps[1].hidden], ['home/notes/reports/spring.md', true])
  steps[1].hidden = false; await at(4); assert.equal(rows()[0].textContent, 'renamed'); assert.ok(rows().every(row => row.querySelector('bdi')), 'a name keeps its own direction')
  // Nothing the path does itself may ask for another frame: one for a new width, one at most for its own changes.
  let frames = 0
  const ask = w.requestAnimationFrame
  w.requestAnimationFrame = fn => { frames++; return ask.call(w, fn) }
  room = 3; mine[0].run(); for (let i = 0; i < 12; i++) await new Promise(r => ask.call(w, r))
  room = 4; mine[0].run(); for (let i = 0; i < 12; i++) await new Promise(r => ask.call(w, r))
  w.requestAnimationFrame = ask
  assert.equal(frames, 2)
  // A hidden last step leaves no slash behind.
  await at(9); steps[4].hidden = steps[3].hidden = true
  assert.deepEqual([...path.children].filter(el => !el.matches('[hidden], [data-folded], [hidden] + .rk-slash') && !(el.matches('.rk-slash') && ![...path.children].slice([...path.children].indexOf(el) + 1).some(x => !x.matches('[hidden], [data-folded], .rk-slash')))).map(el => el.textContent), ['home', '/', 'renamed', '/', 'notes'])
  steps[4].hidden = steps[3].hidden = false; await tick(); await frame()
  bar.remove()
  // A step with a menu of its own stays where it is, and the others keep their order around it.
  const plain = name => ui.button(name), own = name => { const b = ui.button(name); b.setAttribute('aria-haspopup', 'menu'); return b }
  for (const [list, want] of [[[plain('root'), own('a'), plain('b'), plain('c'), plain('d'), plain('file')], 'root/a/…/file'], [[plain('root'), plain('b'), own('a'), plain('c'), plain('d'), plain('file')], 'root/b/a/…/file']]) {
    const was = new Set(observers), other = pathGroup('Path', list), stand = ui.toolbar(other), [mind] = [...observers].filter(o => !was.has(o))
    Object.defineProperty(stand, 'clientWidth', { value: 100 }); Object.defineProperty(other, 'offsetWidth', { value: 100 })
    for (const step of list) Object.defineProperties(step, { scrollWidth: { value: 100 }, clientWidth: { value: 20 } })
    doc.body.append(stand); mind.run(); await frame()
    assert.equal([...other.children].filter(el => !el.matches('[hidden], [data-folded], [hidden] + .rk-slash')).map(el => el.matches('.rk-fold') ? '…' : el.textContent).join(''), want)
    stand.remove()
  }
  const count = observers.size
  pathGroup('Short', ['a', 'b', 'c'].map(name => ui.button(name))); pathGroup('With its own menu', [ui.iconButton('All', 'more'), ...['a', 'b', 'c'].map(name => ui.button(name))])
  assert.equal(observers.size, count, 'three steps, or an icon first: nothing is watched')
  assert.match(readFileSync(new URL('./ui/lib/ui.css', import.meta.url), 'utf8'), /\.rk-path > \[hidden\]\[hidden\]\[hidden\], \.rx2 \.rk-path > \[data-folded\]\[data-folded\]\[data-folded\], \.rx2 \.rk-path > \[hidden\] \+ \.rk-slash\.rk-slash, \.rx2 \.rk-path > \.rk-slash:not\(:has\(~ :not\(\[hidden\], \[data-folded\], \.rk-slash\)\)\) \{ display: none \}/)
})

test('a surface without a heading keeps its content off the upper edge; tiles start at the top; cells of a narrow table stand under the title', { skip }, () => {
  const body = props => /<div style="([^"]*)">x<\/div>/.exec(html('Surface', { children: 'x', ...props }))[1]
  assert.match(body({}), /padding:12px var\(--rx-pad\) var\(--rx-pad\)/, 'no heading: the distance a heading has from the edge')
  for (const props of [{ title: 'Queue' }, { hint: 'Today' }, { actions: h('button', null, 'Add') }]) assert.match(body(props), /padding:0 var\(--rx-pad\) var\(--rx-pad\)/)
  assert.doesNotMatch(body({ flush: true }), /padding/)
  const read = name => readFileSync(new URL('./ui/lib/' + name, import.meta.url), 'utf8')
  assert.match(read('react.css'), /\.rx2 \.rd-tile\[data-leading\] \{[^}]*align-content: start;[^}]*\}/, 'the name of a tile with a mark stands on the line of its neighbours')
  const page = read('page.css')
  assert.match(page, /\.ui-items\[data-kind=table\] \.ui-item-row > \.ui-item-cell:empty \{ display: none \}/)
  assert.match(page, /\.ui-item-cell:not\(:empty\) ~ \.ui-item-cell:not\(:empty\)::before \{ content: "·"/, 'no dot before the first cell that says something')
  assert.doesNotMatch(page, /\.ui-item-cell \+ \.ui-item-cell::before/)
  assert.match(page, /\.ui-item-row:has\(> \.ui-item-main > \.ui-item-lead\) > \.ui-item-cell:nth-child\(1 of \.ui-item-cell:not\(:empty\)\) \{ margin-inline-start: calc\(var\(--ui-item-indent, 21\.5px\) \+ var\(--ui-item-lead, 32px\) \+ var\(--ui-item-lead-gap, 16\.5px\)\) \}/)
  // Two parts must not share a root class: the frame and the 480 px of the resource card reached the cards of readings.
  assert.doesNotMatch(read('resource-cards.css'), /^\.ui-resource[ \[{]/m)
  assert.doesNotMatch(read('resource-cards.js'), /className: 'ui-resource'/)
  assert.match(read('command-line.css'), /^\.ui-command\[data-look=plain\] > \.ui-command-text \{ text-overflow: ellipsis \}$/m)
})

test('several actions of a card, a page header and a surface stand in one group, and nothing stands for none', { skip }, () => {
  const two = h(React.Fragment, null, h('button', null, 'Import'), h('button', null, 'Add'))
  const cases = { RXSettingsCard: { title: 'Rules', children: 'x' }, PageHeader: { title: 'Posts' }, Surface: { title: 'Queue', children: 'x' } }
  for (const [name, props] of Object.entries(cases)) {
    for (const actions of [two, h('button', null, 'Add')]) assert.match(html(name, { ...props, actions }), /<span class="rd-head-actions"><button>[^]*?<\/button><\/span>/, name)
    for (const actions of [undefined, false]) assert.ok(!html(name, { ...props, actions }).includes('rd-head-actions'), name)
  }
  const css = readFileSync(new URL('./ui/lib/react.css', import.meta.url), 'utf8')
  assert.doesNotMatch(css, /\.rd-head-actions[^}]*gap:\s*inherit/, 'WebKit 17 gives nothing to inherit under a summary')
  assert.match(css, /^\.rx2 \.rd-head-actions:has\(> :only-child\) \{ display:contents \}$/m, 'one element keeps its own width and its flex on the line of the heading')
  assert.match(css, /^\.rx2 \.rd-head-actions:empty \{ display:none \}$/m, 'an empty fragment leaves no gap')
  // Free content of a card stands in its margins, and a fact list in it is not bent by the rule for the values of rows.
  assert.match(html('RXSettingInset', { children: 'x' }), /^<div data-inset="" data-component="SettingInset">x<\/div>$/)
  assert.match(css, /> \[data-inset\] \.ui-facts > \.ui-facts-list \{ grid-template-columns: max-content minmax\(0, 1fr\) auto; gap: 6px 16px/)
  assert.match(css, /> \[data-inset\] \.ui-facts > \.ui-facts-list > \.ui-fact > \.ui-fact-value \{ grid-column: 2; max-width: none; margin: 0; color: var\(--rx-text\); font: inherit; text-align: start \}/)
  // A spinner beside words that already say it is not announced; a tile may hold a value in words.
  assert.match(html('Spinner', { label: 'Saving' }), /<span class="rk-row" role="status">/)
  assert.match(html('Spinner', { decorative: true, label: 'Saving' }), /<span class="rk-row" aria-hidden="true"><span class="ui-mark ui-spin rk-spin"[^]*<\/svg><\/span><\/span><\/span>$/, 'no role, and no words')
  assert.ok(!html('Spinner', { label: 'Saving', role: 'none' }).includes('role='))
  assert.ok(!html('Loading', { decorative: true }).includes('role=') && html('Loading', { decorative: true }).includes('aria-hidden="true"'))
  assert.match(html('StatTile', { label: 'Visits', value: 'Not counted yet', quiet: true }), /data-quiet=""/)
  assert.ok(!html('StatTile', { label: 'Visits', value: '12' }).includes('data-quiet'))
  // A filter with several choices: a button drawn as a select that says the choice, by name for a screen reader.
  const areas = { label: 'Areas', all: 'All areas', options: [{ id: 'hub', label: 'Hub' }, { id: 'model', label: 'Model' }, 'sites'], onChange() {} }
  assert.match(html('FilterChoices', { ...areas, values: [] }), /<span class="r-select" data-component="FilterChoices"><button type="button" class="r-field" aria-label="Areas: All areas">All areas<\/button><svg/)
  assert.match(html('FilterChoices', { ...areas, values: ['model'] }), /data-chosen="1"><button type="button" class="r-field" aria-label="Areas: Model">Model<\/button>/)
  assert.match(html('FilterChoices', { ...areas, values: ['hub', 'sites'] }), /data-chosen="2"><button type="button" class="r-field" aria-label="Areas: Hub, Sites">Hub \+1<\/button>/)
  assert.match(html('FilterChoices', { ...areas, values: ['hub', 'sites'], summary: count => count + ' areas' }), />2 areas<\/button>/)
  // With `disclosure` the group also keeps a press from folding the card.
  assert.match(html('RXSettingsCard', { title: 'Rules', children: 'x', actions: two, disclosure: { folded: false, countLabel: '2' } }), /<span class="rd-head-actions"><button>Import<\/button><button>Add<\/button><\/span><\/summary>/)
})

test("a path: the step '…' is text in the width of an icon, says its name and never folds", { skip }, async () => {
  const { pathGroup } = await import(pathToFileURL(join(fileURLToPath(new URL('./ui/lib/', import.meta.url)), 'blocks.js')))
  const more = () => ui.button('…', { label: 'Show full file path' }), names = () => ['a', 'b', 'c', 'd.md'].map(name => ui.button(name))
  const step = more(), root = doc.createElement('span'); root.append(more())
  const count = observers.size
  const path = pathGroup('Path', [step, ...names()]); pathGroup('Path', [root, ...names()])
  assert.equal(observers.size, count, 'its whole way is behind the first step: nothing folds')
  assert.deepEqual([step, root, path.lastElementChild].map(el => el.hasAttribute('data-ellipsis')), [true, true, false])
  assert.deepEqual([step.textContent, step.getAttribute('aria-label'), step.title, root.firstElementChild.title], ['…', 'Show full file path', 'Show full file path', 'Show full file path'])
  const css = readFileSync(new URL('./ui/lib/ui.css', import.meta.url), 'utf8')
  const [, rule] = css.match(/\n(\.rx2 \.rk-path > \[data-ellipsis\][^{}\n]*) \{ flex: none; inline-size: 24px; min-inline-size: 24px; text-align: center \}/)
  const page = doc.createElement('div'); page.className = 'rx2'; page.append(path)
  assert.deepEqual([step.matches(rule), path.lastElementChild.matches(rule)], [true, false])
  assert.match(css, /\.rk-path > \[data-ellipsis\] > \.r-button\.r-button \{ inline-size: 24px \}/)
})

test('a bare pre in a settings card wraps within the card and scrolls past 22rem; a status pill stays on one line', () => {
  const react = readFileSync(new URL('./ui/lib/react.css', import.meta.url), 'utf8'), desktop = readFileSync(new URL('./ui/lib/desktop.css', import.meta.url), 'utf8')
  const rule = react.match(/^\.rx2 \.rd-settings:where\(\[data-react-settings\]\) pre:where\(:not\(\[class\], \[data-language\], \.r-code pre\)\) \{([^}]*)\}$/m)
  assert.ok(rule, 'only a pre without a class, outside a code block')
  for (const part of ['white-space: pre-wrap', 'overflow-wrap: anywhere', 'max-inline-size: 100%', 'max-block-size: 22rem', 'overflow: auto', 'margin: 0']) assert.ok(rule[1].includes(part), part)
  const pill = desktop.match(/^\.rx2 \.rd-status \{([^}]*)\}/m)[1]
  assert.ok(pill.includes('white-space: nowrap') && !pill.includes('overflow-wrap: anywhere'), 'never broken into letters')
})

test('Button: a sign after the words is the element and the marks of button(), on the server too, so one rule draws the chevron as captured', { skip }, async () => {
  const attributes = svg => [...svg.attributes].flatMap(a => a.name === 'style' ? a.value.split(';').filter(Boolean).map(part => part.replace(/:\s*/, '=').trim()) : a.name + '=' + a.value).sort()
  const host = doc.createElement('div')
  for (const after of ['chevronDown', 'external']) {
    const plain = ui.button('Turn', { after })
    host.innerHTML = html('Button', { after, children: 'Turn' })
    const made = host.firstElementChild, sign = made.lastElementChild
    assert.deepEqual([made.dataset.after, sign.tagName, sign === made.lastChild, attributes(sign)], [plain.dataset.after, 'svg', true, attributes(plain.lastChild)], after)
    assert.equal(sign.hasAttribute('data-chevron'), after === 'chevronDown')
    assert.equal(sign.getAttribute('width'), '14')
  }
  // A sign of the host is taken as it is, and without `after` the button is as before.
  const own = await mount(h(R.Button, { after: h('b', null, 'x') }, 'Turn'))
  assert.deepEqual([own.$('button').lastChild.outerHTML, own.$('button').dataset.after], ['<b>x</b>', undefined])
  await own.leave()
  assert.equal(html('Button', { children: 'Turn' }), '<button type="button" class="r-button " data-component="Button" data-size="small">Turn</button>')
  // The rule stands before the one that sizes the chevron beside totals, which takes the margin away; a pill and a well keep their own arrow.
  const sheet = readFileSync(new URL('./ui/lib/ui.css', import.meta.url), 'utf8')
  const mine = sheet.indexOf('.rx2 .r-button[data-after]:not([data-tone=pill], [data-tone=well], :where([data-tone=tint][data-size=large])) > svg[data-chevron]:last-child { transform: scale(1.125) }')
  const totals = sheet.indexOf('> .r-button[data-after] > svg:last-child { width: 13px; height: 13px; transform: none }')
  assert.ok(mine > 0 && totals > mine)
  // Equal weight is what lets the later rule win: a :not() list weighs as its heaviest entry, so the pair for the tinted button stands in :where().
  const weight = selector => (selector.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '').replace(/:not\(([^()]*)\)/g, (_, list) => list.split(',').map(s => s.trim()).sort((p, q) => (q.match(/[.[:]/g) || []).length - (p.match(/[.[:]/g) || []).length)[0] || '').match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+(?:\([^)]*\))?/g) || []).length
  assert.equal(weight('.rx2 .r-button[data-after]:not([data-tone=pill], [data-tone=well], :where([data-tone=tint][data-size=large])) > svg[data-chevron]:last-child'), weight('.rx2 .rk-joined:has(> .rk-totals) > .r-button[data-after] > svg:last-child'))
  // No box and no margin changes: the sign is only drawn larger, so a place that sets its own margin loses nothing.
  assert.doesNotMatch(sheet, /svg\[data-chevron\][^{]*\{[^}]*(margin|width)/)
  assert.equal(html('Button', { after: '', children: 'Turn' }), html('Button', { children: 'Turn' }))
  assert.match(readFileSync(new URL('./ui/lib/pane-group.css', import.meta.url), 'utf8'), /> svg:last-child \{ width: 12px; height: 12px; transform: none \}/)
})

test('a large button that is only a sign draws it at 20, the three dots and a sign of the host stay as they are', { skip }, () => {
  const width = el => el.querySelector('svg').getAttribute('width')
  const own = ui.icon('bell', 18)
  assert.deepEqual([
    width(ui.iconButton('Notifications', 'bell', null, { size: 'large' })), width(ui.iconButton('More options', 'more', null, { size: 'large' })),
    width(ui.iconButton('Notifications', 'bell')), width(ui.button('Sort', { glyph: 'sort', size: 'large' })), width(ui.iconButton('Notifications', own, null, { size: 'large' })),
  ], ['20', '16', '16', '16', '18'])
})
