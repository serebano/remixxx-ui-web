import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tinyDom } from './ui-checks/tiny-dom.mjs'
import { sampleSources } from './ui/agent-field-example.js'
import { agentComposer, attachmentChip, factsLine, factRow, meterRow, sourceButton, usagePanel, usageRing } from './ui/lib/agent-field.js'
import { choices, selection } from './ui/lib/agent-choices.js'
import { compact, usage } from './ui/lib/agent-usage.js'
import { fit } from './ui/lib/agent-overlays.js'
import { view as menuView } from './ui/lib/menu.js'
import { h } from './ui/lib/core.js'

const sources = () => sampleSources().map(s => s.id === 'atlas' ? { ...s, id: 'codex', name: 'Codex', provider: 'OpenAI' }
  : s.id === 'studio' ? { ...s, id: 'claude', name: 'Claude Code', provider: 'Anthropic' } : s)
const options = () => ({ sources: sources(), chosen: 'codex', value: '', onInput() {}, onSend() {}, onAdd() {}, onChange() {} })
const fact = (el, key) => el.querySelector('[data-fact="' + key + '"]')
const children = el => el.children.flatMap(child => [child, ...children(child)])
const key = (el, name, attrs = {}) => el.dispatchEvent({ type: 'keydown', currentTarget: el, key: name, preventDefault() {}, ...attrs })

// Only the selectors used by the field. Layout comes from the explicit width fixtures below.
function mount() {
  const t = tinyDom()
  globalThis.document = t.document
  const proto = Object.getPrototypeOf(document.body)
  proto.querySelectorAll = function (selector) {
    const names = { '[data-fit-row]': 'data-fit-row', '[data-leave]': 'data-leave', '[data-remove]': 'data-remove' }
    if (selector === 'button[data-fact][hidden]') return children(this).filter(x => x.hidden && x.hasAttribute('data-fact'))
    assert.ok(names[selector], selector)
    return children(this).filter(x => x.hasAttribute(names[selector]))
  }
  const query = proto.querySelector
  proto.querySelector = function (selector) {
    if (selector === '[data-send-reason]') return children(this).find(x => x.hasAttribute('data-send-reason')) || null
    return selector === 'textarea' ? children(this).find(x => x.localName === selector) : query.call(this, selector)
  }
  return t
}

test('one shared reading gives the source, individual facts and ordered groups, without changing the host', async () => {
  const t = mount(), p = options(), copy = structuredClone(p.sources)
  const el = agentComposer(p)
  document.body.append(el)
  assert.equal(t.observers.size, 1)
  assert.equal(fact(el, 'source').textContent, 'Codex (OpenAI)')
  assert.equal(fact(el, 'usage').textContent, 'Week 41 %')
  assert.deepEqual(children(el).map(x => x.dataset.fact).filter(Boolean),
    ['add', 'source', 'model', 'effort', 'context', 'permissions', 'abilities', 'plan', 'usage'])
  const groups = choices(p, 'source').items
  assert.deepEqual(groups.map(g => g.label), [undefined, 'This Mac', 'Hub', 'API connections', 'Agents on this Mac'])
  assert.deepEqual(groups.at(-1).items.map(x => x.label), ['Codex (OpenAI)', 'Claude Code (Anthropic)'])
  assert.deepEqual(groups.at(-1).items.map(x => x.glyph), ['hexagonDot', 'diamondDot'])
  const generic = { ...p, sources: p.sources.map(s => ({ ...s, glyph: undefined })) }
  assert.deepEqual(choices(generic, 'source').items.at(-1).items.map(x => x.glyph), ['box', 'box'])
  assert.equal(groups.at(-1).items[0].trailing.label, 'Model and effort of Codex')
  const field = el.querySelector('textarea')
  el.update({ chosen: 'mac' })
  await t.tick()
  assert.equal(field, el.querySelector('textarea'))
  assert.equal(fact(el, 'effort'), null)
  assert.equal(fact(el, 'speed').textContent, '42 tokens/s')
  assert.equal(fact(el, 'memory').textContent, '18.2 GB')
  assert.equal(fact(el, 'usage'), null)
  assert.equal(fact(el, 'context').localName, 'button')
  assert.equal(fact(el, 'context').getAttribute('aria-haspopup'), 'menu')
  assert.equal(fact(el, 'context').dataset.summary, 'Context · 11 % · 14,200 of 131,072 tokens')
  assert.deepEqual(p.sources, copy)
  el.dispose()
  assert.equal(t.observers.size, 0)
})

test('source, model, effort, permission and add callbacks emit only host changes', () => {
  const log = [], p = { ...options(), onChange: delta => log.push(delta), onAdd: kind => log.push(kind) }
  const source = choices(p, 'source')
  source.actions.get(source.items[1].items[1].id)()
  const model = choices(p, 'model')
  assert.match(model.items[0].items[0].hint, /astra-01/)
  assert.ok(!model.actions.has('astra'))
  model.actions.get('mini')()
  choices(p, 'effort').actions.get('high')()
  choices(p, 'permissions').actions.get('project')()
  choices(p, 'add').actions.get('image')()
  assert.deepEqual(log, [{ source: 'mac', model: 'small' }, { model: 'mini' }, { effort: 'high' }, { permissions: 'project' }, 'image'])
  assert.equal(selection(p).effective.model, 'astra')
})

test('all unavailable states explain the source and never offer selection', () => {
  mount()
  const log = [], p = { ...options(), onAction: (...args) => log.push(args) }
  for (const state of ['signed_out', 'missing', 'too_old', 'limit', 'offline', 'off', 'unknown']) {
    p.sources[1].state = state
    const menu = choices(p, 'source'), item = menu.items[4].items[0]
    assert.equal(item.disabled, true)
    assert.ok(item.detail)
    assert.equal(menu.actions.has(item.id), false)
    if (item.trailing) menu.actions.get(item.trailing.id)()
    const line = factsLine(p)
    assert.equal(!!fact(line, 'model'), state === 'limit')
    line.dispose()
  }
  assert.deepEqual(log, [['sign_in', 'codex'], ['setup', 'codex'], ['setup', 'codex']])
})

test('Auto previews and committed choices are supplied by the host. A queued change keeps the running reading', () => {
  mount()
  const p = { ...options(), chosen: 'auto' }
  const answering = { source: 'codex', model: 'astra', effort: 'medium' }
  assert.equal(factsLine(p).textContent, 'Auto chooses when you send')
  for (const mode of ['would', 'chose']) {
    const b = sourceButton({ ...p, auto: { ...answering, mode } })
    assert.equal(b.textContent, 'Auto · ' + (mode === 'would' ? 'would choose' : 'chose') + ' Codex (OpenAI)')
    b.dispose()
  }
  const next = { source: 'claude', model: 'opus', effort: 'max' }
  const queued = { ...p, chosen: 'codex', answering: Object.freeze(answering), next }
  const field = agentComposer(queued)
  assert.equal(fact(field, 'source').textContent, 'Claude Code (Anthropic)')
  assert.equal(fact(field, 'model').textContent, 'Opus 5.6')
  assert.equal(fact(field, 'effort').textContent, 'Max')
  assert.match(field.textContent, /Counts from the next message/)
  for (const key of ['source', 'model', 'effort', 'permissions', 'add'])
    assert.equal(choices(queued, key).items.at(-1).label, 'Counts from the next message')
  assert.equal(answering.model, 'astra')
})

test('levels, marks and accessible meter values use reported data, including zero and overage', () => {
  mount()
  for (const [value, label] of [[0, ''], [79.9, ''], [80, 'near limit'], [94.9, 'near limit'], [95, 'almost used'], [100, 'limit reached'], [102, 'limit reached']]) {
    const s = { ...sources()[2], limits: [{ id: 'one', name: 'Window', used_percent: value }, { id: 'two', name: 'Other', used_percent: 0 }] }
    const ring = fact(usageRing({ source: s }), 'usage'), row = meterRow({ label: 'Window', value })
    assert.equal(ring.getAttribute('data-level'), label || null)
    assert.ok(ring.getAttribute('aria-label').includes(value + ' %' + (label ? ' · ' + label : '')))
    assert.equal(row.querySelector('[role="meter"]').getAttribute('aria-valuenow'), String(Math.min(100, value)))
    assert.ok(row.textContent.includes(label))
    assert.equal(usage(s).title, 'Window')
  }
  const api = sources()[5]
  api.limits.push({ id: 'account', name: 'Account', used_percent: 76 })
  assert.equal(usage(api).title, 'Your limit')
  assert.equal(usagePanel({ source: api }).outerHTML.match(/role="meter"/g).length, 3)
  assert.equal(usagePanel({ source: sources()[1] }).outerHTML.match(/role="meter"/g).length, 2)
  assert.match(usagePanel({ source: sources()[2] }).textContent, /Not reported by Claude Code/)
  assert.equal(factRow({ label: 'Balance', value: 0 }).textContent, 'Balance0')
  assert.equal(meterRow({ label: 'Balance', by: 'the service', value: null }).textContent, 'BalanceNot reported by the service')
  const unknown = { id: 'codex', name: 'Codex', state: 'ready', context: { used: null, size: 100 }, limits: [{ id: 'week', name: 'Week', used_percent: null }] }
  assert.doesNotMatch(usagePanel({ source: unknown }).outerHTML, /role="meter"|0 %/)
  assert.equal(usageRing({ source: unknown }).textContent, 'Not reported by Codex')
})

test('attachment warnings distinguish unsupported from unknown. Send, composition and removal stay controlled', async () => {
  const t = mount(), log = []
  const el = agentComposer({ ...options(), chosen: 'mac', attachments: [{ id: 'a', name: '<picture>', kind: 'image' }],
    onSend: text => log.push(text), onRemove: id => log.push(id) })
  const area = el.querySelector('textarea')
  area.form = el.firstChild
  assert.match(el.outerHTML, /&lt;picture&gt;.*not read by Qwen4 27B/)
  key(area, 'Enter', { isComposing: true })
  key(area, 'Enter', { shiftKey: true })
  key(area, 'Enter')
  key(area, 'Backspace')
  assert.equal(document.activeElement.getAttribute('aria-label'), 'Remove <picture>')
  key(document.activeElement, 'Delete')
  el.update({ chosen: 'claude', onStop: () => log.push('stop') })
  await t.tick()
  assert.match(el.textContent, /reading not reported/)
  key(area, 'Enter')
  el.update({ attachments: [] })
  await t.tick()
  assert.equal(document.activeElement, area)
  const single = attachmentChip({ name: 'note', kind: 'file', onRemove: () => log.push('note') })
  key(single.lastChild, 'Backspace')
  assert.deepEqual(log, ['', 'a', 'note'])
})

test('fractional widths drop whole facts in order, restore on resize and keep warning words', () => {
  const t = mount(), el = factsLine(options())
  document.body.append(el)
  globalThis.getComputedStyle = () => ({ columnGap: '4px' })
  const [model, effort, context, perm, abilities, plan, ring] = el.children
  for (const x of el.children) x.rect = { width: 40.25 }
  const percentage = context.children.find(child => child.getAttribute('class') === 'ui-agent-percent')
  context.getBoundingClientRect = () => ({ width: percentage.hidden ? 16 : 40.25 })
  ring.getBoundingClientRect = () => ({ width: ring.firstChild.hidden ? 16 : 40.25 })
  const visible = () => el.children.filter(x => !x.hidden)
  for (const [width, expected] of [[305, 6], [260, 5], [216, 4], [172, 3], [128, 3], [70, 3], [320, 7]]) {
    el.rect = { width }
    t.resize([el, 28, width])
    assert.deepEqual(visible(), [model, ...(expected > 3 ? [effort] : []), context, ...[perm, abilities, plan].slice(0, Math.max(0, expected - 4)), ring])
    assert.equal(!!context.firstChild.hidden, width <= 172)
    assert.equal(!!percentage.hidden, false, 'the percent stays: the word leaves first')
    assert.equal(!!ring.firstChild.hidden, false)
  }
  const normal = usageRing({ source: sources()[1] })
  normal.rect = { width: 60 }
  normal.firstChild.rect = { width: 70 }
  fit(normal)
  assert.ok(normal.firstChild.firstChild.hidden)
  normal.rect = { width: 80 }
  fit(normal)
  assert.ok(!normal.firstChild.firstChild.hidden)
  const warn = usageRing({ source: { ...sources()[1], limits: [{ id: 'w', name: 'Week', used_percent: 96 }] } })
  warn.rect = { width: 60 }
  warn.firstChild.rect = { width: 70 }
  fit(warn)
  assert.ok(warn.firstChild.firstChild.firstChild.hidden)
  assert.ok(!warn.firstChild.firstChild.hidden)
  assert.match(warn.textContent, /almost used/)
})

test('the usage popover follows host readings, Escape restores the trigger and disposal removes the panel', async () => {
  const t = mount(), root = document.body
  const proto = Object.getPrototypeOf(root)
  // The tiny document has neither a top layer nor a viewport.
  document.defaultView.requestAnimationFrame = null
  globalThis.innerWidth = 800
  globalThis.innerHeight = 600
  Object.defineProperty(proto, 'id', { get() { return this.getAttribute('id') }, set(v) { this.setAttribute('id', v) } })
  proto.closest = () => root
  proto.showPopover = function () { this.open = true }
  proto.hidePopover = function () { this.open = false }
  proto.matches = function (selector) { return selector === ':popover-open' && this.open }
  const field = agentComposer(options())
  root.append(field)
  const ring = fact(field, 'usage')
  const click = () => ring.dispatchEvent({ type: 'click', currentTarget: ring })
  click()
  const panel = root.lastChild
  assert.equal(panel.getAttribute('role'), 'dialog')
  assert.equal(document.activeElement, panel)
  assert.equal(ring.getAttribute('aria-expanded'), 'true')
  assert.match(panel.textContent, /41 % used/)
  const next = sources()
  next[1].limits[0].used_percent = 95
  field.update({ sources: next })
  await t.tick()
  assert.match(panel.textContent, /95 % used · almost used/)
  key(panel, 'Escape', { stopPropagation() {} })
  assert.equal(document.activeElement, ring)
  assert.equal(ring.getAttribute('aria-expanded'), 'false')
  assert.equal(panel.isConnected, false)
  click()
  field.dispose()
  assert.equal(root.children.length, 1)
})

test('a zoomed source drops its provider and restores it without losing the accessible name', () => {
  const t = mount(), el = sourceButton(options())
  const button = fact(el, 'source'), [provider] = el.querySelectorAll('[data-leave]')
  globalThis.getComputedStyle = () => ({ width: '100px', columnGap: '4px' })
  button.getBoundingClientRect = () => ({ width: provider.hidden ? 90 : 160 })
  el.rect = { width: 150 }
  t.resize([el, 28, 100])
  assert.equal(provider.hidden, true)
  assert.equal(button.getAttribute('aria-label'), 'Source: Codex (OpenAI)')
  el.rect = { width: 180 }
  t.resize([el, 28, 120])
  assert.equal(provider.hidden, false)
})

test('compact promotes a rounded thousand thousands to a million', () => {
  assert.deepEqual([999499, 999500, 999999, 1000000].map(compact), ['999k', '1M', '1M', '1M'])
})

test('source notes use the field separator', () => {
  const source = { id: 'x', name: 'A', state: 'off', message: 'Paused' }
  assert.equal(choices({ sources: [source], chosen: 'x' }, 'source').items.at(-1).label, 'A · Paused')
})

test('unavailable Send explains its state and ignores activation before moving focus', () => {
  mount()
  for (const props of [{}, { value: 'hello', canSend: false, sendDisabledReason: 'Offline' }]) {
    const el = agentComposer({ ...options(), ...props, onSend: assert.fail })
    const send = children(el).find(b => b.getAttribute('aria-label') === 'Send')
    assert.equal(send.tabIndex, 0)
    assert.ok(!send.disabled)
    assert.equal(send.getAttribute('aria-disabled'), 'true')
    assert.equal(send.getAttribute('aria-description'), props.sendDisabledReason || 'Enter a message or add an attachment')
    send.dispatchEvent({ type: 'click', currentTarget: send, detail: 0 })
    key(el.querySelector('textarea'), 'Enter')
  }
})

test('route behavior and actions can follow host data independently of ids', () => {
  mount()
  const log = [], custom = { label: 'Connect', run: id => log.push(id) }
  const p = { ...options(), chosen: 'auto', sources: [
    { id: 'auto', kind: 'agent', name: 'Tool', state: 'offline', recovery: custom, settings: custom, permissions: {} },
    { id: 'server', kind: 'hub', name: 'Remote', state: 'ready', run: { mac: 'East' } },
  ] }
  assert.equal(sourceButton(p).textContent, 'Tool')
  assert.equal(sourceButton({ ...p, chosen: 'server' }).textContent, 'Remote · East')
  assert.match(factsLine(p).textContent, /OfflineConnect/)
  choices(p, 'source').actions.get('action-auto')()
  choices(p, 'permissions').actions.get('settings')()
  assert.deepEqual(log, ['auto', 'auto'])
})

test('field labels cover menus, warnings, accessible names and standalone usage without leaking', async () => {
  const t = mount()
  const labels = { thisMac: 'Local', send: 'Enviar', message: 'Texto', usage: 'Uso',
    nearLimit: 'Casi', used: 'Usado {0}', notReportedBy: '{0} sin datos', showUsage: 'Uso de {0}' }
  const p = { ...options(), labels }
  const field = agentComposer(p)
  assert.equal(field.querySelector('textarea').getAttribute('aria-label'), 'Texto')
  assert.match(field.outerHTML, /aria-label="Enviar"/)
  assert.match(fact(field, 'usage').getAttribute('aria-label'), /^Uso de /)
  assert.equal(choices(p, 'source').items[1].label, 'Local')
  assert.equal(factRow({ labels, label: 'X', by: '{0}' }).textContent, 'X{0} sin datos')
  const panel = usagePanel({ labels, source: { id: 'a', name: 'A', state: 'ready', limits: [
    { id: 'l', name: 'L', used_percent: 85 }] } })
  assert.match(panel.textContent, /^UsoA.*Usado 85 % · Casi/)
  assert.match(panel.outerHTML, /data-level="near limit"/)
  field.update({ labels: {} })
  await t.tick()
  assert.equal(field.querySelector('textarea').getAttribute('aria-label'), 'Message')
})

test('Send keeps a readable reason until the host enables it or offers Stop', async () => {
  const t = mount()
  const field = agentComposer({ ...options(), labels: { emptyDraft: ' ' } })
  const send = field.querySelector('[data-send-reason]')
  assert.equal(send.getAttribute('aria-description'), 'Enter a message or add an attachment')
  const remove = send.removeAttribute.bind(send)
  let cleared = false
  send.removeAttribute = name => {
    if (name === 'aria-description') cleared = true
    remove(name)
  }
  field.update({ sources: sources().map(source => ({ ...source, state: 'offline' })) })
  await t.tick()
  assert.equal(fact(field, 'usage'), null)
  assert.equal(cleared, false)
  field.update({ value: 'Hello', canSend: false, sendDisabledReason: 'Offline' })
  await t.tick()
  assert.equal(send.getAttribute('aria-description'), 'Offline')
  for (const props of [{ canSend: true }, { canSend: false, onStop() {} }]) {
    field.update(props)
    await t.tick()
    assert.equal(field.querySelector('[data-send-reason]'), null)
    assert.ok(!send.hasAttribute('aria-disabled') && !send.hasAttribute('aria-description'))
  }
  field.dispose()
})

test('context size selection is controlled and independent of live capacity', () => {
  mount()
  const p = options(), changes = [], s = p.sources[1]
  p.onChange = delta => changes.push(delta)
  s.context = { used: 31400, size: 258400 }
  s.contexts = [{ id: 'auto', name: 'Auto', tokens: null }, { id: 'large', name: '872k', tokens: 872000 }]
  s.context_choice = s.default_context = 'auto'
  s.context_note = 'From the next conversation'
  const field = factsLine(p), button = fact(field, 'context')
  assert.equal(button.localName, 'button')
  assert.equal(button.getAttribute('aria-haspopup'), 'menu')
  assert.equal(button.dataset.summary, 'Context · Auto · 12 % · 31,400 of 258,400 tokens')
  assert.equal(button.children.filter(x => x.localName === 'svg').length, 1)
  assert.equal(button.firstChild.dataset.leave, '5')
  const menu = choices(p, 'context')
  assert.equal(menu.width, 292)
  assert.equal(menu.items[0].label, 'Context · 31,400 of 258,400 tokens')
  assert.deepEqual(menu.items[2].items.map(x => [x.checked, x.note]), [[true, 'Default'], [false, 'Maximum']])
  assert.equal(menu.items.at(-1).label, s.context_note)
  assert.ok(!menu.actions.has('auto'))
  menu.actions.get('large')()
  assert.deepEqual(changes, [{ context_choice: 'large' }])
  assert.equal(s.context_choice, 'auto')
  assert.equal(s.context.size, 258400)
  const localized = { ...p, labels: { context: 'Ventana', contextDefault: 'Inicial', maximum: 'Máximo',
    quantity: '{0} de {1} {2}', tokenUnit: 'fichas', percent: '{0}%' } }
  const translated = choices(localized, 'context')
  assert.deepEqual(translated.items[2].items.map(x => x.note), ['Inicial', 'Máximo'])
  assert.equal(translated.items[0].label, 'Ventana · 31,400 de 258,400 fichas')
  const header = translated.items[0].renderNote((tag, attrs, ...children) => ({ tag, attrs, children }))
  assert.equal(header.children[1].attrs['aria-valuenow'], 12)
  assert.equal(header.children[1].children[0].attrs.style.width, '12%')
  field.dispose()
})

test('context meters use reported amounts, never a made-up capacity or a usage ring', () => {
  mount()
  const p = options(), s = p.sources[1]
  s.limits = []
  const only = { id: 'one', name: 'One', tokens: 100 }
  s.context_note = null
  s.contexts = [only, only]
  for (const [used, size, expected, warning] of [
    [0, 100, '0 %'], [79.9, 100, '79 %'], [80, 100, '80 %', 'near limit'],
    [95, 100, '95 %', 'almost used'], [120, 100, '100 %', 'limit reached'],
    [null, 100, 'Tokens used not reported'], [1, null, 'Context size not reported'], [1, 0, 'Context size not reported'],
  ]) {
    s.context = { used, size }
    const field = factsLine(p), el = fact(field, 'context')
    // One button in every case: the word, the bar, the percent and the arrow, in that order.
    assert.equal(el.localName, 'button')
    assert.equal(el.getAttribute('aria-haspopup'), 'menu')
    assert.ok(el.dataset.summary.includes(expected))
    assert.equal(el.getAttribute('data-level'), warning ?? null)
    assert.deepEqual(el.children.map(x => x.getAttribute('class') || x.localName), ['span', 'ui-agent-bar', 'ui-agent-percent', 'svg'])
    assert.equal(el.children[0].dataset.leave, '5')
    assert.equal(el.children[1].hasAttribute('data-empty'), !expected.endsWith('%'))
    assert.equal(el.children[1].firstChild.style.width, expected.endsWith('%') ? Math.min(100, Math.floor(used / size * 100)) + '%' : '0%')
    assert.equal(el.children[2].textContent, expected.endsWith('%') ? expected : '—')
    // The pop-up opens with nothing to choose too: the amounts, then why there is no choice.
    const menu = choices(p, 'context')
    assert.equal(menu.items[0].kind, 'note')
    assert.equal(menu.items.at(-1).label, 'Codex sets the context size itself. It cannot be changed here.')
    assert.equal(menu.actions.size, 0)
    assert.equal(usage(s).value, null)
    field.dispose()
  }
})

test('Auto presets separate conversation choice, project binding and opening the canvas', () => {
  mount()
  const log = []
  const p = { ...options(), chosen: 'auto', onChange: change => log.push(change),
    autoPresets: { selected: 'work', inherited: 'Home', items: [{ id: 'work', label: 'Workshop' }, { id: 'home', label: 'Home' }],
      project: { preset: 'home', use: id => log.push(id) }, open: () => log.push('open') } }
  const source = sourceButton(p)
  assert.match(source.textContent, /Auto · Workshop/)
  const menu = choices(p, 'source'), group = menu.items[0]
  assert.equal(menu.search.placeholder, 'Search models and presets')
  assert.equal(group.label, 'Auto')
  assert.deepEqual(group.items.map(x => x.checked), [false, true, false, undefined])
  assert.equal(group.items[1].trailing.label, 'Use for this project')
  for (const item of group.items) menu.actions.get(item.trailing?.id || item.id)()
  assert.deepEqual(log, [{ source: 'auto', preset: null }, 'work', { source: 'auto', preset: 'home' }, 'open'])
  assert.equal(p.autoPresets.project.preset, 'home')
  p.autoPresets.project = undefined
  assert.equal(choices(p, 'source').items[0].items[1].trailing, undefined)
  source.dispose()
})

test('Auto shows four preset descriptions and searches the whole catalog', () => {
  const p = { ...options(), chosen: 'auto', autoPresets: {
    selected: '5', inherited: 'Garden Journal uses Workshop',
    items: Array.from({ length: 5 }, (_, i) => ({ id: String(i + 1), label: 'Set ' + (i + 1), description: 'Detail ' + (i + 1) })),
    project: { preset: '1', use() {} }, open() {},
  } }
  const menu = choices(p, 'source'), rows = menu.items[0].items
  assert.deepEqual(rows.map(r => r.label), ['Auto', 'Set 5', 'Set 1', 'Set 2', 'Set 3'])
  assert.equal(rows[0].hint, 'Garden Journal uses Workshop')
  assert.equal(rows[1].hint, 'Detail 5')
  assert.equal(rows[1].trailing.label, 'Use for this project')
  assert.equal(menu.items[1].label, '1 more · search finds it')
  assert.equal(menu.items[2].label, 'Open routing canvas')
  assert.equal(menu.search.catalog[0].items.at(-1).hint, 'Detail 4')
  const e = { levels: [], opts: [], path: [], query: [] }
  const search = query => {
    e.query[0] = query
    menuView({ ...menu, anchor: {} }, h, { id: 'source', e })
    return e.levels[0]
  }
  let picked
  p.onChange = change => { picked = change }
  for (const query of ['detail 4', 'set 4']) {
    const results = search(query)
    assert.deepEqual(results.map(x => x.label), ['Set 4'])
    menu.actions.get(results[0].id)()
    assert.deepEqual(picked, { source: 'auto', preset: '4' })
  }
  assert.ok(!search('').some(x => x.label === 'Set 4'))
})

test('a context that cannot be chosen says why, and leads to the models when another one has more', () => {
  mount()
  const p = options(), s = p.sources[1]
  s.contexts = s.context_note = null
  s.models = [{ id: 'small', name: 'Small', context: 100000 }, { id: 'large', name: 'Large', context: 400000 }]
  s.model = 'small'
  s.context = { used: 5000, size: 100000 }
  let menu = choices(p, 'context')
  assert.deepEqual(menu.items.map(x => x.kind ?? x.id), ['note', 'separator', 'note', 'separator', 'note', 'context-model'])
  assert.equal(menu.items[2].label, s.name + ' sets the context size itself. It cannot be changed here.')
  assert.equal(menu.items[4].label, 'Choose another model for a larger context')
  assert.equal(menu.items[5].label, 'Choose a model')
  const opened = []
  menu.actions.get('context-model')(() => opened.push('editor'), key => opened.push(key))
  assert.deepEqual(opened, ['model'], 'the row opens the models of the field')
  // The largest model has no larger one to go to; the line of the consumer replaces the default.
  s.model = 'large'
  s.context = { used: 5000, size: 400000 }
  s.context_note = 'Set in the program'
  menu = choices(p, 'context')
  assert.deepEqual(menu.items.map(x => x.kind ?? x.id), ['note', 'separator', 'note'])
  assert.equal(menu.items[2].label, 'Set in the program')
  assert.equal(choices({ ...p, labels: { contextFixed: '{0} fija el tamaño.' } }, 'context').items.length, 3)
  delete s.context_note
  assert.equal(choices({ ...p, labels: { contextFixed: '{0} fija el tamaño.' } }, 'context').items[2].label, s.name + ' fija el tamaño.')
  // Without a reading the button is the same, and the room of the percent is kept.
  s.context = null
  const field = factsLine(p), el = fact(field, 'context')
  assert.deepEqual(el.children.map(x => x.getAttribute('class') || x.localName), ['span', 'ui-agent-bar', 'ui-agent-percent', 'svg'])
  assert.equal(el.textContent, 'Context—')
  assert.match(readFileSync(new URL('./ui/lib/agent-field.css', import.meta.url), 'utf8'), /\.ui-agent-percent \{ flex: none; min-inline-size: 5ch; text-align: end; font-variant-numeric: tabular-nums \}/)
  field.dispose()
})
