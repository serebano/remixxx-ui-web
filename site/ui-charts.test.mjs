import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chart } from './ui/lib/components.js'
import { chartDemos } from './ui/charts-examples.js'
import { timeline } from './ui/lib/timeline.js'

const header = { label:'Daily', headline:'2 tasks', note:'This week' }
const line = { ...header, kind:'line', labels:['Mon','Tue'], values:[1,2] }

test('chart checks every selectable view before touching the document', () => {
  assert.equal(typeof document, 'undefined')
  for (const key of ['unknown','constructor','__proto__']) {
    assert.throws(() => chart({ ...line, kind:key }), /Invalid chart kind/)
  }
  for (const variant of [-1, 1, .5]) assert.throws(() => chart([line], variant), /Invalid chart variant/)
  assert.throws(() => chart([]), /Invalid chart variant/)
  assert.throws(() => chart([line, { ...line, values:[1] }]), /Invalid chart values length/)
  // Empty data is a state, half of it a mistake.
  assert.throws(() => chart({ ...line, labels:[], values:[1] }), /Invalid chart labels/)
  assert.throws(() => chart({ ...line, labels:['Mon'], values:[] }), /Invalid chart values length/)
  assert.throws(() => chart({ ...line, selected:2 }), /Invalid chart selected index/)
  assert.throws(() => chart({ ...line, read:'x' }), /Invalid chart read/)
  assert.throws(() => chart({ ...line, label:null }), /Invalid chart label/)
  for (const values of [[-1,2], [NaN,1], [1,Infinity], [1,'2'], new Array(2)]) {
    assert.throws(() => chart({ ...line, values }), /Invalid chart value/)
  }
})

test('comparison series, rings and radar require compatible dimensions', () => {
  const bars = { ...line, kind:'columns', comparison:[2,3] }
  assert.throws(() => chart({ ...bars, comparison:[2] }), /comparison length/)
  assert.throws(() => chart({ ...bars, legend:['Current'] }), /legend length/)
  assert.throws(() => chart({ ...bars, kind:'radar' }), /radar axis count/)
  assert.throws(() => chart({ ...bars, kind:'radar', labels:['A','B','C'], values:[1,2,3], comparison:[0,100,101] }), /comparison value/)
  assert.throws(() => chart({ ...line, kind:'rings', goals:[10,0] }), /goal value/)
  assert.throws(() => chart({ ...line, kind:'gauge', goals:[10,20] }), /ring count/)
})

test('matrix and scatter charts reject mismatched dimensions and invalid coordinates', () => {
  for (const kind of ['calendar','heatmap','sankey']) {
    const data = { ...header, kind, rows:['One','Two'], columns:['Left','Right'] }
    assert.throws(() => chart({ ...data, matrix:[[1,2]] }), /matrix length/)
    assert.throws(() => chart({ ...data, matrix:[[1,2],[3]] }), /matrix row length/)
    assert.throws(() => chart({ ...data, matrix:[[1,2],[3,NaN]] }), /matrix row value/)
  }
  const scatter = { ...header, kind:'scatter', axes:['Age','Height'] }
  assert.throws(() => chart({ ...scatter, points:[[]] }), /point length/)
  assert.throws(() => chart({ ...scatter, points:[[0,1],[2]] }), /point length/)
  assert.throws(() => chart({ ...scatter, points:[[0,Infinity]] }), /point value/)
})

test('stages require valid time offsets, integer indices and positive durations', () => {
  const stages = { ...header, kind:'stages', start:1380, labels:['Idle','Busy'] }
  assert.throws(() => chart({ ...stages, start:1440, sequence:[[0,1]] }), /start minute/)
  for (const index of [-1,.5,2]) assert.throws(() => chart({ ...stages, sequence:[[index,10]] }), /stage index/)
  for (const duration of [0,-1,Infinity,1.5]) {
    assert.throws(() => chart({ ...stages, sequence:[[0,duration]] }), /stage duration/)
  }
})

const schedule = {
  label: 'Timeline', domain: [1, 13], empty: 'Nothing recorded', scale: '1 → 13 s',
  legend: { phase: 'Phase', accent: 'Model', event: 'Event' },
  formatTime: n => '+' + n + ' s', formatDuration: n => { assert.ok(n > 0); return n + ' s' },
  rows: [
    { label: 'Start', start: 1, end: 1 },
    { label: 'Read context', start: 4, end: 7 },
    { label: 'Run model', start: 5.5, end: 11.5, tone: 'accent' },
    { label: 'First token', start: 7, end: 7 },
    { label: 'End', start: 13, end: 13 },
  ],
}

test('timeline rejects incomplete or invalid timing before touching the document', () => {
  for (const domain of [undefined, [1], [1, 1], [4, 2], [0, Infinity], [NaN, 1], ['0', 13], [-1e308, 1e308]]) {
    assert.throws(() => timeline({ ...schedule, domain }), /Invalid timeline domain/)
  }
  for (const changes of [{ start: 0 }, { start: NaN }, { end: 14 }, { end: 3 }, { end: null }, { end: undefined },
    { end: Infinity }, { end: '5' }, { tone: 'red' }, { label: ' ' }]) {
    assert.throws(() => timeline({ ...schedule, rows: [{ ...schedule.rows[1], ...changes }] }), /Invalid timeline/)
  }
  for (const changes of [{ label: '' }, { rows: new Array(1) }, { rows: null }, { formatTime: () => '' },
    { formatDuration: () => undefined }, { rows: [], empty: ' ' }]) {
    assert.throws(() => timeline({ ...schedule, ...changes }), /Invalid timeline/)
  }
})

// Reading, tooltip, legend and empty data in both forms. The DOM is jsdom: colors, real sizes and the 320 px width need a browser.
const here = fileURLToPath(new URL('.', import.meta.url))
const deps = [process.env.UI_DEPS, join(here, 'node_modules'), resolve(here, '../node_modules')]
  .find(dir => dir && ['jsdom', 'react', 'react-dom'].every(name => existsSync(join(dir, name, 'package.json'))))
const skip = deps ? false : 'jsdom and React 19 not found: set UI_DEPS to a node_modules folder with jsdom, react and react-dom'
let temp, w, doc, React, act, createRoot, server, ui, observers = []
const live = []
// The page starts with the first test that needs it: the ones above prove that a mistake is found without a document.
async function start() {
  temp = mkdtempSync(join(tmpdir(), 'remixxx-charts-'))
  symlinkSync(deps, join(temp, 'node_modules'), 'dir')
  cpSync(new URL('./ui/lib/', import.meta.url), join(temp, 'lib'), { recursive: true })
  const need = createRequire(join(temp, 'package.json'))
  w = new (need('jsdom').JSDOM)('<!doctype html><html lang="en"><body><main class="rx2"></main></body></html>', { pretendToBeVisual: true }).window
  doc = w.document
  w.ResizeObserver = class { constructor(report) { this.report = report } observe(target) { this.target = target; observers.push(this) } disconnect() { observers = observers.filter(o => o !== this) } }
  Object.assign(globalThis, { window: w, document: doc, ResizeObserver: w.ResizeObserver, Option: w.Option, getComputedStyle: w.getComputedStyle.bind(w), IS_REACT_ACT_ENVIRONMENT: true })
  React = need('react')
  act = React.act
  createRoot = need('react-dom/client').createRoot
  server = need('react-dom/server')
  ui = { ...await import(pathToFileURL(join(temp, 'lib/react.js')).href), ...await import(pathToFileURL(join(temp, 'lib/components.js')).href) }
}
test.after(() => { if (w) { rmSync(temp, { recursive: true, force: true }); w.close() } })
const inPage = (name, run) => test(name, { skip }, async () => {
  if (!w) await start()
  try { await run() } finally {
    for (const root of live.splice(0)) await act(async () => root.unmount())
    doc.querySelector('main').replaceChildren()
  }
})
const put = el => doc.querySelector('main').appendChild(el)
async function mount(component, props) {
  const host = put(doc.createElement('div')), root = createRoot(host)
  live.push(root)
  await act(async () => root.render(React.createElement(component, props)))
  return { host, render: next => act(async () => root.render(React.createElement(component, next))) }
}
const press = async (el, key, more) => {
  const event = new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more })
  await act(async () => { el.dispatchEvent(event) })
  return event
}
const pointer = (el, type, x = 0) => act(async () => { el.dispatchEvent(new w.MouseEvent(type, { clientX: x, bubbles: true, button: 0 })) })
const $ = (el, selector) => el.querySelector(selector)
const all = (el, selector) => [...el.querySelectorAll(selector)]
const text = el => el?.getAttribute('aria-valuetext')
const box = (el, width) => { el.getBoundingClientRect = () => ({ left: 0, top: 0, right: width, bottom: 100, width, height: 100 }) }

inPage('timeline keeps overlap, order, edge events and a spoken category in DOM and React', async () => {
  const dom = put(timeline(schedule)), view = await mount(ui.Timeline, schedule)
  for (const el of [dom, view.host.firstChild]) {
    assert.equal(el.localName, 'figure')
    assert.equal(el.getAttribute('aria-label'), 'Timeline')
    assert.equal($(el, 'ol').getAttribute('role'), 'list')
    assert.equal($(el, 'button, a, [tabindex], [contenteditable]'), null)
    const items = all(el, 'li')
    assert.deepEqual(items.map(item => $(item, '.ui-timeline-label bdi').textContent), schedule.rows.map(row => row.label))
    assert.deepEqual(items.map(item => $(item, '.ui-spoken').textContent), [', Event', ', Phase', ', Model', ', Event', ', Event'])
    assert.deepEqual(all(el, '.ui-timeline-duration').map(node => node.textContent), ['(3 s)', '(6 s)'])
    assert.deepEqual(all(el, '.ui-timeline-offset').map(node => node.textContent), ['+1 s', '+4 s', '+5.5 s', '+7 s', '+13 s'])
    const bars = all(el, '.ui-timeline-bar[aria-hidden=true]')
    assert.deepEqual(bars.map(node => node.style.getPropertyValue('--ui-timeline-start')), ['0%', '25%', '37.5%', '50%', '100%'])
    assert.deepEqual(bars.map(node => node.style.getPropertyValue('--ui-timeline-length')), ['', '25%', '50%', '', ''])
  }
  const empty = { rows: [], domain: undefined }
  dom.update(empty)
  await view.render({ ...schedule, ...empty })
  for (const el of [dom, view.host.firstChild]) {
    assert.equal($(el, 'p').textContent, schedule.empty)
    assert.equal($(el, 'ol, figcaption, small'), null)
  }
  dom.update(schedule)
  await view.render(schedule)
  for (const el of [dom, view.host.firstChild]) assert.equal(all(el, 'li').length, 5)
  dom.dispose()
  assert.ok(dom.signal.aborted)
})

inPage('timeline keeps a tiny interval distinct from an instant and treats RTL labels as text', async () => {
  const label = 'تجربة <img> ' + 'x'.repeat(300)
  const dom = put(timeline({ ...schedule, rows: [{ label, start: 12.999999, end: 13 }] }))
  dom.dir = 'rtl'
  const bar = $(dom, '.ui-timeline-bar')
  assert.equal($(dom, 'img'), null)
  assert.equal($(dom, '.ui-timeline-label bdi').textContent, label)
  assert.equal($(dom, 'li').dataset.tone, 'phase')
  assert.ok(parseFloat(bar.style.getPropertyValue('--ui-timeline-length')) > 0)
  dom.update({ rows: [{ label, start: 13, end: 13 }] })
  await Promise.resolve()
  assert.equal($(dom, 'li').dataset.tone, 'event')
  assert.equal($(dom, '.ui-timeline-bar').style.getPropertyValue('--ui-timeline-length'), '')
  assert.equal($(dom, '.ui-timeline-duration'), null)
  dom.dispose()
})

inPage('timeline sample switches width, appearance and empty state without replacing the figure', async () => {
  const { partExamples } = await import('./ui/parts-examples.js')
  const root = doc.querySelector('main')
  partExamples.timeline.run(root)
  const figure = $(root, 'figure')
  const choose = (name, value) => {
    const input = $(root, 'select[aria-label="' + name + '"]')
    input.value = value
    input.dispatchEvent(new w.Event('change', { bubbles: true }))
  }
  for (const width of ['540px', '340px', '100%']) {
    choose('Width', width)
    assert.equal(figure.style.maxInlineSize, width)
  }
  for (const theme of ['light', 'dark', 'light dark']) {
    choose('Appearance', theme)
    assert.equal(figure.style.colorScheme, theme)
  }
  assert.equal(all(figure, 'li').length, 8)
  choose('Sample', 'empty')
  await Promise.resolve()
  assert.equal($(figure, 'p').textContent, 'No timeline recorded')
  choose('Sample', 'rows')
  await Promise.resolve()
  assert.equal(all(figure, 'li').length, 8)
  figure.dispose()
})

const reasons = { label: 'Reasons', labels: ['Read badly', 'Too close', 'A rule'], values: [5, 2, 1] }
const hours = { label: 'Hours', rows: ['Mon', 'Tue'], columns: ['8:00', '9:00', '10:00'], matrix: [[0, 4, 8], [2, 0, 1]] }

/** The same part inside chart() and as a component. */
async function both(kind, component, props) {
  const figure = put(ui.chart({ kind, headline: 'Now', note: 'Today', ...props }))
  const view = await mount(component, props)
  return [['DOM', figure], ['React', view.host.firstChild]]
}

inPage('the bar list reads each bar with its share, by keys and pointer, in both forms', async () => {
  for (const [form, view] of await both('ranked', ui.BarList, reasons)) {
    const read = $(view, '[role=slider]')
    assert.equal(all(view, '[tabindex="0"]').filter(el => !el.closest('details')).length, 1, form)
    assert.equal(read.getAttribute('aria-label'), 'Reasons')
    assert.equal(text(read), 'Read badly, 5, 63% of the total')
    assert.ok(!$(view, '.rc-tip'))
    assert.deepEqual(all(view, '.rc-fill').map(el => el.style.width), ['100%', '40%', '20%'])
    await act(async () => read.focus())
    assert.equal($(view, '.rc-tip').textContent, 'Read badly563% of the total')
    // Without an end of its own the sign would reach down to the last bar.
    assert.equal($(view, '.rc-on').style.gridArea.replaceAll(' ', ''), '1/1/2/-1')
    assert.ok((await press(read, 'ArrowDown')).defaultPrevented)
    assert.equal(text(read), 'Too close, 2, 25% of the total', form)
    assert.equal(read.getAttribute('aria-valuenow'), '1')
    await press(read, 'End')
    await press(read, 'ArrowRight')
    assert.equal(text(read), 'A rule, 1, 13% of the total')
    await press(read, 'Home')
    await press(read, 'ArrowUp')
    assert.equal(read.getAttribute('aria-valuenow'), '0')
    // Escape belongs to the tooltip while it is there, then to what stands around the chart.
    assert.ok((await press(read, 'Escape')).defaultPrevented)
    assert.ok(!$(view, '.rc-tip'))
    assert.ok(!(await press(read, 'Escape')).defaultPrevented)
    assert.ok(!(await press(read, 'ArrowDown', { metaKey: true })).defaultPrevented)
    await act(async () => read.blur())
    const fill = all(view, '.rc-fill')[1]
    await pointer(fill, 'pointermove')
    assert.match($(view, '.rc-tip').textContent, /^Too close2/)
    assert.ok(all(view, '.rc-fill')[1] === fill, 'the bars stay the same elements')
  }
})

inPage('the bar list prints shares on demand and its table has them always', async () => {
  const figure = put(ui.chart({ kind: 'ranked', headline: '', note: 'x', share: true, ...reasons }))
  assert.deepEqual(all(figure, '.rc-share').map(el => el.textContent), ['63%', '25%', '13%'])
  assert.deepEqual(all(figure, 'th[scope=col]').map(el => el.textContent), ['Label', 'Value', 'Share'])
  const view = await mount(ui.BarList, reasons)
  assert.ok(!$(view.host, '.rc-share'))
  const details = $(view.host, 'details')
  assert.ok(!$(details, 'table'))
  await act(async () => { details.open = true; details.dispatchEvent(new w.Event('toggle')) })
  assert.equal($(details, 'summary').textContent, 'Hide data')
  assert.equal($(details, 'tbody tr').textContent, 'Read badly563%')
  await view.render({ ...reasons, table: false, values: [0, 0, 0] })
  assert.ok(!$(view.host, 'details'))
  assert.equal(text($(view.host, '[role=slider]')), 'Read badly, 0, 0% of the total')
  await view.render({ ...reasons, values: [1000, 2, 0] })
  assert.match(text($(view.host, '[role=slider]')), />99% of the total/)
})

inPage('the heatmap is one tab stop with arrow keys through its cells', async () => {
  for (const [form, view] of await both('heatmap', ui.Heatmap, hours)) {
    const read = $(view, '[role=slider]')
    assert.equal(all(view, '[tabindex="0"]').filter(el => !el.closest('details')).length, 1)
    await act(async () => read.focus())
    assert.equal(text(read), '8:00 · Mon, 0', form)
    await press(read, 'ArrowRight')
    await press(read, 'ArrowDown')
    assert.equal(text(read), '9:00 · Tue, 0')
    await press(read, 'End')
    await press(read, 'ArrowRight')
    assert.equal(text(read), '10:00 · Tue, 1', 'a row has an end')
    await press(read, 'ArrowUp')
    assert.equal($(view, '.rc-tip').textContent, '10:00 · Mon8')
    await press(read, 'ArrowUp')
    assert.equal(text(read), '10:00 · Mon, 8')
    await press(read, 'End', { ctrlKey: true })
    assert.equal(read.getAttribute('aria-valuenow'), '5')
    read.style.direction = 'rtl'
    await press(read, 'ArrowRight')
    assert.equal(read.getAttribute('aria-valuenow'), '4', 'from right to left the arrows follow the eye')
    await pointer(all(view, '[data-at]')[3], 'pointermove')
    assert.equal($(view, '.rc-tip strong').textContent, '8:00 · Tue')
    assert.deepEqual(all(view, '.rc-column-name').map(el => el.textContent), ['8:00', '10:00'])
    assert.ok(!$(view, '.rc-number'))
    // Each cell has its own place: nothing slides into the free places beside the names.
    assert.deepEqual(all(view, '[data-at]').map(el => el.style.gridArea.replaceAll(' ', '')), ['2/2', '2/3', '2/4', '3/2', '3/3', '3/4'])
  }
})

inPage('the heatmap names more columns and writes its numbers on demand', async () => {
  for (const [, view] of await both('heatmap', ui.Heatmap, { ...hours, columnNames: 'all', numbers: true, unit: '%' })) {
    assert.deepEqual(all(view, '.rc-column-name[data-each]').map(el => el.textContent), hours.columns)
    assert.deepEqual(all(view, '.rc-number').map(el => el.textContent), ['0', '4', '8', '2', '0', '1'])
    const ramp = $(view, '.rc-ramp').textContent
    assert.equal(ramp, '0%8%')
    assert.equal(all(view, '.rc-cell[data-deep=full]').length, 1)
  }
  const wide = put(ui.chart({ kind: 'heatmap', headline: '', note: 'x', label: 'Day', rows: ['Mon'], columns: Array.from({ length: 24 }, (_, i) => i + ':00'), matrix: [Array(24).fill(1)], columnNames: 8 }))
  assert.deepEqual(all(wide, '.rc-column-name:not([data-less])').map(el => el.textContent), ['0:00', '3:00', '6:00', '9:00', '12:00', '15:00', '18:00', '21:00'])
  // Where they have no room, the first and the last stay.
  assert.deepEqual(all(wide, '.rc-column-name[data-less]').map(el => el.textContent), ['0:00', '23:00'])
  assert.throws(() => ui.chart({ kind: 'heatmap', headline: '', note: 'x', ...hours, columnNames: 1 }), /column names/)
})

inPage('empty data has one state in every chart, and no table', async () => {
  const base = { headline: 'Nothing', note: 'Today', label: 'Any' }, none = { labels: [], values: [] }
  const cases = [...['line', 'area', 'columns', 'ranked', 'funnel', 'histogram', 'radar'].map(kind => ({ ...base, ...none, kind })), { ...base, ...none, kind: 'stacked', comparison: [] }, { ...base, ...none, kind: 'rings', goals: [] },
    { ...base, kind: 'heatmap', rows: [], columns: ['a'], matrix: [] }, { ...base, kind: 'calendar', rows: ['a'], columns: [], matrix: [[]] }, { ...base, kind: 'sankey', rows: [], columns: [], matrix: [] },
    { ...base, kind: 'scatter', axes: ['x', 'y'], points: [] }, { ...base, kind: 'stages', labels: ['a'], start: 0, sequence: [] }]
  for (const spec of cases) {
    const view = put(ui.chart(spec))
    assert.equal($(view, '[role=status]').textContent, 'No data yet', spec.kind)
    assert.equal($(view, 'strong').textContent, 'Nothing')
    assert.ok($(view, 'details').hidden)
    assert.ok(!$(view, '[role=slider],input'))
    assert.equal($(put(ui.chart({ ...spec, empty: 'Not yet' })), '[role=status]').textContent, 'Not yet')
  }
  const list = await mount(ui.BarList, { ...reasons, labels: [], values: [], empty: 'All is well' })
  assert.equal($(list.host, '[role=status]').textContent, 'All is well')
  await list.render(reasons)
  assert.ok($(list.host, '[role=slider]'))
  const map = await mount(ui.Heatmap, { label: 'Any', rows: [], columns: [], matrix: [] })
  assert.equal($(map.host, 'figure').textContent, 'No data yet')
  for (const component of [ui.AreaChart, ui.GroupedColumns]) {
    const view = await mount(component, { label: 'Any', labels: ['a'], series: [{ label: 'One', values: [null] }] })
    assert.equal($(view.host, '[role=status]').textContent, 'Waiting for samples')
  }
  assert.equal($(put(ui.sparseLines('Time', [], 'Nothing yet')), '.rc-pending').textContent, 'Nothing yet')
})

const queue = { kind: 'stacked', label: 'Jobs', headline: 'Total 9', note: 'Today', labels: ['10:00', '11:00', '12:00', '13:00'], values: [1, 2, 3, 4], comparison: [0, 1, 2, 5], legend: ['Queued', 'Running'] }
inPage('a chart with a cursor takes the words of its caller and the column under the pointer', async () => {
  const chosen = []
  const view = put(ui.chart({ ...queue, cursorLabel: 'Inspect the hour', selected: 1, onSelect: i => chosen.push(i),
    read: i => ({ headline: 'Total ' + (queue.values[i] + queue.comparison[i]), note: 'Hour ' + i, text: queue.labels[i] + ', all ' + i }) }))
  const cursor = $(view, 'input'), frame = cursor.parentElement
  assert.equal(cursor.getAttribute('aria-label'), 'Inspect the hour')
  assert.equal(cursor.value, '1')
  assert.equal($(view, '.rc-headline').textContent, 'Total 3')
  assert.equal($(view, '.rc-reading .rc-caption').textContent, 'Hour 1')
  assert.equal(text(cursor), '11:00, all 1')
  assert.deepEqual(chosen, [])
  box(frame, 400)
  // A column is one quarter wide: the thumb of a range would round to the next one here.
  for (const [x, at] of [[99, 0], [101, 1], [299, 2], [399, 3], [500, 3]]) {
    await pointer(frame, 'pointermove', x)
    assert.equal(cursor.value, String(at), x + ' px')
  }
  assert.deepEqual(chosen, [0, 1, 2, 3])
  assert.equal($(view, '.rc-headline').textContent, 'Total 9')
  await pointer(frame, 'pointerdown', 10)
  assert.ok(doc.activeElement === cursor)
  assert.equal(chosen.at(-1), 0)
  // Without options: the last point, the plain name and the legend with the values.
  const plain = put(ui.chart(queue))
  assert.equal($(plain, '.rc-scale span').textContent, '10')
  assert.ok(all(plain, '.rc-frame rect').every(rect => Number(rect.getAttribute('y')) >= 0))
  assert.equal(text($(plain, 'input')), '13:00, Queued 4, Running 5')
  assert.equal($(plain, 'input').getAttribute('aria-label'), 'Inspect data point')
  assert.equal($(plain, '.rc-readout').textContent, '13:00Queued 4Running 5')
  const line = put(ui.chart({ ...queue, kind: 'line', comparison: undefined, legend: undefined }))
  box($(line, 'input').parentElement, 300)
  await pointer($(line, 'input').parentElement, 'pointermove', 140)
  assert.equal($(line, 'input').value, '1', 'on a line the nearest point')
})

inPage('the first and the last word under many columns are whole', () => {
  const labels = Array.from({ length: 30 }, (_, i) => i + 1 + ' December')
  for (const kind of ['columns', 'area']) {
    const view = put(ui.chart({ kind, label: 'Days', headline: '', note: 'x', labels, values: labels.map((_, i) => i) }))
    const ticks = all(view, '.rc-tick')
    assert.deepEqual(ticks.map(el => el.textContent), ['1 December', '15 December', '30 December'])
    assert.deepEqual(ticks.map(el => el.dataset.edge), ['start', undefined, 'end'])
    for (const tick of [ticks[0], ticks[2]]) assert.ok(parseFloat(tick.style.maxWidth) >= 30)
  }
  assert.match(readFileSync(new URL('./ui/lib/charts.css', import.meta.url), 'utf8'), /\.rc-tick\[data-edge\] \{[^}]*overflow:visible; white-space:normal/)
  assert.deepEqual(all(put(ui.chart({ kind: 'columns', label: 'One', headline: '', note: 'x', labels: ['Only'], values: [1] })), '.rc-tick').map(el => el.textContent), ['Only'])
})

inPage('sparse lines read their samples by keys and pointer, with a legend and a gap for what is missing', async () => {
  const view = put(ui.sparseLines('Step', [{ label: 'Loss', points: [[0, 1], [10, .5], [100, .25]] }, { label: 'Rate', points: [[0, 3], [100, 1]], side: 'right' }], 'Waiting', { digits: 2 }))
  assert.equal($(view, 'figcaption').textContent, 'LossRate')
  const cursor = $(view, 'input'), frame = cursor.parentElement
  assert.equal(text(cursor), 'Step 100, Loss 0.25, Rate 1.00')
  cursor.value = '1'
  cursor.dispatchEvent(new w.Event('input'))
  assert.equal(text(cursor), 'Step 10, Loss 0.50, Rate —')
  box(frame, 100)
  await pointer(frame, 'pointermove', 60)
  assert.equal(cursor.value, '2')
  assert.equal($(view, '.rc-plot .rc-readout').textContent, 'Step 100Loss 0.25Rate 1.00')
})

inPage('area chart and grouped columns: legend, keys, tooltip and pointer', async () => {
  const props = { label: 'Load', labels: ['a', 'b', 'c'], unit: '%', series: [{ label: 'One', values: [1, null, 3] }, { label: 'Two', values: [4, 5, 6] }] }
  for (const component of [ui.AreaChart, ui.GroupedColumns]) {
    const { host } = await mount(component, props), cursor = $(host, '[role=slider]')
    assert.deepEqual(all(host, '.rd-plot-legend > span').map(el => el.textContent), ['One', 'Two'])
    assert.ok(!$(host, '.rd-chart-tip'))
    await act(async () => cursor.focus())
    assert.equal($(host, '.rd-chart-tip').textContent, 'aOne 1%Two 4%')
    await press(cursor, 'ArrowRight')
    assert.equal(text(cursor), 'b, One —, Two 5%')
    await press(cursor, 'End')
    assert.equal(text(cursor), 'c, One 3%, Two 6%')
    assert.ok((await press(cursor, 'Escape')).defaultPrevented)
    assert.ok(!$(host, '.rd-chart-tip'))
    assert.ok(!(await press(cursor, 'Escape')).defaultPrevented)
    box(cursor, 300)
    await pointer(cursor, 'pointermove', 5)
    assert.equal(text(cursor), 'a, One 1%, Two 4%')
  }
})

const macs = n => ['Mac studio north', 'Mac studio south', 'Mac mini in the kitchen', 'MacBook Pro', 'Mac studio attic', 'iMac hall', 'Mac mini 2', 'Mac mini 3'].slice(0, n)
  .map((name, i) => ({ name, jobs: 900 - i, images: 30, gpuMin: 812.5 + i, errors: i === 0 ? 1 : i === 1 ? null : 0 }))
const resize = (host, width) => act(async () => { for (const o of observers) if (host.contains(o.target)) o.report([{ target: o.target, contentRect: { width } }]) })
inPage('work per Mac names 1, 4 and 8 Macs in full, wide and in a narrow pane', async () => {
  for (const n of [1, 4, 8]) for (const width of [320, 480, 700, 1100]) {
    const { host } = await mount(ui.WorkloadBars, { perMac: macs(n) })
    await resize(host, width)
    const rows = $(host, '.rd-rows')
    const names = all(host, rows ? '.rd-rows strong' : '.rd-plot-names > span').map(el => el.textContent)
    assert.deepEqual(names, macs(n).map(mac => mac.name), n + ' at ' + width)
    if (n > 1 && width === 320) assert.ok(rows, 'rows of bars in a narrow pane')
    if (width === 1100) assert.ok(!rows)
    if (!rows) {
      assert.ok(parseFloat($(host, '.rd-plot-frame').style.minWidth) <= width, 'nothing to scroll')
      // Minutes on the right with their unit, counts on the left without one.
      const ticks = all(host, 'svg text').map(el => el.textContent)
      assert.ok(ticks.some(t => t.endsWith(' min')) && ticks.includes('0'))
      const height = $(host, '[data-series=Errors] path[data-value="1"]').getAttribute('d')
      assert.match(height, /^M/)
      assert.deepEqual(all(host, '[data-series=Errors] text').map(el => el.textContent), ['1'])
      const [, base, top] = height.match(/^M[\d.]+ ([\d.]+)V[\d.]+Q[\d.]+ ([\d.]+)/).map(Number)
      assert.ok(base - top >= 3, 'one error can be seen')
    } else {
      assert.equal($(rows, 'li [data-series="GPU minutes"] dd').textContent, '812.5 min')
      assert.equal($(rows, 'li [data-series=Errors] dd').textContent, '1')
      assert.ok($(rows, 'li [data-series=Errors] i[data-value="1"]'))
      if (n > 1) assert.equal(all(rows, '[data-series=Errors] dd')[1].textContent, '—')
    }
  }
})

inPage('the funnel compares each step with the first one and the one before it', async () => {
  const props = { label: 'Way', labels: ['Visits', 'Trials', 'Members'], values: [200, 100, 25] }
  for (const [form, view] of await both('funnel', ui.Funnel, props)) {
    const read = $(view, '[role=slider]')
    assert.deepEqual(all(view, '.rc-share').map(el => el.textContent), ['', '50%', '13%'], form)
    // Value and share are one piece: a share never falls alone onto the next line.
    assert.deepEqual(all(view, '.rc-metric > .rc-amount').map(el => el.textContent), ['200', '10050%', '2513%'])
    assert.equal(all(view, 'polygon').length, 3)
    await act(async () => read.focus())
    assert.equal(text(read), 'Visits, 200')
    await press(read, 'ArrowDown')
    assert.equal(text(read), 'Trials, 100, 50% of Visits')
    await press(read, 'End')
    assert.equal(text(read), 'Members, 25, 13% of Visits, 25% of Trials')
    assert.match($(view, '.rc-tip').textContent, /^Members25/)
    await pointer($(view, 'polygon'), 'pointermove')
    assert.equal($(view, '.rc-tip strong').textContent, 'Visits')
  }
  const none = await mount(ui.Funnel, { ...props, values: [0, 0, 0] })
  assert.deepEqual(all(none.host, '.rc-share').map(el => el.textContent), ['', '—', '—'])
  const empty = await mount(ui.Funnel, { label: 'Way', labels: [], values: [] })
  assert.equal($(empty.host, '[role=status]').textContent, 'No data yet')
  assert.throws(() => ui.chart({ kind: 'funnel', headline: '', note: 'x', ...props, values: [1] }), /values length/)
})

inPage('the histogram has its ranges on the axis, in the reading and in the table', async () => {
  const props = { label: 'Time', edges: [0, 5, 10, 15], values: [3, 5, 0], rangeUnit: ' min' }
  for (const [form, view] of await both('histogram', ui.Histogram, props)) {
    const read = $(view, '[role=slider]')
    assert.deepEqual(all(view, '.rc-axis span').map(el => el.textContent), ['0 min', '5 min', '10 min', '15 min'], form)
    assert.deepEqual(all(view, '.rc-scale span').map(el => el.textContent), ['6', '3', '0'])
    assert.deepEqual(all(view, '.rc-column span').map(el => Math.round(parseFloat(el.style.height))), [50, 83, 0])
    await act(async () => read.focus())
    assert.equal(text(read), '0 to 5 min, 3, 38% of the total')
    await press(read, 'ArrowRight')
    assert.equal($(view, '.rc-tip').textContent, '5 to 10 min563% of the total')
    await press(read, 'ArrowUp')
    assert.equal(text(read), '10 to 15 min, 0, 0% of the total')
    await press(read, 'Home')
    assert.equal(read.getAttribute('aria-valuenow'), '0')
    await pointer(all(view, '.rc-column')[1], 'pointermove')
    assert.equal($(view, '.rc-tip strong').textContent, '5 to 10 min')
  }
  assert.equal($(put(ui.chart({ kind: 'histogram', headline: '', note: 'x', ...props })), 'tbody tr').textContent, '0 to 5 min338%')
  const many = put(ui.chart({ kind: 'histogram', headline: '', note: 'x', label: 'Many', edges: Array.from({ length: 41 }, (_, i) => i * 1000), values: Array(40).fill(1) }))
  const ticks = all(many, '.rc-axis span').map(el => el.textContent)
  assert.ok(ticks.length <= 6 && ticks[0] === '0' && ticks.at(-1) === '40,000')
  assert.match(text($(put(ui.chart({ kind: 'histogram', headline: '', note: 'x', ...props, rangeUnit: undefined, formatEdge: v => 'no. ' + v })), '[role=slider]')), /^no\. 0 to no\. 5,/)
  for (const bad of [{ edges: [0, 5, 10] }, { edges: [0, 5, 5, 6] }, { edges: [0, 5, NaN, 6] }, { values: [1, -1, 2] }]) assert.throws(() => ui.chart({ kind: 'histogram', headline: '', note: 'x', ...props, ...bad }), RangeError)
  const empty = await mount(ui.Histogram, { label: 'Time', edges: [], values: [], empty: 'Too early' })
  assert.equal($(empty.host, 'figure').textContent, 'Too early')
})

inPage('the server draws the same start of each part', () => {
  for (const [component, props] of [[ui.BarList, reasons], [ui.Heatmap, hours]]) {
    const html = server.renderToStaticMarkup(React.createElement(component, props))
    assert.match(html, /role="slider"/)
    assert.doesNotMatch(html, /NaN|undefined|rc-tip/)
  }
  assert.match(server.renderToStaticMarkup(React.createElement(ui.WorkloadBars, { perMac: macs(1) })), /Mac studio north/)
})

inPage('Macs with short names are all in view: columns that would scroll become rows', async () => {
  const perMac = n => Array.from({ length: n }, (_, i) => ({ name: 'Mac ' + (i + 1), jobs: 9 - i, images: 30, gpuMin: 12 + i, errors: 0 }))
  const { host, render } = await mount(ui.WorkloadBars, { perMac: perMac(8) })
  for (const [width, rows] of [[288, true], [420, true], [700, false], [288, true]]) {
    await resize(host, width)
    assert.equal(Boolean($(host, '.rd-rows')), rows, width + ' px')
    assert.equal(all(host, rows ? '.rd-rows strong' : '.rd-plot-names > span').length, 8)
    if (!rows) assert.ok(parseFloat($(host, '.rd-plot-frame').style.minWidth) <= width)
  }
  await render({ perMac: perMac(3) })
  assert.ok(!$(host, '.rd-rows'), 'three have room as columns')
  // Without names="all" many groups still scroll.
  const plain = await mount(ui.GroupedColumns, { label: 'x', labels: perMac(8).map(mac => mac.name), series: [{ label: 'Jobs', values: Array(8).fill(1) }] })
  await resize(plain.host, 288)
  assert.ok($(plain.host, '.rd-plot-frame') && !$(plain.host, '.rd-rows'))
})

inPage('data that goes and comes back starts with a closed table and without a tooltip', async () => {
  const cases = [[ui.BarList, reasons, { ...reasons, labels: [], values: [] }], [ui.Heatmap, hours, { ...hours, rows: [], columns: [], matrix: [] }],
    [ui.Funnel, reasons, { ...reasons, labels: [], values: [] }], [ui.Histogram, { label: 'Time', edges: [0, 5, 10], values: [3, 5] }, { label: 'Time', edges: [], values: [] }]]
  for (const [component, props, none] of cases) {
    const { host, render } = await mount(component, props)
    const open = () => act(async () => { const details = $(host, 'details'); details.open = true; details.dispatchEvent(new w.Event('toggle')) })
    const again = async (gap, why) => {
      await render(gap)
      await render(props)
      assert.ok(!$(host, '.rc-tip,.rc-on'), why)
      assert.ok(!$(host, 'details').open && !$(host, 'table'), why)
      assert.equal($(host, 'summary').textContent, 'View data', why)
    }
    await open()
    assert.equal($(host, 'summary').textContent, 'Hide data')
    // New data alone changes neither.
    await render({ ...props, label: 'Other' })
    assert.equal($(host, 'summary').textContent, 'Hide data')
    await again(none, 'table')
    await open()
    await again({ ...props, table: false }, 'no table')
    await act(async () => $(host, '[role=slider]').focus())
    assert.ok($(host, '.rc-tip'))
    await again(none, 'focus')
    await pointer(all(host, '[data-at]')[0], 'pointermove')
    assert.ok($(host, '.rc-tip'))
    await again(none, 'hover')
    await pointer(all(host, '[data-at]')[0], 'pointermove')
    assert.ok($(host, '.rc-tip'), 'and it still reads')
  }
})

inPage('a point without words of its own has the ones of the chart', () => {
  const view = put(ui.chart({ ...queue, selected: 2, read: i => i === 2 ? { headline: 'Latest', note: 'Now' } : i === 1 ? undefined : { text: 'x' } }))
  const cursor = $(view, 'input'), words = () => [$(view, '.rc-headline').textContent, $(view, '.rc-reading .rc-caption').textContent]
  for (const [at, expected] of [[2, ['Latest', 'Now']], [0, ['Total 9', 'Today']], [2, ['Latest', 'Now']], [1, ['Total 9', 'Today']]]) {
    cursor.value = String(at)
    cursor.dispatchEvent(new w.Event('input'))
    assert.deepEqual(words(), expected)
  }
})

inPage('bars, steps and cells refuse blank words and options they do not draw', () => {
  const base = { headline: '', note: 'x' }
  for (const kind of ['ranked', 'funnel']) {
    assert.throws(() => ui.chart({ ...base, kind, ...reasons, labels: ['a', ' ', 'c'] }), /Invalid chart labels/)
    for (const [key, value] of [['goals', [1, 2, 3]], ['comparison', [1, 2, 3]], ['legend', ['a', 'b']]]) assert.throws(() => ui.chart({ ...base, kind, ...reasons, [key]: value }), new RegExp('Invalid chart ' + key))
  }
  for (const kind of ['heatmap', 'calendar']) for (const more of [{ rows: ['Mon', ''] }, { columns: ['a', ' ', 'c'] }]) assert.throws(() => ui.chart({ ...base, kind, ...hours, ...more }), /Invalid chart (rows|columns)/)
})

inPage('fine ranges have names of their own', () => {
  const names = (edges, more) => all(put(ui.chart({ kind: 'histogram', headline: '', note: 'x', label: 'Fine', edges, values: Array(edges.length - 1).fill(1), ...more })), 'tbody th').map(el => el.textContent)
  assert.deepEqual(names([0, .001, .002], { rangeUnit: ' s' }), ['0 to 0.001 s', '0.001 to 0.002 s'])
  assert.deepEqual(names([1, 1.0015, 1.003, 500]), ['1 to 1.0015', '1.0015 to 1.003', '1.003 to 500'])
  assert.deepEqual(names([0, .1, .1 + .2, 1 / 3 + 1]), ['0 to 0.1', '0.1 to 0.3', '0.3 to 1.33'])
})

inPage('a tooltip stands at its mark in both directions, and the numbers of a step never squeeze its name', () => {
  // Both need a layout to be seen: the browser run measures them. This keeps the rules.
  const styles = readFileSync(new URL('./ui/lib/charts.css', import.meta.url), 'utf8')
  for (const rule of styles.match(/\.rc-tip[^{]*\{[^}]*\}/g)) assert.doesNotMatch(rule, /[\s;{](left|right):/)
  assert.match(styles, /\.rc-tip\[data-side\$=end\] \{ inset-inline:auto 0 \}/)
  assert.match(styles, /\.rc-steps > \.rc-metric \{ flex-wrap:wrap/)
})

inPage('chart data is text, a changed view is a new plot, and the colors stand on every page', () => {
  const view = put(ui.chart([{ kind: 'ranked', headline: '<b>x</b>', note: 'n', ...reasons, labels: ['<img src=x>', 'b', 'c'] }, { kind: 'heatmap', headline: 'h', note: 'n', ...hours }]))
  assert.ok(!$(view, 'img,b'))
  const select = $(view, 'select')
  select.selectedIndex = 1
  select.onchange()
  assert.equal(all(view, '.rc-plot').length, 1)
  assert.equal($(view, '.rc-plot').dataset.kind, 'heatmap')
  assert.equal($(view, 'thead').textContent, 'PeriodMonTue')
  assert.ok(Object.keys(chartDemos).length >= 9)
  // The columns lie over the frame, so their place comes after the general one of a reading.
  const styles = readFileSync(new URL('./ui/lib/charts.css', import.meta.url), 'utf8')
  assert.ok(styles.indexOf('.rc-columns { position:absolute') > styles.indexOf('.rc-read { position:relative'))
  assert.match(styles, /\.rx2, \.rc-chart \{\n  --rc-blue:/)
})

test('forced colors draw an edge around the columns of the histogram, as around the steps of the funnel', () => {
  const styles = readFileSync(new URL('./ui/lib/charts.css', import.meta.url), 'utf8')
  const forced = styles.slice(styles.indexOf('@media (forced-colors: active)'))
  assert.match(forced, /\.rc-steps polygon \{ stroke:CanvasText;/)
  assert.match(forced, /\.rc-column > span \{ outline:1px solid CanvasText; outline-offset:-1px \}/)
})

test('a number in the funnel is never broken: its column grows with it and the unit takes the next line', () => {
  const styles = readFileSync(new URL('./ui/lib/charts.css', import.meta.url), 'utf8')
  const rule = name => styles.match(new RegExp('^\\' + name + ' \\{([^}]*)\\}', 'm'))[1]
  assert.match(rule('.rc-steps'), /grid-template-columns:minmax\(0,1\.35fr\) minmax\(min-content,1fr\)/)
  assert.match(rule('.rc-steps > .rc-metric'), /min-width:130px/)
  assert.doesNotMatch(rule('.rc-amount'), /overflow-wrap|word-break/)
})

inPage('unknown rings, neutral bars and incomplete inline trends retain their readings', async () => {
  const gauge = put(ui.chart({ ...header, kind:'gauge', labels:['Memory'], values:[null], goals:[100] }))
  assert.equal(all(gauge, 'circle').length, 1)
  assert.match($(gauge, 'table').textContent, /Unknown/)
  const ring = await mount(ui.Ring, {label:'Memory', value:null, max:100, color:'red'})
  assert.equal($(ring.host, 'circle').getAttribute('stroke-dasharray'), '3 5')
  assert.equal($(ring.host, 'svg').getAttribute('aria-label'), 'Memory Unknown')
  assert.doesNotMatch(ring.host.textContent, /0%/)
  const circle = async props => { const {host} = await mount(ui.Ring, {label:'Memory', value:40, max:100, color:'red', ...props}); return [$(host,'circle'), $(host,'text'), $(host,'[stroke-width]')] }
  const [line, percent, drawn] = await circle({})
  assert.deepEqual([line.getAttribute('r'), drawn.getAttribute('stroke-width'), percent.getAttribute('font-size')], ['32','6','13'])
  const [wide, large, thick] = await circle({strokeWidth:8, inset:10, labelSize:16})
  assert.deepEqual([wide.getAttribute('r'), thick.getAttribute('stroke-width'), large.getAttribute('font-size')], ['26','8','16'])
  const meter = await mount(ui.Meter, {label:'Disk', value:40, height:4})
  assert.equal($(meter.host,'meter').style.getPropertyValue('--rd-meter-h'), '4px')
  const list = {label:'Countries', labels:['Norway'], values:[38], tone:'neutral'}
  for (const host of [put(ui.chart({...header,...list,kind:'ranked'})), (await mount(ui.BarList,list)).host]) {
    assert.ok($(host, '.rc-neutral .rc-fill'))
    assert.match(text($(host,'[role=slider]')), /Norway, 38/)
  }
  const {sparkline, stackedMeter, meterBar} = await import('./ui/lib/index.js')
  assert.equal(meterBar('Disk', 40, 100, {height:4}).style.getPropertyValue('--rd-meter-h'), '4px')
  assert.equal(meterBar('Disk', 40).style.getPropertyValue('--rd-meter-h'), '')
  const segments = [{value:38, description:'Norway', color:'blue'}]
  const distribution = await mount(ui.Distribution,{label:'Countries', segments, tone:'neutral'})
  for (const bar of [stackedMeter('Countries',segments,{tone:'neutral'}).firstChild, $(distribution.host,'.rd-stacked-meter span')]) {
    assert.equal(bar.style.backgroundColor,'var(--ui-tertiary)')
  }
  const values = [1,2,null,4,3], options = {smooth:false,partialIndex:4}
  assert.throws(()=>sparkline('Visits',values,'line',{partialIndex:5}),/partial index/)
  const trend = await mount(ui.Trend,{label:'Visitors',values,...options})
  for (const graphic of [sparkline('Visitors',values,'line',options), $(trend.host,'svg')]) {
    assert.equal(all(graphic,'polyline').length,2)
    assert.ok($(graphic,'polyline.rd-incomplete'))
    assert.ok($(graphic,'line.rd-incomplete'))
    assert.match($(graphic,'desc').textContent,/Unknown, 4, 3 so far/)
  }
})

const hourSlots = Array.from({length:24},(_,i) => String(i).padStart(2,'0')+':00')
const hourlyJobs = {
  label:'Jobs', labels:hourSlots, stacked:true, partialIndex:14,
  series:[{label:'Text',values:hourSlots.map((_,i)=>i<15 ? 4 : null)}, {label:'Clips',values:hourSlots.map((_,i)=>i<15 ? 6 : null)}],
  overlayLine:{label:'Yesterday',values:hourSlots.map(()=>12),color:'gray'},
  bands:[{from:12.5,to:14.5,label:'Paused'}], target:{label:'Plan',value:16}
}
inPage('stacked slots reserve no width for yesterday and read all marks under keys and pointer', async () => {
  const view = await mount(ui.GroupedColumns,hourlyJobs)
  const {host} = view
  await resize(host,320)
  const cursor = $(host,'.rd-cursor'), first = $(host,'[data-series=Text] rect'), second = $(host,'[data-series=Clips] rect')
  assert.equal(first.getAttribute('x'),second.getAttribute('x'))
  assert.ok(+second.getAttribute('y') < +first.getAttribute('y'))
  assert.equal(all(host,'[data-series=Text] rect')[14].getAttribute('opacity'),'0.5')
  assert.equal($(host,'[data-series=Yesterday] path').getAttribute('stroke'),'gray')
  assert.deepEqual(all(host,'.rd-plot-legend span').map(s=>s.textContent),['Text','Clips','Yesterday','Paused'])
  assert.deepEqual(all(host,'svg text').filter(t=>t.textContent.includes(':')).map(t=>t.textContent),['00:00','06:00','12:00','18:00','24:00'])
  assert.ok(!all(host,'svg text').some(t=>t.textContent==='Paused'))
  // The partial slot is lighter and has its line, and no word is written unless one is given.
  assert.ok(!all(host,'svg text').some(t=>t.textContent==='Now'))
  const now = () => $(host,'line[stroke-dasharray="2 3"][y1="2"]'), slot = +first.getAttribute('width'), edge = +$(host,'line[data-base]').getAttribute('x1')
  const middle = +now().getAttribute('x1')
  assert.equal($(host,'.rd-plot-legend').style.paddingInlineStart, edge+'px')
  assert.equal($(host,'line[data-base]').getAttribute('stroke'), 'color-mix(in srgb, var(--ui-ink) 22%, transparent)')
  assert.equal($(host,'rect[rx]').getAttribute('rx'), '4')
  assert.ok($(host,'.rd-plot-legend i.rd-overlay'))
  await view.render({...hourlyJobs,partialMarker:{at:14.25,label:'Now'},overlayLine:{...hourlyJobs.overlayLine,symbol:'square'},legendInset:false,baselineColor:'red',tickOffset:{x:-2,y:1}})
  assert.ok(Math.abs(+now().getAttribute('x1') - (middle - slot/4)) < slot/8, 'the line stands at the moment given')
  assert.ok(all(host,'svg text').some(t=>t.textContent==='Now'))
  assert.equal($(host,'.rd-plot-legend i.rd-overlay'), null)
  // Not inset: the legend stands in the middle of the plot, between the axes, and not of the whole figure.
  const legend = $(host,'.rd-plot-legend')
  assert.ok(!legend.hasAttribute('data-inset') && parseFloat(legend.style.paddingInlineStart) > 0 && legend.style.paddingInlineEnd !== '')
  await view.render({...hourlyJobs,bands:[{from:12.5,to:14.5,label:'Paused',radius:0}]})
  assert.equal($(host,'svg rect[fill="var(--ui-stroke)"]').getAttribute('rx'), '0', 'a band takes its own corner')
  await view.render({...hourlyJobs,partialMarker:{at:14.25,label:'Now'},overlayLine:{...hourlyJobs.overlayLine,symbol:'square'},legendInset:false,baselineColor:'red',tickOffset:{x:-2,y:1}})
  assert.equal($(host,'line[data-base]').getAttribute('stroke'), 'red')
  await view.render({...hourlyJobs,partialMarker:false})
  assert.equal(now(), null)
  assert.equal(all(host,'[data-series=Text] rect')[14].getAttribute('opacity'),'0.5')
  await view.render({...hourlyJobs,partialIndex:undefined,partialMarker:{at:9.5}})
  assert.ok(now())
  assert.equal(all(host,'[data-series=Text] rect')[14].getAttribute('opacity'),null)
  await view.render({...hourlyJobs,series:hourlyJobs.series.map(s=>({...s,values:s.values.map(v=>v && v*1000)})),overlayLine:undefined,target:undefined})
  assert.deepEqual(all(host,'svg text').map(t=>t.textContent).filter(t=>/k$|^0$/.test(t)), ['0','5k','10k'])
  await view.render({...hourlyJobs,formatTick:v=>v+' jobs'})
  assert.ok(all(host,'svg text').some(t=>t.textContent==='16 jobs'))
  await view.render(hourlyJobs)
  await act(async()=>cursor.focus())
  await press(cursor,'End')
  assert.match(text(cursor), /Total —/)
  box(cursor,240)
  await pointer(cursor,'pointermove',135)
  await press(cursor,'ArrowRight')
  for (const term of ['14:00','Text 4','Clips 6','Yesterday 12','Total 10','Paused','Plan 16','Now']) {
    assert.ok(text(cursor).includes(term),term)
    assert.ok($(host,'.rd-chart-tip').textContent.includes(term),term)
  }
  const width = first.getAttribute('width')
  await view.render({...hourlyJobs,overlayLine:undefined})
  assert.equal($(host,'[data-series=Text] rect').getAttribute('width'),width)
  const dom = put(ui.chart({...header,...hourlyJobs,kind:'columns',selected:14}))
  const input = $(dom,'input')
  input.focus()
  for (const term of ['14:00','Text 4','Clips 6','Yesterday 12','Total 10','Paused','Plan 16','Now']) {
    assert.ok(text(input).includes(term),term)
    assert.ok($(dom,'.rc-inspect').textContent.includes(term),term)
  }
  assert.match($(dom,'table').textContent,/TextClipsTotalYesterdayPlan/)
  assert.equal($(dom,'.rc-inspect').hidden,false)
  await press(input,'Escape')
  assert.equal($(dom,'.rc-inspect').hidden,true)
  assert.throws(()=>ui.chart({...header,...hourlyJobs,kind:'columns',bands:[{from:4,to:2,label:'Paused'}]}),/band/)
  assert.throws(()=>ui.chart({...header,...hourlyJobs,kind:'columns',bands:[{from:2,to:4,label:'Paused',radius:-1}]}),/band/)
  assert.throws(()=>ui.chart({...header,...hourlyJobs,kind:'columns',partialMarker:{at:25}}),/partial marker/)
  assert.throws(()=>ui.chart({...header,...hourlyJobs,kind:'columns',partialIndex:undefined,partialMarker:{}}),/partial marker/)
  assert.equal($(dom,'.rc-now').textContent,'')
  const placed = put(ui.chart({...header,...hourlyJobs,kind:'columns',partialMarker:{at:12,label:'Now'},bands:[{from:2,to:8,label:'Paused',showLabel:false}]}))
  assert.equal($(placed,'.rc-now').textContent,'Now')
  assert.equal($(placed,'.rc-now').style.left,'50%')
  assert.equal($(placed,'.rc-band span').textContent,'')
  assert.equal($(put(ui.chart({...header,...hourlyJobs,kind:'columns',partialMarker:false})),'.rc-now'),null)
  assert.throws(()=>ui.chart({...header,...hourlyJobs,kind:'columns',overlayLine:{label:'x',values:[1]}}),/overlay/)
})

inPage('the partial area ends with a dashed line and dot, without a bridge over missing days', async () => {
  const labels = ['a','b','c','d','e','f'], values = [1,2,null,4,3,2]
  const opts = {label:'Visitors',labels,smooth:false,partialIndex:5}
  const {host,render} = await mount(ui.AreaChart,{...opts,series:[{label:'Visits',values}]})
  const d = put(ui.chart({...header,...opts,kind:'area',values}))
  assert.equal(all(d,'polygon').length,2)
  assert.equal(all(d,'polyline').length,3)
  assert.ok($(d,'polyline[stroke-dasharray]'))
  assert.ok($(d,'.rc-now'))
  assert.match(text($(d,'input')),/so far/)
  assert.match($(d,'table').textContent,/Unknown/)
  assert.equal(all(host,'path[fill=none]').length,3)
  assert.ok(all(host,'path').every(p=>!p.getAttribute('d').includes('C')))
  assert.ok($(host,'path[stroke-dasharray]') && $(host,'line[stroke-dasharray="2 3"]') && $(host,'circle'))
  await render({...opts,series:[{label:'Visits',values:[1,2,null,4,null,2]}]})
  assert.equal($(host,'path[stroke-dasharray]'),null)
  assert.ok($(host,'circle'))
})

inPage('12 to 400 slots fit the frame and keep the full edge names',async()=>{
  for (const n of [12,30,400]) {
    const labels = Array.from({length:n},(_,i)=>i===n-1?'Today so far, local time':i+' December')
    const props = {label:'Days',labels,series:[{label:'Posts',values:labels.map(()=>2)}],bands:[{from:n/2,to:n,label:'Paused'}]}
    const {host} = await mount(ui.GroupedColumns,props)
    await resize(host,288)
    assert.equal($(host,'.rd-plot-frame').style.minWidth,'288px')
    assert.equal(all(host,'path[data-value]').length,n)
    assert.doesNotMatch(host.innerHTML,/NaN|Infinity/)
    for (const label of [labels[0],labels.at(-1),'Paused']) assert.ok(all(host,'text').some(t=>t.textContent===label))
  }
  for (const [type,i,term] of [['columns',4,'Yesterday'],['columns',5,'Paused'],['trend',3,'Visitors'],['rings',3,'Unknown'],['ranked',2,'Norway']]) {
    assert.ok(put(chartDemos[type](i)).textContent.includes(term))
  }
})
