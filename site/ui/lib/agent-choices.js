import { text } from './agent-labels.js'
import { compact, contextReading, meterView, fullName, isAgent, kindOf, join, modelOf, usage } from './agent-usage.js'

export const iconFor = (p, s) => isAgent(s) ? s.glyph ?? 'box'
  : { auto: 'sparkles', mac: 'cpu', hub: 'globe', api: 'plug' }[kindOf(s)]
export const states = { signed_out: 'signedOut', missing: 'notInstalled', too_old: 'updateNeeded',
  limit: 'limitState', offline: 'offline', off: 'turnedOff', unknown: 'unknown' }
export const permissions = {
  ask: ['asksFirst', 'askDetail'],
  edit: ['asksBeforeCommands', 'editDetail'],
  project: ['projectAccess', 'projectDetail'],
}
export const pending = 'countsFromTheNextMessage'
export const busy = p => p.next ? text(p, pending) : p.answering ? text(p, 'answering') : ''
export const effortOf = s => modelOf(s)?.efforts?.find(e => e.id === s.effort)
export const modelDetail = (m, p) => join(m.id, m.version, m.detail, m.context != null && text(p, 'contextValue', compact(m.context, p)) || null)
export function actionFor(p, s, slot = 'recovery') {
  if (s[slot] !== undefined) return s[slot]
  if (!p.onAction) return null
  const legacy = (label, id) => ({ label, run: source => p.onAction(id, source) })
  if (slot === 'settings') return legacy(text(p, 'settingsAgents'), 'setup')
  if (s.state === 'signed_out') return legacy(text(p, 'signIn'), 'sign_in')
  return ['missing', 'too_old'].includes(s.state) ? legacy(text(p, 'setUp'), 'setup') : null
}
export const sourceOf = (p, id) => p.sources.find(s => s.id === id)

// The host supplies both the Auto decision and the identities in flight. Keep their snapshots separate.
export function selection(p) {
  const chosen = sourceOf(p, p.chosen)
  const auto = chosen ? kindOf(chosen) === 'auto' : p.chosen === 'auto'
  const target = p.next || (auto ? p.auto || p.answering : null)
  const source = target ? sourceOf(p, target.source) : chosen
  const effective = target && source ? { ...source, model: target.model, effort: target.effort } : source
  const explanation = auto && effective && kindOf(effective) !== 'auto'
    ? text(p, p.auto?.mode === 'chose' || !p.auto && p.answering ? 'chose' : 'wouldChoose', fullName(effective)) : ''
  return { chosen: auto ? chosen : effective, effective, explanation }
}

export function sourceMenu(p) {
  const items = [], actions = new Map()
  const { chosen, explanation } = selection(p)
  const auto = p.autoPresets, words = auto?.labels
  const group = (kind, label, detail) => {
    const rows = []
    for (const s of p.sources) {
      if (kindOf(s) !== kind) continue
      const { id } = s
      const ready = s.state === 'ready', agent = isAgent(s)
      if (kind === 'auto' && auto) {
        const pick = (preset, label, hint) => {
          const key = 'auto-pick-' + rows.length, checked = chosen?.id === id && auto.selected === preset
          const row = { id: key, label, checked, disabled: !ready, hint,
            ...(preset == null ? { glyph: 'route' } : { indent: true }) }
          if (ready && !checked) actions.set(key, () => p.onChange({ source: id, preset }))
          if (ready && checked && preset != null && auto.project && auto.project.preset !== preset) {
            row.trailing = { id: 'auto-use', label: words?.use ?? 'Use for this project' }
            actions.set(row.trailing.id, () => auto.project.use(preset))
          }
          rows.push(row)
        }
        pick(null, s.name, ready ? auto.inherited : text(p, states[s.state] || states.unknown))
        const selected = auto.items.find(x => x.id === auto.selected)
        if (selected) pick(selected.id, selected.label, selected.description)
        for (const item of auto.items) if (item !== selected) pick(item.id, item.label, item.description)
        rows.push({ id: 'auto-open', label: words?.open ?? 'Open routing canvas', glyph: 'external' })
        actions.set('auto-open', () => auto.open())
        continue
      }
      const models = !agent && ready && s.models?.length ? s.models : [null]
      for (const m of models) {
        const key = 'pick-' + id + '-' + rows.length, checked = chosen?.id === id && (!m || m.id === chosen.model)
        const row = { id: key, glyph: iconFor(p, s), checked, disabled: !ready,
          label: m?.name || fullName(s), detail: ready ? undefined : text(p, states[s.state] || states.unknown) }
        if (ready && !checked) actions.set(key, () => p.onChange(m ? { source: id, model: m.id } : { source: id }))
        if (kind === 'auto') row.hint = join(explanation, s.message) || undefined
        else if (ready) row.note = m?.detail || join(modelOf(s)?.name, effortOf(s)?.name) || undefined
        else if (s.state === 'limit' && usage(s).reset) row.note = text(p, 'resets', usage(s).reset)
        const action = actionFor(p, s)
        if (action) {
          row.trailing = { id: 'action-' + id, label: action.label }
          actions.set(row.trailing.id, () => action.run(id))
        } else if (ready && agent && s.models?.length) {
          row.trailing = { id: 'edit-' + id, label: text(p, 'modelAndEffortOf', s.name), glyph: 'chevronRight' }
          actions.set(row.trailing.id, open => open(id))
        }
        rows.push(row)
      }
    }
    if (rows.length) items.push({ kind: 'group', label, detail, select: 'one', items: rows })
  }
  group('auto', auto ? words?.group ?? 'Auto' : undefined)
  group('mac', text(p, 'thisMac'), text(p, 'staysOnThisMac'))
  group('hub', text(p, 'hub'), text(p, 'staysOnYourMacs'))
  group('api', text(p, 'apiConnections'), text(p, 'goesToTheServiceYouConnected'))
  group('agent', text(p, 'agentsOnThisMac'), text(p, 'withYourAccountInTheProgram'))
  for (const s of p.sources) if (s.message && s.state !== 'ready') items.push({ kind: 'note', label: join(s.name, s.message) })
  if (busy(p)) items.push({ kind: 'note', label: busy(p) })
  const menu = { label: text(p, 'source'), width: 430, items, actions }
  if (!auto) return menu
  menu.width = 336
  menu.search = { placeholder: words?.search ?? 'Search models and presets', empty: words?.empty ?? 'No results' }
  const more = auto.items.length - 4
  if (more > 0 && actions.has('auto-open')) {
    const [group, ...rest] = items
    const open = group.items.at(-1)
    menu.search.catalog = [{ ...group, items: group.items.slice(0, -1) }, open, ...rest]
    menu.items = [{ ...group, items: group.items.slice(0, 5) },
      { kind: 'note', label: more + ' more · search finds ' + (more === 1 ? 'it' : 'them') }, open, ...rest]
  }
  return menu
}

export function choices(p, key) {
  if (key === 'source') return sourceMenu(p)
  const s = selection(p).effective, m = s && modelOf(s)
  const actions = new Map(), rows = [], items = []
  if (key === 'context') {
    const label = text(p, 'context')
    const { options, current, value, detail } = contextReading(s, p)
    const maximum = Math.max(...options.map(o => o.tokens ?? 0))
    for (const o of options) {
      const checked = o === current
      const note = o.note ?? (o.id === s.default_context ? text(p, 'contextDefault')
        : o.tokens === maximum ? text(p, 'maximum') : undefined)
      rows.push({ id: o.id, label: o.name, checked, note })
      if (!checked) actions.set(o.id, () => p.onChange({ context_choice: o.id }))
    }
    items.push({ kind: 'note', label: join(label, detail), renderNote: value == null ? undefined
      : h => meterView({ label, detail, value, detailOnly: true, labels: p.labels }, h) },
      { kind: 'separator' })
    // With sizes to choose they come next, the current one ticked. With none the menu still opens and says why: the line of
    // the consumer, or that the source sets the size itself; and the way to a larger one, when it comes with another model.
    if (rows.length > 1) {
      items.push({ kind: 'group', select: 'one', items: rows })
      if (s.context_note) items.push({ kind: 'separator' }, { kind: 'note', label: s.context_note })
    } else {
      actions.clear()
      items.push({ kind: 'note', label: s.context_note || text(p, 'contextFixed', s.name) })
      const size = m?.context ?? s.context?.size
      if ((s.models || []).some(x => x.id !== m?.id && x.context != null && (size == null || x.context > size))) {
        items.push({ kind: 'separator' }, { kind: 'note', label: text(p, 'contextByModel') },
          { id: 'context-model', label: text(p, 'chooseModel'), glyph: iconFor(p, s), detail: m?.name })
        actions.set('context-model', (edit, open) => open('model'))
      }
    }
    return { label, width: 292, items, actions }
  }
  const labels = { model: text(p, 'model'), effort: text(p, 'effort'), permissions: text(p, 'withoutAsking'), add: text(p, 'addFilesOrPictures') }
  const add = (id, label, hint, extra) => {
    const checked = key === 'permissions' ? id === s.permissions.value : id === s[key]
    rows.push({ id, label, checked, hint, ...extra })
    if (!checked) actions.set(id, () => p.onChange({ [key]: id }))
  }
  if (key === 'add') {
    for (const [id, label] of [['file', text(p, 'addAFile')], ['image', text(p, 'addAPicture')]]) {
      items.push({ id, label, glyph: id })
      actions.set(id, () => p.onAdd(id))
    }
  } else {
    items.push({ kind: 'group', label: labels[key], detail: key === 'effort' ? m?.name : fullName(s), select: 'one', items: rows })
    if (key === 'model') {
      for (const model of s.models || []) add(model.id, model.name, modelDetail(model, p), { glyph: iconFor(p, s) })
      if (s.program?.version) items.push({ kind: 'note', label: s.name + ' ' + s.program.version })
      if (!rows.length) items.push({ kind: 'note', label: text(p, 'notReportedBy', s.name) })
    } else if (key === 'effort') {
      for (const e of m?.efforts || []) add(e.id, e.name, undefined, { note: e.id === m.default_effort ? text(p, 'default') : undefined })
    } else if (key === 'permissions') {
      for (const option of s.permissions?.options || []) {
        const id = typeof option === 'string' ? option : option.value
        if (permissions[id]) add(id, text(p, permissions[id][1]))
      }
      items.push({ kind: 'note', label: text(p, 'permissionsNote') })
      const settings = actionFor(p, s, 'settings')
      if (settings) {
        items.push({ id: 'settings', label: settings.label, glyph: 'settings' })
        actions.set('settings', () => settings.run(s.id))
      }
    }
  }
  if (busy(p)) items.push({ kind: 'note', label: busy(p) })
  return { label: labels[key], width: key === 'effort' || key === 'add' ? 260 : 320, items, actions }
}
