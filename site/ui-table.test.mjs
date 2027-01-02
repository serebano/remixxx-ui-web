// Pages of tables and lists, plain and in React: node --test site/ui-table.test.mjs
// jsdom, React 19 and react-dom come from UI_DEPS or node_modules. Without them these tests are skipped with a note.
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
let w, doc, React, createRoot, server, pagination, R, examples
if (deps) {
  const temp = mkdtempSync(join(tmpdir(), 'remixxx-table-'))
  symlinkSync(deps, join(temp, 'node_modules'), 'dir')
  cpSync(new URL('./ui/', import.meta.url), temp, { recursive: true })
  const need = createRequire(join(temp, 'package.json'))
  w = new (need('jsdom').JSDOM)('<!doctype html><html lang="en"><body class="rx2"></body></html>', { pretendToBeVisual: true }).window
  doc = w.document
  w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
  Object.assign(globalThis, { window: w, document: doc, Option: w.Option, Event: w.Event, AbortController: w.AbortController, AbortSignal: w.AbortSignal, MutationObserver: w.MutationObserver, Node: w.Node, Element: w.Element, HTMLElement: w.HTMLElement, ResizeObserver: w.ResizeObserver, getComputedStyle: w.getComputedStyle.bind(w), CSS: { supports: () => false }, IS_REACT_ACT_ENVIRONMENT: true })
  React = need('react'); createRoot = need('react-dom/client').createRoot; server = need('react-dom/server')
  ;({ pagination } = await import(pathToFileURL(join(temp, 'lib/components.js')).href))
  R = await import(pathToFileURL(join(temp, 'lib/react.js')).href)
  examples = await import(pathToFileURL(join(temp, 'parts-examples.js')).href)
  test.after(() => { rmSync(temp, { recursive: true, force: true }); w.close() })
}
const h = (...args) => React.createElement(...args), act = fn => React.act(async () => fn())
const press = key => act(() => doc.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })))
const button = (host, name) => host.querySelector(`[aria-label^="${name}"]`), focused = () => doc.activeElement.getAttribute('aria-label')
// What is drawn between the arrows, with a star at the page shown.
const line = host => [...host.querySelectorAll('.rs-pages > *')].map(el => el.textContent + (el.getAttribute('aria-current') === 'page' ? '*' : '')).join(' ')

/** The same part in both forms: `set` changes options from outside. */
const forms = {
  async plain(options) {
    const el = pagination(options); doc.body.append(el)
    return { host: el, set: next => act(() => el.update(next)), leave() { el.dispose(); el.remove() } }
  },
  async react(options) {
    const box = doc.body.appendChild(doc.createElement('div')), root = createRoot(box); let now = options
    const draw = () => act(() => root.render(h(React.StrictMode, null, h(R.Pagination, now))))
    await draw()
    return { host: box.firstChild, set: next => { now = { ...now, ...next }; return draw() }, async leave() { await act(() => root.unmount()); box.remove() } }
  },
}

for (const [form, make] of Object.entries(forms)) {
  test(form + ': up to seven pages in full, with more always seven places, and no number twice', { skip }, async () => {
    for (const [total, page, want] of [
      [1, 1, '1*'], [2, 1, '1* 2'], [2, 2, '1 2*'], [3, 1, '1* 2 3'], [3, 2, '1 2* 3'], [3, 3, '1 2 3*'],
      [5, 1, '1* 2 3 4 5'], [5, 4, '1 2 3 4* 5'], [7, 1, '1* 2 3 4 5 6 7'], [7, 7, '1 2 3 4 5 6 7*'],
      [8, 4, '1 2 3 4* 5 … 8'], [8, 5, '1 … 4 5* 6 7 8'], [9, 5, '1 … 4 5* 6 … 9'],
      [30, 1, '1* 2 3 4 5 … 30'], [30, 4, '1 2 3 4* 5 … 30'], [30, 5, '1 … 4 5* 6 … 30'], [30, 15, '1 … 14 15* 16 … 30'],
      [30, 26, '1 … 25 26* 27 … 30'], [30, 27, '1 … 26 27* 28 29 30'], [30, 30, '1 … 26 27 28 29 30*'],
      [1234, 1, '1* 2 3 4 5 … 1234'], [123456, 123456, '1 … 123452 123453 123454 123455 123456*'],
    ]) {
      const { host, leave } = await make({ total, page, label: 'Rows' })
      assert.equal(line(host), want)
      assert.equal(want.split(' ').length, Math.min(total, 7), 'as many places as the room is kept for')
      assert.deepEqual([button(host, 'Previous page').disabled, button(host, 'Next page').disabled], [page === 1, page === total])
      assert.ok([...host.querySelectorAll('.rs-gap')].every(el => el.getAttribute('aria-hidden') === 'true'))
      // Three pages always fit. More of them bring their words along for a narrow place.
      assert.equal(host.querySelector('.rs-page-now')?.textContent, total > 3 ? `Page ${page} of ${total}` : undefined)
      await leave()
      const short = await make({ total, page, compact: true })
      assert.deepEqual([short.host.querySelectorAll('button').length, short.host.querySelector('.rs-pages'), short.host.textContent], [2, null, `Page ${page} of ${total}`])
      await short.leave()
    }
    const { host, leave } = await make({ total: 20, compact: false }); assert.equal(host.querySelector('.rs-page-now'), null); await leave()
  })

  test(form + ': a press and the keys turn the pages, and the focus stays in the part', { skip }, async () => {
    const seen = [], { host, leave } = await make({ total: 20, onChange: page => seen.push(page) })
    const next = button(host, 'Next page')
    await act(() => next.focus()); await act(() => next.click()); await act(() => next.click())
    assert.deepEqual([seen, line(host), focused()], [[2, 3], '1 2 3* 4 5 … 20', 'Next page'])
    await act(() => button(host, 'Page 20').click()); assert.deepEqual([line(host), focused()], ['1 … 16 17 18 19 20*', 'Page 20 of 20'])
    for (const [key, want] of [['ArrowLeft', 19], ['Home', 1], ['ArrowLeft', 1], ['ArrowRight', 2], ['End', 20]]) { await press(key); assert.equal(focused(), `Page ${want} of 20`, key) }
    // The arrow with the focus is switched off by its own press: the page takes the focus.
    await press('ArrowLeft'); await act(() => next.focus()); await act(() => next.click()); assert.equal(focused(), 'Page 20 of 20')
    assert.deepEqual(seen, [2, 3, 20, 19, 1, 2, 20, 19, 20])
    await leave()
  })

  test(form + ': a page and a total from outside change it in place, without a call back', { skip }, async () => {
    const seen = [], { host, set, leave } = await make({ total: 20, page: 10, onChange: page => seen.push(page) }), next = button(host, 'Next page')
    await act(() => next.focus()); await set({ page: 12 })
    assert.deepEqual([line(host), focused(), button(host, 'Next page') === next], ['1 … 11 12* 13 … 20', 'Next page', true])
    // The number with the focus is still there, then it leaves.
    const kept = button(host, 'Page 13'); await act(() => kept.focus()); await set({ page: 13 }); assert.ok(doc.activeElement === kept)
    await set({ page: 2 }); assert.equal(focused(), 'Page 2 of 20')
    await set({ page: 2, total: 2 }); assert.equal(line(host), '1 2*'); await set({ total: 5 }); assert.equal(line(host), '1 2* 3 4 5')
    // A press goes ahead of the host, and the host can take it back.
    await act(() => button(host, 'Page 3').click()); await set({ page: 3 }); await set({ page: 1 }); assert.equal(line(host), '1* 2 3 4 5')
    // Fewer pages than the one shown: the last one.
    await set({ page: 5 }); await set({ total: 4 }); assert.equal(line(host), '1 2 3 4*')
    assert.deepEqual(seen, [3]); await leave()
  })

  test(form + ': room for the digits of the last page, and in right-to-left text the arrow keys turn round', { skip }, async () => {
    for (const [total, digits, room] of [[3, '', null], [99, '2', null], [150, '3', '4'], [1000, '4', '4'], [20000, '5', '6']]) {
      const { host, leave } = await make({ total }), pages = host.querySelector('.rs-pages')
      assert.deepEqual([pages.style.getPropertyValue('--rs-digits'), pages.getAttribute('data-digits')], [digits, room], String(total)); await leave()
    }
    const { host, leave } = await make({ total: 20, page: 10 })
    host.style.direction = 'rtl'
    await act(() => button(host, 'Page 10').focus())
    for (const [key, want] of [['ArrowLeft', 11], ['ArrowRight', 10], ['Home', 1], ['End', 20]]) { await press(key); assert.equal(focused(), `Page ${want} of 20`, key) }
    await leave()
  })

  test(form + ': the compact form speaks its page, keeps the focus, and takes other words', { skip }, async () => {
    const labels = { previousPage: 'Zurück', nextPage: 'Weiter', pageOf: (page, total) => `Seite ${page} von ${total}` }
    const { host, leave } = await make({ total: 3, compact: true, labels }), next = button(host, 'Weiter')
    await act(() => next.focus()); await act(() => next.click())
    assert.deepEqual([focused(), host.querySelector('[role=status]').textContent], ['Weiter', 'Seite 2 von 3'])
    await press('ArrowRight'); assert.deepEqual([focused(), host.textContent], ['Zurück', 'Seite 3 von 3'])
    await leave()
  })
}

test('plain: pages go back to the page of the host, and a wrong page is an error', { skip }, async () => {
  const { host, set, leave } = await forms.plain({ total: 9 })
  await act(() => button(host, 'Page 9').click()); await set({ page: 1 }); assert.equal(line(host), '1* 2 3 4 5 … 9')
  leave()
  for (const wrong of [{ total: 0 }, { total: 2.5 }, { total: 3, page: 4 }, { total: 3, page: 0 }]) assert.throws(() => pagination(wrong), RangeError)
  assert.match(server.renderToStaticMarkup(h(R.Pagination, { total: 20, page: 10 })), /role="navigation".*aria-label="Page 10 of 20" aria-current="page">10</)
})

test('plain: the last of fewer pages stays the page when there are more again', { skip }, async () => {
  const seen = [], { host, set, leave } = await forms.plain({ total: 20, page: 10, onChange: page => seen.push(page) })
  await set({ total: 3 }); assert.equal(line(host), '1 2 3*')
  await set({ total: 20 }); assert.equal(line(host), '1 2 3* 4 5 … 20')
  await set({ page: 10 }); assert.equal(line(host), '1 … 9 10* 11 … 20')
  assert.deepEqual(seen, []); leave()
})

test('React: with another total the page of the host counts, also after a press it did not take', { skip }, async () => {
  const { host, set, leave } = await forms.react({ total: 5, page: 1 })
  await act(() => button(host, 'Next page').click()); assert.equal(line(host), '1 2* 3 4 5')
  await set({ label: 'Rows' }); assert.equal(line(host), '1 2* 3 4 5', 'a render with the same page and total leaves the press')
  await set({ total: 3 }); assert.equal(line(host), '1* 2 3')
  await leave()
  // Nobody holds the page: the part does, also with another total.
  const own = await forms.react({ total: 20 })
  await act(() => button(own.host, 'Page 3').click()); await own.set({ total: 25 }); assert.equal(line(own.host), '1 2 3* 4 5 … 25')
  await own.set({ total: 2 }); assert.equal(line(own.host), '1 2*'); await own.set({ total: 25 }); assert.equal(line(own.host), '1 2* 3 4 5 … 25')
  await own.leave()
  const box = doc.body.appendChild(doc.createElement('div')), root = createRoot(box), rows = [{ n: 'a' }]
  const table = totalPages => act(() => root.render(h(R.DataTable, { rows, columns: [{ id: 'n', header: 'Name', cell: row => row.n }], rowId: row => row.n, label: 'Sites', noun: 'sites', empty: '', total: 9, page: 1, totalPages, onPageChange() {} })))
  await table(5); await act(() => button(box, 'Next page').click()); await table(3); assert.equal(line(box), '1* 2 3')
  await act(() => root.unmount()); box.remove()
})

test('React: a field of the host that takes the focus in the same commit keeps it', { skip }, async () => {
  const box = doc.body.appendChild(doc.createElement('div'))
  // The field stands before the pages, so the pages come last in the commit.
  function Taken({ by }) { const field = React.useRef(null); React.useLayoutEffect(() => { if (by === 'effect') field.current.focus() }); return h('input', { ref: field, 'aria-label': 'Host', autoFocus: by === 'autoFocus' }) }
  function Host({ by }) { const [page, setPage] = React.useState(1); return h('div', null, page > 1 && h(Taken, { by }), h(R.Pagination, { total: 2, page, onChange: setPage })) }
  for (const by of ['autoFocus', 'effect']) for (const how of ['press', 'key']) {
    const root = createRoot(box); await act(() => root.render(h(Host, { by })))
    await act(() => button(box, 'Next page').focus())
    // The press switches off the arrow that has the focus. The key asks for the focus on the new page.
    if (how === 'press') await act(() => button(box, 'Next page').click()); else await press('ArrowRight')
    assert.deepEqual([line(box), focused()], ['1 2*', 'Host'], by + ', ' + how)
    await act(() => root.unmount())
  }
  box.remove()
})

test('the focus stays in the pages in a shadow root too', { skip }, async () => {
  const box = doc.body.appendChild(doc.createElement('div')), shadow = box.attachShadow({ mode: 'open' }), el = pagination({ total: 2 })
  shadow.append(el); const name = () => shadow.activeElement?.getAttribute('aria-label'), next = button(el, 'Next page')
  next.focus(); next.click(); assert.equal(name(), 'Page 2 of 2')
  shadow.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, composed: true })); assert.equal(name(), 'Page 1 of 2')
  el.dispose(); box.remove()
})

test('DataTable and LocalTable: the pages follow the host, a sort goes back to the first', { skip }, async () => {
  const box = doc.body.appendChild(doc.createElement('div')), root = createRoot(box), columns = [{ id: 'n', header: 'Name', cell: row => row.n, sortable: true, sortValue: row => row.n }]
  const shared = { columns, rowId: row => row.n, label: 'Sites', noun: 'sites', empty: 'None' }, rows = Array.from({ length: 100 }, (_, n) => ({ n }))
  await act(() => root.render(h(R.LocalTable, { ...shared, rows, pageSize: 5, defaultSort: { id: 'n', dir: 'asc' } })))
  const first = () => box.querySelector('tbody td').textContent
  const next = button(box, 'Next page'); await act(() => next.focus()); await act(() => next.click())
  assert.deepEqual([first(), line(box), focused(), button(box, 'Sites pages').getAttribute('role')], ['5', '1 2* 3 4 5 … 20', 'Next page', 'navigation'])
  await act(() => button(box, 'Page 20').click()); assert.equal(first(), '95')
  await act(() => box.querySelector('thead button').click()); assert.deepEqual([first(), line(box)], ['99', '1* 2 3 4 5 … 20'])
  await act(() => root.render(h(R.LocalTable, { ...shared, rows: rows.slice(0, 10), pageSize: 5, defaultSort: { id: 'n', dir: 'asc' } }))); assert.equal(line(box), '1* 2')
  const seen = [], table = more => act(() => root.render(h(R.DataTable, { ...shared, key: 'd', rows: rows.slice(0, 5), total: 100, totalPages: 20, page: 4, onPageChange: page => seen.push(page), ...more })))
  await table(); await act(() => button(box, 'Page 5').click()); await table({ page: 5 }); assert.deepEqual([seen, line(box), focused()], [[5], '1 … 4 5* 6 … 20', 'Page 5 of 20'])
  await table({ page: 9, totalPages: 9 }); assert.equal(line(box), '1 … 5 6 7 8 9*')
  await act(() => root.unmount()); box.remove()
})

test('the example of the column list has pages', { skip }, async () => {
  const root = doc.body.appendChild(doc.createElement('div'))
  examples.partExamples['column-list'].run(root)
  await act(() => [...root.querySelectorAll('.r-segments button')].find(el => el.textContent === 'Pages').click())
  const names = () => [...root.querySelectorAll('.ui-col-main')].map(el => el.textContent)
  const before = names(); assert.equal(before.length, 5); assert.equal(line(root), '1* 2 3 4 5 … 20')
  await act(() => button(root, 'Page 20').click()); assert.equal(names().length, 3); assert.notDeepEqual(names(), before.slice(0, 3))
  root.remove()
})

test('the next page stays under the pointer: room for every number from the start, and a narrow place gets the words', () => {
  const css = readFileSync(new URL('./ui/lib/surfaces.css', import.meta.url), 'utf8')
  assert.match(css, /\.rs-pages \{ --rs-slot: 32px; justify-content: space-between; min-inline-size: calc\(var\(--rs-slots, 0\) \* var\(--rs-slot\) - 4px \+ 5 \* max\(0px, var\(--rs-digits, 0\) \* \.65em \+ 14px - var\(--rs-slot\)\)\); \}/)
  assert.match(css, /\.rs-pagination \.rs-btn \{[^}]*white-space: nowrap;/)
  assert.match(css, /\.rs-gap \{ flex: none; inline-size: calc\(var\(--rs-slot\) - 4px\);/, 'the dots take one place and never grow')
  // Every width at which the words come leaves room for the row: two arrows with their gaps, and the numbers as in the rule above.
  const row = (slot, arrow, digits) => 7 * slot - 4 + 5 * Math.max(0, digits * .65 * 13 + 14 - slot) + 2 * (arrow + 4)
  const [fine, touch] = css.split('@media (pointer: coarse)'), at = (part, pick) => Number(part.match(new RegExp('@container \\(inline-size < (\\d+)px\\) \\{ \\.rs-pages' + pick + ':has'))[1])
  for (const [part, slot, arrow] of [[fine, 32, 28], [touch, 34, 40]]) for (const [pick, digits] of [['', 2], ['\\[data-digits\\]', 4], ['\\[data-digits="6"\\]', 6]]) {
    const width = at(part, pick), need = row(slot, arrow, digits); assert.ok(width >= need && width < need + 4, `${digits} digits: ${width} for ${need}`)
  }
})

test('column help describes the sort control or the static heading and closes on Escape', { skip }, async () => {
  const { dataTable } = await import('./ui/lib/desktop.js')
  const tooltip = 'Storage in GB'
  Object.assign(globalThis, { innerWidth: 760, innerHeight: 600 })
  for (const sort of [false, undefined]) {
    const table = doc.body.appendChild(dataTable('Files', [{ label: 'Size', tooltip }], [[2], [1]], sort))
    const heading = table.querySelector(sort === false ? 'th' : 'th button')
    assert.equal(heading.tabIndex, 0)
    assert.equal(heading.getAttribute('aria-description'), tooltip)
    heading.focus()
    assert.equal(doc.querySelector('[role=tooltip]').textContent, tooltip)
    await press('Escape')
    assert.equal(doc.querySelector('[role=tooltip]'), null)
    if (sort !== false) {
      heading.click()
      assert.equal(table.querySelector('th').getAttribute('aria-sort'), 'ascending')
    }
    table.dispose()
    table.remove()
  }
  const box = doc.body.appendChild(doc.createElement('div')), root = createRoot(box)
  await act(() => root.render(h(R.DataTable, { label: 'Files', noun: 'files', rows: [1], rowId: String, total: 1, totalPages: 1, page: 1, onPageChange() {},
    columns: [{ id: 'size', header: 'Size', tooltip, cell: String }] })))
  assert.equal(box.querySelector('th[tabindex="0"]').getAttribute('aria-description'), tooltip)
  await act(() => root.unmount())
  box.remove()
})

test('a total that is not known: two arrows and the page in words, then the numbers; the table keeps its rows', { skip }, async () => {
  for (const form of ['plain', 'react']) {
    const seen = [], part = await forms[form]({ total: null, page: 1, hasNext: true, onChange: page => seen.push(page) })
    const host = part.host, arrows = () => [button(host, 'Previous page').disabled, button(host, 'Next page').disabled]
    assert.equal(host.querySelector('.rs-pagination, [data-component=Pagination]')?.dataset.total ?? host.dataset.total, 'unknown', form)
    assert.equal(host.querySelector('.rs-page-now').textContent, 'Page 1')
    assert.equal(host.querySelector('.rs-pages'), null, 'no numbers without a total')
    assert.deepEqual(arrows(), [true, false])
    await act(() => button(host, 'Next page').click())
    assert.deepEqual(seen, [2])
    await part.set({ total: null, page: 2, hasNext: false })
    assert.equal(host.querySelector('.rs-page-now').textContent, 'Page 2')
    assert.deepEqual(arrows(), [false, true], 'the caller says that no page follows')
    await act(() => button(host, 'Next page').click())
    assert.deepEqual(seen, [2], 'a press on the last page does nothing')
    // The total comes: the numbers appear and the page stays.
    await part.set({ total: 7, page: 2, hasNext: undefined })
    assert.equal(line(host), '1 2* 3 4 5 6 7')
    await part.leave()
  }
  assert.throws(() => pagination({ total: null, page: 0 }), RangeError)
  const box = doc.body.appendChild(doc.createElement('div')), root = createRoot(box), rows = [{ n: 'a' }, { n: 'b' }]
  const table = more => act(() => root.render(h(R.DataTable, { rows, columns: [{ id: 'n', header: 'Name', cell: row => row.n }], rowId: row => row.n, label: 'Sites', noun: 'sites', empty: 'None', page: 1, onPageChange() {}, ...more })))
  await table({ total: null, totalPages: null, hasNext: true })
  const count = () => [box.querySelector('.rd-total').dataset.total, box.querySelector('.rd-total-number').textContent, box.querySelector('.rd-total').textContent]
  assert.deepEqual(count(), ['unknown', '—', '— sites'], 'a dash, not 0 and not a guess')
  assert.equal(box.querySelectorAll('tbody tr').length, 2, 'the rows are shown without a total')
  assert.equal(button(box, 'Next page').disabled, false)
  assert.equal(box.querySelector('.rs-page-now').textContent, 'Page 1')
  const place = box.querySelector('.rd-total-number')
  await table({ total: 1234, totalPages: 50 })
  assert.deepEqual(count(), [undefined, '1,234', '1,234 sites'])
  assert.equal(box.querySelector('.rd-total-number'), place, 'the number stands in the element of the dash')
  // One page of rows and no total: nothing to page.
  await table({ total: null, totalPages: null, hasNext: false })
  assert.equal(box.querySelector('.rs-pagination'), null)
  assert.equal(box.querySelectorAll('tbody tr').length, 2)
  await act(() => root.unmount()); box.remove()
})
