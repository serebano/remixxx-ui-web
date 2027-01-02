// Page numbers between a button for the previous and one for the next page. One definition on core.js: pagination() of
// surfaces.js and Pagination of react.js. Styles are in surfaces.css. Not an entry of the package.
import { dom } from './core.js'
import { glyph } from './glyph.js'
import { labelsFor } from './labels.js'

const PLACES = 7
// What stands in the places. Up to seven pages have a button each. With more of them all seven places are always taken: the first page, the
// last and the three around this one, or five in a row at an end. A string stands for the dots, which never hide a single page.
function pagesFor(page, total) {
  const run = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  if (total <= PLACES) return run(1, total)
  if (page < 5) return [...run(1, 5), 'after', total]
  if (page > total - 4) return [1, 'before', ...run(total - 4, total)]
  return [1, 'before', page - 1, page, page + 1, 'after', total]
}
// What has the focus. In a shadow root the document knows only its host.
const activeIn = root => root.getRootNode().activeElement ?? root.ownerDocument.activeElement
const whole = value => Number.isInteger(value) && value > 0

function make(self) {
  // `seen` and `count`: the page and the total the host gave last. A press goes ahead of the host and stays until the host
  // gives another page or another total: the page beside a new total belongs to it. Without a page from the host the part keeps its own.
  let shown = 1, seen, count, focused = false, moves = false
  const e = {
    now({ page: given, total }) {
      // A total that is not known yet: only the page counts, and the host says whether one follows.
      if (total == null) {
        if (given !== undefined && !whole(given)) throw new RangeError('Page must be a positive integer')
        if (given !== undefined && (given !== seen || count != null)) shown = given
        seen = given
        count = null
        return shown
      }
      if (!whole(total) || (given !== undefined && (!whole(given) || (given !== seen && given > total)))) {
        throw new RangeError('Page and total must be positive integers with page no greater than total')
      }
      if (given !== undefined && (given !== seen || total !== count)) shown = given
      seen = given
      count = total
      shown = Math.min(shown, total)
      // Fewer pages than the one shown: the last one is the page from now on.
      if (self.dom && given > shown) e.take(shown)
      return shown
    },
    // The page is an option of the plain form as well: update({ page }) must be compared with the one on screen.
    take(page) { self.props = { ...self.props, page: seen = page } },
    // Before a view: a button with the focus may leave with it or be disabled by it.
    watch() { focused = !!self.el?.contains(activeIn(self.el)) },
    go(next, focus) {
      const total = self.props.total
      if (next === shown || next < 1 || (total == null ? next > shown + (self.props.hasNext ? 1 : 0) : next > total)) return
      shown = next
      moves = focus
      if (self.dom) e.take(next)
      self.render()
      self.flush()
      self.props.onChange?.(next)
    },
    key(event) {
      const ahead = getComputedStyle(self.el).direction === 'rtl' ? -1 : 1
      const next = { Home: 1, End: self.props.total ?? undefined, ArrowLeft: shown - ahead, ArrowRight: shown + ahead }[event.key]
      if (next === undefined) return
      event.preventDefault()
      e.go(next, true)
    },
    commit() {
      const root = self.el, active = activeIn(root)
      // A host can move the focus in the same commit, with autoFocus or a layout effect: there it stays.
      const free = !active || active === root.ownerDocument.body, lost = focused && (free || (root.contains(active) && active.disabled))
      if (lost || (moves && (free || root.contains(active)))) root.querySelector('[aria-current]')?.focus({ preventScroll: true })
      // The compact form shows no button for this page: there the other arrow takes the focus.
      if (lost && (!root.contains(activeIn(root)) || activeIn(root).disabled)) root.querySelector('.rs-icon:enabled')?.focus({ preventScroll: true })
      focused = moves = false
    },
  }
  return e
}

function view(p, h, self) {
  const e = self.e, total = p.total, page = e.now(p), words = labelsFor(p.labels)
  e.watch()
  const step = (key, name, icon, next) => h('button', {
    key, type: 'button', className: 'rs-btn rs-icon', 'aria-label': name, disabled: next < 1 || (total == null ? next > page && !p.hasNext : next > total), onClick: () => e.go(next),
  }, glyph(h, icon, 16))
  // Without a total: the two arrows and the page in words between them. The numbers come when the total is known.
  if (total == null) return h('div', { ref: self.root, className: 'rs-root rs-pagination', 'data-component': 'Pagination', 'data-total': 'unknown', role: 'navigation', 'aria-label': p.label, onKeyDown: e.key },
    step('previous', words.previousPage, 'chevronLeft', page - 1),
    h('span', { key: 'short', className: 'rs-page-now', role: 'status' }, words.page(page)),
    step('next', words.nextPage, 'chevronRight', page + 1))
  // Without a word from the host the numbers and the words are both here, and the room decides which of them is shown. Three pages always fit.
  const numbers = p.compact !== true, short = p.compact ?? total > 3, digits = String(total).length
  return h('div', { ref: self.root, className: 'rs-root rs-pagination', 'data-component': 'Pagination', role: 'navigation', 'aria-label': p.label, onKeyDown: e.key },
    step('previous', words.previousPage, 'chevronLeft', page - 1),
    // Room for the widest row there will ever be, so that the next button stays under the pointer.
    numbers ? h('div', {
      key: 'pages', className: 'rs-pages', 'data-digits': digits > 4 ? '6' : digits > 2 ? '4' : undefined,
      style: total > 3 ? { '--rs-slots': String(Math.min(total, PLACES)), '--rs-digits': String(digits) } : undefined,
    }, pagesFor(page, total).map(i => typeof i === 'string'
      ? h('span', { key: i, className: 'rs-gap', 'aria-hidden': 'true' }, '…')
      : h('button', { key: i, type: 'button', className: 'rs-btn', 'aria-label': words.pageOf(i, total), 'aria-current': i === page ? 'page' : undefined, onClick: () => e.go(i, true) }, String(i)))) : null,
    short ? h('span', { key: 'short', className: 'rs-page-now', role: 'status' }, words.pageOf(page, total)) : null,
    step('next', words.nextPage, 'chevronRight', page + 1))
}

export const definition = { view, make, defaults: { label: 'Pages' } }
export const pagination = /* @__PURE__ */ dom(definition)
