// Page: one page of an app beside its sidebar. A title with its tools, a bar for tabs with tools of its own,
// then the content in one column. Item list: the things of such a page, one per row. One definition each on
// core.js. Styles are in page.css.
import { headingHint } from './heading-hint.js'
import { dom } from './core.js'
import { glyph } from './glyph.js'
import { labels } from './labels.js'
import { many } from './many.js'
import { cls, rootRef, spin } from './spinner.js'

const list = content => content == null || content === false || content === '' ? [] : Array.isArray(content) ? content : [content]
const slot = (h, key, className, content, tag = 'div') => list(content).length ? h(tag, { key, className }, ...list(content)) : null

function pageView(p, h, self) {
  const canvas = p.variant === 'canvas'
  const inline = canvas || list(p.tabs).length > 0
  const bar = list(p.bar).length || list(p.barEnd).length
  return h('section', { ref: rootRef(p, self), id: p.id, className: cls('ui-page', p), 'data-size': p.size, 'data-width': canvas ? 'fill' : p.width ?? (inline ? 'fill' : undefined), 'data-variant': p.variant, 'data-inline': inline ? '' : undefined, 'data-head-room': p.headRoom ? '' : undefined, 'aria-label': p.label || (typeof p.title === 'string' ? p.title : undefined) },
    h('header', { key: 'head', className: 'ui-page-head' },
      h('div', { key: 'top', className: 'ui-page-top' },
        slot(h, 'mark', 'ui-page-mark', p.mark, 'span'),
        h('div', { key: 'text', className: 'ui-page-text' },
          h('h' + p.level, { key: 'title', className: 'ui-page-title' }, p.title),
          slot(h, 'hint', 'ui-page-hint', p.hint, 'p')),
        slot(h, 'tabs', 'rd-inline-tabs', p.tabs),
        slot(h, 'tools', 'ui-page-tools', p.tools),
        slot(h, 'actions', 'ui-page-actions', p.actions)),
      bar ? h('div', { key: 'bar', className: 'ui-page-bar' },
        slot(h, 'main', 'ui-page-bar-main', p.bar),
        slot(h, 'end', 'ui-page-bar-end', p.barEnd)) : null),
    h('div', { key: 'body', className: 'ui-page-body' },
      canvas && (p.strip || p.toolbar) ? h('div', { key: 'float', className: 'rd-canvas-bar' },
        slot(h, 'strip', 'rd-canvas-strip', p.strip),
        slot(h, 'toolbar', 'rd-canvas-tools', p.toolbar)) : null,
      ...list(p.content)))
}

function sectionView(p, h, self) {
  return h('section', { ref: rootRef(p, self), id: p.id, className: cls('ui-page-section', p), 'data-quiet': p.quiet ? '' : undefined, 'aria-label': p.label || (typeof p.title === 'string' ? p.title : undefined) },
    h('div', { key: 'head', className: 'ui-page-section-head' },
      h('h' + p.level, { key: 'title', className: 'ui-page-section-title' }, p.title),
      p.onDismiss ? h('button', { key: 'x', type: 'button', tabIndex: 0, className: 'ui-page-section-dismiss', 'aria-label': p.dismissLabel, title: p.dismissLabel, onClick: p.onDismiss }, glyph(h, 'close', 12)) : null),
    ...list(p.content))
}

// ---- Item list
const SORT = { ascending: 'arrowUp', descending: 'arrowDown' }
const press = (fn, id) => fn ? () => fn(id) : undefined

function row(h, p, item, level) {
  const open = item.children ? !!item.expanded : undefined, cells = item.cells || [], columns = p.columns || []
  const name = item.href
    ? h('a', { key: 't', className: 'ui-item-title', href: item.href, onClick: p.onOpen ? event => { event.preventDefault(); p.onOpen(item.id) } : undefined }, item.title)
    : p.onOpen && !p.whole && !item.children ? h('button', { key: 't', type: 'button', tabIndex: 0, className: 'ui-item-title', 'aria-label': item.label, onClick: press(p.onOpen, item.id) }, item.title)
    : h('span', { key: 't', className: 'ui-item-title' }, item.title)
  const line = h('div', { key: 'row', className: 'ui-item-row', 'data-current': item.current ? '' : undefined, 'data-selected': item.selected ? '' : undefined, 'data-whole': p.whole && p.onOpen ? '' : undefined },
    // The whole row is one button: its name is the title, and the cells stay text over it.
    p.whole && p.onOpen ? h('button', { key: 'w', type: 'button', tabIndex: 0, className: 'ui-item-whole', 'aria-label': item.label || (typeof item.title === 'string' ? item.title : undefined), 'aria-current': item.current ? 'true' : undefined, onClick: press(p.onOpen, item.id) }) : null,
    p.onSelect && !level ? h('label', { key: 'c', className: 'ui-item-check' },
      h('input', { type: 'checkbox', checked: !!item.selected, 'aria-label': item.selectLabel, 'aria-disabled': item.selectLocked ? 'true' : undefined, onChange: event => p.onSelect(item.id, event.target.checked) })) : null,
    h('div', { key: 'm', className: 'ui-item-main' },
      slot(h, 'l', 'ui-item-lead', item.leading, 'span'),
      h('div', { key: 'x', className: 'ui-item-text' },
        h('div', { key: 'n', className: 'ui-item-name' },
          name,
          item.children ? h('button', { key: 'o', type: 'button', tabIndex: 0, className: 'ui-item-toggle', 'aria-expanded': String(open), 'aria-label': item.toggleLabel || p.toggleLabel, onClick: press(p.onToggle, item.id) }, glyph(h, open ? 'chevronDown' : 'chevronRight', 16)) : null),
        list(item.meta).length ? h('div', { key: 'd', className: 'ui-item-meta' }, list(item.meta).map((text, i) => h('span', { key: i }, text))) : null)),
    slot(h, 's', 'ui-item-status', item.status, 'span'),
    cells.map((cell, i) => h('div', { key: 'c' + i, className: 'ui-item-cell', 'data-column': columns[i + 1]?.id }, cell)),
    list(item.actions).length || list(item.quiet).length ? h('div', { key: 'a', className: 'ui-item-actions' },
      slot(h, 'q', 'ui-item-quiet', item.quiet, 'span'),
      ...list(item.actions)) : null)
  return h('li', { key: item.id, className: 'ui-item', 'data-level': level || undefined, 'data-open': open ? '' : undefined },
    line,
    open ? h('ul', { key: 'kids', className: 'ui-item-kids', role: 'list' },
      item.children.map(kid => row(h, p, kid, level + 1)),
      item.more ? h('li', { key: ' more', className: 'ui-item ui-item-more' }, h('button', { type: 'button', tabIndex: 0, onClick: press(p.onMore, item.id) }, item.more)) : null) : null)
}

/** One row alone, for a part that keeps the rows that did not change: it passes them back as the `row` of an item. */
export const itemRow = (h, p, item) => row(h, p, item, 0)

function listView(p, h, self) {
  const columns = p.columns || [], headed = columns.some(column => column.label != null)
  // A row on its way keeps the room of the buttons at the end, where the rows have them or the host says they will.
  // Columns after the first have a fixed width, so every row lines up without a table.
  const style = {}
  columns.forEach((column, i) => { if (i && column.width) style['--ui-item-col-' + i] = typeof column.width === 'number' ? column.width + 'px' : column.width })
  return h('div', { ref: rootRef(p, self), id: p.id, className: cls('ui-items', p), 'data-kind': p.kind, 'data-size': p.size, 'data-pictures': p.pictures === 'square' ? 'square' : undefined, 'data-pick': p.onSelect ? '' : undefined, style },
    headed ? h('div', { key: 'head', className: 'ui-items-head' }, columns.map((column, i) =>
      h('div', { key: column.id, className: 'ui-items-col', 'data-column': i ? column.id : undefined },
        column.sortable && p.onSort
          ? h('button', { type: 'button', tabIndex: 0, ...headingHint(column.tooltip), 'aria-label': p.sort?.id === column.id ? (p.sortLabel || labels().sortedBy)(column.label, p.sort.order) : undefined, 'data-sorted': p.sort?.id === column.id ? p.sort.order : undefined, onClick: () => p.onSort(column.id) },
            column.label, p.sort?.id === column.id ? glyph(h, SORT[p.sort.order] || SORT.descending, 16) : null)
          : column.tooltip ? h('span', headingHint(column.tooltip), column.label) : column.label)),
      p.hasActions ? h('div', { key: ' a', className: 'ui-items-col ui-items-col-actions' }) : null) : null,
    h('ul', { key: 'list', className: 'ui-items-list', role: 'list', 'aria-label': p.label, 'aria-busy': p.loading ? 'true' : undefined },
      (many('itemList', p.items.length, 'virtualList'), p.items.map(item => item.row || row(h, p, item, 0))),
      // Rows on their way have no stand-in rows: the one waiting mark stands in the middle of the place they will take.
      // Rows that are already there stay, and the mark waits under them.
      p.loading ? h('li', { key: ' wait', className: 'ui-item ui-item-wait', 'aria-hidden': 'true', style: { '--ui-item-wait-rows': p.items.length ? 1 : p.loading === true ? 8 : p.loading } }, spin(h, 32)) : null),
    p.loading && p.loadingLabel ? h('span', { key: 'busy', className: 'ui-spoken', role: 'status' }, p.loadingLabel) : null)
}

export const pageDefinition = { view: pageView, defaults: { level: 1 } }
export const sectionDefinition = { view: sectionView, defaults: { level: 2 } }
export const listDefinition = { view: listView, defaults: { items: [], kind: 'files' } }
export const page = /* @__PURE__ */ dom(pageDefinition)
export const pageSection = /* @__PURE__ */ dom(sectionDefinition)
export const itemList = /* @__PURE__ */ dom(listDefinition)
