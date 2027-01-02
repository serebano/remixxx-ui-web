import { text } from './agent-labels.js'
// Both forms share the composer markup, the fitting engine and the controlled source snapshot.
import { composerFrame } from './grow.js'
import { dom } from './core.js'
import { glyph } from './glyph.js'
import { cls, rootRef } from './spinner.js'
import { overlays } from './agent-overlays.js'
import { actionFor, effortOf, iconFor, pending, permissions, selection, states } from './agent-choices.js'
import { contextReading, level, costText, destination, factView, fullName, isAgent, kindOf, meterView, meterTrack, modelOf, ringIcon, usage, usageView } from './agent-usage.js'

const button = { type: 'button', tabIndex: 0, 'data-tone': 'ghost', 'data-component': 'Button' }
function trigger(self, key, label, leave, popup = 'menu') {
  const open = event => self.e.open(event.currentTarget, key)
  return { ...button, key, className: 'r-button ui-agent-fact', 'aria-label': label, 'aria-haspopup': popup,
    'aria-expanded': 'false', 'data-fact': key, 'data-leave': leave, onClick: open,
    onKeyDown(event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        if (!event.repeat) open(event)
      }
    } }
}

function sourceView(p, h, self) {
  const { chosen, explanation } = selection(p)
  const preset = chosen && kindOf(chosen) === 'auto' && p.autoPresets?.items.find(x => x.id === p.autoPresets.selected)
  const suffix = preset ? ' · ' + preset.label : ''
  const name = chosen ? fullName(chosen) + suffix : text(p, 'chooseSource')
  return h('div', { ref: self.root, id: p.id, className: cls('ui-agent-source', p), 'data-fit-row': '' },
    h('button', { ...trigger(self, 'source', text(p, 'sourceValue', name + (explanation ? ' · ' + explanation : ''))), className: 'r-button' },
      chosen && glyph(h, iconFor(p, chosen), 16),
      h('span', null, chosen?.name ? chosen.name + suffix : name,
        chosen && destination(chosen) && h('span', { 'data-leave': 8, 'data-maker': isAgent(chosen) ? '' : undefined }, destination(chosen)),
        explanation && h('span', { 'data-leave': 4 }, ' · ' + explanation)),
      glyph(h, 'chevronDown', 16)))
}

function ring(p, h, self) {
  const r = usage(p.source, p)
  return h('button', { ...trigger(self, 'usage', text(p, 'showUsage', r.label), undefined, 'dialog'),
    'data-summary': r.tip, 'data-level': r.level || undefined },
    // The name of the limit leaves last, before the model would be cut.
    p.inline && r.title ? h('span', null, h('span', { 'data-leave': 9 }, r.title + ' '), text(p, 'percent', r.value),
      r.warning && h('span', { 'data-leave': 8 }, ' · ' + r.warning)) :
    h('span', { 'data-leave': r.level ? undefined : 7 },
      r.title && h('span', { 'data-leave': r.level ? 9 : undefined }, r.title + ' '), r.words), ringIcon(h, r))
}

function contextFact(s, p, h, self) {
  // Always the same button, with or without a reading and with or without sizes to choose: the word, the bar, the percent
  // and the arrow. The percent has a room of its own, so a reading that comes late moves nothing; the word leaves first.
  const { tip, words, value } = contextReading(s, p)
  return h('button', { ...trigger(self, 'context', tip), 'data-summary': tip, 'data-level': level(value) || undefined },
    h('span', { 'data-leave': 5 }, text(p, 'context')),
    meterTrack(h, value ?? 0, { 'aria-hidden': 'true', 'data-empty': value == null ? '' : undefined }),
    h('span', { className: 'ui-agent-percent' }, words),
    glyph(h, 'chevronDown', 16))
}

function ringView(p, h, self) {
  return h('div', { ref: self.root, id: p.id, className: cls('ui-agent-facts', p), 'data-fit-row': '' }, ring(p, h, self))
}

function extras(s, p) {
  const facts = [], r = s.run, cost = costText(s.spend, p), reset = s.state === 'limit' && usage(s, p).reset
  if (reset || s.plan) facts.push(['plan', reset ? text(p, 'resets', reset) : text(p, 'planValue', s.plan)])
  if (r?.speed != null) facts.push(['speed', text(p, 'tokensPerSecond', r.speed)])
  if (r?.loaded === false) facts.push(['memory', text(p, 'notLoaded')])
  else if (r?.memory_used != null) facts.push(['memory', text(p, 'memoryValue', r.memory_used)])
  if (r?.busy != null && r.places != null) facts.push(['load', text(p, 'busyPlaces', r.busy, r.places)])
  if (r?.waiting != null) facts.push(['queue', text(p, 'waiting', r.waiting)])
  if (cost) facts.push(['cost', text(p, 'thisChat', cost)])
  return facts
}

function factsView(p, h, self) {
  const s = selection(p).effective
  const wrap = (...children) => h('div', { ref: self.root, id: p.id, className: cls('ui-agent-facts', p),
    'data-fit-row': '', role: 'group', 'aria-label': text(p, 'aboutTheModel'), 'aria-description': p.next ? text(p, pending) : undefined }, ...children)
  if (s && kindOf(s) === 'auto') return wrap(h('span', null, text(p, 'autoChoosesWhenYouSend')))
  if (!s || !['ready', 'limit'].includes(s.state)) {
    const action = s && actionFor(p, s)
    return wrap(h('span', { role: 'status', title: s?.message, 'aria-description': s?.message }, glyph(h, 'alert', 16), text(p, states[s?.state] || states.unknown)),
      action && h('button', { ...button, className: 'r-button ui-agent-fact', onClick: event => {
        self.e.replacing(event.currentTarget)
        action.run(s.id)
      } }, action.label))
  }
  const m = modelOf(s), model = m?.name || s.model || text(p, 'model'), effort = effortOf(s)
  const perm = text(p, permissions[s.permissions?.value]?.[0])
  const info = (key, label, leave) => h('button', trigger(self, key, label, leave, 'dialog'), label)
  const down = () => glyph(h, 'chevronDown', 16)
  return wrap(
    h('button', trigger(self, 'model', text(p, 'modelValue', model)), h('b', null, model), down()),
    m?.efforts?.length ? h('button', trigger(self, 'effort', text(p, 'effortValue', effort?.name || text(p, 'notReported')), 6), effort?.name || text(p, 'effort'), down()) : null,
    contextFact(s, p, h, self),
    s.permissions && h('button', trigger(self, 'permissions', text(p, 'permissionsValue', perm || text(p, 'notReported')), 3), perm || text(p, 'permissions')),
    info('abilities', text(p, 'abilities'), 2),
    ...extras(s, p).map(([key, label]) => info(key, label, 1)),
    p.next && h('span', { role: 'status', 'data-leave': 7 }, text(p, pending)),
    !['mac', 'hub'].includes(kindOf(s)) && ring({ source: s, labels: p.labels, inline: true }, h, self))
}

function chipView(p, h, self) {
  function remove(event) {
    if (event.detail > 1 || event.repeat) return
    self?.e?.removing(event.currentTarget)
    p.onRemove?.()
  }
  return h('span', { ref: rootRef(p, self), id: p.id, className: cls('ui-agent-chip', p) },
    glyph(h, p.kind === 'image' ? 'image' : 'file', 16),
    h('span', null, p.name, p.warning && h('span', { role: 'status' }, ' · ' + p.warning)),
    p.onRemove && h('button', { ...button, className: 'r-button r-only', 'aria-label': text(p, 'remove', p.name), 'data-remove': '',
      onClick: remove, onKeyDown(event) {
        if (event.key === 'Backspace' || event.key === 'Delete') { event.preventDefault(); remove(event) }
      } }, glyph(h, 'close', 16)))
}

function composerView(p, h, self) {
  const { chosen, effective } = selection(p), model = effective && modelOf(effective)
  const rows = p.attachments || [], stop = !!p.onStop, ready = p.canSend !== false && (!!p.value.trim() || !!rows.length)
  const disabled = !stop && !ready
  const reasonKey = p.canSend === false ? 'sendingIsUnavailable' : 'emptyDraft'
  const reason = disabled ? p.sendDisabledReason?.trim() || text(p, reasonKey)?.trim() || text(null, reasonKey) : undefined
  const child = { root: undefined, e: self.e }
  const options = { ...p, id: undefined, className: undefined }
  const make = (tag, className, ...children) => h(tag, tag === 'form' ? {
    className, 'data-component': 'Composer',
    onSubmit(event) { event.preventDefault(); send() },
  } : { className }, ...children)
  function send() {
    if (!stop && ready) p.onSend(p.value.trim())
  }
  function key(event) {
    if ((event.nativeEvent || event).isComposing || event.keyCode === 229 || event.defaultPrevented) return
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (!event.repeat) send()
    }
    if (event.key === 'Backspace' && !p.value && rows.length && p.onRemove && !event.repeat && !event.metaKey && !event.altKey && !event.ctrlKey) {
      event.preventDefault()
      event.currentTarget.form.querySelectorAll('[data-remove]')[rows.length - 1].focus()
    }
  }
  return h('div', { ref: self.root, id: p.id, className: cls('ui-agent-field', p), 'data-component': 'AgentComposer' },
    composerFrame(make,
      h('div', { className: 'ui-agent-attachments' }, rows.map(a => {
        const can = model?.abilities?.[a.kind === 'image' ? 'pictures' : 'files']
        const warning = a.warning ?? (can === false ? text(p, 'notReadBy', model.name) : can == null ? text(p, 'readingNotReported') : null)
        return h('span', { key: a.id }, chipView({ ...a, labels: p.labels, id: undefined, warning, onRemove: p.onRemove && (() => p.onRemove(a.id)) }, h, child))
      })),
      h('textarea', { rows: 1, tabIndex: 0, value: p.value, 'aria-label': p.label || text(p, 'message'),
        placeholder: p.placeholder || (chosen && isAgent(chosen) ? text(p, 'messageValue', chosen.name) : text(p, 'messageYourModel')),
        onChange: event => p.onInput(event.currentTarget.value), onKeyDown: key }),
      p.onAdd && h('button', { ...trigger(self, 'add', text(p, 'addFilesOrPictures')), className: 'r-button r-only' }, glyph(h, 'plus', 16)),
      sourceView(options, h, child),
      h('button', { ...button, className: 'r-button r-only', 'data-tone': 'solid', 'aria-label': stop ? text(p, 'stop') : text(p, 'send'),
        'aria-disabled': disabled ? 'true' : undefined, 'aria-description': reason, 'data-send-reason': reason,
        onClick: event => {
          if (disabled || event.detail > 1) return
          event.currentTarget.form.querySelector('textarea').focus()
          if (stop) p.onStop()
          else send()
        } }, glyph(h, stop ? 'stop' : 'arrowUp', 16))),
    factsView(options, h, child))
}

export const sourceDefinition = { view: sourceView, make: overlays }
export const factsDefinition = { view: factsView, make: overlays }
export const ringDefinition = { view: ringView, make: overlays }
export const panelDefinition = { view: usageView }
export const meterDefinition = { view: meterView }
export const factDefinition = { view: factView }
export const chipDefinition = { view: chipView }
export const definition = { view: composerView, make: overlays }

export const sourceButton = /* @__PURE__ */ dom(sourceDefinition)
export const factsLine = /* @__PURE__ */ dom(factsDefinition)
export const usageRing = /* @__PURE__ */ dom(ringDefinition)
export const usagePanel = /* @__PURE__ */ dom(panelDefinition)
export const meterRow = /* @__PURE__ */ dom(meterDefinition)
export const factRow = /* @__PURE__ */ dom(factDefinition)
export const attachmentChip = /* @__PURE__ */ dom(chipDefinition)
export const agentComposer = /* @__PURE__ */ dom(definition)
