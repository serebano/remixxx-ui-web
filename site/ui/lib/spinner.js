// The busy mark: Mark at work. `spin` is the mark alone, for parts that have their own text beside it. `spinner` adds the name.
import { dom } from './core.js'
import { drawing, settle, waiting } from './mark.js'

/** The ref of a view without an engine: React passes it as a prop, the DOM form has none. */
export const rootRef = (p, self) => self ? self.root : p.ref
export const cls = (name, p) => p.className ? name + ' ' + p.className : name
/** The mark of the library at work: the one waiting mark of every part. Without script it is the still x. */
export const spin = (h, size = 16) => h('span', { key: ' spin', className: 'ui-spin ui-mark', 'aria-hidden': 'true', ref: waiting }, ...drawing(h, size, 'ui-ring'))

/** The edge of the waiting mark of a page or an area. */
const AREA = 32

function view(p, h, self) {
  // The sign of a page or an area stands alone in its middle, 32 px unless a size is given. Beside words it is 16.
  // Decorative: beside words that already say what goes on, it is not announced and has no name. Otherwise it is a status,
  // or what `role` says: 'img' is named and not announced when it appears, 'none' leaves the words to the region around it.
  const role = p.decorative ? undefined : p.role === 'none' ? undefined : p.role || 'status'
  return h('span', { ref: rootRef(p, self), id: p.id, className: cls('ui-spinner', p), role, 'aria-hidden': p.decorative ? 'true' : undefined,
    'aria-label': role === 'img' ? p.label : undefined, 'data-area': p.area ? '' : undefined },
    spin(h, p.size || (p.area ? AREA : 16)),
    p.decorative || p.label == null || role === 'img' && !p.showLabel ? null : h('span', { className: p.showLabel ? 'ui-spinner-label' : 'ui-spinner-label ui-spoken', 'aria-hidden': role === 'img' ? 'true' : undefined }, p.label))
}

// A spinner that stays when the work ends gathers its rays into the one x.
const make = self => ({ commit() { settle(self.el?.firstElementChild, self.props.state === 'done' ? 'done' : 'working') } })

export const definition = { view, make, defaults: { showLabel: false, state: 'working', area: false } }
export const spinner = /* @__PURE__ */ dom(definition)

/** What a button or a Stop says about its typed action: the attributes for a host or a test that looks at the element. */
export const actionData = (action, args) => {
  let json
  try { if (args) json = JSON.stringify(args) } catch (error) { throw new TypeError('The args of the action "' + action + '" must be plain JSON: ' + error.message) }
  return { 'data-action': action, 'data-args': json }
}
/** What a press on something with a typed action hands to the callback, after its own arguments. Null without one. */
export const typedOf = a => a.action || a.args ? { action: a.action || a.id, args: a.args } : null
