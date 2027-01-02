// Small DOM controls for the shared application surfaces. All effects belong to the host.
import { icon, button, field, segmented, select, panel, disclosure } from './index.js'
import { locale } from './labels.js'
import { many } from './many.js'
import { tooltip } from './tooltip.js'
import { tableKeys } from './table-keys.js'

function element(tag, cls, ...items) {
  const el = document.createElement(tag)
  el.className = cls
  el.append(...items.filter(value => value != null))
  return el
}
function part(name, el) {
  el.dataset.component = name
  return el
}
function named(el, text) {
  el.setAttribute('aria-label', text)
  return el
}
function line(...items) { return element('div', 'rd-line', ...items) }
function stack(...items) { return element('div', 'rd-stack', ...items) }
function detail(text) { return element('small', '', text) }
function title(text) { return element('strong', 'rd-title', text) }

// Static controls can accept the host's createElement to render the same tree on a server.
function domElement(tag, { className, 'data-component': component, ...attributes }, ...children) {
  const el = element(tag, className, ...children)
  for (const [name, value] of Object.entries(attributes)) {
    if (value != null) el.setAttribute(name, String(value))
  }
  return component ? part(component, el) : el
}

export function statusPill(label, tone = 'neutral', create = domElement) {
  return create('span', { className: 'rd-status', 'data-tone': tone, 'data-component': 'StatusPill' }, label)
}

// A colour the host's data gives: '#a78bfa', 'rgb(…)', 'var(--rx-cpu)' or a colour name. Anything else is refused,
// so that a value from data never writes other style.
const COLOR = /^(#[0-9a-f]{3,8}|[a-z]+|(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix|light-dark|var)\([^;{}<>"']*\))$/i
function markColor(color) {
  const value = typeof color === 'string' ? color.trim() : ''
  if (!COLOR.test(value)) throw new RangeError('Expected a CSS colour')
  return value
}
/**
 * Colour mark: a round mark in a colour of the data, before the name of what has that colour (a workspace, a label,
 * a series). With `name` it is an image with that name ('Violet'); without, the words beside it say it all and it is hidden.
 */
export function colorMark(color, name, { size } = {}, create = domElement) {
  return create('span', {
    className: 'rd-color-mark', 'data-component': 'ColorMark', 'data-size': size === 'small' ? 'small' : undefined,
    style: '--rd-color-mark:' + markColor(color), role: name ? 'img' : undefined, 'aria-label': name || undefined, 'aria-hidden': name ? undefined : 'true',
  })
}

export function meterBar(label, value, max = 100, { tone, size, height } = {}) {
  if (![value, max].every(Number.isFinite) || max <= 0) throw new RangeError('Expected a finite value and positive maximum')
  const meter = named(element('meter', 'rd-meter'), label)
  meter.max = max
  meter.value = Math.min(max, Math.max(0, value))
  if (tone) meter.dataset.tone = tone
  if (size) meter.dataset.size = size
  if (height > 0) meter.style.setProperty('--rd-meter-h', height + 'px')
  return part('MeterBar', meter)
}

export { stackedMeter, sparkline } from './chart-inline.js'

export function statTile(label, value, hint, accessory, create = domElement) {
  return create('div', { className: 'rd-stack rd-tile', 'data-component': 'StatTile' },
    create('small', { className: '' }, label),
    create('span', { className: 'rd-value' }, value),
    accessory, hint == null || hint === '' ? null : create('small', { className: '' }, hint))
}

export function progressBar(label, value, create = domElement) {
  if (value != null && !Number.isFinite(value)) throw new RangeError('Expected a finite percentage')
  const percent = value == null ? undefined : Math.min(100, Math.max(0, value))
  return create('progress', {
    className: 'rd-progress', 'data-component': 'ProgressBar', 'aria-label': label, max: 100, value: percent
  })
}

export function progressRow(label, value, hint) {
  const bar = progressBar(label, value)
  return part('ProgressRow', stack(line(title(label), value == null ? null : detail(bar.value + '%')), bar, hint && detail(hint)))
}

/** `size: 'large'`: the first page of a feature, in the middle of its place, with the mark on a tile and the buttons one under the other. `size: 'page'`: a quiet page, in the middle of a window body. */
export function emptyState(label, message, glyph = 'folderOpen', action, { size } = {}) {
  // Several buttons stand in one row under the words, in the middle. One is as it was.
  const el = element('div', 'rd-empty', icon(glyph, size ? 32 : 18), title(label), detail(message), Array.isArray(action) ? element('div', 'rd-empty-actions', ...action) : action)
  if (size) el.dataset.size = size
  return part('EmptyState', el)
}

/** `layout`: blocks in place of bars. 'cards' and 'tiles': `rows` blocks side by side. 'grid': `rows` lines of 52 small cells. */
export function skeleton(label, rows = 3, { picture = false, layout } = {}) {
  if (!Number.isInteger(rows) || rows < 1 || rows > 50) throw new RangeError('Expected 1–50 rows')
  if (layout !== undefined && !['cards', 'tiles', 'grid'].includes(layout)) throw new RangeError('Expected cards, tiles or grid')
  const el = named(element('div', 'rd-skeleton'), label)
  el.setAttribute('role', 'status')
  // A status is announced by its text, not by its name.
  el.append(element('p', 'rd-said', label))
  // With a picture each row is a disc and two bars, as people or notifications that load. The rows are silent.
  if (picture) el.dataset.rows = 'picture'
  if (layout) {
    el.dataset.rows = layout
    for (let i = 0; i < (layout === 'grid' ? rows * 52 : rows); i++) {
      const block = element('i', '')
      block.setAttribute('aria-hidden', 'true')
      el.append(block)
    }
    return part('Skeleton', el)
  }
  for (let i = 0; i < rows; i++) {
    const row = picture ? element('div', 'rd-skeleton-row', element('i', ''), element('span', ''), element('span', '')) : element('span', '')
    if (picture) row.setAttribute('aria-hidden', 'true')
    el.append(row)
  }
  return part('Skeleton', el)
}

/** `grid`: arrow keys between the cells, with the rows as one tab stop. For a table with controls in its cells. */
/** A column is its name, or `{ label, width, spoken }`: a CSS width, and `spoken` for a narrow column of buttons whose name is only read out. `onSort: false`: no sort buttons. */
export function dataTable(label, columns, rows, onSort, { grid = false } = {}) {
  if (!columns.length || rows.some(row => row.length !== columns.length)) throw new RangeError('Match each row to the column count')
  many('dataTable', rows.length, 'virtualColumnList')
  const table = named(element('table', 'rd-table'), label)
  const head = table.createTHead().insertRow(), body = table.createTBody()
  let collator
  const records = rows.map((row, index) => {
    const tr = body.insertRow()
    for (const cell of row) tr.insertCell().append(cell?.nodeType ? cell : String(cell))
    return { row, index, tr }
  })
  // A cell can be an element, such as a link. It sorts by its text.
  const text = value => value?.nodeType ? value.textContent : value
  function sort(index) {
    const th = head.cells[index]
    const ascending = th.getAttribute('aria-sort') !== 'ascending'
    for (const cell of head.cells) cell.removeAttribute('aria-sort')
    const order = ascending ? 'ascending' : 'descending'
    th.setAttribute('aria-sort', order)
    collator ??= new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
    const ordered = [...records].sort(({ row: a }, { row: b }) => {
      const left = text(a[index]), right = text(b[index])
      const diff = typeof left === 'number' && typeof right === 'number' ? left - right : collator.compare(String(left), String(right))
      return ascending ? diff : -diff
    })
    body.replaceChildren(...ordered.map(item => item.tr))
    keys?.settle()
    onSort?.({ index, order })
  }
  const hints = []
  columns.forEach((column, i) => {
    const spoken = column.spoken, key = column.label ?? column
    const th = element('th', spoken ? 'rd-spoken' : '', spoken ? element('span', '', key) : onSort === false ? key : named(button(key, { tone: 'ghost', onPress: () => sort(i) }), key))
    if (column.tooltip && !spoken) {
      const target = th.querySelector('button') || th
      if (target === th) th.tabIndex = 0
      hints.push(tooltip(target, { text: column.tooltip }))
    }
    th.scope = 'col'
    if (column.width) th.style.width = column.width
    head.append(th)
  })
  let keys
  if (grid) {
    const role = (name, els) => { for (const el of els) el.setAttribute('role', name) }
    role('grid', [table]); role('rowgroup', [table.tHead, body]); role('row', table.rows); role('columnheader', head.cells)
    for (const row of body.rows) role('gridcell', row.cells)
    table.setAttribute('aria-readonly', 'true')
    keys = tableKeys(body)
    body.addEventListener('keydown', keys.key)
  }
  const container = named(element('div', 'rd-scroll', table), label)
  // Filtering never changes the order, source indices or identity of mounted rows.
  container.dispose = () => hints.splice(0).forEach(hint => hint.dispose())
  container.setFilter = predicate => {
    let matches = 0
    for (const { row, index, tr } of records) {
      const show = !predicate || Boolean(predicate(row, index))
      if (tr.hidden === show) tr.hidden = !show
      if (show) matches++
    }
    keys?.settle()
    return matches
  }
  container.setAttribute('role', 'region')
  container.tabIndex = 0
  return part('DataTable', container)
}

function navigationIndex(event, index, count) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
  const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: count - 1 }[event.key]
  if (next === undefined) return
  event.preventDefault()
  return (next + count) % count
}

// A controlled section picker without owned panes. Keep the hidden bar measurable
// so a change in fonts, labels or available space can restore the segmented view.
let tabIds = 0
const tabId = (panel, value) => panel + '-tab-' + encodeURIComponent(value)
export const tabPanel = (id, value) => ({ id, role: 'tabpanel', 'aria-labelledby': tabId(id, value) })
export function pageTabs(label, items, value, onChange, { panel, look, countDigits } = {}) {
  const keys = new Map(items.map((item, i) => [item.value, i]))
  if (!items.length || keys.size !== items.length || !keys.has(value)) {
    throw new RangeError('Provide distinct page values and select an existing page')
  }
  const root = part('PageTabs', element('div', 'rd-page-tabs'))
  if (look === 'pills' || look === 'line') root.dataset.look = look
  // The room of a count is kept from the start, so that a count that comes late moves no tab.
  if (countDigits > 0) root.style.setProperty('--rd-count-room', countDigits + 'ch')
  const bar = segmented(label, items, value, choose)
  const state = panel ? 'aria-selected' : 'aria-pressed'
  const options = items.map(({ label, value, count, disabled, reason }, i) => {
    const tab = bar.children[i]
    tab.disabled = !!disabled
    if (count != null) {
      label += ' (' + count + ')'
      tab.append(element('span', 'rd-tab-count', String(count)))
      tab.setAttribute('aria-label', label)
    } else if (count === null && countDigits > 0) {
      // A count that is still to come: its room, and nothing to read.
      const room = element('span', 'rd-tab-count')
      room.dataset.pending = ''
      room.setAttribute('aria-hidden', 'true')
      tab.append(room)
    }
    if (disabled && reason) {
      tab.title = reason
      tab.setAttribute('aria-description', reason)
      label += ' — ' + reason
    }
    return { label, value }
  })
  const reasons = items.filter(item => item.disabled && item.reason).map(item => item.label + ': ' + item.reason).join('. ')
  if (reasons) bar.setAttribute('aria-description', reasons)
  const menu = select(label, options, value, choose)
  const input = menu.querySelector('select')
  if (reasons) input.setAttribute('aria-description', reasons)
  items.forEach((item, i) => { input.options[i].disabled = !!item.disabled })
  const list = menu.querySelector('.r-options')
  root.append(bar, menu)
  function closeMenu() {
    if (list?.matches(':popover-open')) list.hidePopover()
  }
  function choose(next) {
    if (items[keys.get(next)]?.disabled) { input.value = value; return }
    if (next === value) return
    root.setValue(next)
    onChange?.(next)
  }
  let active = keys.get(value)
  let stop = items[active].disabled ? items.findIndex(item => !item.disabled) : active
  for (let i = 0; i < bar.children.length; i++) bar.children[i].tabIndex = i === stop ? 0 : -1
  // An element gets its attributes here. A host that draws the panel itself gives its ID and spreads tabPanel().
  const drawn = typeof panel === 'string'
  if (panel) {
    if (!drawn) {
      panel.id ||= `rd-panel-${++tabIds}`
      panel.setAttribute('role', 'tabpanel')
    }
    bar.setAttribute('role', 'tablist')
    for (const [i, tab] of [...bar.children].entries()) {
      tab.removeAttribute('aria-pressed')
      tab.setAttribute('role', 'tab')
      tab.setAttribute('aria-controls', drawn ? panel : panel.id)
      tab.id = drawn ? tabId(panel, items[i].value) : `rd-tab-${++tabIds}`
      tab.setAttribute(state, String(tab === bar.children[active]))
    }
    if (!drawn) panel.setAttribute('aria-labelledby', bar.children[active].id)
  }
  root.setValue = next => {
    const index = keys.get(next)
    if (index === undefined) throw new RangeError('Select an existing page')
    if (active === index || items[index].disabled) return
    const focusMenu = list?.contains(document.activeElement)
    closeMenu()
    if (focusMenu) input.focus({ preventScroll: true })
    value = input.value = next
    const previous = bar.children[active], current = bar.children[index]
    if (previous.getAttribute(state) !== 'false') previous.setAttribute(state, 'false')
    if (current.getAttribute(state) !== 'true') current.setAttribute(state, 'true')
    if (panel && !drawn) panel.setAttribute('aria-labelledby', current.id)
    if (stop >= 0) bar.children[stop].tabIndex = -1
    current.tabIndex = 0
    active = stop = index
    if (bar.contains(document.activeElement)) current.focus({ preventScroll: true })
  }
  bar.onkeydown = event => {
    const enabled = [...bar.children].filter(tab => !tab.disabled)
    if (!enabled.length) return
    const index = navigationIndex(event, enabled.indexOf(bar.children[stop]), enabled.length)
    if (index === undefined) return
    event.stopPropagation()
    enabled[index].click()
  }
  const observer = new ResizeObserver(() => {
    if (!root.isConnected) return root.dispose()
    const narrow = bar.getBoundingClientRect().width > root.getBoundingClientRect().width
    if (root.hasAttribute('data-menu') === narrow) return
    const focused = root.contains(document.activeElement)
    if (!narrow) closeMenu()
    root.toggleAttribute('data-menu', narrow)
    if (focused) {
      const target = narrow ? input : bar.children[stop]
      target?.focus({ preventScroll: true })
    }
  })
  root.dispose = () => {
    observer.disconnect()
    closeMenu()
  }
  observer.observe(root)
  observer.observe(bar)
  return root
}

let nextTabStripId = 0
export function tabStrip(label, items, selected, onChange) {
  const root = stack(), tabs = named(element('div', 'rd-tabs'), label)
  const panes = []
  const id = 'rd-' + (globalThis.crypto?.randomUUID?.() ?? 'tabs-' + ++nextTabStripId)
  tabs.setAttribute('role', 'tablist')
  root.append(tabs)
  function activate(index, notify) {
    panes.forEach((pane, i) => {
      pane.hidden = i !== index
      tabs.children[i].tabIndex = i === index ? 0 : -1
      tabs.children[i].setAttribute('aria-selected', String(i === index))
    })
    if (notify) onChange?.(items[index].value)
  }
  if (!items.length) throw new RangeError('Provide at least one tab')
  items.forEach(({ label, content }, i) => {
    const tab = button(label, { tone: 'ghost', onPress: () => activate(i, true) })
    tab.setAttribute('role', 'tab')
    tab.id = id + '-' + i
    const pane = element('div', 'rd-pane', content)
    pane.id = tab.id + '-body'
    pane.tabIndex = 0
    pane.setAttribute('role', 'tabpanel')
    pane.setAttribute('aria-labelledby', tab.id)
    tab.setAttribute('aria-controls', pane.id)
    tab.onkeydown = event => {
      const index = navigationIndex(event, i, items.length)
      if (index === undefined) return
      tabs.children[index].focus()
      activate(index, true)
    }
    tabs.append(tab)
    panes.push(pane)
    root.append(pane)
  })
  activate(Math.max(0, items.findIndex(item => item.value === selected)), false)
  return part('TabStrip', root)
}

export function breadcrumbs(label, items, onSelect, { inset = false } = {}) {
  const nav = named(element('nav', 'rd-crumbs'), label)
  if (inset) nav.dataset.inset = ''
  items.forEach((item, i) => {
    if (i > 0) nav.append(icon('chevronRight', 12))
    // A step with an address is a link, so it can be opened in another place; a plain press still goes to the host.
    if (i < items.length - 1 && item.href) {
      const link = element('a', 'r-button', item.label)
      link.href = item.href
      link.dataset.tone = 'ghost'
      link.addEventListener('click', event => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onSelect(item.value) })
      nav.append(link)
    } else if (i < items.length - 1) nav.append(button(item.label, { tone: 'ghost', onPress: () => onSelect(item.value) }))
    else {
      const current = title(item.label)
      current.setAttribute('aria-current', 'page')
      nav.append(current)
    }
  })
  return part('Breadcrumbs', nav)
}

export function workspacePicker(label, items, selected, onChange) {
  return part('WorkspacePicker', element('label', 'rd-picker', detail(label), select(label, items, selected, onChange)))
}

export function keycap(text) { return part('Keycap', element('kbd', 'rd-key', text)) }

export function avatarButton(label, initials, onPress) {
  const avatar = named(button(initials, { onPress }), label)
  avatar.classList.add('rd-avatar')
  return part('AvatarButton', avatar)
}

export function activityList(label, entries) {
  const list = named(element('ol', 'rd-activity'), label)
  for (const { title: text, detail: note, time, glyph = 'clock', actions } of entries) {
    const row = element('li', '', icon(glyph), stack(title(text), note && detail(note)), time && detail(time))
    // Buttons of the entry stand at the end of its row. A row without them is as it was.
    if (actions?.length) {
      list.dataset.actions = row.dataset.actions = ''
      row.append(element('span', 'rd-activity-actions', ...actions.map(a => button(a.label, {
        size: 'small', tone: a.danger ? 'danger' : 'outline', disabled: a.disabled === true, label: a.name, onPress: a.onPress }))))
    }
    list.append(row)
  }
  return part('ActivityList', list)
}

export function logViewport(label) {
  const log = named(element('pre', 'rd-log'), label)
  log.tabIndex = 0
  log.dir = 'ltr'
  log.setAttribute('role', 'region')
  return part('LogViewport', log)
}

export function logBox(label, lines) {
  const log = logViewport(label)
  const summary = detail('')
  summary.setAttribute('role', 'status')
  function filter(value) {
    const visible = lines.filter(text => text.toLowerCase().includes(value.toLowerCase()))
    log.textContent = visible.join('\n')
    summary.textContent = visible.length + ' / ' + lines.length
  }
  const query = field(label, { search: true, placeholder: label, onInput: filter })
  filter('')
  return part('LogBox', stack(line(query, summary), log))
}

export function jobCard(name, { status, tone, progress, hint, action }) {
  const el = stack(line(title(name), statusPill(status, tone)), progress != null ? progressRow('Progress', progress, hint) : detail(hint ?? ''), action)
  el.classList.add('rd-card')
  return part('JobCard', el)
}

export function reviewCard(name, summary, actions, onSelect) {
  const buttons = actions.map(item => button(item.label, {
    disabled: item.disabled, tone: item.tone, onPress: () => onSelect(item.value)
  }))
  // What is approved must be readable: the summary keeps its own lines, can be selected, and a long one scrolls in
  // place so that the buttons stay in reach. A long one takes focus, so that the keyboard can scroll it.
  const words = detail(summary)
  words.className = 'rd-review-summary'
  if (String(summary ?? '').length > 400 || String(summary ?? '').split('\n').length > 8) {
    words.tabIndex = 0
    words.setAttribute('role', 'group')
    named(words, 'Details of ' + name)
  }
  const el = stack(title(name), words, element('div', 'rd-actions', ...buttons))
  el.classList.add('rd-card')
  return part('ReviewCard', el)
}

export function settingsCard(name, ...rows) {
  const card = panel(title(name), ...rows)
  card.classList.add('rd-settings')
  return part('SettingsCard', card)
}

function numeric(label, type, { value, min, max, step = 1, onChange, readout = true, unit = '' }) {
  if (![min, max, step, value].every(Number.isFinite) || min > max || value < min || value > max || step <= 0) {
    throw new RangeError('Expected finite values within bounds and a positive step')
  }
  const input = named(element('input', type === 'range' ? 'rd-range' : 'r-field rd-number'), label)
  Object.assign(input, { type, min, max, step, value, required: type === 'number' })
  // The unit of a range joins the number it shows: '100%'. A unit of letters stands apart: '25 s'.
  const shown = () => input.value + (type === 'range' && unit ? (/^\p{L}/u.test(unit) ? ' ' : '') + unit : '')
  const current = element('span', 'rd-readout', shown())
  if (type === 'range' && unit) input.setAttribute('aria-valuetext', shown())
  let previous = input.valueAsNumber
  input.oninput = () => {
    if (!input.validity.valid || !Number.isFinite(input.valueAsNumber)) return
    previous = input.valueAsNumber
    current.textContent = shown()
    if (type === 'range' && unit) input.setAttribute('aria-valuetext', shown())
    onChange?.(previous)
  }
  input.onblur = () => { if (!input.validity.valid) input.value = previous }
  return type === 'range' ? element('div', 'rd-range-wrap', ...(readout ? [input, current] : [input])) : input
}
// A number with a fraction. The native number field shows the decimal sign of the system, not of the app, so this
// is a text field with the role of a spin button. It takes a point or a comma, and the arrows step.
function decimal(label, input, { value, min, max, step = 1, onChange }) {
  const format = n => new Intl.NumberFormat(locale(), { useGrouping: false, maximumFractionDigits: 10, numberingSystem: 'latn' }).format(+n.toFixed(10) || 0)
  Object.assign(input, { type: 'text', inputMode: 'decimal', autocomplete: 'off' })
  input.setAttribute('role', 'spinbutton')
  input.setAttribute('aria-valuemin', min)
  input.setAttribute('aria-valuemax', max)
  let current = value
  const show = () => {
    input.value = format(current)
    input.setAttribute('aria-valuenow', current)
    input.setAttribute('aria-valuetext', input.value)
  }
  const set = next => {
    if (next === current) return
    current = next
    input.setAttribute('aria-valuenow', next)
    input.removeAttribute('aria-valuetext')
    onChange?.(next)
  }
  input.oninput = () => {
    // Some languages write the minus as U+2212, or put a mark for the text direction beside it.
    const text = input.value.replace(/[\u061c\u200e\u200f]/g, '').replace(/\u2212/g, '-').trim(), next = /^-?(\d+([.,]\d+)?|[.,]\d+)$/.test(text) ? Number(text.replace(',', '.')) : NaN
    if (next >= min && next <= max) set(next || 0)
  }
  input.onkeydown = event => {
    const way = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0
    if (!way || input.readOnly) return
    event.preventDefault()
    set(Math.min(max, Math.max(min, +(current + way * step).toFixed(10))))
    show()
  }
  input.onchange = input.onblur = show
  show()
  return input
}
export function numberField(label, options) {
  const input = numeric(label, 'number', options), field = options.decimal ? decimal(label, input, options) : input
  if (!options.unit) return part('NumberField', field)
  // With a unit the field and its unit share one box, and the unit is part of what the field is called.
  const unit = element('span', 'rd-unit', options.unit)
  unit.setAttribute('aria-hidden', 'true')
  named(field, label + ', ' + options.unit)
  const box = element('span', 'rd-number-unit', field, unit)
  box.input = field
  box.addEventListener('click', event => { if (event.target === box || event.target === unit) field.focus() })
  return part('NumberField', box)
}
export function rangeField(label, options) { return part('RangeField', numeric(label, 'range', options)) }

export function textEditor(label, value = '', onInput, { rows = 2, placeholder = '', compact = false, plain = false } = {}) {
  if (!Number.isInteger(rows) || rows < 1) throw new RangeError('Provide a positive row count')
  const area = named(element('textarea', 'rd-editor'), label)
  if (compact) area.dataset.compact = ''
  if (plain) area.dataset.plain = ''
  area.value = value
  area.rows = rows
  area.placeholder = placeholder
  area.oninput = () => onInput?.(area.value)
  return part('TextEditor', area)
}

// The host must independently authorize the operation. This form only verifies the phrase.
export function typedConfirmation({ title: heading, description, phrase, action, onConfirm, onCancel, busy = false }) {
  const expected = phrase.trim().toLowerCase()
  if (!expected) throw new RangeError('Confirmation requires a nonempty phrase')
  const form = element('form', 'rd-confirm')
  const input = field('Type ' + phrase + ' to confirm', { placeholder: phrase })
  input.autocomplete = 'off'
  input.spellcheck = false
  input.disabled = busy
  const confirm = button(action, { tone: 'danger', disabled: true })
  confirm.type = 'submit'
  const cancel = button('Cancel', { disabled: busy, onPress: reset })
  const matches = () => !busy && input.value.trim().toLowerCase() === expected
  function clear() {
    input.value = ''
    confirm.disabled = true
  }
  function reset() {
    if (busy) return
    clear()
    onCancel?.()
  }
  input.oninput = () => { confirm.disabled = !matches() }
  form.onsubmit = event => {
    event.preventDefault()
    if (!matches()) return
    // What was typed goes to the caller as it was written, before the field is emptied. It is kept nowhere else.
    const typed = input.value
    clear()
    onConfirm(typed)
  }
  form.onkeydown = event => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault()
      event.stopPropagation()
      reset()
    }
  }
  form.append(title(heading), element('div', '', description),
    element('label', 'rd-stack', element('span', '', 'Type ', title(phrase), ' to confirm.'), input),
    element('div', 'rd-actions', cancel, confirm))
  return part('TypedConfirmation', form)
}

export function maskedField(label, onChange, { placeholder = '', saved, replaceLabel = 'Replace', onReplace } = {}) {
  const input = field(label, { onInput: onChange, placeholder })
  input.type = 'password'
  input.spellcheck = false
  input.autocomplete = 'off'
  if (!saved) return part('MaskedField', input)
  // A secret that is kept elsewhere is never in the page: its place says where it is, and Replace brings the empty field.
  const replace = button(replaceLabel, { size: 'small', onPress() { row.replaceChildren(input); input.focus(); onReplace?.() } })
  const row = named(element('span', 'rd-masked', element('span', 'rd-masked-text', saved), replace), label)
  row.setAttribute('role', 'group')
  return part('MaskedField', row)
}

export function stepper(label, options) {
  const input = numeric(label, 'number', options)
  function sync() {
    less.disabled = !input.validity.valid || input.valueAsNumber <= options.min
    more.disabled = !input.validity.valid || input.valueAsNumber >= options.max
  }
  function adjust(direction) {
    if (!input.validity.valid) return
    const before = input.value
    if (direction === 1) input.stepUp()
    else input.stepDown()
    if (before !== input.value) input.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const control = (name, glyph, direction) => button(name + ' ' + label, {
    glyph, only: true, onPress: () => adjust(direction)
  })
  const less = control('Decrease', 'minus', -1)
  const more = control('Increase', 'plus', 1)
  input.addEventListener('input', sync)
  input.addEventListener('blur', sync)
  sync()
  return part('Stepper', element('div', 'rd-step', less, input, more))
}

export function reviewList(label, items, onChange) {
  const list = named(element('ul', 'rd-reviews'), label)
  const checked = new Set()
  const keys = new Set()
  for (const item of items) {
    if (keys.has(item.value)) throw new RangeError('Use unique review IDs')
    keys.add(item.value)
    const box = element('input', 'r-check')
    box.type = 'checkbox'
    box.checked = !!item.checked
    if (box.checked) checked.add(item.value)
    box.onchange = () => {
      if (box.checked) checked.add(item.value)
      else checked.delete(item.value)
      onChange?.(items.filter(entry => checked.has(entry.value)).map(entry => entry.value))
    }
    const copy = stack(title(item.label), detail(item.detail))
    list.append(element('li', '', element('label', '', box, copy, item.status && statusPill(item.status, item.tone))))
  }
  return part('ReviewList', list)
}

// The host chooses and authorizes the source. Only report success after decoding.
function preview(label, load, thumb, onShown) {
  const el = element('div', thumb ? 'rd-thumb' : 'rd-picture')
  if (thumb) {
    el.setAttribute('role', 'img')
    named(el, label)
  } else {
    el.setAttribute('aria-live', 'polite')
  }
  const fallback = () => icon('image', 14)
  async function render() {
    onShown?.(false)
    el.replaceChildren(thumb ? fallback() : detail('Loading preview…'))
    let image
    try {
      image = await load()
      await image.decode()
      if (!image.naturalWidth) throw new Error('Empty image')
    } catch {
      if (!thumb) el.replaceChildren(detail('Preview unavailable.'), button('Try again', { onPress: render }))
      return
    }
    image.alt = thumb ? '' : label
    el.replaceChildren(image)
    onShown?.(true)
  }
  render()
  return el
}

export function reviewPicture(label, load, onShown) {
  return part('ReviewPicture', preview(label, load, false, onShown))
}
export function reviewThumb(label, load) {
  return part('ReviewThumb', preview(label, load, true))
}

export function reviewChecks(label, checks) {
  const passed = checks.filter(check => check.state === 'passed').length
  const summary = label + ' · ' + passed + ' of ' + checks.length + ' passed'
  const list = element('ul', 'rd-checks')
  for (const check of checks) {
    const state = check.state
    const tone = state === 'passed' ? 'success' : state === 'failed' ? 'error' : 'neutral'
    list.append(element('li', 'rd-line', stack(title(check.name), check.detail && detail(check.detail)),
      statusPill(state[0].toUpperCase() + state.slice(1), tone)))
  }
  return part('ReviewChecks', disclosure(summary, list))
}
