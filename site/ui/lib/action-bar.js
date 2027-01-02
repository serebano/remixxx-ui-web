// Action bar, and the one view of a button that status block, progress, log block and fact list share.
// One definition on core.js. Styles are in action-bar.css, the buttons are the library's (r-button, ui.css).
import { held } from './held-key.js'
import { dom } from './core.js'
import { glyph } from './glyph.js'
import { actionData, cls, spin, typedOf } from './spinner.js'

export { typedOf }

/**
 * A button from an ActionButton. `press(id)` runs for a press on a button that is not locked, and
 * `press(id, { action, args })` for one that names a typed action. The second click of a double click is
 * not a press, as in the wizard.
 * `more`: { size, tone, describedBy, key } for the part that draws it.
 */
export function actionButton(h, a, press, more) {
  const locked = a.disabled || a.busy, typed = typedOf(a)
  return h('button', {
    key: more?.key ?? a.id, type: 'button', className: 'r-button ui-action', 'data-tone': more?.tone || a.tone || 'outline', 'data-size': more?.size, ...actionData(typed ? typed.action : a.id, a.args),
    tabIndex: 0, hidden: a.hidden || undefined, 'aria-label': a.name, 'aria-disabled': locked ? 'true' : undefined, 'data-busy': a.busy ? a.glyph ? '' : 'over' : undefined, 'aria-busy': a.busy ? 'true' : undefined,
    'aria-describedby': locked ? more?.describedBy : undefined, onClick: event => { if (!locked && !(event?.detail > 1)) typed ? press?.(a.id, typed) : press?.(a.id) },
    // A button keeps its width while it works: the mark takes the place of the picture, or stands over the words, which keep their room unseen.
  }, a.busy ? spin(h, a.glyph ? 16 : 14) : a.glyph ? glyph(h, a.glyph, 16) : null, a.busy && !a.glyph ? h('span', { key: 'w', className: 'ui-actions-words' }, a.label) : a.label, a.shortcut ? h('kbd', { key: 'k', className: 'rd-key', dir: 'ltr', 'aria-hidden': 'true' }, a.shortcut) : null)
}

export { held }

/** The view alone, for a part that holds an action bar in its own markup, as the wizard does. `self` needs `id`. `describedBy` is the ID of a text elsewhere that says why buttons are locked when there is no `reason`. With another `key` the row is a new one. */
export function view(p, h, self) {
  const why = self.id + '-why', reason = p.reason || ''
  let main = false
  const draw = (a, end) => actionButton(h, a, p.onAction, {
    tone: a.tone !== 'primary' ? a.tone : main ? 'outline' : (main = true, 'primary'), size: p.size, describedBy: !end ? undefined : reason ? why : p.describedBy,
  })
  return h('div', {
    key: self.key, ref: self.root, id: p.id, className: cls('ui-actions', p), role: 'group', 'aria-label': p.label, 'data-pinned': p.pinned ? '' : undefined, onKeyDown: held,
  },
    (p.start || []).map(a => draw(a, false)),
    h('div', { key: ' end', className: 'ui-actions-end' },
      h('p', { key: ' why', id: why, className: 'ui-actions-reason', role: 'status' }, reason || null),
      (p.end || []).map(a => draw(a, true))))
}

export const definition = { view, make: () => ({}), defaults: { pinned: true } }
export const actionBar = /* @__PURE__ */ dom(definition)
