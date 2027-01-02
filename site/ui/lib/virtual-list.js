// Virtual list. One definition on core.js: the view is the markup of the rows in the window, and the
// engine owns scrolling, heights, keyboard and focus. The DOM factory is below, the React component is
// in react-shell.js. Styles are in virtual-list.css.
import { dom } from './core.js'

const NONE = {}, BLOCK = 64, ITEM = { list: 'listitem', listbox: 'option', tree: 'treeitem' }
const INNER = /^(a|button|input|select|textarea|summary|label)$/
const command = event => /Mac|iP(hone|ad|od)/.test(navigator.platform) ? event.metaKey : event.ctrlKey

// Measured heights in one number array, -1 where a row was never shown. Sums per 64 rows keep offsets cheap.
function heightStore() {
  let H = new Float64Array(0), sum = new Float64Array(1), unknown = new Uint8Array(1), n = 0
  const block = b => {
    let known = 0, open = 0
    for (let i = b * BLOCK, end = Math.min(n, i + BLOCK); i < end; i++) H[i] < 0 ? open++ : known += H[i]
    sum[b] = known
    unknown[b] = open
  }
  return {
    get: i => H[i],
    set(i, value) { H[i] = value; block(i >> 6) },
    fill(from, to, known) {
      for (let i = from; i < to; i++) H[i] = known(i) || H[i]
      if (from < to) for (let b = from >> 6; b << 6 < to; b++) block(b)
    },
    splice(i, removed, added) {
      const next = n + added - removed
      let first = i >> 6
      if (next > H.length) {
        const grown = new Float64Array(Math.max(next, H.length * 2, 256))
        grown.set(H.subarray(0, i))
        grown.set(H.subarray(i + removed, n), i + added)
        H = grown
        sum = new Float64Array((H.length >> 6) + 1)
        unknown = new Uint8Array(sum.length)
        first = 0
      } else H.copyWithin(i + added, i + removed, n)
      H.fill(-1, i, i + added)
      n = next
      for (let b = first; b << 6 < n; b++) block(b)
    },
    offset(i, estimate) {
      let y = 0, b = 0
      for (const last = i >> 6; b < last; b++) y += sum[b] + unknown[b] * estimate
      for (let k = b << 6; k < i; k++) y += H[k] < 0 ? estimate : H[k]
      return y
    },
    // The row that holds y, or the last row.
    at(y, estimate) {
      let b = 0, above = 0
      for (const last = (n - 1) >> 6; b < last; b++) {
        const next = above + sum[b] + unknown[b] * estimate
        if (next > y) break
        above = next
      }
      let i = b << 6
      for (; i < n - 1; i++) {
        above += H[i] < 0 ? estimate : H[i]
        if (above > y) break
      }
      return i
    },
  }
}

const CONTROLS = 'a[href], button, input, select, textarea, [tabindex]'
/** What tells one control of a row from another, when the row says it: its typed action, else its name. */
const nameOf = control => control.getAttribute('data-action') || control.getAttribute('aria-label') || ''

function make(self) {
  const start = self.props
  const s = {
    n: start.count, passed: start.count, top: 0, shift: 0, view: 0, wide: 0, total: 0, from: 0, to: 0,
    head: 0, trimmed: start.trimmed || 0, active: start.active, activeProp: start.active, shown: start.active, focus: -1, selFrom: -1, selTo: -1, pick: -1, rows: [],
  }
  let H = null, el = null, sizer = null, observer = null, write = false, goal = null, atEnd = true, put = 0, frame = 0, rangeFrame = 0, seenFrom = -1, seenTo = -1
  let typed = '', typedAt = 0, turn = 0, grab = false, input = -1e9, cap = 0, held = null, kept = null
  // The control inside a row that has the focus, before its row is drawn again: by the key of the row, and by its name or its place among the controls.
  const keep = () => {
    const focused = el?.ownerDocument.activeElement, row = focused?.closest?.('.ui-virtual-row')
    if (!row || row === focused || row.parentNode !== sizer) return
    kept = { key: row.id.slice(self.id.length + 1), at: [...row.querySelectorAll(CONTROLS)].indexOf(focused), name: nameOf(focused), was: focused }
  }
  // `measured`: the heights by the key of their row, beside the store that has them by index.
  const cache = new Map, observed = new Map, measured = new Map
  const estimate = () => self.props.rowHeight
  const offset = (i, rh = estimate()) => H ? H.offset(i, rh) : i * rh
  const size = (i, rh = estimate()) => H && H.get(i) >= 0 ? H.get(i) : rh
  const indexAt = (y, rh = estimate()) => !s.n ? 0 : H ? H.at(y, rh) : Math.max(0, Math.min(s.n - 1, Math.floor(y / rh)))
  const state = i => self.props.rowState?.(i) || NONE
  const valid = i => i >= 0 && i < s.n

  // The window of mounted rows. It moves only when the rows in view come near its edge, so most scroll events cost one read.
  function place(rh = estimate(), initial = self.props.initialRows) {
    const { from, to, n, view } = s
    if (!view) { s.from = 0; s.to = Math.min(n, initial) } else {
      const first = indexAt(s.top, rh), last = indexAt(s.top + view, rh), over = Math.max(2, Math.min(48, Math.ceil(view / rh / 2))), near = over - Math.max(1, over >> 2)
      if (from > Math.max(0, first - near) || to < Math.min(n, last + 1 + near) || to > n || to - from > last - first + 1 + 3 * over) {
        s.from = Math.max(0, first - over)
        s.to = Math.min(n, last + 1 + over)
      }
    }
    return s.from !== from || s.to !== to
  }
  // An engine lays out an element up to a height that depends on the engine, the display and the zoom. `cap` is half of
  // it, measured when a list first passes a million pixels. A taller list gets a scroll area of that height and maps
  // the scroll position to rows itself: pixel for pixel near both ends, in proportion between them.
  const tall = () => cap && s.total > cap
  function spot(at, far, room) {
    const edge = Math.min((cap - s.view) / 4, 32 * s.view)
    return at < edge ? at : at > far - edge ? room - far + at : edge + (at - edge) * (room - 2 * edge) / (far - 2 * edge)
  }
  // The list moved s.top itself. s.shift is how far the rows are drawn above their place.
  function settle() {
    // A whole pixel: WebKit rounds the scroll position, and the rows would stand beside their place by the rest.
    s.shift = tall() ? s.top - Math.floor(spot(s.top, s.total - s.view, cap - s.view)) : 0
    write = true
  }
  function aim() {
    if (!goal || !s.view) return
    const y0 = offset(goal.index), y1 = y0 + size(goal.index), lead = self.props.lead?.(goal.index) || 0
    let y = s.top
    if (goal.align === 'center') y = (y0 - lead + y1 - s.view) / 2
    else if (goal.align === 'start' || (goal.align !== 'end' && y0 - lead < y)) y = y0 - lead
    else if (goal.align === 'end' || y1 > y + s.view) y = y1 - s.view
    s.total = offset(s.n)
    y = Math.max(0, Math.min(y, s.total - s.view))
    if (y !== s.top) { s.top = y; settle() }
  }
  // Heights that the props know before a row is shown.
  function learn(p, from, to) {
    if (H && p.known) H.fill(from, to, p.known)
  }
  function resize(count, p) {
    const old = s.n
    H?.splice(Math.min(old, count), Math.max(0, old - count), Math.max(0, count - old))
    s.n = count
    learn(p, old, count)
    if (s.focus >= count) s.focus = -1
    if (s.selTo >= count) s.selFrom = s.selTo = -1
    if (s.pick >= count) s.pick = -1
  }
  // Called by the view, with the props being rendered: brings the state in line with them and lists the rows to mount.
  function sync(p) {
    const rh = p.rowHeight, head = p.head || 0
    if (head !== s.head) { if (s.view) s.view = Math.max(0, s.view + s.head - head); s.head = head }
    // `trimmed` counts the rows that have left the start: the rows that stay keep their place, selection and focus.
    if (p.trimmed > s.trimmed) { edit(0, Math.min(s.n, p.trimmed - s.trimmed), 0); s.trimmed = p.trimmed; s.passed = s.n; s.activeProp = NaN }
    if (p.count !== s.passed) resize(s.passed = p.count, p)
    if (p.active !== s.activeProp) s.active = s.activeProp = p.active
    if (!p.measured !== !H) {
      H = p.measured ? heightStore() : null
      measured.clear()
      H?.splice(0, 0, s.n)
      learn(p, 0, s.n)
    }
    const total = s.total = offset(s.n, rh), end = Math.max(0, total - s.view)
    if (s.view && (s.top > end || (p.followEnd && atEnd && s.top < end))) { s.top = end; settle() }
    else if (s.shift && !tall()) settle()
    place(rh, p.initialRows)
    const rows = s.rows = []
    const sticky = [s.active, s.focus].filter(i => valid(i) && (i < s.from || i >= s.to))
    for (let i = s.selFrom; i >= 0 && i <= s.selTo; i++) if (i < s.from || i >= s.to) sticky.push(i)
    for (const i of sticky.sort((a, b) => a - b)) if (i < s.from && rows.at(-1) !== i) rows.push(i)
    for (let i = s.from; i < s.to; i++) rows.push(i)
    for (const i of sticky) if (i >= s.to && rows.at(-1) !== i) rows.push(i)
    turn++
    return s
  }
  // What a row shows. The DOM form asks the host once per mounted row, the React form on every render.
  function cell(p, i, key) {
    if (!self.dom) return { content: p.renderRow(i), state: p.rowState?.(i) || NONE }
    let hit = cache.get(key)
    if (!hit) cache.set(key, hit = { content: p.renderRow(i), state: p.rowState?.(i) || NONE, turn })
    hit.turn = turn
    return hit
  }
  // At most once per frame, and at mount.
  function report() {
    const p = self.props
    if (!p.onRangeChange || rangeFrame || s.to <= s.from || (s.from === seenFrom && s.to === seenTo)) return
    p.onRangeChange(seenFrom = s.from, (seenTo = s.to) - 1)
    rangeFrame = el.ownerDocument.defaultView.requestAnimationFrame(() => { rangeFrame = 0; if (el) report() })
  }

  function onScroll(event) {
    const y = el.scrollTop
    // A private reader of this list can distinguish a drag of the scrollbar from our own writes.
    // Compare physical pixels before translating a tall list. A shorter document or a taller
    // viewport can clamp the old position to the new end without input from the reader.
    let manual = false
    if (self.onManualScroll && y !== put - s.shift) {
      const end = Math.max(0, el.scrollHeight - el.clientHeight)
      const clamp = value => Math.min(end, Math.max(0, value))
      manual = Math.abs(clamp(y) - clamp(put - s.shift)) > .01
    }
    let top = y, draw = false
    if (tall()) {
      const far = s.total - s.view, room = cap - s.view, by = y - s.top + s.shift
      if (Math.abs(by) <= s.view || event.timeStamp - input < 400) {
        // Wheel, touch, keys and short steps move the rows by what they scrolled. Where the scroll area ends before
        // the rows do, or the rows before the scroll area, it is put where the rows are.
        top = Math.max(0, Math.min(far, s.top + by))
        if (top !== s.top + by || (y < 1 && top > 1) || (y > room - 1 && top < far - 1)) { s.top = top; settle() }
      } else {
        // The scroll bar: the rows that belong to its place.
        top = spot(y, room, far)
        s.shift = top - y
        draw = true
      }
    }
    if (manual || Math.abs(top - s.top) > 1) goal = null
    // The height the list has now may not be reported yet. A list that follows its end leaves it only when it is moved
    // up from where it was put, not when it became lower or got rows.
    atEnd = top + Math.max(s.view, el.clientHeight - s.head) >= s.total - 1 || (atEnd && self.props.followEnd && top >= Math.min(s.top, put) - 1)
    s.top = put = top
    if (place() || write || draw) self.render()
    if (manual) self.onManualScroll()
  }
  function onResize(entries) {
    const p = self.props, cover = H && p.lead?.(indexAt(s.top)), anchor = H ? indexAt(cover ? s.top + cover + p.rowHeight / 2 : s.top) : 0
    let changed = false, wider = false, grown = 0
    for (const entry of entries) {
      const target = entry.target
      if (target === el) {
        const view = Math.max(0, entry.contentRect.height - s.head)
        if (view !== s.view) { s.view = view; changed = true }
        continue
      }
      if (target.parentNode !== sizer) continue
      const box = entry.borderBoxSize[0], i = +target.dataset.index
      // With `exact`, a known height stands: a report from before the rows changed their height must not replace it.
      const height = (p.exact && p.known(i)) || box.blockSize
      if (H && i < s.n && Math.abs(H.get(i) - height) > .01) {
        if (i < anchor) grown += height - size(i)
        H.set(i, height)
        // By its key too: after a new order each row has its height where it went.
        measured.set(target.id.slice(self.id.length + 1), height)
        changed = true
      }
      if (p.overflow === 'scroll' && box.inlineSize > s.wide) { s.wide = box.inlineSize; wider = true }
    }
    if (grown) { s.top += grown; s.total = offset(s.n); settle() }
    // A new width alone waits for the next frame. Applied here it would resize the rows that were just reported, inside the
    // same round of the observer, and the engine reports that as an error ("loop completed with undelivered notifications").
    if (wider && !changed) return void (frame ||= el.ownerDocument.defaultView.requestAnimationFrame(() => { frame = 0; self.render() }))
    if (!changed) return
    aim()
    self.render()
  }
  // The row element an event belongs to. A button, link or field inside a row, or anything with a tabindex, keeps its own clicks.
  // For the menu of a row (`all`) they belong to the row too.
  function rowAt(node, all) {
    let inner = false
    for (; node && node.parentNode !== sizer; node = node.parentNode) if (INNER.test(node.localName) || node.isContentEditable || node.hasAttribute?.('tabindex')) inner = true
    return inner && !all ? null : node
  }
  // Where the engine's own menu stays: in a text field or a link, with selected text in the row, and when a handler in the row took the event.
  function own(event, row) {
    const picked = el.ownerDocument.getSelection()
    for (let node = event.target; node && node !== row; node = node.parentNode) if (/^(a|input|textarea)$/.test(node.localName) || node.isContentEditable) return true
    return event.defaultPrevented || (!!picked && !picked.isCollapsed && (row.contains(picked.anchorNode) || row.contains(picked.focusNode)))
  }
  const rowOf = node => {
    while (node && node.parentNode !== sizer) node = node.parentNode
    return node ? +node.dataset.index : -1
  }
  const pick = (kind, index) => self.props.onSelectRows({ kind, index: s.pick = index })
  const extend = (at, to) => self.props.onSelectRows({ kind: 'extend', from: s.pick = valid(s.pick) ? s.pick : valid(at) ? at : to, to })
  function onKey(event) {
    input = event.timeStamp
    const p = self.props, at = s.active, target = event.target, key = event.key, many = p.onSelectRows
    if (p.onMenu && (key === 'ContextMenu' || (key === 'F10' && event.shiftKey))) {
      // The row that holds focus, also when focus is on a button inside it. On the list itself, the active row.
      const row = target === el ? valid(at) && sizer.querySelector(`[data-index="${at}"]`) : rowAt(target, true)
      if (row && !own(event, row)) { event.preventDefault(); p.onMenu(+row.dataset.index, row) }
      return
    }
    if (at === undefined || (target !== el && target.parentNode !== sizer)) return
    if (many && command(event) && !event.altKey && key.toLowerCase() === 'a') {
      event.preventDefault()
      return many({ kind: 'all' })
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if (key === 'Enter') {
      event.preventDefault()
      if (valid(at) && !state(at).disabled) p.onSelect?.(at)
      return
    }
    const fresh = event.timeStamp - typedAt > 500
    if (many && key === ' ' && fresh) {
      event.preventDefault()
      if (valid(at) && !state(at).disabled) pick('toggle', at)
      return
    }
    const page = Math.max(1, Math.floor(s.view / p.rowHeight) - 1)
    let next = key === 'ArrowDown' ? at + 1 : key === 'ArrowUp' ? at - 1 : key === 'Home' ? 0 : key === 'End' ? s.n - 1
      : key === 'PageDown' ? at + page : key === 'PageUp' ? at - page : undefined
    const moves = next !== undefined
    if (!moves && (key === 'ArrowRight' || key === 'ArrowLeft') && p.role === 'tree' && p.onExpandedChange && valid(at)) {
      const open = key === 'ArrowRight', row = state(at), level = row.level
      event.preventDefault()
      if (row.expanded === !open) return p.onExpandedChange(at, open)
      // A row without a level is not loaded: it is passed over, and is never taken for a parent or a child.
      if (open) { if (row.expanded && at + 1 < s.n && state(at + 1).level > level) next = at + 1 }
      else for (let i = at - 1; i >= 0 && next === undefined; i--) if (state(i).level < level) next = i
    }
    if (next === undefined && key.length === 1 && p.rowState && (key !== ' ' || !fresh)) {
      typed = fresh ? key.toLowerCase() : typed + key.toLowerCase()
      typedAt = event.timeStamp
      // The 10,000 rows after the active one: a letter never costs a pass over all rows.
      for (let k = typed.length > 1 ? 0 : 1, end = Math.min(s.n, 1e4); k <= end; k++) {
        const i = (Math.max(0, at) + k) % s.n
        if (p.rowState(i).label?.toLowerCase().startsWith(typed)) { next = i; break }
      }
    }
    if (next === undefined) return
    event.preventDefault()
    next = Math.max(0, Math.min(s.n - 1, next))
    if (next !== at) p.onActiveChange?.(next)
    // A move key without Shift leaves only the active row selected, also at the first or last row, where it cannot move.
    if (many && moves && s.n) event.shiftKey ? next === at || extend(at, next) : pick('replace', next)
  }
  function onClick(event) {
    const p = self.props, menu = event.type === 'contextmenu', row = rowAt(event.target, menu), many = p.onSelectRows, at = s.active
    if (!row) return
    const i = +row.dataset.index, off = state(i).disabled
    if (menu) {
      if (!p.onMenu || own(event, row)) return
      event.preventDefault()
      return p.onMenu(i, { x: event.clientX, y: event.clientY })
    }
    if (event.type === 'mousedown') {
      // Shift+click extends the rows, not a text selection. The press then no longer moves focus, so the click does.
      if (many && event.shiftKey) event.preventDefault()
      return
    }
    if (event.type === 'dblclick') {
      if (many && !off) p.onSelect?.(i)
      return
    }
    if (many && event.shiftKey) row.focus({ preventScroll: true })
    if (at !== undefined && i !== at) p.onActiveChange?.(i)
    if (!many) { if (!off) p.onSelect?.(i) }
    else if (event.shiftKey) extend(at, i)
    else if (!off) pick(command(event) ? 'toggle' : 'replace', i)
  }
  function onFocus(event) {
    // The next render reads this. A window that loses focus keeps the row, so focus is there when it comes back.
    // Focus that leaves for nothing is judged after the next render: Chrome reports it also for a row that is replaced.
    if (event.type === 'focusin') s.focus = rowOf(held = event.target)
    else if (event.relatedTarget && !el.contains(event.relatedTarget)) s.focus = -1
  }
  function onSelection() {
    const picked = el.ownerDocument.getSelection()
    let a = -1, b = -1
    if (picked && !picked.isCollapsed && el.contains(picked.anchorNode) && el.contains(picked.focusNode)) {
      a = rowOf(picked.anchorNode)
      b = rowOf(picked.focusNode)
    }
    s.selFrom = a < 0 || b < 0 ? -1 : Math.min(a, b)
    s.selTo = s.selFrom < 0 ? -1 : Math.max(a, b)
  }
  const onInput = event => { input = event.timeStamp }
  const moved = (i, at, removed, added) => i < at ? i : i >= at + removed ? i + added - removed : -1
  // Rows changed at an index. Says whether the active row is another one now.
  function edit(index, removed, added, stay) {
    const p = self.props, anchor = indexAt(s.top)
    let gone = 0
    for (let i = index; i < index + removed; i++) gone += size(i)
    const before = offset(index)
    H?.splice(index, removed, added)
    s.n += added - removed
    learn(p, index, index + added)
    s.total = offset(s.n)
    if (!stay && index + removed <= anchor) { s.top = Math.max(0, s.top + added * p.rowHeight - gone); settle() }
    else if (!stay && index <= anchor && s.top > before) { s.top = before; settle() }
    s.focus = moved(s.focus, index, removed, added)
    s.pick = moved(s.pick, index, removed, added)
    s.selFrom = moved(s.selFrom, index, removed, added)
    s.selTo = moved(s.selTo, index, removed, added)
    if (s.selFrom < 0 || s.selTo < 0) s.selFrom = s.selTo = -1
    if (goal) goal.index = Math.max(0, moved(goal.index, index, removed, added))
    if (s.active === undefined || s.active < index) return false
    const next = s.active >= index + removed ? s.active + added - removed : Math.max(0, Math.min(index, s.n - 1))
    // A removed row that held focus hands it to the row that takes its place.
    if (s.active < index + removed && el && el.ownerDocument.activeElement?.parentNode === sizer && rowOf(el.ownerDocument.activeElement) === s.active) grab = true
    if (next === s.active) return false
    s.active = s.shown = next
    return true
  }

  return {
    s, sync, cell, offsetOf: offset, sizeOf: size, height: () => tall() ? cap : s.total,
    // For the components that are a virtual list with rows of their own (tree.js, diff.js, column-list.js). They call both while they
    // render: `change` is splice without the callback and the render, and the next props say which row is the active one.
    // `forget` asks for all shown rows again. With `stay` the scroll position is the caller's: `to` sets it.
    // Their props may have `lead`: the pixels above a row that something covers when the row is scrolled into view,
    // `known`: the height of a row, where it is known before the row is measured (with `exact`, the height), and `head`: that of what stays
    // at the top of the scroll area, before the rows. `attach` takes the parent of the rows where it is not the first child.
    change(index, removed, added, stay) { edit(index, removed, added, stay); s.passed = s.n; s.activeProp = NaN },
    to(top) { s.top = Math.max(0, top); settle() },
    // With an index only that row is asked again.
    forget: index => { index === undefined ? cache.clear() : cache.delete(self.props.rowKey(index)) },
    attach(root, body = root.firstElementChild) {
      const stop = new AbortController, options = { signal: stop.signal }, quiet = { signal: stop.signal, passive: true }, view = root.ownerDocument.defaultView
      el = root
      sizer = body
      root.addEventListener('scroll', onScroll, quiet)
      root.addEventListener('wheel', onInput, quiet)
      root.addEventListener('touchmove', onInput, quiet)
      root.addEventListener('keydown', onKey, options)
      for (const type of ['click', 'dblclick', 'mousedown', 'contextmenu']) root.addEventListener(type, onClick, options)
      root.addEventListener('focusin', onFocus, options)
      root.addEventListener('focusout', onFocus, options)
      root.ownerDocument.addEventListener('selectionchange', onSelection, options)
      observer = new view.ResizeObserver(onResize)
      observer.observe(root)
      if (s.top) write = true
      return () => {
        stop.abort()
        observer.disconnect()
        observed.clear()
        view.cancelAnimationFrame(frame)
        view.cancelAnimationFrame(rangeFrame)
        frame = rangeFrame = 0
        el = sizer = observer = held = null
      }
    },
    // After the rows are in the document: scroll, watch new rows, move focus with the active row.
    commit() {
      if (!el) return
      const p = self.props
      // A control inside a row that was drawn again, or that moved with its row: the focus goes to the same control of the same row.
      if (kept) {
        const { key, at, name, was } = kept
        kept = null
        if (!was.isConnected || !el.contains(el.ownerDocument.activeElement)) {
          const row = el.ownerDocument.getElementById(self.id + '-' + key), all = row ? [...row.querySelectorAll(CONTROLS)] : []
          const next = (name && all.find(control => nameOf(control) === name)) || all[at]
          if (next) { next.focus({ preventScroll: true }); s.focus = +row.dataset.index }
        }
      }
      if (!cap && s.total > 1e6 && s.view) {
        const probe = el.ownerDocument.createElement('div')
        probe.style.cssText = 'position:absolute;top:0;width:1px;height:999999999px'
        el.append(probe)
        cap = el.scrollHeight >> 1
        probe.remove()
        if (tall()) { settle(); self.render() }
      }
      // The engine puts it no further than the end the list has now: `put` is where it went.
      if (write) { el.scrollTop = s.top - s.shift; put = el.scrollTop + s.shift; write = false }
      if (p.measured || p.overflow === 'scroll') {
        for (const row of sizer.children) if (observed.get(row) !== row.id) {
          if (observed.has(row)) observer.unobserve(row)
          observer.observe(row)
          observed.set(row, row.id)
        }
        if (observed.size > sizer.children.length) for (const row of observed.keys()) if (row.parentNode !== sizer) { observer.unobserve(row); observed.delete(row) }
      } else if (observed.size) {
        for (const row of observed.keys()) observer.unobserve(row)
        observed.clear()
      }
      if (cache.size > s.rows.length) for (const [key, hit] of cache) if (hit.turn !== turn) cache.delete(key)
      // A row that got a new key is a new element: focus stays on its index.
      if (s.focus >= 0 && !el.contains(el.ownerDocument.activeElement)) {
        if (el.contains(held)) s.focus = -1
        else sizer.querySelector(`[data-index="${s.focus}"]`)?.focus({ preventScroll: true })
      }
      report()
      if (s.active !== s.shown || grab) {
        const before = s.shown, focused = el.ownerDocument.activeElement, take = grab
        s.shown = s.active
        grab = false
        if (before === undefined || !valid(s.active)) return
        if (take || focused === el || focused?.parentNode === sizer) sizer.querySelector(`[data-index="${s.active}"]`)?.focus({ preventScroll: true })
        // `reveal` says no where the row changed without the reader: the scroll position is then left alone.
        if (p.reveal?.() ?? true) this.handle.scrollToIndex(s.active)
      }
    },
    handle: {
      moved(indexOf) {
        if (!el) return
        const p = self.props, keyAt = index => sizer.querySelector('[data-index="' + index + '"]')?.id.slice(self.id.length + 1)
        // The first row in view, and how far it is scrolled past: it is there again after the new order.
        const first = indexAt(s.top), key = keyAt(first), past = s.top - offset(first), active = valid(s.active) ? keyAt(s.active) : undefined
        keep()
        cache.clear()
        // Measured heights go with their rows: a row of two lines is as high at its new index, so the place of the first
        // row in view is right at once, and not only after the rows above it were drawn and measured again.
        if (H) {
          H = heightStore()
          H.splice(0, 0, s.n)
          learn(p, 0, s.n)
          for (const [name, height] of measured) {
            const i = indexOf(name)
            if (i >= 0 && i < s.n) H.set(i, height)
            else measured.delete(name)
          }
          s.total = offset(s.n)
        }
        const to = key === undefined ? -1 : indexOf(key)
        if (to >= 0 && to < s.n && to !== first) { s.top = Math.max(0, offset(to) + past); settle() }
        // The row with the focus stays drawn, wherever it went.
        if (kept) { const now = indexOf(kept.key); if (now >= 0) s.focus = now }
        if (active !== undefined) {
          const now = indexOf(active)
          if (now >= 0 && now !== s.active) { s.active = s.shown = now; p.onActiveChange?.(now) }
        }
        self.render()
      },
      splice(index, removed, added) {
        keep()
        if (edit(index, removed, added)) self.props.onActiveChange?.(s.active)
        // Several calls in one frame give one update.
        const view = el?.ownerDocument.defaultView
        if (!view) self.render()
        else if (!frame) frame = view.requestAnimationFrame(() => { frame = 0; self.render() })
      },
      refresh(first, last = first) {
        keep()
        // After a splice in this frame the indexes of the last render name other rows: all shown rows are asked again.
        let shown = first === undefined || frame > 0
        if (shown) cache.clear()
        else for (const i of s.rows) if (i >= first && i <= last && i < s.n) { cache.delete(self.props.rowKey(i)); shown = true }
        if (shown) self.render()
      },
      scrollToIndex(index, align = 'nearest') {
        if (!valid(index)) return
        goal = { index, align }
        aim()
        if (write) self.render()
      },
      atEnd: () => atEnd,
      rowId(index) {
        return s.rows.includes(index) ? self.id + '-' + self.props.rowKey(index) : undefined
      },
    },
  }
}

function view(p, h, self) {
  const e = self.e, s = e.sync(p), item = ITEM[p.role], rh = p.rowHeight, keyboard = p.active !== undefined, rows = []
  let last = -2, y = 0
  for (const i of s.rows) {
    y = p.measured ? i === last + 1 ? y : e.offsetOf(i, rh) : i * rh
    const key = p.rowKey(i), { content, state } = e.cell(p, i, key)
    rows.push(h('div', {
      key, id: self.id + '-' + key, className: 'ui-virtual-row', role: item, 'data-index': i,
      'aria-setsize': state.size ?? s.n, 'aria-posinset': state.position ?? i + 1, 'aria-selected': state.selected,
      'aria-label': state.name, 'aria-busy': state.busy || undefined, 'aria-disabled': state.disabled || undefined, 'aria-expanded': state.expanded, 'aria-level': state.level,
      'data-active': i === s.active ? '' : undefined, tabIndex: keyboard ? i === s.active ? 0 : -1 : undefined,
      // The engine snaps `top` to device pixels, so rows of a fractional height touch each other without a seam.
      style: rh % 1 ? { top: y - s.shift + 'px' } : { transform: 'translateY(' + (y - s.shift) + 'px)' },
    }, content))
    if (p.measured) y += e.sizeOf(i, rh)
    last = i
  }
  return h('div', {
    ref: self.root, id: p.id, className: p.className ? 'ui-virtual-list ' + p.className : 'ui-virtual-list', role: p.role, 'aria-label': p.label,
    'aria-multiselectable': p.onSelectRows && p.role !== 'list' ? true : undefined, tabIndex: keyboard && s.active >= 0 && s.active < s.n ? -1 : 0,
    'data-overflow': p.overflow, 'data-measured': p.measured ? '' : undefined, style: { '--ui-virtual-row': rh + 'px' },
  }, h('div', { className: 'ui-virtual-rows', role: 'presentation', style: { height: e.height() + 'px', width: s.wide ? s.wide + 'px' : '' } }, rows))
}

/** The one definition. react-shell.js turns it into the React component. */
export const definition = { view, make, defaults: { role: 'list', overflow: 'clip', measured: false, followEnd: false, initialRows: 0 } }
export const virtualList = /* @__PURE__ */ dom(definition)
