import * as ui from './index.js'
import { composed } from './composed.js'
import { addDays, addMonths, dateFormat, keyDay, monthStart, pad, parse, today, weekday } from './calendar.js'

let serial = 0
const id = () => 'ri-' + ++serial
function el(tag, name, ...children) {
  const node = document.createElement(tag)
  node.className = name
  node.append(...children)
  return node
}
function attrs(node, values) {
  for (const [key, value] of Object.entries(values)) node.setAttribute(key, String(value))
  return node
}
function button(name, label, glyph, press) {
  const node = el('button', 'ri-button ' + name, glyph ? ui.icon(glyph, 16) : label)
  node.type = 'button'
  if (glyph) attrs(node, { 'aria-label': label, title: label })
  node.addEventListener('click', press)
  return node
}
function field(label, input, ...children) {
  if (!input.id) input.id = id()
  return el('div', 'ri-control', attrs(el('label', 'ri-label', label), { for: input.id }), ...children)
}
function group(label, ...children) {
  return el('fieldset', 'ri-control', el('legend', 'ri-label', label), ...children)
}

// Text is a filter. Only a committed option changes the selection.
export function combobox({ label, items, value = '', placeholder = 'Search…', onChange }) {
  const input = attrs(el('input', 'ri-input'), {
    role: 'combobox', 'aria-expanded': false, 'aria-autocomplete': 'list', autocomplete: 'off', placeholder
  })
  const list = attrs(el('div', 'ri-options'), { id: id(), role: 'listbox', 'aria-label': label })
  const empty = attrs(el('div', 'ri-note'), { role: 'status' })
  const filtering = () => !list.hidden || !empty.hidden
  empty.onpointerdown = event => event.preventDefault()
  const toggle = button('ri-icon', 'Toggle options', 'chevronDown', () => {
    if (filtering()) close()
    else { input.focus(); show() }
  })
  toggle.tabIndex = -1
  toggle.onmousedown = event => event.preventDefault()
  const root = field(label, input, el('div', 'ri-field', ui.icon('search', 16), input, toggle), list, empty)
  input.setAttribute('aria-controls', list.id)
  let options = [], active = -1
  function close() {
    input.value = value
    list.hidden = empty.hidden = true
    input.removeAttribute('aria-activedescendant')
    input.setAttribute('aria-expanded', 'false')
  }
  function commit(next) {
    const changed = value !== next
    value = next
    close()
    if (changed) onChange?.(value)
  }
  function highlight(index) {
    const rows = list.children
    rows[active]?.classList.remove('ri-active')
    active = index
    const current = rows[index]
    if (!current) return input.removeAttribute('aria-activedescendant')
    current.classList.add('ri-active')
    input.setAttribute('aria-activedescendant', current.id)
    current.scrollIntoView({ block: 'nearest' })
  }
  function show(query = '', last = false) {
    options = items.filter(text => text.toLowerCase().includes(query.trim().toLowerCase()))
    list.replaceChildren(...options.map((text, i) => {
      const row = attrs(el('div', 'ri-option', text), { role: 'option', id: id(), 'aria-selected': text === value })
      if (text === value) row.append(ui.icon('check', 15))
      row.onmousedown = event => event.preventDefault()
      row.onclick = () => commit(text)
      return row
    }))
    empty.hidden = !!options.length
    empty.textContent = options.length ? '' : 'No matches'
    list.hidden = !options.length
    input.setAttribute('aria-expanded', String(!list.hidden))
    highlight(last ? options.length - 1 : Math.max(0, options.indexOf(value)))
  }
  // A composed text filters when it is whole, once.
  const typing = composed(() => show(input.value))
  input.oninput = typing.onInput
  input.addEventListener('compositionstart', typing.onCompositionStart)
  input.addEventListener('compositionend', typing.onCompositionEnd)
  input.onclick = () => { if (!filtering()) { input.select(); show() } }
  input.onblur = close
  input.onkeydown = event => {
    if (event.isComposing) return
    const key = event.key
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault()
      if (!empty.hidden) return
      if (list.hidden) return show('', key === 'ArrowUp')
      highlight((active + (key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
    } else if (key === 'Escape' && filtering()) {
      event.preventDefault()
      event.stopPropagation()
      close()
    } else if (key === 'Enter' && filtering()) {
      event.preventDefault()
      if (options.length) commit(options[active])
    }
  }
  close()
  return root
}

export function radioGroup({ label, items, value, onChange, grouped, width, labelHidden, level }) {
  const name = id(), under = []
  // What a row brings with it, such as its fields, shows under it while it is the chosen one.
  const show = () => { for (const [input, box] of under) box.hidden = !input.checked }
  const rows = items.flatMap(item => {
    const input = attrs(el('input', 'ri-radio'), { type: 'radio', name, value: item.value })
    input.checked = item.value === value
    input.onchange = () => { show(); if (input.checked) onChange?.(item.value) }
    const text = el('span', 'ri-radio-text', item.label)
    if (item.detail) text.append(el('span', 'ri-note', item.detail))
    // A locked option stays in the list with its reason, which is read with its name.
    if (item.disabled) {
      input.disabled = true
      if (item.reason) input.setAttribute('aria-describedby', text.appendChild(attrs(el('span', 'ri-note', item.reason), { id: id() })).id)
    }
    const row = el('label', 'ri-choice', input, text)
    // A button at the end stands beside the label, not inside it, so a press on it chooses nothing.
    const line = item.end == null ? row : el('div', 'ri-choice-line', row, item.end)
    if (item.content == null) return [line]
    const box = el('div', 'ri-choice-content', item.content)
    under.push([input, box])
    return [line, box]
  })
  show()
  const list = el('div', 'ri-choices', ...rows)
  if (grouped) list.dataset.grouped = ''
  const root = group(level ? el('h' + level, 'ri-heading', label) : label, list)
  if (width === 'fill') root.dataset.width = 'fill'
  if (labelHidden) root.firstChild.classList.add('ri-spoken')
  return root
}

export function tokenInput({ label, value = [], placeholder = 'Add a label…', onChange }) {
  const tokens = [...value]
  const input = attrs(el('input', 'ri-input'), { placeholder, autocomplete: 'off' })
  const wrap = el('div', 'ri-field ri-tokens')
  const hint = attrs(el('div', 'ri-note', 'Press Return or type a comma to add a label.'), { id: id() })
  input.setAttribute('aria-describedby', hint.id)
  function render() {
    const chips = tokens.map((text, index) => {
      const remove = button('ri-remove', 'Remove ' + text, 'close', () => cut(index))
      remove.onmousedown = event => event.preventDefault()
      return el('span', 'ri-chip', el('span', 'ri-ellipsis', text), remove)
    })
    // Keep focus and IME composition intact by leaving the input in place.
    for (const chip of wrap.querySelectorAll('.ri-chip')) chip.remove()
    wrap.prepend(...chips)
  }
  function cut(index) {
    tokens.splice(index, 1)
    render()
    input.focus()
    onChange?.([...tokens])
  }
  function add() {
    const before = tokens.length
    for (const word of input.value.split(/[,\r\n]+/)) {
      const token = word.trim()
      if (token && !tokens.some(t => t.toLowerCase() === token.toLowerCase())) tokens.push(token)
    }
    input.value = ''
    if (before === tokens.length) return
    render()
    onChange?.([...tokens])
  }
  input.onkeydown = event => {
    if (event.isComposing) return
    if (event.key === 'Enter' || event.key === ',') { event.preventDefault(); add() }
    if (event.key === 'Backspace' && !input.value && tokens.length) cut(tokens.length - 1)
  }
  input.onblur = add
  wrap.onclick = event => { if (event.target === wrap) input.focus() }
  wrap.append(input)
  render()
  return field(label, input, wrap, hint)
}

export function oneTimeCode({ label, length = 6, autofill = true, onChange, onComplete }) {
  if (!Number.isInteger(length) || length < 2 || length > 8) throw new RangeError('Expected 2–8 digits')
  const fields = Array.from({ length }, (_, i) => attrs(el('input', 'ri-digit'), {
    'aria-label': 'Digit ' + (i + 1) + ' of ' + length, inputmode: 'numeric',
    autocomplete: !i && autofill ? 'one-time-code' : 'off', pattern: '[0-9]'
  }))
  const values = Array(length).fill('')
  let previous = ''
  function update() {
    const code = values.join('')
    if (code === previous) return
    previous = code
    onChange?.(code)
    if (code.length === length) onComplete?.(code)
  }
  function focus(index) {
    if (fields[index]) { fields[index].focus(); fields[index].select() }
  }
  function write(index, text) {
    const digits = text.replace(/[\s-]/g, '')
    if (!/^\d+$/.test(digits) || digits.length > length) return
    if (digits.length === length) index = 0
    if (index + digits.length > length) return
    for (const digit of digits) {
      fields[index].value = values[index] = digit
      index++
    }
    focus(Math.min(index, length - 1))
    update()
  }
  fields.forEach((input, i) => {
    input.onfocus = input.onclick = () => input.select()
    input.onpaste = event => {
      event.preventDefault()
      write(i, event.clipboardData?.getData('text/plain') ?? '')
    }
    input.oninput = event => {
      if (event.isComposing) return
      const digits = event.data ?? input.value
      if (!digits) {
        values[i] = input.value = ''
        update()
        return
      }
      input.value = values[i]
      write(i, digits)
    }
    input.onkeydown = event => {
      if (event.key === 'Backspace' && !input.value && i) {
        event.preventDefault()
        fields[i - 1].value = values[i - 1] = ''
        focus(i - 1)
        update()
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        focus(i + (event.key === 'ArrowLeft' ? -1 : 1))
      }
    }
  })
  return group(label, el('div', 'ri-digits', ...fields))
}

const hexPattern = /^#?[0-9a-f]{6}$/i
const hexCode = text => '#' + text.replace('#', '').toUpperCase()
export function colorPicker({ label, value = '#2C68C7', swatches = [], swatchesOnly = false, compact = false, custom, names = {}, onChange }) {
  const palette = attrs(el('div', 'ri-swatches'), { role: 'group', 'aria-label': label })
  const titles = new Map()
  for (const [key, name] of Object.entries(names)) {
    if (hexPattern.test(key) && name.trim()) titles.set(hexCode(key), name.trim())
  }
  let color, hex, error, wheel
  for (const choice of swatches) {
    if (!hexPattern.test(choice)) continue
    const code = hexCode(choice)
    const name = titles.get(code) || code
    const item = button('ri-swatch', code, null, () => set(code))
    attrs(item, { title: name, 'aria-label': name, 'aria-pressed': false, value: code })
    item.style.backgroundColor = code
    palette.append(item)
  }
  function set(text, report = true) {
    const valid = hexPattern.test(text.trim())
    if (hex) {
      error.hidden = valid
      hex.setAttribute('aria-invalid', String(!valid))
    }
    if (!valid) return
    const next = hexCode(text.trim())
    if (hex) color.value = hex.value = next
    let own = !!wheel
    for (const item of palette.children) {
      if (item === wheel) continue
      item.setAttribute('aria-pressed', String(item.value === next))
      if (item.value === next) own = false
    }
    // A colour that no mark shows is the one of the wheel.
    if (wheel) {
      wheel.value = next.toLowerCase()
      wheel.toggleAttribute('data-on', own)
    }
    const changed = value !== next
    value = next
    if (changed && report) onChange?.(value)
  }
  if (swatchesOnly) {
    if (custom) {
      wheel = attrs(el('input', 'ri-wheel'), { type: 'color', 'aria-label': custom, title: custom })
      wheel.oninput = () => set(wheel.value)
      palette.prepend(wheel)
    }
    set(value, false)
    const root = el('div', 'ri-control', palette)
    if (compact) root.dataset.compact = ''
    return root
  }
  color = attrs(el('input', 'ri-color'), { type: 'color', 'aria-label': 'Pick ' + label.toLowerCase() })
  hex = attrs(el('input', 'ri-input ri-hex'), { spellcheck: false, autocomplete: 'off' })
  error = attrs(el('div', 'ri-note', 'Use six hexadecimal digits, such as #2C68C7.'), { id: id(), role: 'alert' })
  hex.setAttribute('aria-describedby', error.id)
  color.oninput = () => set(color.value)
  hex.onchange = () => set(hex.value)
  hex.onkeydown = event => {
    if (event.key === 'Enter') { event.preventDefault(); set(hex.value) }
    if (event.key === 'Escape') { event.stopPropagation(); set(value) }
  }
  set(value, false)
  return field(label, hex, el('div', 'ri-palette', el('div', 'ri-field', color, hex), palette), error)
}

// Local calendar dates use ISO date strings. Their math and keys are in calendar.js, which dateRange uses too.
const formatDate = (day, options) => dateFormat('en-US', options).format(parse(day))
export function monthCalendar({ value = today(), onChange } = {}) {
  parse(value)
  let focus = value
  const title = attrs(el('span', 'ri-label'), { id: id(), 'aria-live': 'polite' })
  const days = attrs(el('div', 'ri-month'), { role: 'group', 'aria-labelledby': title.id })
  const previous = button('ri-icon', 'Previous month', 'chevronLeft', () => render(addMonths(focus, -1)))
  const next = button('ri-icon', 'Next month', 'chevronRight', () => render(addMonths(focus, 1)))
  const head = el('div', 'ri-calendar-head', title, previous, next)
  const week = attrs(el('div', 'ri-month ri-week'), { 'aria-hidden': true })
  for (const text of ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']) week.append(el('span', '', text))

  function render(day, refocus = false) {
    if (day.length !== 10 || day < '1000') return
    focus = day
    const first = monthStart(day)
    title.textContent = formatDate(day, { year: 'numeric', month: 'long' })
    previous.disabled = first === '1000-01-01'
    next.disabled = first === '9999-12-01'
    const start = addDays(first, -weekday(first))
    const now = today()
    const cells = []
    let target
    for (let i = 0; i < 42; i++) {
      // Six weeks can reach past the years a day is written in: those cells are blank and locked.
      const current = addDays(start, i), inside = current.length === 10 && current >= '1000'
      const cell = button('ri-day', inside ? String(+current.slice(8)) : '', null, () => {
        const changed = current !== value
        value = current
        render(current, true)
        if (changed) onChange?.(current)
      })
      if (inside) attrs(cell, { 'aria-label': formatDate(current, { dateStyle: 'full' }), 'aria-pressed': current === value })
      if (current === now) cell.setAttribute('aria-current', 'date')
      if (monthStart(current) !== first) cell.classList.add('ri-outside')
      cell.disabled = !inside
      cell.tabIndex = current === focus ? 0 : -1
      if (!cell.tabIndex) target = cell
      cells.push(cell)
    }
    days.replaceChildren(...cells)
    if (refocus) target.focus()
  }
  days.onkeydown = event => {
    const day = keyDay(focus, event)
    if (!day) return
    event.preventDefault()
    render(day, true)
  }
  render(focus)
  return el('div', 'ri-control ri-calendar', head, week, days)
}

export function datePicker({ label, value = today(), onChange }) {
  const display = () => formatDate(value, { dateStyle: 'long' })
  const trigger = button('ri-trigger', display(), null, () => popup.hidden ? open() : close())
  const popup = attrs(el('div', 'ri-popup'), { id: id() })
  const root = field(label, trigger, trigger, popup)
  attrs(trigger, { 'aria-expanded': false, 'aria-controls': popup.id })
  popup.hidden = true
  // Safari does not focus clicked buttons. Keep month navigation inside the picker.
  popup.onmousedown = event => event.target.closest('button')?.focus()
  trigger.onmousedown = () => trigger.focus()
  function showValue() {
    trigger.replaceChildren(display(), ui.icon('chevronDown', 16))
    trigger.setAttribute('aria-label', label + ', ' + display())
  }
  function close(restore = true) {
    popup.hidden = true
    trigger.setAttribute('aria-expanded', 'false')
    if (restore) trigger.focus()
  }
  function open() {
    const calendar = monthCalendar({ value, onChange(next) {
      value = next
      showValue()
      close()
      onChange?.(next)
    } })
    // A click on the already-selected date accepts it without another change callback.
    calendar.onclick = event => { if (event.target.closest('.ri-day') && !popup.hidden) close() }
    popup.replaceChildren(calendar)
    popup.hidden = false
    trigger.setAttribute('aria-expanded', 'true')
    calendar.querySelector('.ri-day[tabindex="0"]').focus()
  }
  root.onkeydown = event => {
    if (!popup.hidden && event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close()
    }
  }
  root.addEventListener('focusout', () => queueMicrotask(() => {
    if (!popup.hidden && !root.contains(document.activeElement)) close(false)
  }))
  showValue()
  return root
}

export function timeField({ label, value = '09:30', onChange }) {
  const input = attrs(el('input', 'ri-input ri-time'), { type: 'time', value })
  function set(next) {
    if (!next) { input.value = value; return }
    const changed = value !== next
    input.value = value = next
    if (changed) onChange?.(value)
  }
  function adjust(delta) {
    const [h, m] = value.split(':').map(Number)
    const total = (h * 60 + m + delta + 1440) % 1440
    set(pad(Math.floor(total / 60)) + ':' + pad(total % 60))
  }
  input.onchange = () => set(input.value)
  const earlier = button('ri-icon', 'Subtract five minutes', 'minus', () => adjust(-5))
  const later = button('ri-icon', 'Add five minutes', 'plus', () => adjust(5))
  return field(label, input, el('div', 'ri-field', ui.icon('clock', 16), input, earlier, later))
}

// Report chosen File handles only. No file contents are read or transmitted.
export function fileDrop({ label, onChange }) {
  const input = attrs(el('input', ''), { type: 'file', multiple: true, hidden: true })
  const files = []
  const list = attrs(el('div', 'ri-files'), { 'aria-live': 'polite' })
  const choose = button('ri-choose', 'Choose files', null, () => input.click())
  const drop = el('div', 'ri-drop', ui.icon('paperclip', 20), el('span', '', 'Drop files here'), choose, input)
  function render() {
    list.replaceChildren(...files.map((file, i) => {
      const remove = button('ri-icon', 'Remove ' + file.name, 'close', () => {
        files.splice(i, 1)
        render()
        choose.focus()
      })
      const size = file.size < 1024 ? file.size + ' B' : file.size < 1048576
        ? Math.ceil(file.size / 1024) + ' KB' : (file.size / 1048576).toFixed(1) + ' MB'
      const name = attrs(el('span', 'ri-ellipsis', file.name), { title: file.name })
      return el('div', 'ri-file', ui.icon('file', 15), name, el('span', 'ri-note', size), remove)
    }))
    onChange?.([...files])
  }
  function add(incoming) {
    const before = files.length
    for (const file of incoming) {
      if (!files.some(f => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) files.push(file)
    }
    if (files.length !== before) render()
  }
  input.onchange = () => { add(input.files); input.value = '' }
  drop.ondragover = event => { event.preventDefault(); drop.classList.add('ri-drag') }
  drop.ondragleave = event => { if (!drop.contains(event.relatedTarget)) drop.classList.remove('ri-drag') }
  drop.ondrop = event => {
    event.preventDefault()
    drop.classList.remove('ri-drag')
    add(event.dataTransfer.files)
  }
  return group(label, drop, list, el('div', 'ri-note', 'Files stay on this device.'))
}
