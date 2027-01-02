import { blockSource } from './code-block.js'
import { composed } from './composed.js'
import { focusOnOpen } from './held-key.js'
import { many } from './many.js'
import { icon } from './icons.js'
import { composerFrame, grows } from './grow.js'
import { hosted } from './modal.js'
import { keepSegment, showSegment } from './segment-view.js'
import { searchBox } from './search-box.js'
import { selectList, towardsStart } from './select-list.js'
export { icon } from './icons.js'
export { names } from './icons-more.js'

// Elements own their listeners. Text always enters through DOM text nodes.
function make(tag, classes, ...children) {
  const el = document.createElement(tag)
  el.className = classes
  const kept = children.filter(child => child != null && child !== false)
  // In pieces: a call takes only so many arguments.
  for (let i = 0; i < kept.length; i += 4096) el.append(...kept.slice(i, i + 4096))
  return el
}
/** The options of a part that takes them as a plain object before its children. Removes them from the children. */
function optionsOf(children) {
  const first = children[0]
  return first && typeof first === 'object' && !first.nodeType && !Array.isArray(first) ? children.shift() : {}
}
function part(el, name) {
  el.dataset.component = name
  return el
}
function label(el, name) {
  el.setAttribute('aria-label', name)
  return el
}
export function button(text, { glyph, after, detail, widest, onPress, tone = 'neutral', size = 'normal', shape, disabled = false, only = false, label: name, pressed, popup, avatar: initials, wrap } = {}) {
  // A large button that is only a sign draws it at 20, as the captured buttons of 36 do (bell 30 x 34 device pixels, sort 32 x 26, grid 33 x 33,
  // filter, more reactions). The three dots stay at 16: they are captured 24 x 4 there. A sign the host hands over as an element is its own.
  const big = only && size === 'large' && glyph !== 'more'
  // The longest words stand unseen under the text (ui.css), so the button is as wide in every state.
  if (widest && !only) (text = make('span', 'r-button-room', text)).dataset.room = [].concat(widest).join('\n')
  const el = make('button', 'r-button', initials && avatar(initials), typeof glyph === 'string' ? icon(glyph, big ? 20 : 16) : glyph, only ? null : text, detail && make('small', 'r-button-detail', detail), typeof after === 'string' && after ? icon(after, 14) : after)
  // The chevron after a label is marked, so that ui.css can draw it as captured (18 x 10 device pixels) where no rule has sized it.
  if (after === 'chevronDown') el.lastChild.dataset.chevron = ''
  el.type = 'button'
  el.dataset.tone = tone
  el.dataset.size = size
  if (shape === 'box') el.dataset.shape = shape
  if (wrap) el.dataset.wrap = wrap === 'ellipsis' ? 'ellipsis' : 'lines'
  el.disabled = disabled
  if (only) {
    label(el, text)
    el.title = text
    el.classList.add('r-only')
    if (glyph === 'chevronDown') el.dataset.arrow = ''
  }
  if (name) label(el, name)
  if (pressed != null) el.setAttribute('aria-pressed', String(pressed))
  if (popup) el.setAttribute('aria-haspopup', 'menu')
  if (after && typeof after === 'string') el.dataset.after = '' // text is no element, so CSS cannot see on which side of it an icon stands
  if (onPress) el.addEventListener('click', onPress)
  return part(el, 'Button')
}
export function iconButton(text, glyph, onPress, options) {
  const el = part(button(text, { tone: 'ghost', ...options, glyph, only: true, onPress }), 'IconButton')
  // A small mark at the upper corner, such as "something new behind this button". Its words join the name.
  const mark = options?.mark
  if (mark) {
    const { tone = 'accent', label: reason } = mark === true ? {} : typeof mark === 'string' ? { label: mark } : mark
    const sign = make('span', 'r-button-mark')
    sign.dataset.tone = tone
    sign.setAttribute('aria-hidden', 'true')
    el.append(sign)
    if (reason) label(el, (options.label || text) + ', ' + reason)
  }
  return el
}
export function segmented(name, items, value, onChange, { tone, track } = {}) {
  const group = label(make('div', 'r-segments'), name)
  if (tone === 'accent') group.dataset.tone = 'accent'
  else if (track) group.dataset.track = ''
  group.setAttribute('role', 'group')
  for (const item of items) {
    const el = button(item.label, {
      tone: 'ghost', glyph: item.glyph, only: item.only,
      onPress: () => {
        const state = group.getAttribute('role') === 'tablist' ? 'aria-selected' : 'aria-pressed'
        for (const child of group.children) {
          const pressed = String(child === el)
          if (child.getAttribute(state) !== pressed) child.setAttribute(state, pressed)
        }
        showSegment(group, el)
        onChange?.(item.value)
      }
    })
    el.setAttribute('aria-pressed', String(item.value === value))
    if (item.separated) el.dataset.separated = ''
    group.append(el)
  }
  keepSegment(group)
  return part(group, 'Segmented')
}
/** Filters of a list: free pills, each with a line, the chosen one filled. No track around them and no line under them. */
export function filterPills(name, items, value, onChange) {
  const group = segmented(name, items, value, onChange)
  group.classList.add('ui-filter-pills')
  group.dataset.component = 'FilterPills'
  return group
}
export function field(name, { value = '', placeholder = '', search = false, variant = 'default', autoCapitalize, autoCorrect, spellCheck, onInput } = {}) {
  const input = label(make('input', 'r-field'), name)
  input.type = search ? 'search' : 'text'
  input.dataset.variant = variant
  input.placeholder = placeholder
  input.value = value
  // What the system does to the typed words. Left out, the platform decides.
  if (autoCapitalize != null) input.setAttribute('autocapitalize', autoCapitalize)
  if (autoCorrect != null) input.setAttribute('autocorrect', autoCorrect ? 'on' : 'off')
  if (spellCheck != null) input.setAttribute('spellcheck', String(!!spellCheck))
  // A search says nothing while a text is composed, and reports its end once.
  const typing = search ? composed(() => onInput?.(input.value)) : null
  input.addEventListener('input', typing ? typing.onInput : () => onInput?.(input.value))
  if (typing) { input.addEventListener('compositionstart', typing.onCompositionStart); input.addEventListener('compositionend', typing.onCompositionEnd) }
  return part(input, 'Field')
}
export function select(name, items, value, onChange, { align, fit } = {}) {
  const input = label(make('select', 'r-field'), name)
  for (const item of items) input.add(new Option(item.label, item.value))
  input.value = value
  input.addEventListener('change', () => onChange?.(input.value))
  const root = part(make('span', 'r-select', input, icon('chevronDown', 14)), 'Select')
  if (fit) root.dataset.fit = ''
  selectList(input, root, { align })
  return root
}
function booleanInput(name, checked, onChange, isSwitch) {
  const input = label(make('input', isSwitch ? 'r-switch' : 'r-check'), name)
  input.type = 'checkbox'
  if (isSwitch) input.setAttribute('role', 'switch')
  input.checked = checked
  input.addEventListener('change', () => onChange?.(input.checked))
  return part(input, isSwitch ? 'Switch' : 'Checkbox')
}
export function toggle(name, checked = false, onChange) {
  return booleanInput(name, checked, onChange, true)
}
export function checkbox(name, checked = false, onChange) {
  return booleanInput(name, checked, onChange, false)
}
export function badge(text, tone = 'neutral', { dot: mark = false, wrap = true, plain = false } = {}) {
  const el = make('span', 'r-badge', text)
  el.dataset.tone = tone
  if (plain) el.dataset.plain = ''
  if (wrap === false) el.dataset.wrap = 'none'
  else if (wrap === 'lines') el.dataset.wrap = 'lines'
  if (mark) el.dataset.dot = ''
  return part(el, 'Badge')
}
// A flex row that apps may restyle and extend. A plain row is the button, its icon and a text node, nothing more.
// A second line or an end mark give the text its own boxes, so that it is cut before them.
// The sign of a mark at the end of a row: a dot for something new, a triangle for a warning, a stop sign for an error.
function navMark({ tone = 'new', reason }, count) {
  const el = make('span', 'r-nav-mark', tone === 'new' ? make('span', 'r-dot') : icon(tone === 'error' ? 'stopSign' : 'alert', 14), count == null ? null : String(count))
  el.dataset.tone = tone
  if (reason) el.title = reason
  return el
}
export function navRow(text, glyph, selected, onPress, { detail, end, label: name, indent = true, count, mark, color, more, quiet, filled, tone, wrap } = {}) {
  // A number or a mark is the end mark of the row, built here so that every row draws and speaks it alike.
  const said = [count != null && String(count), mark?.reason].filter(Boolean).join(', ')
  if (mark) end = navMark(mark, count)
  else if (count != null) end = make('span', 'r-nav-count', String(count))
  // An arrow right after the text, for a row that opens more.
  if (more && more !== 'end') end = icon('chevronRight', 12)
  // 'end': the arrow stands at the end of the row, after a time, a number or a mark.
  const arrow = more === 'end' ? icon('chevronRight') : null
  let main = text || null
  // Beside an avatar the text has a box of its own, too: in one line WebKit would trim both together and draw the name lower.
  const parts = detail ? 'lines' : end || arrow || glyph?.classList?.contains('r-avatar') ? 'end' : ''
  if (parts) main = text ? make('span', 'r-nav-text', text) : null
  if (detail) main = make('span', 'r-nav-lines', main, make('span', 'r-nav-detail', detail))
  const sign = typeof glyph === 'string' ? icon(glyph) : glyph
  if (color && sign) sign.style.color = color
  const el = make('button', 'r-nav', sign, main, end || arrow ? make('span', 'r-nav-after', end || null, arrow) : null)
  el.type = 'button'
  if (!glyph && indent) el.dataset.bare = ''
  if (parts) el.dataset.parts = parts
  if (arrow) el.dataset.arrow = ''
  else if (more) el.dataset.more = ''
  if (quiet) el.dataset.quiet = ''
  if (filled) el.dataset.filled = ''
  if (tone) el.dataset.tone = tone
  if (wrap) el.dataset.wrap = 'lines'
  // Parts are named one by one, so a reader does not run the title into the second line.
  const spoken = name || ((detail || typeof end === 'string' || said) && [text, detail, typeof end === 'string' && end, said].filter(Boolean).join(', '))
  if (mark) { el.dataset.mark = mark.tone || 'new'; if (mark.reason) el.title = mark.reason }
  if (spoken) label(el, spoken)
  if (selected) el.setAttribute('aria-current', 'page')
  if (onPress) el.addEventListener('click', onPress)
  return part(el, 'NavRow')
}
/** A row with what sits over it: a status mark, hover actions at the end, a folder toggle over the icon. */
export function navItem(row, { status, actions = [], toggle, fold, menu: more, keepEnd, beside } = {}) {
  if (toggle) toggle.classList.add('r-nav-toggle')
  // A status named by its sign is drawn at the status size, 14: the captured marks are 24 x 24 (clock, 320 views) and 22 x 22 (link) device pixels.
  if (typeof status === 'string') status = icon(status, 14)
  if (status) row.dataset.end = ''
  // Always visible at the end of the row: a button that opens a menu of the host, then the button that folds the rows below.
  let trail = null
  if (fold || more) {
    trail = make('span', 'r-nav-trail')
    if (more) {
      const opener = iconButton(more.label, more.glyph || 'more', event => more.onOpen?.(opener, event), { popup: true })
      opener.classList.add('r-nav-menu')
      trail.append(opener)
    }
    if (fold) {
      let open = fold.open !== false
      const turn = iconButton(fold.label, open ? 'chevronDown' : 'chevronRight', () => {
        open = !open
        turn.setAttribute('aria-expanded', String(open))
        turn.replaceChildren(icon(open ? 'chevronDown' : 'chevronRight'))
        fold.onToggle?.(open)
      })
      turn.setAttribute('aria-expanded', String(open))
      turn.classList.add('r-nav-fold')
      trail.append(turn)
    }
  }
  const el = make('div', 'r-nav-item', row, toggle, status && make('span', 'r-nav-end', status),
    actions.length ? make('span', 'r-nav-actions', ...actions) : null, trail)
  if (keepEnd) el.dataset.keep = ''
  if (beside) {
    el.dataset.beside = ''
    // The room of its actions: 20 each, 6 apart and before the name.
    if (actions.length) el.style.setProperty('--ui-nav-actions', actions.length * 26 + 'px')
  }
  if (trail) el.dataset.trail = String(trail.childNodes.length)
  return part(el, 'NavItem')
}
/** A list of rows. A plain object before the rows gives options: `rows: 'tall'` is the form of a list in a page, `place: 'page'` gives its rows a fill under the pointer. */
export function navList(...rows) {
  const { rows: size, place } = optionsOf(rows), el = make('div', 'r-nav-list', ...rows)
  many('navList', rows.length, 'virtualList')
  if (size) el.dataset.rows = size
  // The rows are those of a page; the list itself is no sidebar and draws no line.
  if (place) { el.dataset.place = place; el.dataset.line = 'none' }
  return part(el, 'NavList')
}
/**
 * A titled list. The title folds the list. A plain object before the rows gives options: `actions` are buttons at the
 * end of the title line, `collapsible: false` makes the title a plain label, `collapsed` starts folded, `unread` names
 * a mark that shows while the section is folded, `spacing: 'close'` puts the rows close under the title,
 * `rows: 'small'` is the form of a summary beside or over a page, `rows: 'tall'` that of a list in a page, `sticky` keeps the title in view while its rows scroll.
 */
export function navSection(title, ...rows) {
  const options = optionsOf(rows)
  const { actions = [], collapsible = true, collapsed = false, unread, count, spacing, rows: size, sticky, place, chevron } = options
  const list = navList(...rows)
  let head
  if (collapsible) {
    head = make('button', '', title, icon('chevronRight', 14), count == null || count === false ? null : make('span', 'r-nav-count', String(count === true ? rows.length : count)))
    head.type = 'button'
    head.setAttribute('aria-expanded', String(!collapsed))
  } else head = make('span', 'r-nav-title', title)
  // The buttons follow the heading instead of sitting in it: its name stays the title.
  const el = make('section', 'r-nav-section', make('h3', '', head, collapsible && unread ? dot(unread) : null), actions.length ? make('span', 'r-nav-section-actions', ...actions) : null, list)
  if (actions.length) el.style.setProperty('--r-actions', actions.length)
  if (!collapsible) el.dataset.plain = ''
  if (collapsible && collapsed) el.dataset.collapsed = ''
  if (collapsible && chevron === 'always') el.dataset.chevron = 'always'
  if (spacing) el.dataset.spacing = spacing
  if (size) el.dataset.rows = size
  // The rows are those of a page; the list itself is no sidebar and draws no line.
  if (place) { el.dataset.place = place; el.dataset.line = 'none' }
  if (sticky) el.dataset.sticky = ''
  if (collapsible) head.addEventListener('click', () => head.setAttribute('aria-expanded', String(!el.toggleAttribute('data-collapsed'))))
  return part(el, 'NavSection')
}
/** A titled group of rows that stays open, as in a settings list. */
export function navGroup(title, ...rows) {
  const el = make('section', 'r-nav-section', make('h3', '', title), navList(...rows))
  el.dataset.static = ''
  return part(el, 'NavGroup')
}
export function avatar(initials, size = 18, fill) {
  const el = make('span', 'r-avatar', initials)
  if (size !== 18) el.style.setProperty('--ui-avatar', size + 'px')
  if (fill) el.style.setProperty('--ui-avatar-fill', fill)
  return part(el, 'Avatar')
}
/** A rounded search field with its glyph. Returns the label that wraps the input. */
export function searchField(name, options) {
  const input = field(name, { placeholder: 'Search', ...options, search: true })
  input.className = ''
  return searchBox((tag, { className, ...data }, ...parts) => {
    const el = make(tag, className, ...parts)
    for (const key in data) if (data[key]) el.setAttribute(key, data[key])
    return el
  }, { 'data-size': options?.size }, options?.glyph === false ? null : icon('search'), input)
}
/** The scrolling part of a sidebar. Rows fade out at its lower edge. */
export function navScroll(...children) {
  return part(make('div', 'r-nav-scroll', ...children), 'NavScroll')
}
export function dot(name, tone = 'accent') {
  const el = label(make('span', 'r-dot'), name)
  el.setAttribute('role', 'img')
  el.dataset.tone = tone
  return part(el, 'Dot')
}
/** Controls that belong together on one line, such as the actions beside a setting. */
export function cluster(...children) {
  return part(make('span', 'r-cluster', ...children), 'Cluster')
}
/** Blocks under each other with one distance between them: the vertical form of cluster. */
export function stack({ gap = 12, align } = {}, ...children) {
  // Each text is a block of its own: two texts side by side would run together.
  const el = make('div', 'r-stack', ...children.map(child => typeof child === 'string' ? make('div', 'r-stack-text', child) : child))
  if (gap !== 12) el.style.gap = gap + 'px'
  if (align) el.dataset.align = align
  return part(el, 'Stack')
}
export function spacer() {
  return part(make('span', 'r-spacer'), 'Spacer')
}
/** Sidebar and window body side by side, filling the viewport of the host. */
export function appWindow(...children) {
  return part(make('div', 'r-window', ...children), 'AppWindow')
}
/** The empty thread: a mark above one line. Pass text and inline controls. */
export function greeting(mark, ...content) {
  return part(make('div', 'r-greeting', mark, make('h1', '', ...content)), 'Greeting')
}
/** A notice with a title, a sentence and actions, shown above the composer. */
export function callout({ glyph, title, text, detail, actions = [], tone, stack = false, onDismiss, dismissLabel = 'Dismiss' }) {
  // A tone has its own sign unless the host names one: a triangle for a warning, the stop sign for an error.
  if (glyph === undefined) glyph = tone === 'warning' ? 'alert' : tone === 'error' ? 'stopSign' : 'info'
  const body = make('div', '', title && make('h4', '', ...[title].flat()), text && make('p', '', ...[text].flat()), detail && make('p', '', ...[detail].flat()), stack && actions.length ? make('span', 'r-callout-actions', ...actions) : null)
  const el = make('div', 'r-callout', glyph && icon(glyph), body, ...(stack ? [] : actions), onDismiss && iconButton(dismissLabel, 'close', () => onDismiss()))
  if (tone) { el.dataset.tone = tone; el.setAttribute('role', tone === 'error' ? 'alert' : 'status') }
  if (stack) el.dataset.stack = ''
  return part(el, 'Callout')
}
/**
 * Holds what stays at the lower edge of a thread: notices and the composer. A plain object before the children gives
 * options: `place: 'middle'` puts it in the middle of the pane, with the greeting before it close above.
 */
export function composerDock(...children) {
  const first = children[0]
  const { place } = first && typeof first === 'object' && !first.nodeType && !Array.isArray(first) ? children.shift() : {}
  const el = make('div', 'r-dock', ...children)
  if (place) el.dataset.place = place
  return part(el, 'ComposerDock')
}
/**
 * A sidebar. A plain object before the children gives options: `place: 'page'` makes it a second sidebar, with the background of
 * the page and one line towards the content, and `line` names the side of that line. Inside windowBody or a page it is one by itself.
 */
export function sidebar(...children) {
  const { place, line } = optionsOf(children)
  const el = make('aside', 'r-sidebar', ...children)
  if (place) el.dataset.place = place
  if (line) el.dataset.line = line
  return part(el, 'Sidebar')
}
export function windowBody(...children) {
  return part(make('main', 'r-window-body', ...children), 'WindowBody')
}
export function toolbar(...children) {
  const { divider } = optionsOf(children)
  const el = part(make('header', 'r-toolbar', ...children), 'Toolbar'), first = children.find(child => typeof child === 'string' ? child.trim() : child != null && child !== false)
  // It starts with a name: words, or an element that holds words only.
  if (typeof first === 'string' || /^(strong|b|h[1-6])$/.test(first?.localName)) el.dataset.named = ''
  if (divider != null) el.dataset.divider = divider ? 'on' : 'off'
  return el
}
/** Controls in one bar, as above a table: whatever stands in it has the same height. `size` is small (28), normal (32) or large (36). */
export function controlBar(name, children, { size } = {}) {
  const el = label(make('div', 'r-controls', ...children.map(child => {
    // A label has a `control` of its own, its field: only a plain object names a width.
    if (!child?.control || child.nodeType) return child
    if (child.width) { child.control.dataset.barWidth = ''; child.control.style.setProperty('--ui-bar-width', child.width + 'px') }
    return child.control
  })), name)
  el.setAttribute('role', 'group')
  if (size) el.dataset.size = size
  return part(el, 'ControlBar')
}
export function panel(...children) {
  const { pad, tone } = optionsOf(children)
  const el = part(make('section', 'r-panel', ...children), 'Panel')
  if (pad) el.dataset.pad = pad
  if (tone) el.dataset.tone = tone
  return el
}
export function setting(name, control, hint) {
  const text = make('div', 'r-setting-label', name, hint && make('small', '', hint))
  return part(make('div', 'r-setting', text, control), 'Setting')
}
export function message(content, from = 'assistant') {
  const el = make('div', 'r-message', content)
  el.dataset.from = from
  return part(el, 'Message')
}
let composerNotes
export function composer({ placeholder = 'Write a message', actions = [], onSend, value = '', onInput, chips, note = '' } = {}) {
  const area = label(make('textarea', ''), placeholder)
  area.placeholder = placeholder
  area.rows = 1
  area.value = value
  const send = iconButton('Send', 'arrowUp', undefined, { tone: 'solid' })
  send.type = 'submit'
  // A short line beside Send, such as why it is off. Send is described by it; it is cut with an ellipsis where the row is narrow.
  const said = make('span', 'r-tools-note')
  said.id = 'r-tools-note-' + (composerNotes = (composerNotes || 0) + 1)
  const form = composerFrame(make, chips, area, ...actions, said, send)
  form.setNote = text => {
    said.textContent = said.title = text || ''
    said.hidden = !text
    if (text) send.setAttribute('aria-describedby', said.id); else send.removeAttribute('aria-describedby')
  }
  form.setNote(note)
  grows(area, form)
  // Chips alone can be sent: the host says in the placeholder what the empty message will be.
  const empty = () => !area.value.trim() && !chips?.querySelector('.ui-prompt-chip')
  const ready = () => { send.disabled = empty() }
  function sync() {
    ready()
    onInput?.(area.value)
  }
  ready()
  if (chips) new MutationObserver(ready).observe(chips, { childList: true })
  area.addEventListener('input', sync)
  area.addEventListener('keydown', event => {
    if (chips?.fieldKey?.(event)) return
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault()
      form.requestSubmit()
    }
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const text = area.value.trim()
    if (empty()) return
    area.value = ''
    sync()
    area.focus()
    onSend?.(text)
  })
  return part(form, 'Composer')
}
export function codeBlock(text, title = 'Code', onCopy, options) {
  const { code, label: language, patch } = blockSource(text, title, options)
  const header = make('div', 'r-code-head', icon('fileCode'), make('span', 'r-code-title', title),
    make('span', 'r-code-language', language), onCopy && iconButton('Copy code', 'copy', () => onCopy(text)))
  const pre = label(make('pre', patch ? 'r-patch' : '', code), language + ' code, ' + title)
  pre.tabIndex = 0
  pre.setAttribute('role', 'region')
  return part(make('section', 'r-code', header, pre), 'CodeBlock')
}
export function disclosure(title, content, open = false) {
  const el = make('details', 'r-details', make('summary', '', make('span', 'r-details-name', title, icon('chevronRight', 14))), content)
  el.open = open
  return part(el, 'Disclosure')
}
export function notice(text, tone = 'info', { plain = false, title, actions = [], end = [] } = {}) {
  // With a title or buttons the text has a column of its own: title, sentence, then the buttons, which wrap.
  const content = [text].flat()
  const column = title || actions.length ? make('div', 'r-notice-body', title && make('strong', '', ...[title].flat()), make('span', '', ...content), actions.length ? make('span', 'r-notice-actions', ...actions) : null) : null
  const el = make('div', 'r-notice', !plain && icon(tone === 'success' ? 'circleCheck' : tone === 'error' || tone === 'warning' ? 'alert' : 'info'), column || (plain ? make('span', 'r-notice-text', ...content) : Array.isArray(text) ? make('span', '', ...content) : text))
  if (plain) el.dataset.plain = ''
  if (column) el.dataset.parts = ''
  // What can be done about it stands inside the note, at the end of its row: the words take the room that is left and wrap.
  if (end.length) {
    if (!column && !plain && !Array.isArray(text)) el.lastChild.replaceWith(make('span', 'r-notice-text', ...content))
    el.append(make('span', 'r-notice-end', ...end))
    el.dataset.end = ''
  }
  el.setAttribute('role', tone === 'error' ? 'alert' : 'status')
  el.dataset.tone = tone
  return part(el, 'Notice')
}
export function dialog(title, ...children) {
  const close = iconButton('Close', 'close', () => el.close())
  const el = label(make('dialog', 'r-dialog', make('div', 'r-dialog-head', title, close), ...children), title)
  // A press outside the dialog, on what lies behind it, closes it, as Escape does. data-keep on the dialog leaves that to its buttons.
  // The press must also begin there: a drag that selects text inside and ends outside is no wish to close, and would lose what was typed.
  const beyond = event => { const box = el.getBoundingClientRect(); return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom }
  let began = false
  el.addEventListener('pointerdown', event => { began = event.target === el && beyond(event) })
  el.addEventListener('click', event => {
    const from = began
    began = false
    if (from && event.target === el && !el.hasAttribute('data-keep') && beyond(event)) el.close()
  })
  return part(hosted(el), 'Dialog')
}
// Native popovers provide light dismissal and Escape without a global click handler.
// The list is placed by CSS anchor positioning, so opening reads no layout and shows in the first frame.
let menuSerial = 0
export function menu(trigger, items, onSelect, { align } = {}) {
  const list = make('div', 'r-menu')
  if (align) list.dataset.align = align
  list.popover = 'auto'
  trigger.popoverTargetElement = list
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'false')
  list.addEventListener('beforetoggle', event => trigger.setAttribute('aria-expanded', String(event.newState === 'open')))
  const anchored = CSS.supports('position-area', 'bottom')
  if (anchored) {
    const name = '--r-menu-' + ++menuSerial
    trigger.style.setProperty('anchor-name', name)
    list.style.setProperty('position-anchor', name)
  }
  const options = items.map(item => {
    const row = button(item.label, {
      glyph: item.glyph, tone: 'ghost', disabled: item.disabled,
      onPress: () => {
        list.hidePopover()
        trigger.focus()
        onSelect?.(item.value)
      }
    })
    list.append(row)
    return row
  }).filter(row => !row.disabled)
  const place = () => {
    const r = trigger.getBoundingClientRect()
    const x = Math.max(8, Math.min(align && towardsStart(trigger, align) ? r.right - list.getBoundingClientRect().width : r.left, innerWidth - list.offsetWidth - 8))
    // Its margin-block in ui.css is the gap in both paths: 4, and 6 in a capsule. y is where the list goes, so the gap is not added twice.
    const gap = parseFloat(getComputedStyle(list).marginTop) || 0
    const y = r.bottom + gap + list.offsetHeight <= innerHeight - 8 ? r.bottom + gap : Math.max(8, r.top - list.offsetHeight - gap)
    Object.assign(list.style, { top: y - gap + 'px', left: x + 'px' })
  }
  if (!anchored) list.addEventListener('toggle', event => { if (event.newState === 'open') place() })
  focusOnOpen(trigger, list, () => options, anchored ? null : place)
  // Only the menu closes, not the popover or the dialog it stands in. The focus stays on the button while every row is disabled.
  for (const el of [trigger, list]) el.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented || !list.matches(':popover-open')) return
    event.preventDefault()
    event.stopPropagation()
    list.hidePopover()
    trigger.focus()
  })
  list.addEventListener('keydown', event => {
    if (!options.length) return
    const delta = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!delta) return
    event.preventDefault()
    options[(options.indexOf(document.activeElement) + delta + options.length) % options.length].focus()
  })
  return part(make('span', 'r-menu-root', trigger, list), 'Menu')
}
export { navEmpty, navMore } from './nav.js'
export { progressButton } from './progress-button.js'
export { profileHead } from './profile-head.js'
export * from './prompt.js'
export * from './preferences.js'
export * from './spotlight.js'
export * from './split.js'
export * from './desktop.js'
