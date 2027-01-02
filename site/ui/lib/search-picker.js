// Search picker: a field that filters as you type, the rows found, and commands that stay under them. For a choice
// among more things than a list can hold: the picker shows a few, searches all and hands over to a page.
// One definition on core.js. Focus stays in the field and the rows are options of its list. Styles are in
// search-picker.css.
import { dom } from './core.js'
import { composed } from './composed.js'
import { glyph } from './glyph.js'
import { searchField } from './menu-search.js'
import { labelsFor, searchable } from './labels.js'
import { cls, spin } from './spinner.js'

export function make(self) {
  let query = '', active, keys = false, moved = false, from, folded, key = [], found = []
  // The rows for the typed text. Folded once per list, so that 30,000 rows are searched in a keystroke.
  const find = p => {
    const q = searchable(query).trim()
    if (key[0] === q && key[1] === p.items && key[2] === p.results && key[3] === p.recent) return found
    key = [q, p.items, p.results, p.recent]
    if (!q) return found = p.recent || p.items
    if (p.results) return found = p.results
    if (from !== p.items) folded = (from = p.items).map(item => searchable(item.detail ? item.label + ' ' + item.detail : item.label))
    const terms = q.split(/\s+/)
    return found = from.filter((item, i) => terms.every(term => folded[i].includes(term)))
  }
  const e = {
    get query() { return query },
    get keys() { return keys },
    /** What the view draws: the rows shown, how many more were found, and every option in the order of the arrow keys. */
    shown(p) {
      const all = find(p), rows = all.length > p.limit ? all.slice(0, p.limit) : all, commands = p.commands || []
      const above = commands.filter(item => item.above), below = above.length ? commands.filter(item => !item.above) : commands, start = above.length, options = [...above, ...rows, ...below]
      const command = i => i < start || i >= start + rows.length
      let at = options.findIndex((item, i) => item.id === active?.id && command(i) === active.command)
      // After typing the first row found, else the item in use, else the first of all.
      if (at < 0) { const i = query.trim() ? rows.length ? 0 : -1 : rows.findIndex(item => item.id === p.value); at = i < 0 ? 0 : start + i }
      return { rows, above, below, command, more: all.length - rows.length, options, at, typed: !!query.trim() }
    },
    type(event) { field.onInput(event) },
    typeStart() { field.onCompositionStart() },
    typeEnd(event) { field.onCompositionEnd(event) },
    typeNow(event) {
      query = event.target.value
      active = undefined
      self.props.onQuery?.(query)
      self.render()
    },
    point(id, command) {
      if (active?.id === id && active.command === command && !keys) return
      active = { id, command }
      keys = false
      self.render()
    },
    choose(item) {
      if (!item || item.disabled) return
      const p = self.props
      p.commands?.includes(item) ? p.onCommand?.(item.id, item) : p.onSelect?.(item.id, item)
    },
    key(event) {
      if (event.isComposing || event.nativeEvent?.isComposing || event.altKey || event.metaKey || event.ctrlKey) return
      const { command, options, at } = e.shown(self.props), step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
      if (step && options.length) {
        event.preventDefault()
        // A command may have the ID of a row, so the active one is known by both.
        const to = (at + step + options.length) % options.length
        active = { id: options[to].id, command: command(to) }
        keys = moved = true
        self.render()
      } else if (event.key === 'Enter' && options[at]) {
        event.preventDefault()
        e.choose(options[at])
      }
    },
    handle: {
      focus(options) { self.el?.querySelector('input')?.focus(options) },
      /** Empties the field and goes back to the first rows: for a pop-up that opens again. */
      clear() {
        query = ''
        active = undefined
        keys = false
        self.render()
      },
    },
    commit() {
      if (!moved) return
      moved = false
      self.el?.querySelector('[data-active]')?.scrollIntoView?.({ block: 'nearest' })
    },
  }
  // A composed text is searched when it is whole, once.
  const field = composed(event => e.typeNow(event))
  return e
}

export function view(p, h, self) {
  const e = self.e, id = self.id, words = labelsFor(p.labels), { rows, above, below, command, more, options, at, typed } = e.shown(p)
  const caption = typed ? rows.length ? words.pickerResults : words.pickerNone(e.query.trim()) : p.heading
  // With the menu look its field, rows and line are the parts of the menu itself, with the classes of menu.css.
  const menu = p.look === 'menu', also = name => menu ? ' ' + name : ''
  const option = (item, i) => h('div', {
    key: item.id, id: id + '-o' + i, className: 'ui-picker-row' + also('ui-menu-item'), role: 'option', title: item.detail,
    'aria-selected': item.id === p.value || !!item.current, 'aria-disabled': item.disabled ? 'true' : undefined, 'data-active': i === at ? '' : undefined,
    // The press must not take the focus out of the field.
    onMouseDown: event => event.preventDefault(), onPointerMove: () => e.point(item.id, command(i)), onClick: () => e.choose(item),
  },
    item.glyph ? glyph(h, item.glyph, 16) : null,
    h('span', { key: 't', className: 'ui-picker-text' + also('ui-menu-text') }, item.label, item.note != null ? h('span', null, ' ', item.note) : null),
    item.id === p.value || item.current ? h('span', { key: 'c', className: 'ui-picker-check' + also('ui-menu-mark'), 'aria-hidden': 'true' }, glyph(h, 'check', menu ? 16 : 14)) : null)
  const field = {
    role: 'combobox', value: e.query, placeholder: p.placeholder, 'data-autofocus': '', 'aria-label': p.label, 'aria-autocomplete': 'list', 'aria-expanded': 'true',
    'aria-controls': id + '-l', 'aria-activedescendant': options.length ? id + '-o' + at : undefined, onChange: e.type, onCompositionStart: e.typeStart, onCompositionEnd: e.typeEnd,
  }
  return h('div', { ref: self.root, id: p.id, className: cls('ui-picker', p), 'data-look': menu ? 'menu' : undefined, 'data-search': !menu ? undefined : p.line === 'flush' ? 'flush' : p.line === false ? 'plain' : '', 'data-keys': e.keys ? '' : undefined, onKeyDown: e.key },
    menu ? searchField(h, field, p.busy ? spin(h, 14) : null) : h('div', { key: 'f', className: 'ui-picker-find' },
      h('input', { className: 'r-field ui-picker-field', type: 'text', autoComplete: 'off', spellCheck: 'false', ...field }),
      p.busy ? spin(h, 14) : null),
    h('div', { key: 'l', id: id + '-l', className: 'ui-picker-list', role: 'listbox', 'aria-label': p.label, 'aria-busy': p.busy ? 'true' : undefined },
      above.length ? h('div', { key: 'a', className: 'ui-picker-above', role: 'group', 'aria-label': words.pickerCommands }, above.map(option)) : null,
      h('div', { key: 'r', className: 'ui-picker-found', role: 'group', 'aria-labelledby': caption ? id + '-c' : undefined },
        caption ? h('div', { key: 'c', id: id + '-c', className: 'ui-picker-caption' + also('ui-menu-label') }, caption) : null,
        rows.map((item, i) => option(item, above.length + i)),
        more ? h('div', { key: 'm', className: 'ui-picker-caption' }, words.pickerMore(more)) : null),
      menu && below.length ? h('div', { key: 's', className: 'ui-menu-sep', role: 'presentation' }) : null,
      below.length ? h('div', { key: 'c', className: 'ui-picker-commands', role: 'group', 'aria-label': words.pickerCommands },
        below.map((item, i) => option(item, above.length + rows.length + i))) : null),
    // Said after typing: how many were found, or that nothing was.
    h('span', { key: 's', className: 'ui-spoken', role: 'status' }, typed ? rows.length ? words.pickerFound(rows.length + more) : words.pickerNone(e.query.trim()) : ''))
}

export const defaults = { items: [], limit: 50 }
export const definition = { view, make, defaults }
export const searchPicker = /* @__PURE__ */ dom(definition)
