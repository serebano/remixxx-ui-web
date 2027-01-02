// Welcome: the first screen of an app, in two zones. A brand panel with a title, a line about it and numbered steps, and a
// narrow column for the step at hand. With it come the parts of such a step: a list of checks, cards to choose from and the
// main action. Four definitions on core.js. The rose accent is of this screen alone. Styles are in welcome.css.
import { dom } from './core.js'
import { held } from './held-key.js'
import { glyph } from './glyph.js'
import { definition as commandLine } from './command-line.js'
import { actionButton } from './action-bar.js'
import { actionData, cls, rootRef, spin, typedOf } from './spinner.js'

const list = content => content == null || content === false || content === '' ? [] : Array.isArray(content) ? content : [content]
const press = (item, done) => event => { if (!(event?.detail > 1)) done(typedOf(item)) }

// 64 curves on a box of 500 by 235, as a ribbon: each a little further than the one before, and a little stronger.
const RIBBON = Array.from({ length: 64 }, (_, n) => {
  const t = n / 63, r = value => Math.round(value * 10) / 10
  return ['M-20 ' + r(175 - 105 * t) + 'C115 ' + r(117 - 150 * t) + ' 224 ' + r(40 + 308 * t) + ' 358 ' + r(130 + 37 * t) + 'C492 ' + r(220 - 234 * t) + ' 492 ' + r(132 - 220 * t) + ' 563 ' + r(87 + 71 * t), r(0.34 + 0.39 * t)]
})

// With `fade` the lines go out towards the foot of the panel, gone under its notes: a mask inside the drawing, in its own units (the
// lowest 36 of 235 are empty, whole from 90 up), so lines that leave the box are not cut and the ground of the panel is not covered.
function ribbon(h, id, fade) {
  const lines = RIBBON.map(([d, opacity], n) => h('path', { key: n, d, stroke: 'url(#' + id + ')', strokeOpacity: String(opacity) }))
  return h('svg', { key: ' ribbon', className: 'ui-welcome-ribbon', viewBox: '0 0 500 235', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false', 'data-fade': fade ? '' : undefined },
    h('defs', null, h('linearGradient', { key: 'c', id, x1: '0', y1: '0', x2: '1', y2: '0' },
      h('stop', { offset: '0', stopColor: '#ff3661' }), h('stop', { offset: '.5', stopColor: '#ff5287' }), h('stop', { offset: '1', stopColor: '#800080' })),
    fade ? h('linearGradient', { key: 'f', id: id + '-fade', gradientUnits: 'userSpaceOnUse', x1: '0', y1: '145', x2: '0', y2: '199' },
      h('stop', { offset: '0', stopColor: '#fff' }), h('stop', { offset: '.6', stopColor: '#555' }), h('stop', { offset: '1', stopColor: '#000' })) : null,
    fade ? h('mask', { key: 'm', id: id + '-mask', maskUnits: 'userSpaceOnUse', x: '-100', y: '-300', width: '800', height: '900' },
      h('rect', { x: '-100', y: '-300', width: '800', height: '900', fill: 'url(#' + id + '-fade)' })) : null),
    h('g', { key: 'g', mask: fade ? 'url(#' + id + '-mask)' : undefined }, lines))
}

// The title, with the dot of one letter in rose: that letter is drawn without its dot, and a rose dot stands in its place.
function title(h, text, letter) {
  const lines = String(text).split('\n'), at = letter ? String(text).lastIndexOf(letter) : -1
  let seen = 0
  return lines.map((line, n) => {
    const from = seen
    seen += line.length + 1
    const i = at - from
    return h('span', { key: n, className: 'ui-welcome-line' }, i >= 0 && i < line.length
      ? [line.slice(0, i), h('span', { key: 'dot', className: 'ui-welcome-dotted' }, letter === 'i' ? 'ı' : letter), line.slice(i + 1)] : line)
  })
}

function layoutView(p, h, self) {
  const steps = p.steps || [], at = steps.findIndex(step => step.id === p.current), corner = p.corner, typed = corner && typedOf(corner), back = p.back
  const id = (self?.id || p.id || 'ui-welcome').replace(/[^\w-]/g, '') + '-ribbon'
  return h('div', { ref: rootRef(p, self), id: p.id, className: cls('ui-welcome', p), 'data-window-controls': p.windowControls ? '' : undefined, onKeyDown: held },
    h('aside', { key: 'b', className: 'ui-welcome-brand', 'aria-label': p.brand?.name },
      ribbon(h, id, list(p.footer).length > 0),
      h('div', { key: 'i', className: 'ui-welcome-brand-inner' },
        // The mark alone, large: the name is not written but stays said, as the name of the picture.
        // A mark is the address of a picture, or an element of the host, such as a mark that moves.
        p.brand?.form === 'mark' && p.brand.mark ? (typeof p.brand.mark === 'string'
          ? h('div', { key: 'm', className: 'ui-welcome-mark', 'data-form': 'mark' }, h('img', { src: p.brand.mark, alt: p.brand.name, draggable: 'false' }))
          : h('div', { key: 'm', className: 'ui-welcome-mark', 'data-form': 'mark', role: 'img', 'aria-label': p.brand.name }, h('span', { key: 'a', className: 'ui-welcome-mark-art' }, p.brand.mark)))
          : p.brand ? h('div', { key: 'm', className: 'ui-welcome-mark' }, !p.brand.mark ? null : typeof p.brand.mark === 'string' ? h('img', { src: p.brand.mark, alt: '', width: '34', height: '34' })
            : h('span', { key: 'a', className: 'ui-welcome-mark-art', 'aria-hidden': 'true' }, p.brand.mark), h('span', { key: 'n' }, p.brand.name)) : null,
        h('h1', { key: 't', className: 'ui-welcome-title', 'aria-label': String(p.title).replace(/\n/g, ' ') }, h('span', { 'aria-hidden': 'true' }, title(h, p.title, p.dot))),
        p.subtitle ? h('p', { key: 's', className: 'ui-welcome-subtitle' }, p.subtitle) : null,
        steps.length ? h('ol', { key: 'l', className: 'ui-welcome-steps', 'aria-label': p.stepsLabel || 'Steps' }, steps.map((step, i) => {
          const state = i === at ? 'current' : at >= 0 && i < at ? (p.skipped ? 'skipped' : 'done') : 'next'
          return h('li', { key: step.id, className: 'ui-welcome-step', 'data-state': state, 'aria-current': state === 'current' ? 'step' : undefined },
            h('span', { key: 'n', className: 'ui-welcome-step-mark', 'aria-hidden': 'true' }, state === 'done' ? glyph(h, 'check', 14) : state === 'skipped' ? glyph(h, 'minus', 14) : String(i + 1)),
            h('span', { key: 't', className: 'ui-welcome-step-label' }, step.label),
            state === 'done' || state === 'skipped' ? h('span', { key: 's', className: 'ui-spoken' }, ', ' + (state === 'done' ? p.doneLabel || 'done' : p.skippedLabel || 'left out')) : null)
        })) : null),
      list(p.footer).length ? h('div', { key: 'f', className: 'ui-welcome-foot' }, p.footer) : null),
    h('main', { key: 'm', className: 'ui-welcome-main' },
      h('div', { key: 'c', className: 'ui-welcome-corner' }, corner ? h('button', {
        type: 'button', className: 'ui-welcome-corner-button', 'data-tone': corner.tone, tabIndex: 0, 'aria-label': corner.name, ...(typed ? actionData(typed.action, typed.args) : null),
        onClick: press(corner, sent => sent ? corner.onPress?.(sent) : corner.onPress?.()),
      }, corner.tone ? h('span', { key: 'd', className: 'ui-welcome-corner-dot', 'aria-hidden': 'true' }) : null, corner.label, glyph(h, 'chevronRight', 12)) : null),
      h('div', { key: 'p', className: 'ui-welcome-column' },
        back ? h('button', { key: 'b', type: 'button', className: 'ui-welcome-back', tabIndex: 0, 'aria-disabled': back.disabled ? 'true' : undefined, ...(typedOf(back) ? actionData(typedOf(back).action, typedOf(back).args) : null),
          onClick: back.disabled ? undefined : press(back, sent => sent ? back.onPress?.(sent) : back.onPress?.()) }, glyph(h, 'chevronLeft', 14), back.label) : null,
        p.heading ? h('h2', { key: 'h', className: 'ui-welcome-heading' }, p.heading) : null,
        list(p.detail).length ? h('p', { key: 'd', className: 'ui-welcome-detail' }, p.detail) : null,
        p.content)))
}

const STATES = { ok: 'circleCheck', missing: 'minus', optional: 'minus', error: 'alert' }

function checksView(p, h, self) {
  const words = p.labels || {}
  return h('ul', { ref: rootRef(p, self), id: p.id, className: cls('ui-checks', p), 'aria-label': p.label },
    (p.items || []).map(item => h('li', { key: item.id, className: 'ui-check', 'data-state': item.state || 'missing' },
      h('div', { key: 'r', className: 'ui-check-row' },
        h('span', { key: 'm', className: 'ui-check-mark', 'aria-hidden': 'true' }, item.state === 'busy' ? spin(h, 14) : glyph(h, STATES[item.state] || 'minus', 14)),
        h('span', { key: 'n', className: 'ui-check-name' }, item.name),
        h('span', { key: 's', className: 'ui-spoken' }, ', ' + (words[item.state || 'missing'] || { ok: 'ready', missing: 'missing', optional: 'optional', busy: 'in progress', error: 'failed' }[item.state || 'missing'])),
        // While it works the row says its step in the place of the detail: 'Step 2 of 4 · Download…'.
        item.state === 'busy' && item.step || item.detail ? h('span', { key: 'd', className: 'ui-check-detail', role: item.state === 'busy' && item.step ? 'status' : undefined }, item.state === 'busy' && item.step || item.detail) : h('span', { key: 'd', className: 'ui-check-detail' }),
        item.pill ? h('span', { key: 'p', className: 'ui-check-pill', 'data-tone': item.pill.tone }, item.pill.text) : null,
        // Up to three actions at the end of the row, the first one the main one.
        (item.actions || []).slice(0, 3).map((a, n) => actionButton(h, { ...a, tone: a.tone || (n ? 'outline' : 'primary') }, (id, typed) => typed ? p.onAction?.(item.id, id, typed) : p.onAction?.(item.id, id), { size: 'small', key: ' a ' + a.id }))),
      item.command && p.command ? h('div', { key: 'c', className: 'ui-check-command' }, p.command(item)) : null,
      list(item.content).length ? h('div', { key: 'x', className: 'ui-check-content' }, item.content) : null)))
}

function choicesView(p, h, self) {
  const items = p.items || [], chosen = items.some(item => item.id === p.value) ? p.value : items[0]?.id
  const move = event => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    if (!step || !items.length) return
    event.preventDefault()
    const now = Math.max(0, items.findIndex(item => item.id === p.value)), next = items[(now + step + items.length) % items.length]
    p.onChange?.(next.id)
    // The focus follows the choice, as in a group of radio buttons.
    const box = event.currentTarget
    queueMicrotask(() => box.querySelector('[data-choice="' + next.id + '"]')?.focus({ preventScroll: true }))
  }
  return h('div', { ref: rootRef(p, self), id: p.id, className: cls('ui-choices', p), role: 'radiogroup', 'aria-label': p.label, onKeyDown: move },
    items.map(item => {
      const on = item.id === p.value, typed = typedOf(item)
      return h('button', {
        key: item.id, type: 'button', className: 'ui-choice', role: 'radio', 'aria-checked': on ? 'true' : 'false', 'data-choice': item.id, tabIndex: item.id === chosen ? 0 : -1,
        disabled: item.disabled === true, ...(typed ? actionData(typed.action, typed.args) : null), onClick: press(item, () => { if (!on) p.onChange?.(item.id) }),
      },
      item.glyph ? h('span', { key: 'g', className: 'ui-choice-sign', 'aria-hidden': 'true' }, glyph(h, item.glyph, 20)) : null,
      h('span', { key: 't', className: 'ui-choice-text' },
        h('span', { key: 't', className: 'ui-choice-title' }, item.title),
        item.detail ? h('span', { key: 'd', className: 'ui-choice-detail' }, item.detail) : null),
      h('span', { key: 'r', className: 'ui-choice-radio', 'aria-hidden': 'true' }))
    }))
}

function actionsView(p, h, self) {
  const a = p.primary, typed = a && typedOf(a), second = p.secondary, locked = a && (a.disabled || a.busy)
  return h('div', { ref: rootRef(p, self), id: p.id, className: cls('ui-welcome-actions', p) },
    a ? h('button', {
      key: 'p', type: 'button', className: 'ui-welcome-primary', tabIndex: 0, 'aria-disabled': locked ? 'true' : undefined, 'aria-busy': a.busy ? 'true' : undefined, ...(typed ? actionData(typed.action, typed.args) : null),
      onClick: event => { if (!locked && !(event?.detail > 1)) typed ? a.onPress?.(typed) : a.onPress?.() },
    },
      // The words keep their place when the work starts: the mark stands beside them without taking room, and the arrow keeps its room unseen.
      h('span', { key: 't', className: 'ui-welcome-primary-words' }, a.busy && p.showMark !== false ? spin(h, 14) : null, a.label),
      a.glyph === false ? null : h('span', { key: 'g', className: 'ui-welcome-primary-sign', 'aria-hidden': 'true', 'data-kept': a.busy ? '' : undefined }, glyph(h, a.glyph || 'arrowRight', 16))) : null,
    // Announced when it appears and when it changes.
    h('p', { key: 'e', className: 'ui-welcome-error', role: 'alert', hidden: !p.error }, p.error || null),
    second ? h('button', { key: 's', type: 'button', className: 'ui-welcome-secondary', tabIndex: 0, disabled: second.disabled === true,
      onClick: press(second, sent => sent ? second.onPress?.(sent) : second.onPress?.()), ...(typedOf(second) ? actionData(typedOf(second).action, typedOf(second).args) : null) }, second.label) : null)
}

export const layoutDefinition = { view: layoutView }
export const definition = layoutDefinition
export const checksDefinition = { view: checksView }
export const choicesDefinition = { view: choicesView }
export const actionsDefinition = { view: actionsView }
export const welcomeLayout = /* @__PURE__ */ dom(layoutDefinition)
const checks = /* @__PURE__ */ dom(checksDefinition)
const line = /* @__PURE__ */ dom(commandLine)
/** In the DOM form a command of a check is a commandLine of its own, copied through `onCopy` of the list. */
export function checkList(options) {
  // One element for each command, kept while its words stay: a list that is drawn again does not make them anew.
  const made = new Map
  const command = item => {
    const key = item.id + '\n' + item.command
    if (!made.has(key)) made.set(key, line({ label: item.commandLabel || item.name, text: item.command, source: item.id, copyName: item.copyName, onCopy: (text, source) => now.onCopy?.(text, source) }))
    return made.get(key)
  }
  let now = options
  const el = checks({ ...options, command: options.command || command }), update = el.update
  el.update = next => { now = { ...now, ...next }; update(next) }
  return el
}
export const choiceCards = /* @__PURE__ */ dom(choicesDefinition)
export const welcomeActions = /* @__PURE__ */ dom(actionsDefinition)
