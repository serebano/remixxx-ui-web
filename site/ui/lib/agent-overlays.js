import { text } from './agent-labels.js'
// The menu owns selection and keyboard navigation. A native popover holds readouts or a draft
// model selection. Only Use commits the latter. Both stay outside the measured flex rows.
import { measureDraft } from './grow.js'
import { dom, h } from './core.js'
import { actionButton } from './action-bar.js'
import { view as segments } from './segment-bar.js'
import { menu } from './menu.js'
import { tooltip } from './tooltip.js'
import { follow, position } from './popover-place.js'
import { busy, choices, modelDetail, selection, sourceOf } from './agent-choices.js'
import { fullName, modelOf, usageRows, usageView } from './agent-usage.js'

const labels = { usage: 'usage', abilities: 'abilities', plan: 'planAndLimits',
  speed: 'speed', memory: 'memory', load: 'load', queue: 'queue', cost: 'cost', configure: 'modelAndEffort' }
const width = { usage: 380, abilities: 280, configure: 430 }
const panel = dom({ view(p, h) {
  const { keyName, source, draft, setDraft, submit, note, close, more } = p
  const heading = (title, detail) => h('div', { className: 'ui-agent-heading' }, title, h('span', null, detail))
  let body
  if (keyName === 'configure') {
    const model = source.models?.find(m => m.id === draft.model)
    body = h('div', null, heading(fullName(source), source.program?.version),
      h('div', { role: 'group', 'aria-label': text(p, 'model') }, (source.models || []).map(m =>
        h('button', { key: m.id, type: 'button', tabIndex: 0, className: 'r-button', 'data-tone': 'ghost',
          'aria-pressed': m.id === draft.model, onClick: () => {
            if (m !== model) setDraft({ model: m.id, effort: m.default_effort })
          } }, m.name, h('small', null, modelDetail(m, p))))),
      model?.efforts?.length ? segments({ label: text(p, 'effort'), value: draft.effort,
        items: model.efforts.map(e => ({ label: e.name, value: e.id })),
        onChange: effort => setDraft({ ...draft, effort }) }, h) : null,
      actionButton(h, { id: 'use', label: text(p, 'use', source.name), tone: 'primary', disabled: !model }, submit))
  } else if (keyName === 'usage') body = usageView({ source, labels: p.labels }, h)
  else body = h('div', null, heading(text(p, labels[keyName]), modelOf(source)?.name || source.name), usageRows(h, source, keyName, p))
  return h('div', { className: 'rs-root rs-float rs-card ui-agent-panel', popover: 'auto', role: 'dialog', tabIndex: -1,
    'aria-label': text(p, labels[keyName]), style: { width: (width[keyName] || 320) + 'px' },
    onKeyDown: event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true) }
    } }, body, more, note && h('div', { className: 'ui-agent-note' }, note))
} })

// Measure intrinsic widths, including fractional pixels and gaps at non-integer zoom. Only the
// remaining model may shrink, and only after every optional word has left.
const left = new WeakMap
export function fit(row) {
  const available = row.getBoundingClientRect().width
  if (!available) return
  const items = [...row.querySelectorAll('[data-leave]')].sort((a, b) => a.dataset.leave - b.dataset.leave)
  row.setAttribute('data-measuring', '')
  // Also what left earlier and may no longer leave: a reading that gained a warning keeps its words.
  for (const item of [...items, ...(left.get(row) || [])]) item.hidden = false
  const gone = []
  left.set(row, gone)
  // DOMRects include CSS zoom, computed gaps are in local CSS pixels.
  const style = getComputedStyle(row)
  const gap = (parseFloat(style.columnGap) || 0) * available / (parseFloat(style.width) || available)
  const fits = () => {
    const widths = [...row.children].filter(el => !el.hidden).map(el => el.getBoundingClientRect().width)
    return widths.reduce((sum, w) => sum + w, 0) + (widths.length - 1) * gap <= available + .05
  }
  for (const item of items) {
    if (fits()) break
    item.hidden = true
    gone.push(item)
  }
  row.removeAttribute('data-measuring')
}

export function overlays(self) {
  let send, sendTip, context, contextTip
  let root, observer, active, list, tip, ring, seen, chip, replacing, panelId, rows, area
  const source = () => self.props.source || selection(self.props).effective
  const fallback = () => root.querySelector('[data-fact="model"]') || root.querySelector('[data-fact="source"]') || root.querySelector('textarea')
  const close = back => {
    const old = active
    if (!old) return
    active = null
    if (old.panel) {
      old.stop()
      // Focus goes back first: a browser that returns it while the popover hides would have the tooltip of the anchor open inside that hide.
      if (back && old.anchor.isConnected && !old.anchor.hidden) old.anchor.focus({ preventScroll: true })
      if (old.panel.matches(':popover-open')) old.panel.hidePopover()
      old.panel.dispose()
      old.panel.remove()
      old.anchor.setAttribute('aria-expanded', 'false')
      if (old.edit) old.anchor.setAttribute('aria-haspopup', 'menu')
      old.anchor.removeAttribute('aria-controls')
    } else {
      list.update({ anchor: null })
      if (old.anchor.dataset.fact === 'usage') old.anchor.setAttribute('aria-haspopup', 'dialog')
    }
    if (back) (old.anchor.isConnected && !old.anchor.hidden ? old.anchor : fallback())?.focus({ preventScroll: true })
  }
  const options = state => {
    const p = self.props, { anchor, key, edit, draft } = state
    const s = edit ? sourceOf(p, edit) : source()
    if (!labels[key]) {
      const { actions, ...props } = choices(p, key)
      return { ...props, anchor, side: 'top', marks: 'chosen', className: props.search ? 'ui-agent-menu ui-agent-presets' : 'ui-agent-menu',
        onClose: () => close(false),
        onSelect: id => {
          close(false)
          // Let Menu return focus and clear its expanded state before showing the editor.
          actions.get(id)?.(agent => queueMicrotask(() => {
            if (list && !list.signal.aborted && anchor.isConnected && !active) open(anchor, 'configure', agent)
          }), name => queueMicrotask(() => {
            // Another menu of the field, at its own button when that is in view.
            const own = root.querySelector('button[data-fact="' + name + '"]:not([hidden])') || anchor
            if (list && !list.signal.aborted && own.isConnected && !active) { own.focus({ preventScroll: true }); open(own, name) }
          }))
        } }
    }
    const more = []
    if (key === 'usage') {
      for (const button of root.querySelectorAll('button[data-fact][hidden]')) {
        const name = button.dataset.fact
        more.push(actionButtonForHidden(button, name))
      }
    }
    function actionButtonForHidden(button, name) {
      return actionButton(h, { id: name, label: button.getAttribute('aria-label') || button.textContent },
        () => open(anchor, name), { tone: 'ghost' })
    }
    return { labels: p.labels, source: s, keyName: key, draft, close, note: p.note || busy(p), more,
      setDraft: next => { state.draft = next; state.panel.update(options(state)) },
      submit() {
        close(true)
        const current = selection(p).effective
        if (current?.id !== edit || current.model !== draft.model || current.effort !== draft.effort)
          p.onChange({ source: edit, model: draft.model, ...(draft.effort != null ? { effort: draft.effort } : {}) })
      } }
  }
  function open(anchor, key, edit) {
    const toggle = active?.anchor === anchor && active.key === key
    close(false)
    if (toggle) return
    const s = edit && sourceOf(self.props, edit)
    const state = active = { anchor, key, edit, draft: s && { model: s.model, effort: s.effort } }
    if (!labels[key]) {
      const props = options(state)
      if (list) list.update(props)
      else list = menu(props)
      return
    }
    const el = state.panel = panel(options(state))
    el.id = panelId
    anchor.setAttribute('aria-haspopup', 'dialog')
    anchor.setAttribute('aria-controls', panelId)
    anchor.setAttribute('aria-expanded', 'true')
    ;(anchor.closest('dialog, .rx2') || root).append(el)
    const place = () => position(el, anchor, null, true, { end: key === 'usage', start: key !== 'usage' })
    el.addEventListener('focusout', event => {
      if (event.relatedTarget && !el.contains(event.relatedTarget) && event.relatedTarget !== anchor && active === state) close(false)
    })
    el.addEventListener('toggle', () => {
      if (state === active && !el.matches(':popover-open')) close(false)
    })
    el.showPopover({ source: anchor })
    place()
    state.stop = follow(el, anchor, place)
    ;(edit && el.querySelector('[aria-pressed="true"]') || el).focus({ preventScroll: true })
  }
  const measure = () => {
    const focus = root.ownerDocument.activeElement
    for (const row of rows) fit(row)
    if (active && (!root.contains(active.anchor) || active.anchor.hidden)) close(true)
    if (active?.key === 'usage') active.panel.update(options(active))
    if (focus?.hidden && root.contains(focus)) fallback()?.focus({ preventScroll: true })
  }
  return {
    open,
    attach(el) {
      root = el
      panelId = self.id + '-details'
      rows = root.hasAttribute('data-fit-row') ? [root] : root.querySelectorAll('[data-fit-row]')
      area = globalThis.CSS?.supports && !CSS.supports('field-sizing', 'content') && root.querySelector('textarea')
      const Resize = root.ownerDocument.defaultView.ResizeObserver
      if (Resize) {
        observer = new Resize(measure)
        for (const row of rows) observer.observe(row)
      }
      let frame, lastWidth, size
      if (area && Resize) {
        size = new Resize(([entry]) => {
          if (lastWidth === entry.contentRect.width) return
          lastWidth = entry.contentRect.width
          frame ||= requestAnimationFrame(() => { frame = 0; measureDraft(area) })
        })
        size.observe(area)
      }
      const fonts = root.ownerDocument.fonts
      fonts?.addEventListener('loadingdone', measure)
      return () => {
        fonts?.removeEventListener('loadingdone', measure)
        observer?.disconnect()
        size?.disconnect()
        if (frame) cancelAnimationFrame(frame)
        close(false)
        list?.dispose()
        tip?.dispose()
        contextTip?.dispose()
        context = contextTip = null
        sendTip?.dispose()
        send = sendTip = null
        ring = tip = list = null
      }
    },
    commit() {
      if (area) measureDraft(area)
      const el = root.querySelector('[data-fact="usage"]')
      if (el !== ring) {
        tip?.dispose()
        ring = el
        tip = el ? tooltip(el, { text: el.dataset.summary }) : null
      } else if (el) tip.update({ text: el.dataset.summary })
      const fact = root.querySelector('[data-fact="context"]')
      if (fact !== context) {
        contextTip?.dispose()
        context = fact
        contextTip = fact ? tooltip(fact, { text: fact.dataset.summary }) : null
      } else if (fact) contextTip.update({ text: fact.dataset.summary })
      const unavailable = root.querySelector('[data-send-reason]')
      if (send !== unavailable) {
        sendTip?.dispose()
        send = unavailable
        sendTip = send ? tooltip(send, { text: send.getAttribute('data-send-reason') }) : null
      } else if (send) sendTip.update({ text: send.getAttribute('data-send-reason') })
      const next = source()?.id
      if (active && (active.edit ? sourceOf(self.props, active.edit)?.state !== 'ready'
        : !['source', 'add'].includes(active.key) && next !== seen)) close(true)
      seen = next
      measure()
      if (active && active.key !== 'usage') (active.panel || list).update(options(active))
      if (replacing && !root.contains(replacing)) {
        const focus = root.ownerDocument.activeElement
        if (!focus || focus === root.ownerDocument.body) fallback()?.focus({ preventScroll: true })
        replacing = null
      }
      if (chip && !root.contains(chip)) {
        const buttons = root.querySelectorAll('[data-remove]')
        const focus = root.ownerDocument.activeElement
        if (!focus || focus === chip || focus === root.ownerDocument.body) (buttons[buttons.length - 1] || root.querySelector('textarea'))?.focus()
        chip = null
      }
    },
    removing(button) { chip = button },
    replacing(button) { replacing = button },
  }
}
