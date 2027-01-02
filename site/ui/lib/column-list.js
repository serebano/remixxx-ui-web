// Column list: rows with columns whose cells hold links and buttons. A row opens a page or folds open in place,
// boxes choose several rows, and the heads sort. A real table. One definition on core.js in two sizes: columnList draws
// every row, virtualColumnList draws the rows in view on the engine of the virtual list. Styles are in column-list.css.
import { actionButton, held, typedOf } from './action-bar.js'
import { dom } from './core.js'
import { glyph } from './glyph.js'
import { labelsFor } from './labels.js'
import { many } from './many.js'
import { view as footView } from './list-foot.js'
import { inside } from './rows.js'
import { actionData, cls, spin } from './spinner.js'
import { headingHint } from './heading-hint.js'
import { tableKeys } from './table-keys.js'

/** Below this width the cells go under the name. The same number is in column-list.css. */
const NARROW = 560
/** The height of a row for each density, in CSS pixels: the least in a list that draws every row, the exact one in a virtual list. */
const ROW = { compact: 36, regular: 44, roomy: 56 }
/**
 * A look is a set of six settings and nothing else: a frame, a fill behind the heads, heads in the weight of a heading, the name of
 * a row in that weight, the density, and where the second line of a row stands. Each setting can be given by itself and wins.
 */
const LOOKS = {
  plain: [false, false, true, false, 'compact', 'column'],
  framed: [true, false, false, false, 'regular', 'under'],
  'framed-strong': [true, false, true, true, 'roomy', 'under'],
  'framed-header': [true, true, true, true, 'roomy', 'under'],
}
const NOTE = ' note'
/** The props with the look worked out: every setting has its value, and the second line has its column when it stands in one. */
function shaped(p) {
  const [framed, headFill, headStrong, nameStrong, density, meta] = LOOKS[p.look] || LOOKS.plain
  const dense = ROW[p.density] ? p.density : density, note = (p.meta || meta) === 'column' && p.metaColumn
  return {
    ...p, framed: p.framed ?? framed, headFill: p.headFill ?? headFill, headStrong: p.headStrong ?? headStrong, nameStrong: p.nameStrong ?? nameStrong, density: dense,
    rowHeight: p.rowHeight ?? ROW[dense], headHeight: dense === 'compact' ? 36 : 44, note: !!note,
    columns: note && p.columns.length ? [p.columns[0], { id: NOTE, label: note.label, width: note.width ?? 'minmax(0, 2fr)', narrow: 'plain', note: true }, ...p.columns.slice(1)] : p.columns,
  }
}
const NOBODY = { ids: new Set }
export const columnListLooks = /* @__PURE__ */ Object.freeze(Object.keys(LOOKS))
const SORT = { ascending: 'arrowUp', descending: 'arrowDown' }
const CONTROL = 'a, button, input, select, textarea, label, summary, [tabindex], [contenteditable]'

// Content can be a function, so a long list makes the content of a row when it draws the row.
const list = content => {
  if (typeof content === 'function') content = content()
  return content == null || content === false || content === '' ? [] : Array.isArray(content) ? content : [content]
}
const slot = (h, key, className, content, tag = 'div') => (content = list(content)).length ? h(tag, { key, className }, ...content) : null
const track = (width, first) => width === undefined ? first ? 'minmax(0, 2fr)' : 'minmax(0, 1fr)' : typeof width === 'number' ? width + 'px' : width
// A list that scrolls sideways knows its width before it is drawn: each column has a least width, and those that may grow share the rest.
const LEAST = [240, 140]
const wideTrack = (width, first) => {
  const least = LEAST[first ? 0 : 1] + 'px', grows = width === undefined || /fr|auto|minmax/.test(width)
  return !grows ? { least: track(width), track: track(width) } : { least, track: first ? least : `minmax(${least}, ${/^[\d.]+fr$/.test(width) ? width : '1fr'})` }
}
// A callback gets its own arguments and, for something with a typed action, that action last.
const tell = (fn, a, ...args) => { const typed = typedOf(a); typed ? fn?.(...args, typed) : fn?.(...args) }
const nameOf = row => row.label || (typeof row.title === 'string' ? row.title : row.id)

/** `within` is the virtual list inside the component, or nothing: then every row is drawn. */
function make(self, within) {
  const inner = within?.(self, { count: 0, rowHeight: ROW.compact, initialRows: 30 }), virtual = inner?.e
  // `units`: what the virtual list counts. Row i is 2i, what is folded open under it is 2i + 1. Null: every row is one unit.
  let p = shaped(self.props), rows, units = null, folds = false, sort, resort = false, narrow = false, el = null, words
  let drawn = new Map, next, sign = '', last, shift = false, chosen = {}, box = null
  // The control that has focus, so it keeps it when its row moves, and its neighbour gets it when the row goes.
  let focus = null, at = -1, drawing = false
  // With `grid`: the arrow keys between the cells, and the cell they were at last.
  let keys = null, empty = false, moved = false, hold = 0
  const spot = { row: 0, column: 0 }

  const open = row => folds && !!row && row.expanded === true && row.detail != null
  const unit = u => units ? units[u] : u * 2
  const key = u => { const x = unit(u), row = rows[x >> 1]; return row ? x & 1 ? row.id + ' more' : row.id : ' ' + (x >> 1) }
  function count() {
    if (!folds) return null
    const out = []
    for (let i = 0; i < rows.length; i++) { out.push(i * 2); if (open(rows[i])) out.push(i * 2 + 1) }
    return out
  }
  // The row at the upper edge, and how far it is scrolled past it.
  function edge(before, old) {
    const { s } = virtual
    if (!s.view || s.top <= 0) return null
    let lo = 0, hi = s.n - 1
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; virtual.offsetOf(mid) <= s.top ? lo = mid : hi = mid - 1 }
    const x = old ? old[lo] : lo * 2
    return { i: x >> 1, more: x & 1, id: before[x >> 1]?.id, past: s.top - virtual.offsetOf(lo) }
  }
  // Tells the virtual list which units are other ones now. A row that only arrived in its place is no other one.
  function change(before, old, all) {
    const b = units || rows
    const same = (i, j) => {
      const x = old ? old[i] : i * 2, y = unit(j), r = before[x >> 1], q = rows[y >> 1]
      return !((x ^ y) & 1) && (r === q || !r || !q || r.id === q.id)
    }
    let first = 0, m = (old || before).length, n = b.length
    if (!all) {
      while (first < m && first < n && same(first, first)) first++
      while (m > first && n > first && same(m - 1, n - 1)) { m--; n-- }
    }
    if (m > first || n > first) virtual.change(first, m - first, n - first, true)
  }
  // The row that was at the upper edge stays there, wherever it is now.
  function stay({ i, more, id, past }) {
    if (id !== undefined && rows[i]?.id !== id) { const now = rows.findIndex(row => row?.id === id); if (now >= 0) i = now }
    i = Math.max(0, Math.min(i, rows.length - 1))
    let u = units ? units.indexOf(i * 2 + more) : i
    if (u < 0) u = units.indexOf(i * 2)
    if (u >= 0) virtual.to(virtual.offsetOf(u) + Math.min(past, virtual.sizeOf(u)))
  }
  // Called by the view with the props being rendered.
  function sync(props, h) {
    p = props
    e.h = h
    drawing = true
    words = labelsFor(p.labels)
    const before = rows, old = units, order = p.sort && p.sort.id + ' ' + p.sort.order
    folds = !!p.onToggle
    if (before && order !== sort) resort = true
    sort = order
    if (p.rows !== rows || !units !== !folds) { rows = p.rows; units = count() }
    // What every row depends on. When it changes, all rows are drawn again.
    const now = [p.columns.map(column => [column.id, column.label, column.align, column.narrow]), p.note, folds, !!p.grid, !!p.onSelect, !!p.onOpen, !!p.actionsColumn, !!p.chevron, words.selectRow(''), words.rowDetails(''), words.loading].join('\n')
    if (now !== sign) { sign = now; drawn = new Map }
    if (!virtual) return void (keys && before && before !== rows && follow(before, old))
    const rowHeight = narrow ? p.rowHeightNarrow : p.rowHeight, resized = inner.props.rowHeight !== rowHeight
    const changed = before && (before !== rows || old !== units || resized), top = changed && resort && before !== rows, mark = changed && !top ? edge(before, old) : null
    const { focus: kept, top: from, view } = virtual.s, start = virtual.offsetOf(kept)
    const seen = p.grid && changed && resized && kept >= 0 && start >= from - 1 && start + virtual.sizeOf(kept) <= from + view + 1
    inner.props = {
      ...inner.props, count: (units || rows).length, rowKey: key, rowHeight, measured: folds, known: u => unit(u) & 1 ? 0 : rowHeight, exact: true, head: headed() ? p.headHeight : 0,
      onRangeChange: p.onRangeChange && ((from, to) => p.onRangeChange(unit(from) >> 1, unit(to) >> 1)),
    }
    if (!changed) return
    change(before, old, resized)
    moved = resized || !!p.grid
    if (p.grid) follow(before, old, kept)
    // Rows of another height are the same rows: the one with the focus is drawn wherever it is.
    else if (resized && before === rows && old === units) virtual.s.focus = kept
    // Rows in a new order begin at the top.
    if (top) { resort = false; virtual.to(0) } else if (mark) stay(mark)
    // Rows of another height: the row with the focus stays in view, if it was.
    if (seen && virtual.s.focus >= 0) {
      const { focus, top } = virtual.s, start = virtual.offsetOf(focus), end = start + virtual.sizeOf(focus) - view
      if (start < top || end > top) virtual.to(start < top ? start : end)
    }
  }
  // Where the row with the focus is now, by its id. When it is gone, the row that takes its place has the focus.
  function follow(before, old, kept = -1) {
    const n = (units || rows).length
    const to = u => {
      const x = old ? old[u] : u * 2, id = before[x >> 1]?.id
      if (id === undefined) return Math.min(u, n - 1)
      let i = rows[x >> 1]?.id === id ? x >> 1 : rows.findIndex(row => row?.id === id)
      if (i < 0) i = Math.min(x >> 1, rows.length - 1)
      if (i < 0) return -1
      const now = units ? units.indexOf(i * 2 + (x & 1)) : i
      return now < 0 ? units.indexOf(i * 2) : now
    }
    keys?.moved(to)
    // The list draws this row wherever it is.
    if (kept >= 0) virtual.s.focus = to(kept)
  }
  // The rows of a virtual list, for the keys: also those that are not drawn.
  const far = virtual && {
    count: () => (units || rows).length,
    index: row => +row.dataset.index,
    row: i => el.querySelector(`.ui-col-body > [data-index="${i}"]`),
    show(i) { virtual.handle.scrollToIndex(i); if (!far.row(i)) self.render() },
    page(i, step) {
      const room = virtual.s.view - virtual.sizeOf(i), from = virtual.offsetOf(i), end = far.count()
      let to = i + step
      while (to + step >= 0 && to + step < end && Math.abs(virtual.offsetOf(to + step) - from) < room) to += step
      return Math.max(0, Math.min(end - 1, to))
    },
    side(cell) { if (p.sideways && !narrow && pinned(cell)) el.querySelector('.ui-col-scroll').scrollLeft = 0 },
    first: () => { const { s } = virtual; return s.rows.find(u => virtual.offsetOf(u) >= s.top - 1) ?? s.rows[0] ?? 0 },
  }
  const pinned = cell => /ui-col-(pick|name)/.test(cell.className)
  // A cell with the focus stands beside the first column, never under it. A press leaves the list where it is.
  let pressed = false
  function reveal(cell) {
    if (!p.sideways || narrow || pressed || !cell || !/ui-col-(cell|actions)/.test(cell.className)) return
    const box = el.querySelector('.ui-col-scroll'), view = box.getBoundingClientRect(), at = cell.getBoundingClientRect(), name = cell.parentNode.querySelector('.ui-col-name').getBoundingClientRect()
    const rtl = getComputedStyle(box).direction === 'rtl', low = rtl ? view.left + 12 : name.right + 12, high = rtl ? name.left - 12 : view.left + box.clientWidth - 12
    const before = at.left - low, after = at.right - high
    // Where a cell is wider than the room, its start is seen.
    const by = rtl ? after > 0 ? after : before < 0 ? Math.max(before, after) : 0 : before < 0 ? before : after > 0 ? Math.min(before, after) : 0
    if (by) box.scrollLeft += by
  }
  const act = row => { const main = row.querySelector('.ui-col-main'); main?.click(); return !!main }
  const tools = () => !!p.onSelect || p.columns.some(column => column.sortable)
  const headed = () => !p.headHidden && (!narrow || tools())

  // ---- Choosing
  const value = () => p.selection || NOBODY
  const has = id => { const { all, ids } = value(); return !!all !== ids.has(id) }
  const free = row => row && !row.locked
  const every = () => {
    if (chosen.ids !== value().ids || chosen.all !== value().all || chosen.rows !== rows) {
      let any = false, full = true
      for (const row of rows) if (free(row)) { any = true; if (!has(row.id)) { full = false; break } }
      chosen = { ids: value().ids, all: value().all, rows, full: any && full }
    }
    return chosen.full
  }
  const total = () => p.total ?? rows.length
  const amount = () => { const { all, ids } = value(); return all ? Math.max(0, total() - ids.size) : ids.size }
  function choose(id, on) {
    const { all, ids } = value(), next = new Set(ids)
    let from = rows.findIndex(row => row?.id === id), to = from
    // With Shift: every row between this one and the one pressed before.
    if (shift && last !== undefined) { const other = rows.findIndex(row => row?.id === last); if (other >= 0) to = other }
    for (let i = Math.min(from, to); i <= Math.max(from, to); i++) if (free(rows[i])) on === !all ? next.add(rows[i].id) : next.delete(rows[i].id)
    last = id
    p.onSelect({ all: !!all, ids: next })
  }
  // All rows that are there. In a list with rows still to come, and with `more`, all that the host has.
  function chooseAll(on, more) {
    const next = new Set, all = on && (more || rows.length !== rows.filter(Boolean).length)
    for (const row of rows) if (row && (row.locked ? has(row.id) : on) !== all) next.add(row.id)
    p.onSelect({ all, ids: next })
  }
  // A box shows what the host says. The press itself changes it, so it is put back until the host has answered.
  const ticked = fn => event => { const { target } = event, on = target.checked; if (self.dom) target.checked = !on; fn(on) }

  // ---- Rows
  const sent = (row, event) => {
    if (row.href != null && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0)) return
    if (!p.onOpen || event.defaultPrevented) return
    if (row.href != null) event.preventDefault()
    tell(p.onOpen, row, row.id)
  }
  const fold = row => p.onToggle(row.id, row.expanded !== true)
  // A press beside the controls of a row runs what its name does, with the keys that were held.
  function press(event) {
    const { target, currentTarget } = event, row = target.closest?.('.ui-col-row')
    if (event.defaultPrevented || event.detail > 1 || !row || !currentTarget.contains(row)) return
    const inner = target.closest(CONTROL), middle = event.type === 'auxclick'
    // In a grid a cell has a tabindex, and is no control for that.
    if ((inner && inner.parentNode !== row && row.contains(inner)) || event.button !== (middle ? 1 : 0)) return
    const picked = row.ownerDocument.getSelection()
    if (picked && !picked.isCollapsed && (row.contains(picked.anchorNode) || row.contains(picked.focusNode))) return
    const main = row.querySelector('.ui-col-main') || row.querySelector('.ui-col-tick > input'), link = main?.localName === 'a', Mouse = row.ownerDocument.defaultView.MouseEvent
    if (!main || (middle && !link)) return
    if (middle) event.preventDefault()
    main.dispatchEvent(new Mouse('click', {
      bubbles: true, cancelable: true, view: row.ownerDocument.defaultView, detail: 1, shiftKey: event.shiftKey, altKey: event.altKey,
      metaKey: event.metaKey || (middle && !event.ctrlKey), ctrlKey: event.ctrlKey || middle && !/Mac/.test(navigator.platform),
    }))
  }
  const control = row => row?.querySelector('.ui-col-main') || row?.querySelector('button, a, input')
  const lines = () => [...el.querySelectorAll('.ui-col-body > .ui-col-row')]

  // What a row depends on besides `sign`: itself, its box and, in a virtual list, its place.
  function row(u) {
    const x = unit(u), data = rows[x >> 1], name = key(u), on = !!data && !!p.onSelect && has(data.id)
    let hit = drawn.get(name)
    if (!hit || hit.data !== data || hit.on !== on || (virtual && hit.u !== u)) {
      const place = virtual && { 'data-index': u, 'aria-rowindex': x & 1 ? undefined : (x >> 1) + 2 }
      hit = { data, on, u, view: !data ? waiting(e.h, p, name, place, words, self.id) : x & 1 ? detail(e.h, p, data, self.id, place) : line(e.h, p, data, on, place, words, e, self.id) }
    }
    next.set(name, hit)
    return hit.view
  }

  const e = {
    h: null, virtual, sync, tools, headed, press, ticked, every, amount, total, value, choose, chooseAll, sent, fold,
    get words() { return words },
    get narrow() { return narrow },
    shift(event) { shift = event.shiftKey },
    box(node) { box = node },
    cellKeys: event => keys?.key(event),
    keys(event) { if (/^(a|button)$/.test(event.target.localName)) held(event) },
    action: (row, pressed) => p.onAction?.(row.id, ...pressed),
    bulk(id, typed) { typed ? p.onSelectionAction?.(id, value(), typed) : p.onSelectionAction?.(id, value()) },
    foot: (...pressed) => p.onFootAction?.(...pressed),
    sort(column) { tell(p.onSort, column, column.id, p.sort?.id === column.id ? p.sort.order === 'ascending' ? 'descending' : 'ascending' : column.first || 'ascending') },
    /** The rows to draw. A row that did not change gives the description it gave before, so nothing under it is compared. */
    rows(h) {
      const out = []
      next = new Map
      if (!virtual) for (let u = 0, i = 0; i < rows.length; i++) {
        out.push(row(u++))
        if (open(rows[i])) out.push(row(u++))
      } else {
        // The rows stand in the flow of the table, with a gap for those that are not there: no row has a position or a
        // transform of its own, which costs WebKit a layer each.
        const s = virtual.sync(inner.props), height = virtual.height(), tall = height < s.total
        let y = 0, end = 0, before = -2, left = s.rows.length, gaps = 0
        const gap = size => { if (size > 0) out.push(h('tr', { key: ' gap' + gaps, className: 'ui-col-gap', role: 'presentation', 'aria-hidden': 'true', style: { height: size + 'px' } })); gaps++ }
        for (const u of s.rows) {
          if (u !== before + 1) {
            let top = virtual.offsetOf(u) - s.shift
            if (tall) top = Math.min(top, height - left * inner.props.rowHeight)
            gap(top - y)
            y = Math.max(y, top)
          }
          out.push(row(u))
          y += virtual.sizeOf(u)
          before = u
          left--
        }
        gap(height - y)
      }
      drawn = next
      return out
    },
    attach(root) {
      const stop = new AbortController, options = { signal: stop.signal }, { ResizeObserver } = root.ownerDocument.defaultView
      el = root
      root.addEventListener('focusin', event => { focus = event.target; const row = focus.closest('.ui-col-body > .ui-col-row'); at = row ? lines().indexOf(row) : -1; reveal(focus.closest('.ui-col-row > *')) }, options)
      root.addEventListener('focusout', () => { if (!drawing) focus = null }, options)
      let detach, watch
      // WebKit scrolls to a text field or a box that has the focus when its row is laid out anew: in a list of another width, or with
      // the row in another place. It does so a moment later, and the event comes before the picture. The list stays where it was put.
      if (virtual) {
        root.addEventListener('scroll', event => {
          const box = event.target, top = virtual.s.top - virtual.s.shift
          if (!hold || !box.matches?.('.ui-col-scroll') || Math.abs(box.scrollTop - top) <= 1) return
          event.stopPropagation()
          box.scrollTop = top
        }, { ...options, capture: true })
        for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) root.addEventListener(type, () => { hold = 0 }, { ...options, capture: true, passive: true })
      }
      if (virtual) {
        const scroll = root.querySelector('.ui-col-scroll')
        for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'keydown']) root.addEventListener(type, () => { pressed = type === 'pointerdown' }, { ...options, capture: true })
        // The first column shows an edge when others are under it.
        scroll.addEventListener('scroll', () => { if (p.sideways) root.toggleAttribute('data-past', Math.abs(scroll.scrollLeft) > 1) }, { ...options, passive: true })
        watch = new ResizeObserver(entries => {
          const now = entries.at(-1).contentRect.width < NARROW
          if (now !== narrow) { narrow = now; self.render() }
        })
        watch.observe(root)
        detach = virtual.attach(scroll, scroll.querySelector('tbody'))
      } else if (ResizeObserver) {
        // Columns as wide as their widest cell share one grid. When such a list gets another width, WebKit keeps its rows at the
        // height they had, so the table is laid out anew. Only on another width, and only for such a list.
        let wide = -1, due = 0
        const view = root.ownerDocument.defaultView
        watch = new ResizeObserver(entries => {
          const now = Math.round(entries.at(-1).contentRect.width)
          if (now === wide) return
          wide = now
          if (due || !root.hasAttribute('data-auto')) return
          // In the next frame, so the size this gives the list is not reported inside the same round of the observer.
          due = view.requestAnimationFrame(() => {
            due = 0
            const table = el?.querySelector('.ui-col-table')
            if (!table) return
            table.style.display = 'none'
            void table.offsetHeight
            table.style.display = ''
          })
        })
        watch.observe(root)
      }
      return () => { stop.abort(); keys?.release(); keys = null; watch?.disconnect(); detach?.(); el = focus = null }
    },
    commit() {
      drawing = false
      if (!el) return
      virtual?.commit()
      if (moved && focus && at >= 0) {
        const mine = hold = {}, { requestAnimationFrame: frame } = el.ownerDocument.defaultView
        setTimeout(() => frame(() => frame(() => { if (hold === mine) hold = 0 })))
      }
      moved = false
      if (box) box.indeterminate = !box.checked && amount() > 0
      // Focus that a moved or removed row took with it. Focus the user put elsewhere stays there.
      const doc = el.ownerDocument, nowhere = () => !doc.activeElement || doc.activeElement === doc.body
      if (keys && !p.grid) { keys.release(); keys = null; for (const cell of el.querySelectorAll('.ui-col-body > tr > *')) cell.removeAttribute('tabindex') }
      if (p.grid && !keys) keys = tableKeys(el.querySelector('.ui-col-body'), { act, at: spot, far })
      else if (keys) {
        if (focus?.isConnected && at >= 0 && nowhere()) focus.focus({ preventScroll: true })
        const back = empty && rows.length > 0 && doc.activeElement === el
        keys.settle(back)
        // Without rows the list keeps the place until they come.
        if (focus && at >= 0 && !rows.length && nowhere()) {
          empty = true
          el.tabIndex = -1
          el.addEventListener('blur', () => { empty = false; el.removeAttribute('tabindex') }, { once: true })
          el.focus({ preventScroll: true })
        }
      }
      if (!focus || (doc.activeElement && doc.activeElement !== doc.body)) return
      const all = focus.isConnected ? null : lines(), near = all ? at < 0 ? box : control(all[Math.min(at, all.length - 1)]) : focus
      focus = null
      near?.focus({ preventScroll: true })
    },
    handle: {
      refresh() { drawn = new Map; chosen = {}; self.render() },
      scrollToRow(name, align = 'nearest') {
        const i = rows.findIndex(row => row?.id === name)
        if (i < 0) return
        if (virtual) return virtual.handle.scrollToIndex(units ? units.indexOf(i * 2) : i, align)
        if (el) lines()[i]?.scrollIntoView({ block: align })
      },
    },
  }
  return e
}

// ---- What a row shows
const roleOf = p => p.grid ? 'gridcell' : 'cell'
const cell = (h, key, className, content, more) => h('td', { key, className, ...more }, ...list(content))

function line(h, p, row, on, place, words, e, root) {
  const folds = !!p.onToggle && row.expanded !== undefined, opens = row.href != null || (!!p.onOpen && row.opens !== false), open = folds && row.expanded === true
  const name = nameOf(row), role = roleOf(p), more = open && row.detail != null ? root + '-' + row.id + ' more' : undefined, title = list(row.title)
  const arrow = folds ? h('span', { key: 'arrow', className: 'ui-col-arrow', 'aria-hidden': 'true' }, glyph(h, 'chevronRight', 14)) : null
  const state = { type: 'button', tabIndex: 0, 'aria-expanded': String(open), 'aria-controls': more?.replaceAll(' ', '_') }
  const act = row.action || row.args ? actionData(row.action || row.id, row.args) : null
  const main = opens
    ? h(row.href != null ? 'a' : 'button', { key: 'main', className: 'ui-col-main', href: row.href, type: row.href != null ? undefined : 'button', tabIndex: 0, 'aria-label': row.label, 'aria-current': row.current ? 'true' : undefined, ...act, onClick: event => e.sent(row, event) }, ...title)
    : folds ? h('button', { key: 'main', className: 'ui-col-main', ...state, 'aria-label': row.label, onClick: () => e.fold(row) }, arrow, h('span', { key: 'text' }, ...title))
      : h('span', { key: 'main', className: 'ui-col-title' }, ...title)
  return h('tr', {
    key: row.id, id: root + '-' + row.id, role: 'row', className: 'ui-col-row', ...place, 'data-press': opens || folds || (p.onSelect && !row.locked) ? '' : undefined,
    'aria-selected': p.grid && p.onSelect ? String(on) : undefined, 'data-selected': on ? '' : undefined, 'data-current': row.current ? '' : undefined, 'data-open': open ? '' : undefined,
  },
    p.onSelect ? h('td', { key: ' tick', role, className: 'ui-col-pick' }, h('label', { className: 'ui-col-tick' }, h('input', {
      type: 'checkbox', className: 'r-check', tabIndex: 0, checked: on, disabled: row.locked ? true : undefined, 'aria-label': words.selectRow(name), onClick: e.shift, onChange: e.ticked(value => e.choose(row.id, value)),
    }))) : null,
    h('th', { key: ' name', role: 'rowheader', scope: 'row', className: 'ui-col-name' },
      opens && folds ? h('button', { key: 'fold', className: 'ui-col-fold', ...state, 'aria-label': words.rowDetails(name), onClick: () => e.fold(row) }, arrow) : null,
      slot(h, 'lead', 'ui-col-lead', row.leading, 'span'),
      h('div', { key: 'text', className: 'ui-col-text' }, main, p.note ? null : slot(h, 'meta', 'ui-col-meta', row.meta))),
    // The second line in a column of its own: one line, cut with an ellipsis, and whole in the tooltip when it is a text.
    p.columns.slice(1).map((column, i) => column.note ? cell(h, NOTE, 'ui-col-cell ui-col-note', row.meta, { role, 'data-narrow': 'plain', title: typeof row.meta === 'string' ? row.meta : undefined })
      : cell(h, column.id, 'ui-col-cell', row.cells?.[p.note ? i - 1 : i], {
        role, 'data-align': column.align, 'data-narrow': column.narrow || (column.align === 'end' ? 'label' : undefined), 'data-label': column.label,
      })),
    p.actionsColumn ? h('td', { key: ' actions', role, className: 'ui-col-actions' },
      (row.actions || []).map(a => actionButton(h, a, (...pressed) => e.action(row, pressed), { size: 'small' }))) : null,
    p.chevron ? h('td', { key: ' go', role: 'cell', className: 'ui-col-go', 'aria-hidden': 'true' }, opens ? glyph(h, 'chevronRight', 14) : null) : null)
}
const across = p => p.columns.length + (p.onSelect ? 1 : 0) + (p.actionsColumn ? 1 : 0) + (p.chevron ? 1 : 0)
const detail = (h, p, row, root, place) => h('tr', { key: row.id + ' more', id: (root + '-' + row.id + ' more').replaceAll(' ', '_'), role: 'row', className: 'ui-col-more', ...place },
  h('td', { role: roleOf(p), colSpan: across(p), className: 'ui-col-detail' }, ...list(row.detail)))
// A row that is on its way keeps its place.
const waiting = (h, p, key, place, words, root) => h('tr', { key, id: root + '-' + key.trim(), role: 'row', className: 'ui-col-row', 'data-wait': '', ...place },
  h('td', { role: roleOf(p), colSpan: across(p), className: 'ui-col-wait' }, h('span', { className: 'ui-spoken' }, words.loading)))

function headView(p, h, e, all) {
  const { words } = e
  return h('thead', { key: 'head', role: 'rowgroup', className: 'ui-col-head' }, h('tr', { role: 'row', className: 'ui-col-heads', 'aria-rowindex': e.virtual ? 1 : undefined },
    p.onSelect ? h('th', { key: ' tick', role: 'columnheader', scope: 'col', className: 'ui-col-pick' }, h('label', { className: 'ui-col-tick' }, h('input', {
      ref: e.box, type: 'checkbox', className: 'r-check', tabIndex: 0, checked: all, disabled: p.rows.length ? undefined : true, 'aria-label': words.selectAll, onChange: e.ticked(on => e.chooseAll(on)),
    }))) : null,
    p.columns.map(column => {
      const sorted = p.sort?.id === column.id ? p.sort.order : undefined
      const hint = headingHint(!p.headHidden && column.tooltip)
      return h('th', { key: column.id, role: 'columnheader', scope: 'col', className: 'ui-col-label', 'data-align': column.align, 'data-sort': column.sortable ? '' : undefined, 'aria-sort': sorted },
        column.sortable ? h('button', { type: 'button', tabIndex: 0, className: 'ui-col-sort', ...hint, ...(column.action || column.args ? actionData(column.action || column.id, column.args) : null), onClick: () => e.sort(column) },
          h('span', { key: 'text' }, column.label), sorted ? p.loading ? spin(h, 14) : glyph(h, SORT[sorted], 14) : null) : h('span', hint, column.label))
    }),
    p.actionsColumn ? h('th', { key: ' actions', role: 'columnheader', scope: 'col', className: 'ui-col-label ui-col-actions' }, h('span', { className: 'ui-spoken' }, p.actionsColumn.label || words.rowActions)) : null,
    p.chevron ? h('td', { key: ' go', role: 'cell', className: 'ui-col-go', 'aria-hidden': 'true' }) : null))
}

function barView(p, h, e, all, count) {
  const { words } = e, more = all && !e.value().all && e.total() > p.rows.length
  return h('div', { key: 'bar', className: 'ui-col-bar', role: 'group', 'aria-label': words.selectedRows(count) },
    h('span', { key: 'count', className: 'ui-col-count', 'aria-hidden': 'true' }, words.selectedRows(count)),
    more ? actionButton(h, { id: 'select-all', label: words.selectEvery(e.total()), tone: 'ghost' }, () => e.chooseAll(true, true), { size: 'small' }) : null,
    (p.selectionActions || []).map(a => actionButton(h, a, e.bulk, { size: 'small' })),
    actionButton(h, { id: 'select-none', label: words.clearSelection, tone: 'ghost' }, () => e.chooseAll(false), { size: 'small' }))
}

function view(given, h, self) {
  const e = self.e, p = shaped(given)
  e.sync(p, h)
  const { words, virtual } = e, count = p.onSelect ? e.amount() : 0, all = !!p.onSelect && e.every(), bare = !p.rows.length
  if (!virtual) many('columnList', p.rows.length, 'virtualColumnList')
  const state = p.error != null && p.error !== '' ? 'error' : bare && !p.loading ? 'empty' : undefined
  const wide = p.actionsColumn?.width ?? 96, auto = !virtual && (wide === 'auto' || p.columns.some(column => column.width === 'auto'))
  const side = !!virtual && !!p.sideways, parts = side ? p.columns.map((column, i) => wideTrack(column.width, !i)) : null
  const ends = [p.actionsColumn && track(wide), p.chevron && '14px'].filter(Boolean)
  // One line in a cell can be cut with dots, so a column of a set width gives way before the row leaves the list.
  const give = p.density === 'compact' && !parts
  const tracks = [p.onSelect && '16px', ...(parts ? parts.map(part => part.track) : p.columns.map((column, i) => auto && column.width === undefined ? `minmax(${i ? 72 : 140}px, ${i ? 1 : 2}fr)` : give && typeof column.width === 'number' ? `minmax(0, ${column.width}px)` : track(column.width, !i))), ...ends].filter(Boolean).join(' ')
  const least = parts && `calc(${[p.onSelect && '16px', ...parts.map(part => part.least), ...ends].filter(Boolean).join(' + ')} + ${(p.columns.length + ends.length + (p.onSelect ? 1 : 0) - 1) * 12 + 24}px)`
  const say = state && slot(h, 'state', 'ui-col-state', state === 'error' ? p.error : p.empty)
  const rows = e.rows(h), holes = bare && p.loading ? typeof p.loading === 'number' ? p.loading : 5 : 0
  for (let i = 0; i < holes; i++) rows.push(h('tr', { key: ' wait' + i, className: 'ui-col-row', role: 'presentation', 'aria-hidden': 'true', 'data-wait': '' }, h('td', { role: 'presentation', className: 'ui-col-wait' })))
  const table = h('table', {
    key: 'table', role: p.grid ? 'grid' : 'table', 'aria-readonly': p.grid ? 'true' : undefined, 'aria-multiselectable': p.grid && p.onSelect ? 'true' : undefined, className: 'ui-col-table', 'aria-label': p.label, 'aria-busy': p.loading ? 'true' : undefined, 'aria-rowcount': virtual ? p.rows.length + 1 : undefined, 'aria-describedby': p.describedBy,
  }, headView(p, h, e, all), h('tbody', { key: 'body', role: 'rowgroup', className: 'ui-col-body', onKeyDown: p.grid ? e.cellKeys : undefined }, rows))
  return h('div', {
    ref: self.root, id: p.id, className: cls('ui-columns', p), 'data-virtual': virtual ? '' : undefined, 'data-sideways': side ? '' : undefined, 'data-auto': auto ? '' : undefined, 'data-framed': p.framed ? '' : undefined, 'data-look': LOOKS[p.look] ? p.look : 'plain',
    'data-head-fill': p.headFill ? '' : undefined, 'data-head-strong': p.headStrong ? '' : undefined, 'data-name-strong': p.nameStrong ? '' : undefined, 'data-density': p.density, 'data-note': p.note ? '' : undefined, 'data-tools': e.tools() ? '' : undefined, 'data-pick': p.onSelect ? '' : undefined, 'data-headless': p.headHidden ? '' : undefined,
    'data-state': bare ? state : undefined, style: { '--ui-col-tracks': tracks, '--ui-col-row': (virtual && e.narrow ? p.rowHeightNarrow : p.rowHeight) + 'px', '--ui-col-head': p.headHeight + 'px', ...(side ? { '--ui-col-least': least } : null) },
    onClick: e.press, onAuxClick: e.press, onKeyDown: e.keys,
  },
    h('span', { key: 'say', className: 'ui-spoken', role: 'status' }, p.loading ? words.loading : count ? words.selectedRows(count) : null),
    state === 'error' ? h('div', { key: 'alert', role: typeof p.error === 'string' ? 'alert' : undefined, className: 'ui-col-alert' }, say) : null,
    count ? barView(p, h, e, all, count) : null,
    virtual ? h('div', { key: 'scroll', className: 'ui-col-scroll' }, table) : table,
    state === 'empty' ? say : null,
    p.foot ? h('div', { key: 'foot', className: 'ui-col-foot' }, footView({ ...p.foot, onAction: e.foot }, h, null)) : null)
}

const defaults = { rows: [], rowHeightNarrow: 80 }
export const definition = { view, make: self => make(self), defaults }
export const virtualDefinition = { view, make: self => make(self, inside), defaults }
export const columnList = /* @__PURE__ */ dom(definition)
export const virtualColumnList = /* @__PURE__ */ dom(virtualDefinition)
