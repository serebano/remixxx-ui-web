// Menu: dropdowns, context menus and submenus on one engine. One definition on core.js: the view is the
// markup of the open surfaces, the engine places them, moves focus and reads the pointer. Nothing is
// built while the menu is closed, and a submenu is built when it opens. Styles and sizes are in menu.css.
import { dom } from './core.js'
import { glyph } from './glyph.js'
import { searchField } from './menu-search.js'
import { actionData, spin, typedOf } from './spinner.js'
import { composed } from './composed.js'
import { dragged } from './held-key.js'
import { labels } from './labels.js'

/** ms a typed word is kept, the pointer may travel to a submenu, and a closing menu waits for its fade. */
const WORD = 600, AIM = 300, FADE = 250
/** ms after opening in which a release without a drag belongs to the press that opened the menu. */
const PRESS = 250
const isEl = a => a != null && a.nodeType === 1
const same = (a, b) => a === b || (!!a && !!b && !isEl(a) && !isEl(b) && a.x === b.x && a.y === b.y)
const lower = text => text.toLocaleLowerCase()
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi))
const off = row => row.getAttribute('aria-disabled') === 'true'

/** The entries a search text leaves: items by label and hint, groups that still hold one, no doubled lines. */
function matching(entries, text) {
  if (!text) return entries
  const has = x => lower(x.label).includes(text) || (x.hint != null && lower(x.hint).includes(text))
  const out = []
  for (const x of entries) {
    if (x.kind === 'separator') { if (out.length && out.at(-1).kind !== 'separator') out.push(x) }
    else if (x.kind === 'group') { const items = x.items.filter(has); if (items.length) out.push({ ...x, items }) }
    else if (has(x)) out.push(x)
  }
  if (out.at(-1)?.kind === 'separator') out.pop()
  return out
}

/**
 * A menu with a search field draws at most `most` items, and a line that says how many more there are: the rest are found by
 * typing. So a menu of all sites opens as fast as one of ten.
 */
function first(entries, most, more) {
  let count = 0
  for (const x of entries) count += x.kind === 'group' ? x.items.length : x.kind === 'separator' || x.kind === 'note' || x.kind === 'head' ? 0 : 1
  if (count <= most) return entries
  const out = []
  let room = most
  for (const x of entries) {
    if (room <= 0) break
    if (x.kind === 'group') { out.push(x.items.length > room ? { ...x, items: x.items.slice(0, room) } : x); room -= x.items.length }
    else { out.push(x); if (x.kind !== 'separator' && x.kind !== 'note' && x.kind !== 'head') room-- }
  }
  out.push({ kind: 'note', label: (more || labels().moreRows)(count - most) })
  return out
}

export function make(self) {
  let stop = null, fade = 0, aim = 0, frame = 0, home = null, mounted = false, late = false
  let px = 0, py = 0, sx = null, sy = 0, moved = false, t0 = 0, pressed = null, word = '', typedAt = 0, enter = 0, fresh = -1, lock = '', keyed = false
  /** Inside the menu. What an event names as its other end is not always a node. */
  const inside = node => !!node?.nodeType && !!self.el?.contains(node)
  const within = (a, node) => isEl(a) && !!node?.nodeType && a.contains(node)
  const win = () => self.el.ownerDocument.defaultView
  const say = name => self.props[name]
  const reduced = () => { try { return win().matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }
  const modal = el => { try { return !!el && el.matches(':modal') } catch { return false } }
  // Where a target is: its level, its item and the index of that item among the items of the level.
  function where(target) {
    const s = target?.closest?.('.ui-menu')
    if (!s || !inside(s)) return null
    const row = target.closest('.ui-menu-item')
    return { d: +s.dataset.level, row, i: row ? +row.dataset.i : -1 }
  }
  const rowAt = (d, i) => i < 0 ? null : e.surf[d]?.querySelector('[data-i="' + i + '"]') || null
  const first = d => e.levels[d]?.findIndex((x, i) => !x.disabled && !e.levels[d].aside[i]) ?? -1
  /** Where the keyboard starts: the first item, a disabled one too. */
  const top = d => { const rows = e.levels[d]; return rows?.length ? Math.max(0, rows.findIndex((x, i) => !rows.aside[i])) : -1 }

  /**
   * The current item of a level: marked for the styles, and focused. A level with a search field leaves
   * focus in the field and names the item with aria-activedescendant.
   * how: 'key' focuses and scrolls it into view, 'point' focuses without scrolling, 'none' only marks.
   */
  function mark(d, i, how) {
    const s = e.surf[d]
    if (!s) return
    const row = rowAt(d, i), old = e.on[d], input = e.inputs[d], doc = s.ownerDocument
    if (old && old !== row) old.removeAttribute('data-active')
    e.on[d] = row
    if (row) row.setAttribute('data-active', '')
    if (input) {
      row ? input.setAttribute('aria-activedescendant', row.id) : input.removeAttribute('aria-activedescendant')
      if (row && how === 'key') row.scrollIntoView?.({ block: 'nearest' })
      if (how !== 'none' && doc.activeElement !== input) input.focus({ preventScroll: true })
    } else if (how === 'key') (row || s).focus()
    else if (how === 'point' && (row || s.contains(doc.activeElement))) (row || s).focus({ preventScroll: true })
  }
  const below = d => { e.on.length = e.box.length = e.placed.length = e.inputs.length = d + 1; e.query.length = Math.min(e.query.length, d + 1) }
  /** Closes the submenus below level d. */
  function cut(d) {
    clearTimeout(aim); aim = 0
    if (e.path.length <= d) return
    e.path.length = d
    below(d)
    self.render()
  }
  function openSub(d, id, into) {
    if (into) enter = d + 1
    if (e.path[d] === id && e.path.length === d + 1) return void land()
    // Of the same submenu only what is open below it closes: its own field and rows stay.
    const same = e.path[d] === id
    e.path.length = d
    e.path[d] = id
    below(same ? d + 1 : d)
    self.render()
  }
  /** Focus goes into a submenu that the keyboard opened, once it is in the document. */
  function land() {
    if (!enter || !e.surf[enter]) return
    const d = enter
    enter = 0
    mark(d, e.inputs[d] ? first(d) : top(d), 'key')
  }
  /** Closes level d and gives focus back to the item that opened it. */
  function shut(d) {
    (e.inputs[d - 1] || e.on[d - 1] || e.surf[d - 1])?.focus({ preventScroll: true })
    cut(d - 1)
  }
  function choose(d, i) {
    const x = e.levels[d]?.[i]
    if (!x || x.disabled) return
    if (x.kind === 'submenu') openSub(d, x.id, true)
    else {
      const typed = typedOf(x)
      typed ? say('onSelect')?.(x.id, typed) : say('onSelect')?.(x.id)
    }
  }
  // The pointer is on its way to the open submenu of level d when it moves inside the triangle from where it
  // was to the near edge of that submenu. Both are numbers the engine already has: nothing is measured.
  function aiming(d, x, y) {
    const b = e.box[d + 1]
    if (!b) return false
    const near = b.l >= px ? b.l : b.r, dx = near - px, t = dx ? (x - px) / dx : 0
    if (t <= 0 || t > 1) return false
    return y >= py + (b.t - 8 - py) * t && y <= py + (b.b + 8 - py) * t
  }
  function apply(d, row) {
    clearTimeout(aim); aim = 0
    if (row && !row.isConnected) return
    // Over a label, a line or a disabled item the open submenu stays, as does its parent's mark.
    if (!row) return void (e.path.length > d || e.inputs[d] || mark(d, -1, 'point'))
    const i = +row.dataset.i, x = e.levels[d]?.[i]
    mark(d, i, 'point')
    if (x?.kind === 'submenu') openSub(d, x.id, false)
    else cut(d)
  }
  function type(d, key, i) {
    const now = performance.now(), rows = e.levels[d], n = rows.length
    word = (now - typedAt > WORD ? '' : word) + lower(key)
    typedAt = now
    // One letter again and again steps through the items that start with it.
    const again = word.length > 1 && [...word].every(c => c === word[0]), find = again ? word[0] : word
    const from = word.length === 1 || again ? i + 1 : Math.max(i, 0)
    for (let k = 0; k < n; k++) {
      const j = (from + k) % n
      if (!rows.pin[j] && lower(rows[j].label).startsWith(find)) return void go(d, j)
    }
  }
  // Items that stand in one row, as the buttons of a stepper, are one stop for the up and down arrows.
  const together = (rows, i, j) => rows.line[i] !== undefined && rows.line[i] === rows.line[j]
  const start = (rows, i) => { while (i > 0 && together(rows, i, i - 1)) i--; return i }
  function step(rows, i, by) {
    const n = rows.length
    let j = i
    do j = (j + by + n) % n; while (j !== i && together(rows, i, j))
    j = start(rows, j)
    // From a pin to the next pin: up and down stay in their column where the next row has one.
    return rows.pin[i] && rows.pin[j + 1] ? j + 1 : j
  }
  function go(d, i) {
    keyed = true
    mark(d, i, 'key')
    cut(d)
  }

  // ---- Place. One pass reads, then one writes. Later nothing is read until the anchor moves or the items change.
  function area() {
    const within = say('within')
    if (within) { const r = within.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom } }
    const w = win()
    return { l: 0, t: 0, r: w.innerWidth, b: w.innerHeight }
  }
  // A surface keeps its margin from its anchor, and --ui-menu-edge from the edges of the area: what the edge asks beyond the margin is cut off the area.
  function keep(a, look, m) {
    const more = Math.max(0, (parseFloat(look.getPropertyValue('--ui-menu-edge')) || 0) - m)
    return { l: a.l + more, t: a.t + more, r: a.r - more, b: a.b - more }
  }
  function write(s, d, x, y, w, h, full, m, origin) {
    const ratio = win().devicePixelRatio || 1, st = s.style
    x = Math.round(x * ratio) / ratio
    y = Math.round(y * ratio) / ratio
    if (h < full) st.maxBlockSize = h + 'px'
    st.left = x + 'px'
    st.top = y + 'px'
    st.transformOrigin = origin
    e.box[d] = { l: x + m, t: y + m, r: x + m + w, b: y + m + h }
    e.placed[d] = s
  }
  // The size with its fractions, before the transform of an opening menu. offsetWidth rounds it, and a menu that is
  // placed from its far edge would then stand up to half a point off.
  function size(s) {
    const look = win().getComputedStyle(s)
    return { look, w: parseFloat(look.width) || s.offsetWidth, full: parseFloat(look.height) || s.offsetHeight }
  }
  // Where a row begins in its surface, as it is scrolled, with the fractions offsetTop rounds away. An opening surface is a
  // little smaller: its real height gives the scale.
  function rowTop(s, row, end) {
    const a = s.getBoundingClientRect(), b = row.getBoundingClientRect(), scale = a.height / size(s).full
    return scale > 0 && b.height ? ((end ? b.bottom : b.top) - a.top) / scale : row.offsetTop + (end ? row.offsetHeight : 0) - s.scrollTop
  }
  function placeRoot(reveal) {
    const s = e.surf[0], p = self.props, a = p.anchor
    if (!s || a == null) return
    // Without its height limit, which is measured below, a list that is cut loses its scroll place.
    const st = s.style, el = isEl(a), scroll = s.scrollTop
    st.left = st.top = '0px'
    st.maxBlockSize = p.maxHeight != null ? p.maxHeight + 'px' : ''
    const box = el ? a.getBoundingClientRect() : { left: a.x, right: a.x, top: a.y, bottom: a.y, width: 0 }
    const room = e.area = area()
    st.setProperty('--ui-menu-room', room.r - room.l + 'px')
    p.width == null ? st.removeProperty('--ui-menu-max') : st.setProperty('--ui-menu-max', '100vw')
    st.inlineSize = p.width === 'anchor' ? box.width + 'px' : typeof p.width === 'number' ? p.width + 'px' : lock
    // The margin of the surface is the distance it keeps from its anchor: read here, set in menu.css.
    const m = s.offsetLeft, { w, full, look } = size(s), A = keep(room, look, m)
    const rtl = e.rtl = look.direction === 'rtl'
    // A menu stands one point inside the edge of its anchor. A bar hangs 8 past it, as the reactions past their button.
    const side = p.side || 'bottom', shift = el ? 1 : 0, inset = el && p.layout === 'bar' ? -8 : shift
    // A round button in a capsule: the menu hangs from the capsule. One that ends with the button is level with it.
    const rim = el && parseFloat(win().getComputedStyle(a).getPropertyValue('--ui-menu-rim')) || 0
    let x, y, h = full, origin
    if (side === 'top' || side === 'bottom') {
      // A point has no gap: a corner of the menu lies on it.
      const near = el ? -rim : m, above = box.top - A.t + near, below = A.b - box.bottom + near, need = full + 2 * m
      const up = side === 'top' ? need <= above || above >= below : need > below && above > below
      h = Math.max(Math.min(full, (up ? above : below) - 2 * m), Math.min(full, 64))
      const mid = p.align === 'center', end = (p.align === 'end') !== rtl
      const edge = rim && p.align === 'end' ? 0 : inset
      x = mid ? (box.left + box.right - w) / 2 - m : end ? box.right - edge - w - m : box.left + edge - m
      if (!el && !mid && x + w + 2 * m > A.r) x = a.x - w - m
      // The same distance above its anchor as below: 5, measured from the picture, edge of the ring to the anchor.
      y = up ? box.top + near - h - 2 * m : box.bottom - near
      origin = (mid ? 'center ' : end ? 'right ' : 'left ') + (up ? 'bottom' : 'top')
      e.above = up
    } else {
      const want = (side === 'end') !== rtl, before = box.left - rim - A.l, after = A.r - box.right - rim, need = w + 2 * m
      const right = want ? need <= after || after >= before : !(need <= before || before >= after)
      const row = s.querySelector('.ui-menu-item')
      h = Math.min(full, A.b - A.t - 2 * m)
      x = right ? box.right + rim : box.left - rim - need
      y = box.top - (row ? row.offsetTop : 0) + shift - m
      origin = (right ? 'left ' : 'right ') + 'top'
      e.above = false
    }
    x = clamp(x, A.l, A.r - w - 2 * m)
    y = clamp(y, A.t, A.b - h - 2 * m)
    // A list that is searched keeps its width while it is open.
    if (p.search && !lock && p.width == null) st.inlineSize = lock = w + 'px'
    write(s, 0, x, y, w, h, full, m, origin)
    s.scrollTop = scroll
    e.at = a
    e.was = e.sig
    // Cut by the window or by its own height limit: the chosen item stands in the middle.
    if (reveal && (h < full || p.maxHeight != null) && s.scrollHeight > s.clientHeight) {
      const on = s.querySelector('[aria-checked="true"]:not([data-switch], [data-pin])')
      if (on) {
        s.scrollTop = on.offsetTop - (h - on.offsetHeight) / 2
        e.from = +on.dataset.i
      }
    }
  }
  /** A submenu beside its item: first rows level (last rows beside a menu that opened upwards), on the other side when there is no room. */
  function placeSub(d) {
    const s = e.surf[d], o = e.opts[d], parent = e.surf[d - 1], pb = e.box[d - 1], room = e.area
    if (!s || !parent || !pb || !room) return
    const st = s.style, item = parent.querySelector('[aria-expanded="true"]'), scroll = s.scrollTop
    st.left = st.top = '0px'
    st.maxBlockSize = o.maxHeight != null ? o.maxHeight + 'px' : ''
    st.setProperty('--ui-menu-room', room.r - room.l + 'px')
    if (o.width != null) { st.setProperty('--ui-menu-max', '100vw'); st.inlineSize = o.width + 'px' }
    const m = s.offsetLeft, { w, full, look } = size(s), A = keep(room, look, m), row = s.querySelector('.ui-menu-item')
    // What is level with the item: the search field, or the first row.
    const lead = o.search ? parseFloat(look.paddingTop) || 0 : row ? row.offsetTop : 0
    const top = pb.t + (item ? rowTop(parent, item) : 0)
    const need = w + 2 * m, before = pb.l - A.l, after = A.r - pb.r
    const right = e.rtl ? !(need <= before || before >= after) : need <= after || after >= before
    const h = Math.min(full, A.b - A.t - 2 * m)
    const x = clamp(right ? pb.r : pb.l - need, A.l, A.r - w - 2 * m)
    // Beside a menu that stands above its anchor the last rows are level, so the submenu grows upwards as its parent did.
    // One with a search field keeps the field level: its list gets shorter while the user types.
    const last = e.above && item && !o.search ? [...s.querySelectorAll('.ui-menu-item')].at(-1) : null
    const level = last ? pb.t + rowTop(parent, item, true) - Math.min(rowTop(s, last, true), h - (parseFloat(look.paddingBottom) || 0)) : top - lead
    const y = clamp(level - m, A.t, A.b - h - 2 * m)
    write(s, d, x, y, w, h, full, m, (right ? 'left ' : 'right ') + (last ? 'bottom' : 'top'))
    // A list that is searched keeps its width and its place, and stays in the window when it grows.
    if (o.search) { if (o.width == null) st.inlineSize = w + 'px'; st.maxBlockSize = Math.min(o.maxHeight ?? Infinity, A.b - y - 2 * m) + 'px' }
    s.scrollTop = scroll
  }

  // ---- Open and close.
  // Whether a press has come since the menu opened, or since it moved to another point.
  let again = false
  function outside(event) {
    again = true
    // The anchor the menu stands at, also when the host's own handler for this press has already set it to null.
    const t = event.target
    if (inside(t) || within(e.at, t)) return
    say('onClose')?.()
  }
  // The page scrolled or the window changed: submenus close and the menu follows its anchor, once per frame.
  function shifted(event) {
    if (inside(event.target)) return
    if (event.type === 'scroll' && !isEl(say('anchor'))) return
    if (frame) return
    frame = win().requestAnimationFrame(() => {
      frame = 0
      if (!e.shown || e.fading || !self.el) return
      cut(0)
      placeRoot(false)
    })
  }
  function open(el, anew) {
    const a = self.props.anchor, doc = el.ownerDocument
    clearTimeout(fade)
    e.fading = false
    el.inert = false
    if (anew) {
      e.back = isEl(a) ? a : e.back || doc.activeElement
      // Everything outside a modal dialog is inert, so a menu opened from inside one lives in it while it is open.
      const box = (isEl(a) ? a : e.back)?.closest?.('dialog')
      if (self.dom && modal(box) && !box.contains(el)) { home = [el.parentNode, el.nextSibling]; box.append(el) }
      try { el.showPopover?.() } catch {}
      e.shown = true
      lock = ''
    }
    // Also when it opens again while it fades: this press is a new one.
    t0 = performance.now()
    again = false
    moved = false
    sx = pressed = null
    stop?.abort()
    stop = new AbortController
    doc.addEventListener('pointerdown', outside, { capture: true, signal: stop.signal })
    doc.addEventListener('scroll', shifted, { capture: true, passive: true, signal: stop.signal })
    win().addEventListener('resize', shifted, { signal: stop.signal })
  }
  function names(a, on) {
    if (!isEl(a)) return
    if (on) a.setAttribute('aria-haspopup', 'menu')
    a.setAttribute('aria-expanded', String(on))
  }
  /** Focus goes back where the contract says, and only when nothing else has taken it. */
  function giveBack(el) {
    const doc = el.ownerDocument, act = doc.activeElement
    if ((!act || act === doc.body || el.contains(act)) && e.back?.isConnected) e.back.focus({ preventScroll: true })
  }
  function quiet() {
    stop?.abort()
    stop = null
    clearTimeout(aim); aim = 0
    clearTimeout(fade)
    if (frame) { try { win().cancelAnimationFrame(frame) } catch {} frame = 0 }
  }
  function close(el) {
    quiet()
    names(e.at, false)
    e.fading = true
    giveBack(el)
    el.inert = true
    if (!el.isConnected || reduced()) done()
    else fade = setTimeout(done, FADE)
  }
  function leave(el) {
    if (!el) return
    try { if (el.matches(':popover-open')) el.hidePopover() } catch {}
    el.inert = false
    if (home) { if (home[0]?.isConnected) home[0].insertBefore(el, home[1]?.parentNode === home[0] ? home[1] : null); home = null }
    if (mounted) { el.remove(); mounted = false }
  }
  function reset() {
    e.shown = e.closing = e.fading = false
    e.path = []
    e.surf = []; e.on = []; e.box = []; e.placed = []; e.levels = []
    e.heard = ''
    e.query = []; e.inputs = []; e.opts = []
    e.values.clear()
    e.at = e.area = null
    word = ''
    enter = 0
  }
  function done() {
    clearTimeout(fade)
    if (!e.shown) return
    reset()
    e.back = null
    leave(self.el)
    self.render()
  }

  const e = {
    /** The options on screen: those of the last render with an anchor, so a closing menu keeps its items. */
    p: self.props,
    shown: false, closing: false, fading: false,
    /** Set by a component that holds the menu and knows how it was opened. Otherwise the engine asks for :focus-visible. */
    byKey: null,
    /** IDs of the open submenus, and per level: its items, surface, current item and rectangle. */
    path: [], levels: [], surf: [], on: [], box: [], placed: [],
    /** And per level: its options (the menu or the submenu item), its search field and the text in it. */
    opts: [], inputs: [], query: [],
    /** The values of the steppers, and what is spoken when one of them changes under an open menu. */
    values: new Map, heard: '',
    sig: '', was: '', at: null, back: null, area: null, rtl: false,
    /** The checked item a cut list opened at: the keyboard starts there. */
    from: -1,

    key(event) {
      if (event.defaultPrevented || (event.nativeEvent || event).isComposing || !e.shown || e.fading) return
      const k = event.key, at = where(event.target), d = at ? at.d : 0, rows = e.levels[d] || [], n = rows.length
      // A key held down is one press: the Enter that opened the menu does not choose in it.
      if (event.repeat && (k === 'Enter' || (k === ' ' && event.target !== e.inputs[d]))) { event.preventDefault(); return void event.stopPropagation() }
      const input = e.inputs[d], typing = !!input && event.target === input, i = e.on[d]?.isConnected ? +e.on[d].dataset.i : -1
      const forward = e.rtl ? 'ArrowLeft' : 'ArrowRight', back = e.rtl ? 'ArrowRight' : 'ArrowLeft'
      // A bar is one line: the keys along it move through it.
      if (!d && e.p.layout === 'bar' && !typing && (k === forward || k === back)) { if (n) go(0, i < 0 ? (k === forward ? 0 : n - 1) : (i + (k === forward ? 1 : n - 1)) % n); event.preventDefault(); return }
      if (i < 0 && !d && e.from >= 0 && (k === 'ArrowDown' || k === 'ArrowUp')) go(0, e.from)
      else if (k === 'ArrowDown') { if (n) go(d, i < 0 ? top(d) : step(rows, i, 1)) }
      else if (k === 'ArrowUp') { if (n) go(d, i < 0 ? start(rows, n - 1) : step(rows, i, -1)) }
      else if ((k === 'Home' || k === 'PageUp') && !typing) { if (n) go(d, 0) }
      else if ((k === 'End' || k === 'PageDown') && !typing) { if (n) go(d, start(rows, n - 1)) }
      else if (k === 'Enter' || (k === ' ' && !typing && !(word && performance.now() - typedAt < WORD))) choose(d, i)
      else if (k === forward && !typing && i >= 0 && together(rows, i, i + 1)) go(d, i + 1)
      else if (k === back && !typing && i > 0 && together(rows, i, i - 1)) go(d, i - 1)
      else if (k === forward && !typing) { const x = rows[i]; if (x?.kind === 'submenu' && !x.disabled) openSub(d, x.id, true) }
      // From a field too, when there is no text before the caret.
      else if (k === back && (!typing || (d > 0 && !input.selectionStart && !input.selectionEnd))) { if (d > 0) shut(d) }
      else if (k === 'Escape') { if (d > 0) shut(d); else say('onClose')?.() }
      else if (k === 'Tab') say('onClose')?.()
      else if (k.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (typing) return
        // With a search field the letter is typed there: the field takes focus before the key acts.
        if (input) return void input.focus({ preventScroll: true })
        type(d, k, i)
      } else return
      event.preventDefault()
      event.stopPropagation()
    },
    down(event) { pressed = where(event.target)?.row || null },
    move(event) {
      const x = event.clientX, y = event.clientY
      // Only a pointer that moved: a menu that scrolls under a resting one also sends an event.
      if (sx != null && x === px && y === py) return
      if (sx == null) {
        sx = x
        sy = y
        // Under a menu that a key opened or that keys were used in, the first event only says where the pointer rests:
        // the browser also sends one when the list scrolls or changes under it.
        if (keyed) { px = x; py = y; return }
        // One quick move from the anchor onto the menu is a move too. A point is where the pointer was.
        const b = isEl(e.at) ? e.at.getBoundingClientRect() : { left: e.at.x - 2, right: e.at.x + 2, top: e.at.y - 2, bottom: e.at.y + 2 }
        moved = x < b.left - 2 || x > b.right + 2 || y < b.top - 2 || y > b.bottom + 2
      } else if (!moved && Math.abs(x - sx) + Math.abs(y - sy) > 4) moved = true
      const at = event.pointerType === 'touch' ? null : where(event.target)
      if (at) {
        const row = at.row && !off(at.row) ? at.row : null
        if (row === (e.on[at.d] || null)) {
          clearTimeout(aim); aim = 0
          if (row?.getAttribute('aria-expanded') === 'false') apply(at.d, row)
        } else if (e.path.length > at.d && aiming(at.d, x, y)) { clearTimeout(aim); aim = setTimeout(apply, AIM, at.d, row) }
        else apply(at.d, row)
      }
      px = x
      py = y
    },
    left(event) {
      if (event.pointerType === 'touch') return
      const d = +event.currentTarget.dataset.level
      if (!inside(event.relatedTarget)) { clearTimeout(aim); aim = 0 }
      if (e.path.length <= d && !e.inputs[d]) mark(d, -1, 'point')
    },
    up(event) {
      // A menu at a point was opened by a press on the page, so a release with no press since belongs to that one.
      if (!again && !isEl(e.at) && !dragged(performance.now() - t0, e.at, event)) return
      const at = where(event.target)
      if (!at?.row || event.button === 1) return
      // A finger chooses the item it went down on. A mouse may go down on the anchor and come up here; right after the menu opened that needs a move.
      if (event.pointerType === 'touch') { if (at.row !== pressed) return }
      else if (!moved && at.row !== pressed && performance.now() - t0 < PRESS) return
      choose(at.d, at.i)
    },
    // A click without a pointer: assistive technology, or click() from a script.
    click(event) {
      if (event.detail) return
      const at = where(event.target)
      if (at?.row) choose(at.d, at.i)
    },
    blur(event) {
      const to = event.relatedTarget
      if (!to?.nodeType || !e.shown || e.fading || inside(to) || within(e.at, to)) return
      say('onClose')?.()
    },
    scrolled(event) { cut(+event.currentTarget.dataset.level) },
    context(event) { event.preventDefault() },
    typed(event) { field.onInput(event) },
    typedStart() { field.onCompositionStart() },
    typedEnd(event) { field.onCompositionEnd(event) },
    typedNow(event) {
      const text = event.target.value, d = where(event.target).d
      e.query[d] = lower(text.trim())
      fresh = d
      keyed = true
      e.opts[d].search?.onSearch?.(text)
      self.render()
    },
    faded(event) { if (e.fading && event.propertyName === 'opacity' && event.target === e.surf[0]) done() },

    commit() {
      const el = self.el, p = self.props
      if (!el) return
      if (p.anchor == null) return void (e.shown && !e.fading && close(el))
      if (!el.isConnected) {
        // A menu made open, before its host placed it: wait for the end of the task, then place it ourselves.
        if (late || !self.dom) return
        late = true
        return void queueMicrotask(() => {
          late = false
          if (self.props.anchor == null || e.dead) return
          if (!el.isConnected) {
            const a = self.props.anchor, doc = el.ownerDocument
            ;((isEl(a) ? a.closest('.rx2') : null) || doc.querySelector('.rx2') || doc.body).append(el)
            mounted = true
          }
          e.commit()
        })
      }
      // Detached and attached again without a render, as StrictMode and Activity do: the engine is empty until the view has run.
      if (!e.opts.length) return void self.render()
      const starting = !e.shown, back = e.fading
      if (starting || back) open(el, starting)
      e.surf = [...el.children].filter(node => node.classList.contains('ui-menu'))
      e.inputs = e.surf.map((s, d) => e.opts[d]?.search ? s.querySelector('.ui-menu-input') : null)
      for (let d = 0; d < e.on.length; d++) if (e.on[d] && !e.on[d].isConnected) e.on[d] = null
      // The surface can be the one of the last opening, also when its fade ended just before this render: its field, its mark and
      // its scroll place are of then. The list begins at its top, before placeRoot shows the chosen item of a cut one.
      if ((starting || back) && e.surf[0]) {
        if (e.inputs[0]) e.inputs[0].value = ''
        e.surf[0].querySelector('[data-active=""]')?.removeAttribute('data-active')
        e.surf[0].scrollTop = 0
      }
      if (starting || back || !same(e.at, p.anchor) || e.sig !== e.was) {
        if (!same(e.at, p.anchor)) {
          // A host may move an open menu to the point of the next right click.
          if (!isEl(p.anchor)) { again = false; t0 = performance.now() }
          names(e.at, false)
          // Focus returns to the new anchor. A point has none: to what took focus since, as a second tab with its own menu.
          const doc = el.ownerDocument, act = doc.activeElement
          if (isEl(p.anchor)) e.back = p.anchor
          else if (act && act !== doc.body && !inside(act)) e.back = act
        }
        names(p.anchor, true)
        const changed = !starting && e.sig !== e.was
        // The start of the keyboard stays at the checked item when the list around it changes.
        e.from = changed && !back && e.from >= 0 ? e.levels[0].findIndex((x, i) => x.checked && !e.levels[0].pin[i]) : -1
        placeRoot(starting || back)
        if (changed) for (let d = 1; d < e.surf.length; d++) placeSub(d)
      }
      for (let d = 1; d < e.surf.length; d++) if (e.placed[d] !== e.surf[d]) placeSub(d)
      if (starting || back) {
        // The first item is marked when the keyboard opened the menu, and in a list that is searched. In a cut list it is the checked one.
        let keys = e.byKey
        if (keys == null) try { keys = !!e.back?.matches?.(':focus-visible') } catch {}
        keyed = !!keys
        if (e.inputs[0]) { e.inputs[0].focus({ preventScroll: true }); mark(0, e.from < 0 ? first(0) : e.from, 'none') }
        else if (keys && e.levels[0]?.length) mark(0, e.from < 0 ? top(0) : e.from, 'key')
        else { mark(0, -1, 'none'); e.surf[0]?.focus({ preventScroll: true }) }
      } else {
        e.inputs.forEach((input, d) => {
          if (!input) return
          if (fresh === d) { mark(d, first(d), 'none'); e.surf[d].scrollTop = 0 }
          else if (e.on[d]) input.setAttribute('aria-activedescendant', e.on[d].id)
          else input.removeAttribute('aria-activedescendant')
        })
        // The focused item left with new items: focus stays in the menu, on the deepest level.
        const doc = el.ownerDocument, act = doc.activeElement, d = e.surf.length - 1
        if (!enter && (!act || act === doc.body)) (e.inputs[d] || e.on[d] || e.surf[d])?.focus({ preventScroll: true })
      }
      fresh = -1
      land()
    },
    attach() {
      e.dead = false
      return () => {
        e.dead = true
        quiet()
        const el = self.el
        if (e.shown) {
          names(e.at, false)
          if (el && !e.fading) giveBack(el)
        }
        reset()
        leave(el)
      }
    },
  }
  // The field of a search: a composed text is searched when it is whole, once.
  const field = composed(event => e.typedNow(event))
  return e
}

/** The sign of a state: what stands in place of the icon, or the dot at the end for something unread. tab-strip.js draws the same. */
export const SIGN = { pending: 'loader', error: 'stopSign', asks: 'alert' }
const sign = (h, state) => h('span', { className: 'ui-menu-sign', 'data-sign': state }, state === 'pending' ? spin(h, 16) : SIGN[state] ? glyph(h, SIGN[state], 16) : null)
const endMark = (h, name, glyphName, size) => h('span', { className: 'ui-menu-mark', 'data-mark': name }, glyph(h, glyphName, size))

function surface(h, self, m, entries, d, rows, label, busy, key, ground) {
  const e = self.e, id = self.id + '-' + d, search = e.opts[d].search, bar = !d && m.layout === 'bar'
  let lines = 0, groups = 0
  // An item, and beside it the button that pins it: two targets of one row, because a button inside an item is lost to a screen reader.
  const item = (x, radio) => {
    if (x.trailing && !x.pin && x.kind !== 'submenu' && !bar) {
      const line = rows.length, main = entry(x, radio)
      rows.line[line] = line
      rows.aside[line + 1] = rows.pin[line + 1] = true
      return h('div', { key: 'a:' + x.id, className: 'ui-menu-split', role: 'none' }, main,
        cell(x.trailing, x.trailing.glyph, line, 16))
    }
    if (!x.pin || x.kind === 'submenu' || bar) return entry(x, radio)
    const line = rows.length, main = entry(x, radio), i = rows.push(x.pin) - 1, typed = typedOf(x.pin)
    rows.line[line] = rows.line[i] = line
    rows.aside[i] = rows.pin[i] = true
    return h('div', { key: 'p:' + x.id, className: 'ui-menu-pair', role: 'none' }, main,
      h('div', { id: id + '-' + i, className: 'ui-menu-item ui-menu-cell', tabIndex: -1, 'data-i': String(i), 'data-pin': '', role: 'menuitemcheckbox', 'aria-checked': String(!!x.pin.checked), 'aria-label': x.pin.label,
        'aria-disabled': x.pin.disabled ? 'true' : undefined, ...(typed ? actionData(typed.action, typed.args) : null) }, glyph(h, 'pin', 18)))
  }
  const entry = (x, radio) => {
    const i = rows.push(x) - 1, sub = x.kind === 'submenu', state = x.mark?.state, typed = sub ? null : typedOf(x)
    const turns = !sub && x.switch !== undefined, check = turns || (!sub && x.checked !== undefined), on = turns ? x.switch : x.checked
    return h('div', {
      key: (sub ? 'm:' : 'i:') + x.id, id: id + '-' + i, className: 'ui-menu-item', tabIndex: -1, 'data-i': String(i),
      role: !check ? 'menuitem' : radio && !turns ? 'menuitemradio' : 'menuitemcheckbox', 'aria-checked': check ? String(!!on) : undefined, 'data-switch': turns ? '' : undefined,
      'aria-disabled': x.disabled ? 'true' : undefined, 'aria-haspopup': sub ? 'menu' : undefined,
      'aria-expanded': sub ? String(e.path[d] === x.id && !x.disabled) : undefined,
      'data-tone': x.tone === 'danger' || x.tone === 'warning' ? x.tone : undefined, 'data-lines': x.hint != null ? '2' : undefined, title: bar ? x.label : x.title ?? undefined,
      ...(typed ? actionData(typed.action, typed.args) : null),
    },
      SIGN[state] ? sign(h, state) : x.glyph ? glyph(h, x.glyph, bar ? 20 : 16) : x.char != null ? h('span', { className: 'ui-menu-char', 'aria-hidden': 'true' }, x.char) : x.preview ? h('span', { className: 'ui-menu-preview', 'aria-hidden': 'true', style: { background: x.preview.background, color: x.preview.color } }, x.preview.text) : (x.swatch ?? x.dot) != null ? h('span', { className: 'ui-menu-dot', 'data-swatch': x.swatch != null ? '' : undefined, style: { background: x.swatch ?? x.dot } }) : x.indent && !bar ? h('span', { className: 'ui-menu-room' }) : null,
      h('span', { className: 'ui-menu-text' }, x.label, x.note != null ? h('span', null, ' ', x.note) : null, x.hint != null ? h('small', null, x.hint) : null,
        x.mark?.label ? h('span', { className: 'ui-menu-say' }, ', ' + x.mark.label) : null),
      state === 'unread' ? sign(h, state) : null,
      x.detail != null ? h('span', { className: 'ui-menu-detail' }, x.detail) : null,
      x.shortcut != null ? h('span', { className: 'ui-menu-keys' }, x.shortcut) : null,
      x.endGlyph ? endMark(h, 'end', x.endGlyph, 16) : null,
      turns ? h('span', { className: 'ui-menu-switch' }) : on ? endMark(h, 'check', 'check', 16) : null,
      sub ? endMark(h, 'more', 'chevronRight', 16) : null)
  }
  // One button of a row that holds several.
  const cell = (x, name, line, size) => {
    const i = rows.push(x) - 1, typed = typedOf(x)
    rows.line[i] = line
    return h('div', { key: 'i:' + x.id, id: id + '-' + i, className: 'ui-menu-item ui-menu-cell', tabIndex: -1, 'data-i': String(i), role: 'menuitem', 'aria-label': x.label, 'aria-disabled': x.disabled ? 'true' : undefined,
      ...(typed ? actionData(typed.action, typed.args) : null) }, name ? glyph(h, name, size) : x.label)
  }
  // The button beside a group title. The menu does not start at it.
  const aside = x => { rows.aside[rows.length] = true; return cell(x, x.glyph, undefined, 16) }
  const stepper = x => {
    const line = rows.length, was = e.values.get(x.less.id)
    if (e.shown && was !== undefined && was !== x.value) e.heard = x.label + ' ' + x.value
    e.values.set(x.less.id, x.value)
    return h('div', { key: 't:' + x.less.id, className: 'ui-menu-line', role: 'group', 'aria-label': x.label + ' ' + x.value },
      h('span', { className: 'ui-menu-text', 'aria-hidden': 'true' }, x.label),
      // Captured: the plus of a stepper is 22 x 22 device pixels, the sign at 12; at 14 it was 24 x 24. The minus is captured shorter still (16 wide).
      h('div', { className: 'ui-menu-steps', role: 'none' }, cell(x.less, 'minus', line, 12), h('span', { className: 'ui-menu-value', 'aria-hidden': 'true' }, x.value), cell(x.more, 'plus', line, 12)),
      x.reset ? cell(x.reset, 'refresh', line, 16) : null) // captured 26 x 26 device pixels: the sign at 16
  }
  const notes = []
  const body = entries.map(x => {
    if (x.kind === 'stepper') return stepper(x)
    if (x.kind === 'head') return h('div', { key: 'h' + lines++, className: 'ui-menu-head', 'aria-hidden': 'true' }, x.glyph ? glyph(h, x.glyph, 16) : null, h('span', { className: 'ui-menu-text' }, x.label))
    if (x.kind === 'note') {
      const about = id + '-n' + lines
      notes.push(about)
      return h('div', { key: 'n' + lines++, id: about, className: x.renderNote ? undefined : 'ui-menu-about', 'aria-hidden': 'true' }, x.renderNote ? x.renderNote(h) : x.label)
    }
    if (x.kind === 'separator') return h('div', { key: 's' + lines++, className: 'ui-menu-sep', role: 'separator' })
    if (x.kind !== 'group') return item(x, false)
    const name = x.label != null ? id + '-g' + groups : undefined
    return h('div', { key: 'g' + groups++, className: 'ui-menu-group', role: 'group', 'aria-labelledby': name },
      !name ? null : !x.action ? h('div', { id: name, className: 'ui-menu-label' }, x.label,
        x.detail ? h('span', { className: 'ui-menu-caption' }, x.detail) : null)
        : h('div', { className: 'ui-menu-label', 'data-end': '', role: 'none' }, h('span', { id: name, className: 'ui-menu-text' }, x.label), aside(x.action)),
      x.items.map(y => item(y, x.select === 'one')))
  })
  // The foot: items that stay in view while the others scroll. They are the last rows for the keys, and no search hides them.
  rows.body = rows.length
  const foot = e.opts[d].foot?.length ? h('div', { key: 'foot', className: 'ui-menu-foot', role: 'none' }, e.opts[d].foot.map(x => item(x, false))) : null
  return h('div', {
    key, id, className: 'ui-menu', role: 'menu', 'data-foot': foot ? String(Math.min(3, rows.length - rows.body)) : undefined, tabIndex: -1, 'aria-label': label, 'aria-describedby': notes.join(' ') || undefined, 'aria-busy': busy != null ? 'true' : undefined,
    'data-level': String(d), 'data-ground': ground === 'solid' ? 'solid' : undefined, 'data-search': search ? search.line === 'flush' ? 'flush' : search.line === false ? 'plain' : '' : undefined, 'data-switches': rows.some(x => x.switch !== undefined) ? '' : undefined, 'data-layout': bar ? 'bar' : undefined, 'aria-orientation': bar ? 'horizontal' : undefined, onScroll: e.scrolled, onPointerLeave: e.left,
  },
    search ? searchField(h, { role: 'searchbox', 'aria-label': search.label || search.placeholder, placeholder: search.placeholder, 'aria-controls': id, tabIndex: 0, onChange: e.typed, onCompositionStart: e.typedStart, onCompositionEnd: e.typedEnd }) : null,
    body,
    busy != null ? h('div', { key: 'busy', className: 'ui-menu-note', 'aria-hidden': 'true' }, h('span', { className: 'ui-menu-spin' }), busy) : null,
    search && !rows.body && busy == null ? h('div', { key: 'none', className: 'ui-menu-note', 'aria-hidden': 'true' }, search.empty) : null,
    foot)
}

export function view(p, h, self) {
  const e = self.e, on = p.anchor != null
  // Opened again while it fades, it starts without its old submenus and without the text that was searched.
  if (on) { if (e.closing) { e.path.length = e.query.length = 0; e.heard = '' } e.p = p; e.closing = false } else if (e.shown) e.closing = true
  if (!on && !e.closing && !self.dom) return null
  const kids = []
  if (on || e.closing) {
    const m = e.p
    let o = m, label = m.label, busy = m.busy, key = 'm', spoken = ''
    e.levels.length = 0
    for (let d = 0; ; d++) {
      const search = (e.opts[d] = o).search, text = e.query[d] || ''
      const found = text && search && !search.onSearch ? matching(search.catalog ?? o.items, text) : o.items
      const entries = search && search.most !== Infinity ? first(found, search.most ?? 200, search.more) : found
      const rows = Object.assign([], { line: [], aside: [], pin: [] })
      kids.push(surface(h, self, m, entries, d, rows, label, busy, key, o.ground))
      e.levels.push(rows)
      if (busy != null) spoken = busy
      else if (search && !rows.body) spoken = search.empty
      else if (search?.count && text) spoken = search.count(rows.filter((x, i) => i < rows.body && !rows.aside[i] && !rows.pin[i]).length)
      else if (!d) spoken = e.heard
      if (!d) e.sig = [rows.length, entries.length, e.query[0] || '', m.side, m.align, m.width, m.maxHeight, m.hintSize, m.layout, m.rows, m.labels, m.marks, busy, rows.length - rows.body, ...entries.filter(x => x.kind === 'note').map(x => x.label), ...rows.map(x => x.label + (x.mark?.state ?? ''))].join('|')
      // An open submenu stays open while an item with its ID is there.
      const next = d < e.path.length ? rows.find(x => x.kind === 'submenu' && x.id === e.path[d] && !x.disabled) : null
      if (!next) { e.path.length = d; break }
      o = next; label = next.label; busy = next.busy; key = 'm' + (d + 1) + ':' + next.id
    }
    kids.push(h('div', { key: 'say', className: 'ui-menu-say', role: 'status' }, spoken))
  }
  return h('div', {
    ref: self.root, id: p.id, className: p.className ? 'ui-menu-root ' + p.className : 'ui-menu-root', popover: 'manual',
    'data-closing': e.closing ? '' : undefined, 'data-hints': (size => size && size !== 'small' ? size : undefined)((on ? p : e.p).hintSize), 'data-rows': (on ? p : e.p).rows === 'large' ? 'large' : undefined, 'data-keys': (on ? p : e.p).keys === 'capsule' ? 'capsule' : undefined, 'data-labels': (on ? p : e.p).labels === 'medium' ? 'medium' : undefined, 'data-marks': (on ? p : e.p).marks === 'chosen' ? 'chosen' : undefined, onKeyDown: e.key, onPointerDown: e.down, onPointerMove: e.move, onPointerUp: e.up,
    onClick: e.click, onBlur: e.blur, onContextMenu: e.context, onTransitionEnd: e.faded,
  }, kids)
}

export const definition = { view, make }
export const menu = /* @__PURE__ */ dom(definition)
