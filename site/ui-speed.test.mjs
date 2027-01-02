// Budgets that hold with any number of rows: what is drawn, what is asked for and what is kept does not grow with the whole.
// Times are measured in a browser with ui-checks/speed.mjs --check.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { thin } from './ui/lib/chart-samples.js'
import { pagedRows } from './ui/lib/paged.js'
import { limits, many } from './ui/lib/many.js'

const turn = () => new Promise(done => setTimeout(done, 0))
const wait = ms => new Promise(done => setTimeout(done, ms))
const source = name => readFileSync(new URL('./ui/lib/' + name, import.meta.url), 'utf8')

test('a line of fifty thousand values is drawn with the points of its width, peaks included', () => {
  const points = Array.from({ length: 50000 }, (_, i) => [i * 320 / 49999, i === 31337 ? -500 : i === 777 ? 900 : (i * 7919) % 97])
  const out = thin(points, .25)
  assert.ok(out.length <= 4 * 1281, String(out.length))
  assert.deepEqual([out[0], out.at(-1)], [points[0], points.at(-1)])
  assert.ok(out.includes(points[31337]) && out.includes(points[777]), 'the lowest and the highest stay')
  assert.ok(out.every((p, i) => !i || p[0] >= out[i - 1][0]), 'in their order')
  assert.equal(new Set(out).size, out.length, 'no point twice')
  const few = points.filter((_, i) => i % 50 === 0)
  assert.equal(thin(few, .25), few, 'a line with fewer points than its width is left as it is')
  assert.match(source('chart-series.js'), /thin\(group\.map\(i => \[x\(i\), y\(line\.values\[i\]\)\]\), \.25\)/)
  assert.match(readFileSync(new URL('./ui-checks/react-src/react-charts.tsx', import.meta.url), 'utf8'), /=> thin\(indices\.map\(/)
  assert.match(source('charts.js'), /\(d\.labels\?\.length \?\? 0\) > 500 \? \(\) => dataTable\(d,data\) : null/, 'the table of a long series is made when it is opened')
})

test('rows in pieces: as long as the whole from the start, each piece asked for once, late answers dropped', async () => {
  const asked = [], changes = []
  let order = 'a'
  const load = (page, { offset, limit }) => {
    const from = order
    asked.push([from, page, offset, limit])
    return new Promise(done => setTimeout(() => done({ rows: Array.from({ length: limit }, (_, i) => ({ id: from + (offset + i) })), total: 50000 }), from === 'a' && page === 7 ? 30 : 1))
  }
  const store = pagedRows({ total: 50000, load, onChange: (rows, total) => changes.push([rows.length, total]) })
  assert.deepEqual([store.rows.length, store.total, store.rows[0]], [50000, 50000, undefined])
  store.need(0, 40); store.need(0, 40); store.need(90, 130)
  await wait(15)
  assert.deepEqual(asked, [['a', 0, 0, 100], ['a', 1, 100, 100]], 'a piece is asked for once')
  assert.deepEqual([store.rows.length, store.rows[0].id, store.rows[199].id, store.rows[200]], [50000, 'a0', 'a199', undefined])
  assert.ok(changes.length >= 1 && changes.every(([length, total]) => length === 50000 && total === 50000), 'the length never changes, so the scroll bar is steady')
  const kept = store.rows[5]
  store.need(250, 260)
  await wait(15)
  assert.equal(store.rows[5], kept, 'a row that stayed is the same object')
  // Another order while a piece is on its way: its answer is dropped.
  store.need(700, 710)
  order = 'b'
  store.reset()
  await wait(60)
  assert.deepEqual([store.rows[0].id, store.rows[700], store.rows[150]], ['b0', undefined, undefined])
  // The whole can change with an answer.
  store.put(0, [{ id: 'x' }], 1)
  assert.deepEqual([store.rows.length, store.total], [1, 1])
  assert.throws(() => pagedRows({ pageSize: 0, load() {} }), /pageSize/)
})

test('rows in pieces: memory does not grow with the whole', async () => {
  const store = pagedRows({ total: 50000, keep: 3, load: (page, { limit }) => Array.from({ length: limit }, (_, i) => ({ id: page * 100 + i })) })
  for (const first of [0, 100, 200, 300, 400]) { store.need(first, first + 50); await turn(); await turn() }
  assert.equal(store.rows.filter(Boolean).length, 300)
  assert.deepEqual([store.rows[0], store.rows[450].id], [undefined, 450], 'the pieces farthest from what is in view are let go')
})

test('a part that draws every row warns once on a development page, and never on a released one', () => {
  const said = [], warn = console.warn
  console.warn = text => said.push(text)
  try {
    assert.equal(many('columnList', 50000, 'virtualColumnList'), false, 'no page')
    globalThis.location = { protocol: 'https:', hostname: 'example.com' }
    assert.equal(many('columnList', 50000, 'virtualColumnList'), false, 'a released page')
    globalThis.location = { protocol: 'http:', hostname: 'localhost' }
    assert.equal(many('columnList', limits.rows, 'virtualColumnList'), false)
    assert.equal(many('columnList', 50000, 'virtualColumnList'), true)
    assert.equal(many('columnList', 50000, 'virtualColumnList'), false, 'once')
    assert.deepEqual(said, ['@remixxx/ui: columnList draws every one of its 50000 rows. Above 500 rows use virtualColumnList.'])
  } finally {
    console.warn = warn
    globalThis.location = undefined
  }
  assert.match(source('column-list.js'), /if \(!virtual\) many\('columnList', p\.rows\.length, 'virtualColumnList'\)/)
  assert.match(source('page.js'), /many\('itemList', p\.items\.length, 'virtualList'\)/)
  assert.match(source('index.js'), /many\('navList', rows\.length, 'virtualList'\)/)
  assert.match(source('desktop.js'), /many\('dataTable', rows\.length, 'virtualColumnList'\)/)
})

test('the budgets of the browser check name the parts that take any number of rows, at fifty thousand', () => {
  const budget = JSON.parse(readFileSync(new URL('./ui-checks/speed-budget.json', import.meta.url), 'utf8'))
  for (const part of ['virtualColumnList', 'menu', 'chart', 'logList']) {
    const most = budget[part + ' 50000']
    assert.ok(most && most.first <= 100 && most.nodes <= 1000 && most.restLayouts === 0, part)
  }
})
