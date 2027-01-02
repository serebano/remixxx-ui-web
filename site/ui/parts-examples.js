// Live examples of the entries added since 2.7.0. The explorer loads this file, and through it the
// library entries below, only when a page that shows one of them opens.
//
// The code a reader copies is the code that runs here: `partCode(id)` prints the imports named in
// `uses` and then the body of `run`, unchanged. So a body uses nothing but those imports, the DOM
// and `root`, the element of the page that carries the class rx2. The React samples are text: this
// site ships no React. `site/ui-parts.test.mjs` compiles and renders them on a server.
import { badge, button, pageTabs, composer, emptyState, icon, iconButton, notice, panel, searchField, segmented, select, setting, statTile, toggle } from './lib/index.js'
import { agentComposer } from './lib/agent-field.js'
import { routingCanvas } from './lib/routing-canvas.js'
import { tileCanvas } from './lib/tile-canvas.js'
import { listDetail } from './lib/list-detail.js'
import { providerList } from './lib/provider-row.js'
import { clusterCanvas } from './lib/cluster-canvas.js'
import { virtualList } from './lib/virtual-list.js'
import { wizard } from './lib/wizard.js'
import { paneGroup, paneReflow } from './lib/pane-group.js'
import { dialog } from './lib/dialog.js'
import { confirm } from './lib/confirm.js'
import { viewer } from './lib/viewer.js'
import { sortList } from './lib/sort-list.js'
import { cardGrid } from './lib/card-grid.js'
import { itemList, page } from './lib/page.js'
import { formField } from './lib/form-field.js'
import { toast, toaster } from './lib/toast.js'
import { tooltip } from './lib/tooltip.js'
import { menu } from './lib/menu.js'
import { thread } from './lib/thread.js'
import { profileHead } from './lib/profile-head.js'
import { tree } from './lib/tree.js'
import { diff } from './lib/diff.js'
import { codeEditor } from './lib/code-editor.js'
import { codeView } from './lib/code-view.js'
import { markdownView } from './lib/markdown-view.js'
import { terminal } from './lib/terminal.js'
import { resourceCard } from './lib/resource-card.js'
import { tabStrip } from './lib/tab-strip.js'
import { statusBlock } from './lib/status-block.js'
import { progress } from './lib/progress.js'
import { logBlock } from './lib/log-block.js'
import { stepList } from './lib/step-list.js'
import { actionBar } from './lib/action-bar.js'
import { searchPicker } from './lib/search-picker.js'
import { buttonGroup, chart, pagination, popover, tabLauncher } from './lib/components.js'
import { spinner } from './lib/spinner.js'
import { factList } from './lib/fact-list.js'
import { pickList } from './lib/pick-list.js'
import { linkLines } from './lib/link-lines.js'
import { machinePanel } from './lib/machine-panel.js'
import { sizeSteps } from './lib/size-steps.js'
import { zoomControl, zoomState } from './lib/zoom.js'
import { capacityCards } from './lib/capacity-cards.js'
import { annotationBar, annotationEditor, annotationGrip, annotationInspector, annotationReview } from './lib/annotation.js'
import { resourceCards } from './lib/resource-cards.js'
import { shareSlider } from './lib/share-slider.js'
import { actionCard } from './lib/action-card.js'
import { checkList, choiceCards, welcomeActions, welcomeLayout } from './lib/welcome.js'
import { noticeStrip } from './lib/notice-strip.js'
import { routeFlow } from './lib/route-flow.js'
import { insightCard } from './lib/insight-card.js'
import { metricTiles } from './lib/metric-tiles.js'
import { commandLine } from './lib/command-line.js'
import { statusStrip } from './lib/status-strip.js'
import { searchButton } from './lib/search-button.js'
import { machineFooter } from './lib/machine-footer.js'
import { listFoot } from './lib/list-foot.js'
import { logList } from './lib/log-list.js'
import { codeCheck } from './lib/code-check.js'
import { anchorCard, pin, previewFrame } from './lib/preview.js'
import { segmentBar } from './lib/segment-bar.js'
import { symbolPicker } from './lib/symbol-picker.js'
import { promptChips } from './lib/prompt-chips.js'
import { columnList, virtualColumnList } from './lib/column-list.js'
import { directoryList, directorySection } from './lib/directory.js'
import { dateRange } from './lib/date-range.js'
import { timePicker } from './lib/time-picker.js'
import { reviewDesk } from './lib/review.js'
import { settingsPage, settingsSection, settingsRow, settingsText, settingsTable, settingsSplit, settingsIntro, settingsUsage, settingsGroup, settingsOutput } from './lib/settings.js'
import { slider } from './lib/slider.js'
import { shadePicker } from './lib/shade-picker.js'
import { rangeSlider } from './lib/range-slider.js'
import { avatar } from './lib/avatar.js'
import { appIcon, mark } from './lib/mark.js'
import { brandMark } from './lib/brand-mark.js'
import { timeline } from './lib/timeline.js'
import { fileDrop } from './lib/file-drop.js'
import { duoIcon } from './lib/duo-icon.js'
import { setLabels, labels } from './lib/labels.js'

export const partExamples = {
  'virtual-list': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/virtual-list': ['virtualList'] },
    css: ['virtual-list.css'],
    run(root) {
      const names = ['Notes', 'Budget', 'Roadmap', 'Checklist', 'Summary']
      const text = index => names[index % names.length] + ' ' + (index + 1)
      let active = 0
      let chosen = -1
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing selected'
      const list = virtualList({
        label: 'Sample documents',
        role: 'listbox',
        count: 10000,
        rowKey: index => String(index),
        rowHeight: 28,
        renderRow(index) {
          const row = document.createElement('span')
          row.style.cssText = 'display: block; padding: 0 12px; line-height: 28px'
          row.textContent = text(index)
          return row
        },
        rowState: index => ({ selected: index === chosen, label: text(index) }),
        active,
        onActiveChange(index) {
          active = index
          list.update({ active })
        },
        onSelect(index) {
          chosen = index
          list.refresh()
          status.textContent = text(index) + ' selected'
        },
      })
      // The list is a scroll area: its container gives it a height.
      const frame = document.createElement('div')
      frame.style.cssText = 'height: 280px; border: 1px solid var(--rx-border); border-radius: 8px; overflow: hidden'
      frame.append(list)
      const jump = button('Go to row 5,000', {
        onPress() {
          active = 4999
          list.update({ active })
          list.scrollToIndex(active, 'start')
        },
      })
      root.append(frame, jump, status)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/virtual-list.css'
import { VirtualList } from '@remixxx/ui/react-shell'

const names = ['Notes', 'Budget', 'Roadmap', 'Checklist', 'Summary']
const text = (index: number) => names[index % names.length] + ' ' + (index + 1)

export default function Documents() {
  const [active, setActive] = useState(0)
  const [chosen, setChosen] = useState(-1)
  return <div className="rx2" style={{ height: 280 }}>
    <VirtualList
      label="Sample documents"
      role="listbox"
      count={10000}
      rowKey={index => String(index)}
      rowHeight={28}
      initialRows={10}
      renderRow={index => <span style={{ display: 'block', padding: '0 12px', lineHeight: '28px' }}>{text(index)}</span>}
      rowState={index => ({ selected: index === chosen, label: text(index) })}
      active={active}
      onActiveChange={setActive}
      onSelect={setChosen}
    />
  </div>
}`,
  },

  wizard: {
    uses: { '@remixxx/ui/wizard': ['wizard'], '@remixxx/ui/form-field': ['formField'] },
    css: ['wizard.css', 'form-field.css'],
    run(root) {
      let step = 'name'
      let title = ''
      let skipped = false
      let tries = 0
      let timer
      const name = formField({
        label: 'Workspace name',
        placeholder: 'Sample workspace',
        required: true,
        onChange(value) {
          title = value
          view.update({ steps: steps() })
        },
      })
      // The host validates: text in `invalid` locks the main button and is shown beside it.
      const steps = () => [
        { id: 'name', label: 'Name', hint: 'Every workspace needs a name.', content: name,
          invalid: title.trim() ? false : 'Enter a name.' },
        { id: 'check', label: 'Connection check', hint: 'The first try fails. Try again, or leave the step undone.',
          content: 'The sample check takes two seconds and changes nothing.',
          continueLabel: 'Run the check', skipLabel: 'Not now', cancelLabel: 'Stop', status: skipped ? 'skipped' : undefined },
        { id: 'ready', label: 'Ready', continueLabel: 'Start again',
          content: skipped ? 'The check was left undone.' : 'The check passed.' },
      ]
      const go = next => {
        step = next
        view.update({ step, steps: steps(), state: { status: 'idle' } })
      }
      // Stands for work of the host. The wizard only shows the state it is given.
      function check() {
        let progress = 0
        tries++
        view.update({ state: { status: 'pending', progress, hint: 'Connecting' } })
        timer = setInterval(() => {
          progress += 10
          if (tries === 1 && progress === 60) {
            clearInterval(timer)
            view.update({ state: { status: 'error', message: 'The sample server did not answer.' } })
          } else if (progress === 100) {
            clearInterval(timer)
            go('ready')
          } else {
            view.update({ state: { status: 'pending', progress, hint: progress < 50 ? 'Connecting' : 'Reading the answer' } })
          }
        }, 200)
      }
      const view = wizard({
        label: 'Set up a sample workspace',
        steps: steps(),
        step,
        labels: { back: 'Back', continue: 'Continue', retry: 'Try again', cancel: 'Cancel', done: 'done', skipped: 'skipped' },
        onContinue(id) {
          if (id === 'name') go('check')
          else if (id === 'check') check()
          else {
            skipped = false
            tries = 0
            go('name')
          }
        },
        onBack: id => go(id === 'ready' ? 'check' : 'name'),
        onSkip() {
          skipped = true
          go('ready')
        },
        onCancel() {
          clearInterval(timer)
          view.update({ state: { status: 'idle' } })
        },
      })
      view.signal.addEventListener('abort', () => clearInterval(timer))
      // The wizard fills the height of its container.
      const frame = document.createElement('div')
      frame.style.cssText = 'height: 380px; border: 1px solid var(--rx-border); border-radius: 8px; overflow: hidden'
      frame.append(view)
      root.append(frame)
    },
    react: `import { useMemo, useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/wizard.css'
import { Wizard } from '@remixxx/ui/react-shell'
import type { WizardProps } from '@remixxx/ui/react-shell'

// The state of the work, as the host reports it: idle, pending with progress, done or an error.
type TaskState = NonNullable<WizardProps['state']>

export default function Setup({ state, onRun }: { state: TaskState, onRun(): void }) {
  const [step, setStep] = useState('check')
  // Content that the host keeps is not rendered again on every progress report.
  const intro = useMemo(() => <p>The sample check takes two seconds and changes nothing.</p>, [])
  return <div className="rx2" style={{ height: 380 }}>
    <Wizard
      label="Set up a sample workspace"
      steps={[
        { id: 'check', label: 'Connection check', content: intro, continueLabel: 'Run the check', skipLabel: 'Not now' },
        { id: 'ready', label: 'Ready', content: 'The check passed.', continueLabel: 'Start again' },
      ]}
      step={step}
      state={state}
      labels={{ back: 'Back', continue: 'Continue', retry: 'Try again', cancel: 'Cancel', done: 'done', skipped: 'skipped' }}
      onContinue={id => id === 'check' ? onRun() : setStep('check')}
      onBack={() => setStep('check')}
      onSkip={() => setStep('ready')}
    />
  </div>
}`,
  },

  'pane-group': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/pane-group': ['paneGroup'] },
    css: ['pane-group.css'],
    run(root) {
      const names = { files: 'Files', editor: 'Editor', preview: 'Preview', output: 'Output' }
      // The layout is plain data. The host keeps it, saves it and passes it back.
      const start = { kind: 'split', id: 'root', axis: 'x', sizes: [0.3, 0.7], children: [
        { kind: 'pane', id: 'files' },
        { kind: 'split', id: 'work', axis: 'y', sizes: [0.65, 0.35], children: [
          { kind: 'pane', id: 'editor' },
          { kind: 'pane', id: 'output' },
        ] },
      ] }
      let layout = start
      const show = next => {
        layout = next
        group.update({ layout })
      }
      const group = paneGroup({
        label: 'Sample workspace',
        layout,
        paneLabel: pane => names[pane],
        renderPane(pane) {
          const body = document.createElement('div')
          body.style.cssText = 'padding: 12px'
          body.textContent = names[pane]
          return body
        },
        labels: { resize: pane => 'Resize ' + pane },
        paneLimits: pane => pane === 'output' ? { min: 64, collapsible: true } : { min: 96 },
        onLayoutChange: show,
      })
      // Puts a Preview pane beside the editor, or takes it away again.
      function splitEditor(node) {
        if (node.kind === 'pane') {
          return node.id !== 'editor' ? node : { kind: 'split', id: 'top', axis: 'x', sizes: [0.5, 0.5],
            children: [node, { kind: 'pane', id: 'preview' }] }
        }
        return node.id === 'top' ? node.children[0] : { ...node, children: node.children.map(splitEditor) }
      }
      // The group takes its size from its container.
      const frame = document.createElement('div')
      frame.style.cssText = 'height: 320px; border: 1px solid var(--rx-border); border-radius: 8px; overflow: hidden'
      frame.append(group)
      const actions = document.createElement('div')
      actions.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap'
      actions.append(
        button('Split the editor', { onPress: () => show(splitEditor(layout)) }),
        button('Reset the layout', { onPress: () => show(start) }))
      root.append(frame, actions)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/pane-group.css'
import { PaneGroup } from '@remixxx/ui/react-shell'
import type { PaneLayout } from '@remixxx/ui/pane-group'

const names: Record<string, string> = { files: 'Files', editor: 'Editor', output: 'Output' }
const start: PaneLayout = { kind: 'split', id: 'root', axis: 'x', sizes: [0.3, 0.7], children: [
  { kind: 'pane', id: 'files' },
  { kind: 'split', id: 'work', axis: 'y', sizes: [0.65, 0.35], children: [
    { kind: 'pane', id: 'editor' },
    { kind: 'pane', id: 'output' },
  ] },
] }

export default function Workspace() {
  const [layout, setLayout] = useState(start)
  return <div className="rx2" style={{ height: 320 }}>
    <PaneGroup
      label="Sample workspace"
      layout={layout}
      paneLabel={pane => names[pane] ?? pane}
      renderPane={pane => <div style={{ padding: 12 }}>{names[pane]}</div>}
      labels={{ resize: pane => 'Resize ' + pane }}
      paneLimits={pane => pane === 'output' ? { min: 64, collapsible: true } : { min: 96 }}
      onLayoutChange={setLayout}
    />
  </div>
}`,
  },

  'four-panes': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/pane-group': ['paneGroup', 'paneReflow'], '@remixxx/ui/tab-strip': ['tabStrip'] },
    css: ['pane-group.css', 'tab-strip.css'],
    run(root) {
      const names = { draft: 'Draft', notes: 'Notes', preview: 'Preview', review: 'Review' }
      const copy = { draft: 'Along the coast', notes: 'Check the date of the crossing.', preview: 'Chapter 1', review: 'Two changes' }
      const column = (id, a, b) => ({ kind: 'split', id, axis: 'y', sizes: [0.6, 0.4],
        children: [{ kind: 'pane', id: a }, { kind: 'pane', id: b }] })
      let saved = { kind: 'split', id: 'pair', axis: 'x', sizes: [0.5, 0.5],
        children: [column('left', 'draft', 'notes'), column('right', 'preview', 'review')] }
      let order = Object.keys(names), selected = 'draft', width = 0
      const frame = document.createElement('div')
      frame.style.cssText = 'height: 360px; border: 1px solid var(--rx-border); border-radius: 8px; overflow: hidden'
      const read = () => paneReflow(saved, { width: width || frame.clientWidth, compactBelow: 700, compactPane: 'all', wideAt: 1200 })
      let view = read()
      function show() {
        const next = read()
        if (view === next) return
        view = next
        group.update({ layout: view.layout })
      }
      const group = paneGroup({
        label: 'Four panels', layout: view.layout, paneLabel: id => names[id] || 'All panels',
        labels: { resize: name => 'Resize ' + name },
        paneLimits: () => ({ min: { x: 80, y: 76 } }),
        onLayoutChange(next) { saved = view.restore(next); show() },
        renderPane(id) {
          const all = id === 'all'
          const tabs = () => (all ? order : [id]).map(id => ({ id, label: names[id] }))
          const strip = tabStrip({
            label: names[id] || 'All panels', labels: { more: 'More tabs' },
            tabs: tabs(), selected: all ? selected : id,
            onSelect(tab) { selected = tab; strip.update({ selected }) },
            onReorder: all ? (tab, at) => {
              order = order.filter(id => id !== tab)
              order.splice(at, 0, tab)
              strip.update({ tabs: tabs() })
            } : undefined,
          })
          return strip
        },
        renderPanel(id) {
          const text = document.createElement('p')
          text.style.margin = '12px'
          text.textContent = copy[id]
          return text
        },
      })
      frame.append(group)
      const actions = document.createElement('div')
      actions.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap'
      for (const [name, size] of [['Auto', 0], ['Four panels', 960], ['Wide', 1280], ['Compact', 640]]) {
        actions.append(button(name, { onPress() { width = size; show() } }))
      }
      root.append(actions, frame)
      const observer = new ResizeObserver(show)
      observer.observe(frame)
      group.signal.addEventListener('abort', () => observer.disconnect(), { once: true })
      show()
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/pane-group.css'
import '@remixxx/ui/tab-strip.css'
import { PaneGroup, TabStrip, paneReflow } from '@remixxx/ui/react-shell'
import type { PaneLayout } from '@remixxx/ui/pane-group'

const names = ['Draft', 'Notes', 'Preview', 'Review']
const column = (id: string, a: string, b: string): PaneLayout => ({
  kind: 'split', id, axis: 'y', sizes: [0.6, 0.4],
  children: [{ kind: 'pane', id: a }, { kind: 'pane', id: b }],
})

export default function Four({ width = 960 }: { width?: number }) {
  const [selected, select] = useState('Draft')
  const [layout, save] = useState<PaneLayout>({ kind: 'split', id: 'pair', axis: 'x', sizes: [0.5, 0.5],
    children: [column('left', 'Draft', 'Notes'), column('right', 'Preview', 'Review')] })
  const view = paneReflow(layout, { width, compactBelow: 700, compactPane: 'all', wideAt: 1200 })
  return <div className="rx2" style={{ height: 360 }}>
    <PaneGroup label="Four panels" layout={view.layout}
      labels={{ resize: name => 'Resize ' + name }} paneLabel={id => id}
      onLayoutChange={next => save(view.restore(next))}
      renderPane={id => <TabStrip label={id} labels={{ more: 'More tabs' }}
        tabs={(id === 'all' ? names : [id]).map(id => ({ id, label: id }))}
        selected={id === 'all' ? selected : id} onSelect={tab => select(tab)} />}
      renderPanel={tab => <p>{tab}</p>} />
  </div>
}`,
  },
  dialog: {
    uses: { '@remixxx/ui': ['button', 'panel', 'setting'], '@remixxx/ui/dialog': ['dialog'], '@remixxx/ui/form-field': ['formField'] },
    css: ['dialog.css', 'form-field.css'],
    run(root) {
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'No project yet'
      const name = formField({ label: 'Project name', name: 'name', required: true, autofocus: true, placeholder: 'Sample project' })
      const form = document.createElement('form')
      form.id = 'sample-project'
      form.noValidate = true
      form.append(name)
      // The submit button is in the footer and reaches the form through its `form` attribute.
      const cancel = button('Cancel', { onPress: () => sheet.update({ open: false }) })
      const create = button('Create', { tone: 'primary' })
      create.type = 'submit'
      create.setAttribute('form', form.id)
      const actions = document.createElement('div')
      actions.style.cssText = 'display: flex; gap: 8px'
      actions.append(cancel, create)
      const sheet = dialog({
        title: 'New project',
        description: 'Saving takes a second. Until it ends the dialog cannot be left.',
        content: form,
        footer: actions,
        open: false,
        onClose: () => sheet.update({ open: false }),
      })
      form.addEventListener('submit', event => {
        event.preventDefault()
        const title = String(new FormData(form).get('name')).trim()
        if (!title) return name.update({ error: 'Enter a name.' })
        name.update({ error: undefined })
        // Busy locks Close, Escape and a press outside. The host locks its own buttons.
        sheet.update({ busy: true })
        cancel.disabled = create.disabled = true
        setTimeout(() => {
          cancel.disabled = create.disabled = false
          sheet.update({ busy: false, open: false })
          status.textContent = 'Created “' + title + '”'
          form.reset()
        }, 1000)
      }, { signal: sheet.signal })
      // In a form the value of a row is a quiet button. A button with a colour keeps its own look.
      const say = text => () => { status.textContent = text }
      const share = dialog({
        title: 'Share the project',
        surface: 'form',
        content: panel(
          setting('Who can open it', button('Anyone with the link', { after: 'chevronDown', onPress: say('Asked who can open it') })),
          setting('Link', button('Copy', { tone: 'solid', onPress: say('Copied the link') })),
          setting('Team', button('Invite', { tone: 'primary', onPress: say('Asked whom to invite') })),
        ),
        open: false,
        onClose: () => share.update({ open: false }),
      })
      root.append(button('New project', { onPress: () => sheet.update({ open: true }) }), button('Share', { onPress: () => share.update({ open: true }) }), status)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/dialog.css'
import '@remixxx/ui/form-field.css'
import { Dialog, FormField } from '@remixxx/ui/react-dialogs'

export default function NewProject({ onCreate }: { onCreate(name: string): Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  async function submit(event: { preventDefault(): void }) {
    event.preventDefault()
    if (!name.trim()) return setError('Enter a name.')
    setError('')
    setBusy(true)
    try {
      await onCreate(name.trim())
      setOpen(false)
    } catch (problem) {
      setError(String(problem))
    } finally {
      setBusy(false)
    }
  }
  return <div className="rx2">
    <button className="r-button" onClick={() => setOpen(true)}>New project</button>
    <Dialog
      title="New project"
      open={open}
      busy={busy}
      onClose={() => setOpen(false)}
      content={<form id="sample-project" noValidate onSubmit={submit}>
        <FormField label="Project name" required autofocus value={name} onChange={setName} error={error} />
      </form>}
      footer={<button className="r-button" data-tone="primary" form="sample-project" disabled={busy}>Create</button>}
    />
  </div>
}`,
  },

  confirm: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/confirm': ['confirm'] },
    css: ['dialog.css'],
    run(root) {
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing decided yet'
      // Stands for the host's work. While it runs the confirmation stays open and locked.
      const work = () => new Promise(done => setTimeout(done, 800))
      const archive = button('Archive the notes', {
        async onPress() {
          const confirmed = await confirm({
            title: 'Archive the sample notes?',
            text: 'They leave the list. You can restore them later.',
            action: 'Archive',
            run: work,
          })
          status.textContent = confirmed ? 'Notes archived' : 'Archive cancelled'
        },
      })
      const remove = button('Delete the notes', {
        tone: 'danger',
        async onPress() {
          const confirmed = await confirm({
            title: 'Delete the sample notes?',
            text: 'This cannot be undone.',
            action: 'Delete',
            danger: true,
            // The button unlocks when the phrase matches exactly, upper and lower case included.
            typed: 'delete',
            run: work,
          })
          status.textContent = confirmed ? 'Notes deleted' : 'Delete cancelled'
        },
      })
      const actions = document.createElement('div')
      actions.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap'
      actions.append(archive, remove)
      root.append(actions, status)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/dialog.css'
import { ConfirmDialog } from '@remixxx/ui/react-dialogs'

export default function DeleteNotes({ onDelete }: { onDelete(): Promise<void> }) {
  const [asking, setAsking] = useState(false)
  const [status, setStatus] = useState('Nothing decided yet')
  return <div className="rx2">
    <button className="r-button" data-tone="danger" onClick={() => setAsking(true)}>Delete the notes</button>
    <p role="status">{status}</p>
    <ConfirmDialog
      open={asking}
      title="Delete the sample notes?"
      text="This cannot be undone."
      action="Delete"
      danger
      typed="delete"
      run={onDelete}
      onResult={confirmed => {
        setAsking(false)
        setStatus(confirmed ? 'Notes deleted' : 'Delete cancelled')
      }}
    />
  </div>
}`,
  },

  viewer: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/viewer': ['viewer'] },
    css: ['dialog.css', 'viewer.css'],
    run(root) {
      const picture = document.createElement('canvas')
      picture.width = 960
      picture.height = 540
      picture.setAttribute('role', 'img')
      picture.setAttribute('aria-label', 'Sample picture: a blue field with a circle')
      const draw = picture.getContext('2d')
      draw.fillStyle = '#2c67c5'
      draw.fillRect(0, 0, 960, 540)
      draw.fillStyle = '#ffffff'
      draw.arc(480, 270, 120, 0, 2 * Math.PI)
      draw.fill()
      const view = viewer({
        title: 'Picture', content: picture, open: false, zoom: 1,
        labels: { zoom: 'Zoom', zoomIn: 'Larger', zoomOut: 'Smaller' },
        // The host owns the zoom and whether the viewer is open.
        onZoom: zoom => view.update({ zoom }),
        onClose: () => view.update({ open: false, zoom: 1 }),
      })
      root.append(button('Show the picture', { onPress: () => view.update({ open: true }) }), view)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/dialog.css'
import '@remixxx/ui/viewer.css'
import { Viewer } from '@remixxx/ui/react-dialogs'

export default function Picture({ src = 'picture.png' }: { src?: string }) {
  const [open, setOpen] = useState(false)
  return <div className="rx2">
    <button className="r-button" onClick={() => setOpen(true)}>Show the picture</button>
    <Viewer title="Picture" open={open} onClose={() => setOpen(false)} content={<img src={src} alt="Sample" />} />
  </div>
}`,
  },

  'sort-list': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/dialog': ['dialog'], '@remixxx/ui/sort-list': ['sortList'] },
    css: ['dialog.css', 'sort-list.css'],
    run(root) {
      const rows = [
        { id: 'chat', label: 'Chat', glyph: 'chat', checked: true },
        { id: 'files', label: 'Files', glyph: 'folder', checked: true },
        { id: 'schedule', label: 'Schedule', glyph: 'calendar' },
        { id: 'apps', label: 'Apps', glyph: 'apps', checked: true },
      ]
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      const list = sortList({
        label: 'Rows of the sidebar', title: 'Customize sidebar', items: rows,
        // The host owns the rows: it takes the new order and shows it.
        onChange: items => {
          list.update({ items })
          status.textContent = 'Shown: ' + items.filter(item => item.checked).map(item => item.label).join(', ')
        },
        onDone: () => view.update({ open: false }),
      })
      const place = document.createElement('div')
      place.style.cssText = 'inline-size: min(100%, 320px); block-size: 168px'
      place.append(button('Customize', { onPress: () => view.update({ open: true }) }))
      // `over` puts the dialog at the place of what it changes.
      const view = dialog({ title: 'Customize sidebar', titleHidden: true, over: place, content: list, open: false, onClose: () => view.update({ open: false }) })
      root.append(place, status, view)
    },
    react: `import { useRef, useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/dialog.css'
import '@remixxx/ui/sort-list.css'
import { Dialog, SortList } from '@remixxx/ui/react-dialogs'
import type { SortItem } from '@remixxx/ui/sort-list'

export default function Customize() {
  const place = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<SortItem[]>([
    { id: 'chat', label: 'Chat', glyph: 'chat', checked: true },
    { id: 'files', label: 'Files', glyph: 'folder', checked: true },
    { id: 'schedule', label: 'Schedule', glyph: 'calendar' },
  ])
  return <div className="rx2">
    <div ref={place} style={{ inlineSize: 320, blockSize: 168 }}>
      <button className="r-button" onClick={() => setOpen(true)}>Customize</button>
    </div>
    <Dialog title="Customize sidebar" titleHidden over={() => place.current} open={open} onClose={() => setOpen(false)}
      content={<SortList label="Rows of the sidebar" title="Customize sidebar" items={items} onChange={setItems} onDone={() => setOpen(false)} />} />
  </div>
}`,
  },

  'card-grid': {
    uses: { '@remixxx/ui': ['iconButton'], '@remixxx/ui/card-grid': ['cardGrid'] },
    css: ['card-grid.css'],
    run(root) {
      const kinds = [['portfolio', 'Portfolio', 'Site'], ['notes', 'Notes', 'Page'], ['report', 'Report', 'Table']]
      const cards = current => kinds.map(([id, label, note], index) => {
        const picture = document.createElement('span')
        picture.style.cssText = `inline-size: 60%; aspect-ratio: 16 / 9; border-radius: 8px; background: linear-gradient(135deg, hsl(${200 + index * 50} 60% 62%), hsl(${240 + index * 50} 55% 42%))`
        return { id, label, note, picture, actions: iconButton('Actions for ' + label, 'more'), current: id === current }
      })
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'No template chosen'
      const grid = cardGrid({
        label: 'Templates', min: 160, items: cards(),
        onSelect(id) {
          grid.update({ items: cards(id) })
          status.textContent = 'Chosen: ' + kinds.find(kind => kind[0] === id)[1]
        },
      })
      root.append(grid, status)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/card-grid.css'
import { CardGrid } from '@remixxx/ui/react-dialogs'

const templates = [
  { id: 'portfolio', label: 'Portfolio', note: 'Site', colour: '#5b8def' },
  { id: 'notes', label: 'Notes', note: 'Page', colour: '#a06cd5' },
]

export default function Templates() {
  const [chosen, setChosen] = useState<string>()
  return <div className="rx2">
    <CardGrid label="Templates" min={160} onSelect={setChosen} items={templates.map(({ colour, ...item }) => ({
      ...item, current: item.id === chosen,
      picture: <span style={{ inlineSize: '60%', aspectRatio: '16 / 9', borderRadius: 8, background: colour }} />,
    }))} />
  </div>
}`,
  },

  page: {
    uses: { '@remixxx/ui': ['button', 'pageTabs'], '@remixxx/ui/page': ['itemList', 'page'] },
    css: ['page.css'],
    run(root) {
      const tasks = [['digest', 'Weekly digest', 'Monday at 9:00', 'Weekly'], ['backup', 'Back up the notes', 'Today at 18:00', 'Daily'], ['links', 'Check the links', 'Paused', 'Hourly']]
      let order = 'ascending', open, filter = 'all'
      const rows = () => tasks.filter(task => filter === 'all' || task[2] === 'Paused').sort((a, b) => a[1].localeCompare(b[1]) * (order === 'ascending' ? 1 : -1))
        .map(([id, title, next, repeats]) => ({ id, title, cells: [next, repeats], current: id === open }))
      const list = itemList({
        label: 'Scheduled tasks', kind: 'table', whole: true, items: rows(), sort: { id: 'task', order },
        columns: [{ id: 'task', label: 'Task', sortable: true }, { id: 'next', label: 'Next run' }, { id: 'repeats', label: 'Repeats' }],
        sortLabel: (label, order) => label + ', ' + order,
        onSort() {
          order = order === 'ascending' ? 'descending' : 'ascending'
          list.update({ items: rows(), sort: { id: 'task', order } })
        },
        onOpen(id) {
          open = id
          list.update({ items: rows() })
        },
      })
      const view = page({
        title: 'Scheduled', level: 3, width: 'fill', content: list,
        tabs: pageTabs('Tasks', [{ label: 'All', value: 'all', count: tasks.length }, { label: 'Paused', value: 'paused', count: 1 }], 'all',
          value => { filter = value; list.update({ items: rows() }) }),
        actions: button('Add', { tone: 'solid', size: 'medium', glyph: 'plus' }),
      })
      view.style.blockSize = '320px'
      root.append(view)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/page.css'
import { ItemList, Page } from '@remixxx/ui/react-settings'
import { PageTabs } from '@remixxx/ui/react'

const files = [
  { id: 'plan', title: 'Plan for spring', meta: ['Page', '2d ago'] },
  { id: 'budget', title: 'Budget', meta: ['Sheet', '1w ago'] },
]

export default function Files() {
  const [chosen, setChosen] = useState<string[]>([])
  const [view, setView] = useState('All')
  return <div className="rx2">
    <Page title="Files" level={3} tabs={<PageTabs label="Files" value={view} options={['All', 'Selected']} onChange={setView} />} actions={<button className="r-button" data-tone="solid" data-size="medium">New</button>}
      content={<ItemList label="Files" onOpen={() => {}} items={files.filter(f => view === 'All' || chosen.includes(f.id)).map(file => ({
        ...file, cells: ['You'], selected: chosen.includes(file.id), selectLabel: 'Select ' + file.title,
      }))} columns={[{ id: 'name' }, { id: 'owner', width: 120 }]}
        onSelect={(id, on) => setChosen(on ? [...chosen, id] : chosen.filter(other => other !== id))} />} />
  </div>
}`,
  },

  'form-field': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/form-field': ['formField'] },
    css: ['form-field.css'],
    run(root) {
      const valid = text => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text)
      // The host validates and passes the message. The field shows it and announces it once.
      const email = formField({
        label: 'Email',
        name: 'email',
        type: 'email',
        required: true,
        autocomplete: 'off',
        placeholder: 'name@example.com',
        hint: 'The sample sends nothing.',
        onChange: text => email.update({ error: !text || valid(text) ? undefined : 'Enter an address like name@example.com.' }),
      })
      const budget = formField({ label: 'Monthly budget', name: 'budget', type: 'number', prefix: '$', suffix: 'per month' })
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      const form = document.createElement('form')
      form.noValidate = true
      form.style.cssText = 'display: grid; gap: 16px; max-width: 360px'
      const check = button('Check', { tone: 'primary' })
      check.type = 'submit'
      check.style.justifySelf = 'start'
      form.append(email, budget, check)
      form.addEventListener('submit', event => {
        event.preventDefault()
        const text = String(new FormData(form).get('email'))
        email.update({ error: valid(text) ? undefined : text ? 'Enter an address like name@example.com.' : 'Enter an email address.' })
        status.textContent = valid(text) ? 'The form is valid' : ''
      }, { signal: email.signal })
      root.append(form, status)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/form-field.css'
import { FormField } from '@remixxx/ui/react-dialogs'

const valid = (text: string) => /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(text)

export default function Contact() {
  const [email, setEmail] = useState('')
  const [plan, setPlan] = useState('monthly')
  return <form className="rx2" noValidate>
    <FormField
      label="Email" type="email" name="email" required placeholder="name@example.com"
      hint="The sample sends nothing."
      value={email} onChange={setEmail}
      error={!email || valid(email) ? '' : 'Enter an address like name@example.com.'}
    />
    <FormField
      label="Plan"
      control={link => <select {...link} name="plan" value={plan} onChange={event => setPlan(event.currentTarget.value)}>
        <option value="monthly">Monthly</option>
        <option value="yearly">Yearly</option>
      </select>}
    />
  </form>
}`,
  },

  'field-result': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/form-field': ['formField'], '@remixxx/ui/settings': ['settingsPage', 'settingsSection', 'settingsRow'] },
    css: ['form-field.css', 'settings.css'],
    run(root) {
      // The sample checks nothing: it waits a moment and passes a name that ends in .sample.
      const check = (part, value) => {
        part.update({ result: { tone: 'working', text: 'Testing the sample store…' } })
        setTimeout(() => part.update({
          result: value.endsWith('.sample') ? { tone: 'passed', text: 'Read and write passed · it answers in 3 ms' } : { tone: 'failed', text: 'The sample store did not answer. Nothing was changed.' },
        }), 900)
      }
      let name = 'notes.sample'
      const file = formField({
        label: 'File name of the sample store', value: name, code: true, hint: 'A name that ends in .sample passes the test.', result: null,
        onChange(value) { name = value; file.update({ value, result: null }) },
      })
      const row = settingsRow({
        title: 'Sample store', hint: 'Where the sample keeps its notes.', result: null,
        control: button('Test', { tone: 'outline', size: 'small', label: 'Test the sample store', onPress() { check(row, 'store.sample') } }),
      })
      root.append(file, button('Test the file name', { tone: 'outline', onPress() { check(file, name) } }),
        settingsPage({ title: 'Sample connections', content: settingsSection({ title: 'Store', content: row }) }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/form-field.css'
import '@remixxx/ui/settings.css'
import { useState } from 'react'
import type { FieldResult } from '@remixxx/ui/form-field'
import { FormField } from '@remixxx/ui/react-dialogs'
import { SettingsRow } from '@remixxx/ui/react-settings'

export default function Store() {
  const [result, setResult] = useState<FieldResult | null>({ tone: 'passed', text: 'Read and write passed · it answers in 3 ms' })
  const test = () => setResult({ tone: 'working', text: 'Testing the sample store…' })
  return <div className="rx2">
    <FormField label="File name of the sample store" code hint="A name that ends in .sample passes the test." result={result} />
    <SettingsRow title="Sample store" hint="Where the sample keeps its notes." result={result}
      control={<button className="r-button" data-tone="outline" data-size="small" aria-label="Test the sample store" onClick={test}>Test</button>} />
  </div>
}`,
  },

  toast: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/toast': ['toast', 'toaster'] },
    // ui.css already holds the styles of the toasts.
    css: [],
    run(root) {
      // One toaster for the document, mounted once. Three toasts show, the others wait.
      root.append(toaster({ max: 3, queue: 20 }))
      let count = 0
      const save = button('Save', {
        tone: 'primary',
        onPress() {
          // A toast with the ID of one that is shown replaces it in place.
          const id = toast({ id: 'sample-save', title: 'Saving', glyph: 'loader', duration: 0, dismissible: false })
          setTimeout(() => toast({ id, tone: 'success', title: 'Saved', text: 'The sample kept nothing.' }), 1200)
        },
      })
      const add = button('Add a toast', {
        onPress: () => toast({ title: 'Note ' + ++count, text: 'Each new toast joins the stack.' }),
      })
      const fail = button('Show an error', {
        onPress: () => toast({
          tone: 'error', title: 'The sample upload failed', text: 'Nothing was sent.', duration: 20000,
          action: { label: 'Try again', run: () => toast({ tone: 'success', title: 'Uploaded' }) },
        }),
      })
      const clear = button('Dismiss all', { tone: 'ghost', onPress: () => toast.dismiss() })
      const actions = document.createElement('div')
      actions.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap'
      actions.append(save, add, fail, clear)
      root.append(actions)
    },
    react: `import '@remixxx/ui/ui.css'
import { Toaster, toast } from '@remixxx/ui/react-dialogs'

/** In the root layout, once. It also shows what DOM code sends with toast() from '@remixxx/ui/toast'. */
export default function Layout() {
  return <div className="rx2">
    <button className="r-button" onClick={save}>Save</button>
    <Toaster max={3} queue={20} />
  </div>
}

function save() {
  const id = toast({ id: 'sample-save', title: 'Saving', glyph: 'loader', duration: 0, dismissible: false })
  setTimeout(() => toast({ id, tone: 'success', title: 'Saved', text: <em>The sample kept nothing.</em> }), 1200)
}`,
  },

  tooltip: {
    uses: { '@remixxx/ui': ['iconButton'], '@remixxx/ui/tooltip': ['tooltip'] },
    css: ['tooltip.css'],
    run(root) {
      const bar = document.createElement('div')
      bar.style.cssText = 'display: flex; gap: 4px'
      // The shortcut is display text. The host owns the key binding.
      const tips = [
        ['Search', 'search', 'Find a note by its text', '⌘K'],
        ['New note', 'plus', 'Start an empty note', '⌘N'],
      ]
      for (const [name, glyph, text, shortcut] of tips) {
        const target = iconButton(name, glyph)
        // The button keeps its own name. The tooltip replaces the browser's title.
        target.removeAttribute('title')
        tooltip(target, { text, shortcut, side: 'bottom' })
        bar.append(target)
      }
      const pin = iconButton('Pin', 'pin', () => {
        const pinned = pin.getAttribute('aria-pressed') !== 'true'
        pin.setAttribute('aria-pressed', String(pinned))
        tip.update({ text: pinned ? 'Let the note move again' : 'Keep the note at the top' })
      })
      pin.removeAttribute('title')
      pin.setAttribute('aria-pressed', 'false')
      const tip = tooltip(pin, { text: 'Keep the note at the top', shortcut: '⌥⌘P', side: 'bottom' })
      bar.append(pin)
      root.append(bar)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/tooltip.css'
import { Tooltip } from '@remixxx/ui/react-dialogs'

export default function SearchButton({ onSearch }: { onSearch(): void }) {
  return <div className="rx2">
    <Tooltip text="Find a note by its text" shortcut="⌘K" side="bottom">
      <button className="r-button" aria-label="Search" onClick={onSearch}>⌕</button>
    </Tooltip>
  </div>
}`,
  },

  menu: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/menu': ['menu'] },
    css: ['menu.css'],
    run(root) {
      let layout = 'side'
      let wrap = true
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing chosen'
      const items = () => [
        { id: 'note', label: 'New note', hint: 'An empty page', glyph: 'edit', shortcut: '⌘N' },
        { id: 'import', label: 'Import', glyph: 'upload', disabled: true, detail: 'Soon' },
        // A typed action: the item carries it as attributes, and onSelect gets it after the ID.
        { id: 'copy', label: 'Copy as text', glyph: 'copy', action: 'notes.copy', args: { format: 'text' } },
        { kind: 'group', label: 'Layout', select: 'one', items: [
          { id: 'side', label: 'Side by side', checked: layout === 'side' },
          { id: 'stacked', label: 'Stacked', checked: layout === 'stacked' },
        ] },
        { kind: 'group', items: [{ id: 'wrap', label: 'Wrap lines', checked: wrap }] },
        { kind: 'separator' },
        { kind: 'submenu', id: 'recent', label: 'Recent notes', glyph: 'clock', width: 200,
          search: { placeholder: 'Search notes', empty: 'No note found', count: left => left + (left === 1 ? ' note' : ' notes') }, items: [
          { id: 'open:budget', label: 'Budget' },
          { id: 'open:roadmap', label: 'Roadmap' },
          { id: 'open:garden', label: 'Garden plan' },
          { id: 'open:recipes', label: 'Recipes' },
          { id: 'open:reading', label: 'Reading list' },
        ] },
        { id: 'delete', label: 'Delete all notes', glyph: 'trash', tone: 'danger' },
      ]
      let open = null
      const show = anchor => {
        open = anchor
        view.update({ anchor })
      }
      // The host owns the state: it closes the menu, and it passes the new items after a choice.
      const view = menu({
        label: 'Notes',
        items: items(),
        anchor: null,
        onSelect(id, typed) {
          if (id === 'side' || id === 'stacked') layout = id
          if (id === 'wrap') wrap = !wrap
          status.textContent = 'Chosen: ' + (typed ? typed.action + ' ' + JSON.stringify(typed.args) : id)
          view.update({ items: items() })
          show(null)
        },
        onClose: () => show(null),
      })
      const trigger = button('Notes', { after: 'chevronDown' })
      // The menu answers on pointer down. A second press on its button closes it, and Enter or Space opens it.
      trigger.addEventListener('pointerdown', () => show(open === trigger ? null : trigger))
      trigger.addEventListener('click', event => { if (!event.detail) show(trigger) })
      const area = document.createElement('p')
      area.textContent = 'Or press the right mouse button here for the same menu at the pointer.'
      area.addEventListener('contextmenu', event => {
        event.preventDefault()
        show({ x: event.clientX, y: event.clientY })
      })
      // A menu that stays open: each choice changes something in it, and only Escape or a press outside closes it.
      const shown = { notes: true, tasks: false }
      let size = 100
      const options = () => [
        { kind: 'head', label: 'All notes', glyph: 'folder' },
        { kind: 'separator' },
        { kind: 'group', label: 'Show', action: { id: 'defaults', label: 'Show everything', glyph: 'reset' }, items: [
          { id: 'notes', label: 'Notes', glyph: 'edit', switch: shown.notes },
          { id: 'tasks', label: 'Tasks', glyph: 'check', switch: shown.tasks },
        ] },
        { kind: 'separator' },
        { kind: 'stepper', label: 'Text size', value: size + '%',
          less: { id: 'smaller', label: 'Smaller text', disabled: size <= 80 },
          more: { id: 'larger', label: 'Larger text', disabled: size >= 140 },
          reset: { id: 'normal', label: 'Normal text size', disabled: size === 100 } },
      ]
      const settings = menu({
        label: 'View of all notes',
        width: 220,
        items: options(),
        anchor: null,
        onSelect(id) {
          if (id === 'smaller') size -= 10
          else if (id === 'larger') size += 10
          else if (id === 'normal') size = 100
          else if (id === 'defaults') shown.notes = shown.tasks = true
          else shown[id] = !shown[id]
          settings.update({ items: options() })
        },
        onClose: () => settings.update({ anchor: null }),
      })
      const views = button('View', { after: 'chevronDown' })
      views.addEventListener('pointerdown', () => settings.update({ anchor: views.ariaExpanded === 'true' ? null : views }))
      views.addEventListener('click', event => { if (!event.detail) settings.update({ anchor: views }) })
      // A long list to choose one from, with a search field and no line under it.
      let language = 'English'
      const languages = () => ['English', 'French', 'German', 'Italian', 'Portuguese', 'Romanian', 'Spanish', 'Turkish'].map(name => ({ id: name, label: name, title: name + ', for the whole app', checked: name === language }))
      const list = menu({
        label: 'Language',
        width: 240,
        maxHeight: 230,
        search: { placeholder: 'Search languages', empty: 'No language found', line: false },
        items: [{ kind: 'group', select: 'one', items: languages() }],
        // The foot stays in view while the languages scroll, and a search never hides it.
        foot: [{ id: 'add-language', label: 'Add a language…', glyph: 'plus' }],
        anchor: null,
        onSelect(id) {
          if (id === 'add-language') return list.update({ anchor: null })
          language = id
          tongue.textContent = 'Language: ' + id
          list.update({ anchor: null, items: [{ kind: 'group', select: 'one', items: languages() }] })
        },
        onClose: () => list.update({ anchor: null }),
      })
      const tongue = button('Language: English')
      tongue.addEventListener('pointerdown', () => list.update({ anchor: tongue.ariaExpanded === 'true' ? null : tongue }))
      tongue.addEventListener('click', event => { if (!event.detail) list.update({ anchor: tongue }) })
      // Shortcuts, each with a pin of its own: a press on the pin keeps the menu open.
      const pinned = { page: true, chat: true, slides: false }
      const targets = () => [['page', 'Page', 'file'], ['chat', 'Side chat', 'chat', '⌥⌘S'], ['slides', 'Slides', 'layers']].map(([id, label, glyph, shortcut]) => ({ id, label, glyph, shortcut, pin: { id: 'pin-' + id, label: 'Pin ' + label, checked: pinned[id] } }))
      const shortcuts = menu({
        label: 'Shortcuts',
        width: 288,
        keys: 'capsule',
        items: targets(),
        anchor: null,
        onSelect(id) {
          if (id.startsWith('pin-')) { pinned[id.slice(4)] = !pinned[id.slice(4)]; shortcuts.update({ items: targets() }) }
          else { status.textContent = 'Opened: ' + id; shortcuts.update({ anchor: null }) }
        },
        onClose: () => shortcuts.update({ anchor: null }),
      })
      const more = button('Shortcuts')
      more.addEventListener('pointerdown', () => shortcuts.update({ anchor: more.ariaExpanded === 'true' ? null : more }))
      more.addEventListener('click', event => { if (!event.detail) shortcuts.update({ anchor: more }) })
      // A list of themes, each with a sample of its colours, and descriptions in the size of the label.
      const themes = menu({
        label: 'Theme',
        width: 240,
        ground: 'solid',
        hintSize: 'body-compact',
        labels: 'medium',
        items: [
          { id: 'night', label: 'Night', preview: { text: 'Aa', color: '#7cb0ff', background: '#15181d' }, checked: true },
          { id: 'paper', label: 'Paper', preview: { text: 'Aa', color: '#7a4a12', background: '#f7f1e3' }, checked: false },
          { kind: 'separator' },
          { id: 'system', label: 'As the computer', hint: 'Changes in the evening' },
        ],
        anchor: null,
        onSelect(id) { status.textContent = 'Theme: ' + id; themes.update({ anchor: null }) },
        onClose: () => themes.update({ anchor: null }),
      })
      const theme = button('Theme')
      theme.addEventListener('pointerdown', () => themes.update({ anchor: theme.ariaExpanded === 'true' ? null : theme }))
      theme.addEventListener('click', event => { if (!event.detail) themes.update({ anchor: theme }) })
      // A few places to choose from, in roomy rows.
      const places = menu({
        label: 'Place',
        hintSize: 'large',
        items: [
          { id: 'notes', label: 'Notes', hint: 'Write and collect', glyph: 'edit', checked: true },
          { id: 'tasks', label: 'Tasks', hint: 'Plan the week', glyph: 'calendar', checked: false },
        ],
        anchor: null,
        onSelect(id) { status.textContent = 'Place: ' + id; places.update({ anchor: null }) },
        onClose: () => places.update({ anchor: null }),
      })
      const place = button('Place')
      place.addEventListener('pointerdown', () => places.update({ anchor: place.ariaExpanded === 'true' ? null : place }))
      place.addEventListener('click', event => { if (!event.detail) places.update({ anchor: place }) })
      root.append(trigger, views, tongue, theme, more, place, area, status, view, settings, list, themes, shortcuts, places)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/menu.css'
import { useState } from 'react'
import { Menu } from '@remixxx/ui/react-shell'

export default function NotesMenu({ onCommand }: { onCommand(id: string): void }) {
  const [anchor, setAnchor] = useState<Element | null>(null)
  return <div className="rx2">
    <button className="r-button" onPointerDown={event => setAnchor(anchor ? null : event.currentTarget)}>Notes</button>
    <Menu
      label="Notes"
      anchor={anchor}
      items={[
        { id: 'note', label: 'New note', glyph: 'edit', shortcut: '⌘N' },
        { kind: 'separator' },
        { id: 'delete', label: 'Delete all notes', glyph: 'trash', tone: 'danger' },
      ]}
      onSelect={id => { setAnchor(null); onCommand(id) }}
      onClose={() => setAnchor(null)}
    />
  </div>
}`,
  },

  thread: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/thread': ['thread'], '@remixxx/ui/viewer': ['viewer'] },
    css: ['dialog.css', 'viewer.css', 'thread.css'],
    run(root) {
      const reply = '## What changed\n\nThe build is **4.8% faster**. Two steps moved:\n\n- `lint` runs before the tests\n- the bundle is written once\n\n| Step | Before | After |\n|:--|--:|--:|\n| Build | 1,240 ms | 1,180 ms |\n| Tests | 8,410 ms | 8,395 ms |\n\nThe numbers are in [the report](reports/build.md).'
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing pressed yet'
      const chat = thread({
        label: 'Sample conversation',
        messages: [{ id: 'q0', from: 'user', separator: { label: 'Today', detail: '9:41' }, parts: [{ kind: 'text', id: 'text', text: 'What changed in the build?' }] }],
        empty: 'Ask anything.',
        maxOutput: 200,
        labels: {
          assistant: 'Assistant', user: 'You', copy: 'Copy', copied: 'Copied',
          waiting: 'waiting', running: 'running', done: 'done', failed: 'failed', toEnd: 'Jump to the end',
          trimmed: lines => lines + ' earlier lines not shown',
          diff: { totals: (added, removed) => added + ' added, ' + removed + ' removed', added: 'added', removed: 'removed', newFile: 'new', deletedFile: 'deleted' },
          // Each of these words switches its control on.
          showMore: 'Show more', showLess: 'Show less', copyTable: 'Copy the table', expandTable: 'Show the table large',
        },
        onAction(message, action) { status.textContent = 'Pressed ' + action + ' on ' + message },
        onOpenLink(href) { status.textContent = 'Asked to open ' + href },
        onExpandTable(markdown, table) {
          const copy = document.createElement('div')
          copy.className = 'ui-md'
          copy.append(table.cloneNode(true))
          large.update({ content: copy, open: true })
        },
      })
      const large = viewer({ title: 'Table', frame: 'card', content: '', open: false, onClose: () => large.update({ open: false }) })
      let turn = 0
      let timer = 0
      // A reply arrives in small pieces. The thread stores each one and draws once per frame.
      function answer() {
        const id = 'a' + ++turn
        let sent = 0
        clearInterval(timer)
        if (turn > 1) chat.addMessage({ id: 'q' + turn, from: 'user', parts: [{ kind: 'text', id: 'text', text: 'And once more?' }] })
        chat.addMessage({ id, from: 'assistant', state: { status: 'pending' }, parts: [
          { kind: 'group', id: 'work', label: 'Worked for 3s', parts: [{ kind: 'tools', id: 'tools', label: 'Ran 1 command', items: [
            { id: 'run', label: 'Ran npm run build', glyph: 'terminal', parts: [{ kind: 'command', id: 'build', command: 'npm run build', output: 'built in 1,180 ms\n' }] },
          ] }] },
          { kind: 'markdown', id: 'text', text: '' },
        ] })
        chat.scrollToEnd()
        timer = setInterval(() => {
          chat.appendText(id, 'text', reply.slice(sent, sent += 4))
          if (sent < reply.length) return
          clearInterval(timer)
          chat.setPart(id, { kind: 'files', id: 'files', label: 'Edited 2 files', actions: [{ id: 'undo', label: 'Undo', glyph: 'undo' }], files: [{ path: 'scripts/build.js', added: 12, removed: 4 }, { path: 'reports/build.md', added: 9, removed: 0 }] })
          chat.updateMessage(id, { state: { status: 'done' }, hint: 'Sample reply', actions: [{ id: 'copy', label: 'Copy', glyph: 'copy' }, { id: 'retry', label: 'Try again', glyph: 'refresh' }] })
        }, 20)
      }
      chat.signal.addEventListener('abort', () => clearInterval(timer))
      // The thread is a scroll area: its container gives it a height.
      const frame = document.createElement('div')
      frame.style.cssText = 'height: 360px; border: 1px solid var(--rx-border); border-radius: 8px; overflow: hidden'
      frame.append(chat)
      root.append(frame, button('Ask', { onPress: answer }), status, large)
      answer()
    },
    react: `import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/thread.css'
import { Thread } from '@remixxx/ui/react-shell'
import type { ThreadElement } from '@remixxx/ui/react-shell'
import type { ThreadLabels, ThreadMessage } from '@remixxx/ui/thread'

const labels: ThreadLabels = {
  assistant: 'Assistant', user: 'You', copy: 'Copy', copied: 'Copied',
  waiting: 'waiting', running: 'running', done: 'done', failed: 'failed', toEnd: 'Jump to the end',
  trimmed: lines => lines + ' earlier lines not shown',
  diff: { totals: (added, removed) => added + ' added, ' + removed + ' removed', added: 'added', removed: 'removed', newFile: 'new', deletedFile: 'deleted' },
}
const first: readonly ThreadMessage<ReactNode>[] = [
  { id: 'q0', from: 'user', parts: [{ kind: 'text', id: 'text', text: 'What changed in the build?' }] },
]
const reply = 'The build is **4.8% faster**: \`lint\` runs before the tests, and the bundle is written once.'

export default function Conversation() {
  const chat = useRef<ThreadElement>(null)
  const turn = useRef(0)
  const [note, setNote] = useState('Nothing pressed yet')
  // The list stays as it is. What streams goes through the handle, and the thread keeps it.
  function answer() {
    const id = 'a' + ++turn.current
    let sent = 0
    chat.current?.addMessage({ id, from: 'assistant', state: { status: 'pending' }, parts: [{ kind: 'markdown', id: 'text', text: '' }] })
    const timer = setInterval(() => {
      chat.current?.appendText(id, 'text', reply.slice(sent, sent += 4))
      if (sent < reply.length) return
      clearInterval(timer)
      chat.current?.updateMessage(id, { state: { status: 'done' }, actions: [{ id: 'copy', label: 'Copy', glyph: 'copy' }] })
    }, 20)
  }
  return <div className="rx2">
    <div style={{ height: 360 }}>
      <Thread
        ref={chat}
        label="Sample conversation"
        messages={first}
        empty="Ask anything."
        maxOutput={200}
        labels={labels}
        onAction={(message, action) => setNote('Pressed ' + action + ' on ' + message)}
        onOpenLink={href => setNote('Asked to open ' + href)}
      />
    </div>
    <button onClick={answer}>Ask</button>
    <p role="status">{note}</p>
  </div>
}`,
  },

  'profile-head': {
    uses: { '@remixxx/ui/profile-head': ['profileHead'], '@remixxx/ui/thread': ['thread'], '@remixxx/ui/menu': ['menu'] },
    css: ['thread.css', 'menu.css'],
    run(root) {
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing pressed yet'
      const react = { id: 'react', label: 'Choose a reaction', glyph: 'face', popup: true }, reply = { id: 'reply', label: 'Reply', glyph: 'undo' }
      const said = (id, from, text, day) => ({ id, from, separator: day && { detail: day }, actions: [react, reply], parts: [{ kind: 'markdown', id: 'text', text }] })
      // The picture is the host's own. Here it is a drawing of two circles.
      const picture = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      picture.setAttribute('viewBox', '0 0 56 56')
      picture.innerHTML = '<rect width="56" height="56" fill="#c9d4f5"/><circle cx="22" cy="26" r="4" fill="#1c2340"/><circle cx="36" cy="26" r="4" fill="#1c2340"/>'
      let open = false
      const head = profileHead('Mira', { picture, label: 'Open the profile of Mira', expanded: open, onPress() { open = !open; head.update({ expanded: open }); status.textContent = open ? 'Profile opened' : 'Profile closed' } })
      const chat = thread({
        label: 'Conversation with Mira', look: 'messages', head, maxOutput: 100,
        messages: [
          said('m1', 'assistant', 'The **train at 8:12** is the fast one. It needs `1 h 40` and has a quiet coach.', 'Mar 3 9:02 AM'),
          said('m2', 'user', 'Good. Is there a later one?'),
          said('m3', 'assistant', 'Two more:\n\n- **10:12**, the same train\n- **11:40**, with one change', 'Mar 3 4:30 PM'),
        ],
        labels: {
          assistant: 'Mira', user: 'You', actions: 'Message actions', copy: 'Copy', copied: 'Copied',
          waiting: 'waiting', running: 'running', done: 'done', failed: 'failed', toEnd: 'Jump to the end',
          trimmed: lines => lines + ' earlier lines not shown',
          diff: { totals: (added, removed) => added + ' added, ' + removed + ' removed', added: 'added', removed: 'removed', newFile: 'new', deletedFile: 'deleted' },
        },
        // The thread says which button was pressed. The reactions are a menu in the form of a bar, at that button.
        onAction(message, action, button) {
          if (action === 'react') { at = message; reactions.update({ anchor: button }) } else status.textContent = 'Reply to ' + message
        },
        onOpenLink(href) { status.textContent = 'Asked to open ' + href },
      })
      let at = ''
      const reactions = menu({
        label: 'Choose a reaction', layout: 'bar', side: 'bottom', align: 'end', anchor: null,
        items: [['heart', '❤️', 'Heart'], ['up', '👍', 'Thumbs up'], ['down', '👎', 'Thumbs down'], ['laugh', '😂', 'Laugh']].map(([id, char, label]) => ({ id, char, label })),
        onSelect(id) { status.textContent = 'Reaction ' + id + ' on ' + at; reactions.update({ anchor: null }) },
        onClose() { reactions.update({ anchor: null }) },
      })
      const frame = document.createElement('div')
      frame.style.cssText = 'height: 420px; border: 1px solid var(--rx-border); border-radius: 8px; overflow: hidden'
      frame.append(chat)
      root.append(frame, status, reactions)
    },
    react: `import { useState } from 'react'
import type { ReactNode } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/thread.css'
import '@remixxx/ui/menu.css'
import { Menu, ProfileHead, Thread } from '@remixxx/ui/react-shell'
import type { ThreadLabels, ThreadMessage } from '@remixxx/ui/thread'

const labels: ThreadLabels = {
  assistant: 'Mira', user: 'You', actions: 'Message actions', copy: 'Copy', copied: 'Copied',
  waiting: 'waiting', running: 'running', done: 'done', failed: 'failed', toEnd: 'Jump to the end',
  trimmed: lines => lines + ' earlier lines not shown',
  diff: { totals: (added, removed) => added + ' added, ' + removed + ' removed', added: 'added', removed: 'removed', newFile: 'new', deletedFile: 'deleted' },
}
const actions = [{ id: 'react', label: 'Choose a reaction', glyph: 'face', popup: true }, { id: 'reply', label: 'Reply', glyph: 'undo' }] as const
const messages: readonly ThreadMessage<ReactNode>[] = [
  { id: 'm1', from: 'assistant', separator: { detail: 'Mar 3 9:02 AM' }, actions, parts: [{ kind: 'markdown', id: 'text', text: 'The **train at 8:12** is the fast one.' }] },
  { id: 'm2', from: 'user', actions, parts: [{ kind: 'markdown', id: 'text', text: 'Good. Is there a later one?' }] },
]
const reactions = [{ id: 'heart', char: '❤️', label: 'Heart' }, { id: 'up', char: '👍', label: 'Thumbs up' }, { id: 'laugh', char: '😂', label: 'Laugh' }]

export default function Messages() {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<Element | null>(null)
  const [note, setNote] = useState('Nothing pressed yet')
  return <div className="rx2">
    <div style={{ height: 420 }}>
      <Thread
        label="Conversation with Mira"
        look="messages"
        head={<ProfileHead name="Mira" label="Open the profile of Mira" expanded={open} onPress={() => setOpen(!open)} />}
        messages={messages}
        maxOutput={100}
        labels={labels}
        onAction={(message, action, button) => action === 'react' ? setAnchor(button) : setNote('Reply to ' + message)}
        onOpenLink={href => setNote('Asked to open ' + href)}
      />
    </div>
    <Menu label="Choose a reaction" layout="bar" side="bottom" align="end" anchor={anchor} items={reactions}
      onSelect={id => { setNote('Reaction ' + id); setAnchor(null) }} onClose={() => setAnchor(null)} />
    <p role="status">{note}</p>
  </div>
}`,
  },

  tree: {
    uses: { '@remixxx/ui/tree': ['tree'] },
    css: ['virtual-list.css', 'spinner.css', 'tree.css'],
    run(root) {
      const items = [
        { id: 'notes', label: 'notes', children: [
          { id: 'plan', label: 'plan.md', meta: '+4', change: 'added' },
          { id: 'budget', label: 'budget of the spring exhibition.csv', meta: '-2', change: 'modified' },
        ] },
        // Its files are not known yet: onLoad is asked for them when the folder is opened.
        { id: 'pictures', label: 'pictures', children: true },
        { id: 'readme', label: 'readme.txt', meta: '1 KB' },
      ]
      const files = tree({
        label: 'Files of the project', items, expanded: ['notes'], selected: 'plan',
        labels: { loading: 'Loading', retry: 'Try again', added: 'new', modified: 'changed' },
        onExpandedChange: expanded => files.update({ expanded }),
        onSelect: selected => files.update({ selected }),
        onLoad: (id, signal) => new Promise(resolve => {
          const timer = setTimeout(() => resolve([{ id: 'cover', label: 'cover.png', glyph: 'image' }, { id: 'back', label: 'back.png', glyph: 'image' }]), 900)
          signal.addEventListener('abort', () => clearTimeout(timer))
        }),
      })
      // The tree scrolls by itself, so it needs a height.
      const box = document.createElement('div')
      box.style.cssText = 'width: 100%; max-width: 320px; height: 220px'
      box.append(files)
      root.append(box)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/virtual-list.css'
import '@remixxx/ui/spinner.css'
import '@remixxx/ui/tree.css'
import { Tree } from '@remixxx/ui/react-shell'

const items = [
  { id: 'notes', label: 'notes', children: [{ id: 'plan', label: 'plan.md' }, { id: 'budget', label: 'budget.csv' }] },
  { id: 'readme', label: 'readme.txt', meta: '1 KB' },
]

export default function Files() {
  const [expanded, setExpanded] = useState<readonly string[]>(['notes'])
  const [selected, setSelected] = useState('plan')
  return <div className="rx2" style={{ height: 220 }}>
    <Tree label="Files of the project" items={items} expanded={expanded} onExpandedChange={setExpanded}
      selected={selected} onSelect={setSelected} labels={{ loading: 'Loading', retry: 'Try again' }} />
  </div>
}`,
  },

  diff: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/diff': ['diff'] },
    css: ['virtual-list.css', 'diff-lines.css', 'spinner.css', 'diff.css'],
    run(root) {
      const lines = (kind, ...texts) => texts.map(text => ({ kind, text }))
      const changes = diff({
        label: 'Changes of today', view: 'unified', defaultExpanded: ['greet'], paths: 'full',
        labels: {
          view: 'View', unified: 'One column', split: 'Side by side', retry: 'Try again', added: 'added', removed: 'removed', newFile: 'new', deletedFile: 'deleted',
          totals: (added, removed) => added + ' lines added, ' + removed + ' removed',
          hidden: count => count + ' unchanged lines', change: (at, of) => 'Change ' + at + ' of ' + of, previousChange: 'Previous change', nextChange: 'Next change',
        },
        files: [
          { id: 'greet', path: 'src/greet.js', added: 3, removed: 2, hunks: [{ oldStart: 1, newStart: 1, lines: [
            ...lines('context', 'export function greet(name) {'), ...lines('removed', "  return 'Hello ' + name"),
            ...lines('added', "  const who = name.trim() || 'you'", "  return 'Hello ' + who"), ...lines('context', '}'),
          ] }, { oldStart: 44, newStart: 45, lines: [
            ...lines('context', 'export function part(name) {'), ...lines('removed', "  return 'Bye'"), ...lines('added', "  return 'Bye ' + name"), ...lines('context', '}'),
          ] }] },
          // Its lines are not here yet: onLoad is asked for them when the file is opened.
          { id: 'test', path: 'test/greet.test.js', change: 'added', added: 2, removed: 0, hunks: true },
          // Nobody reads this one, so it says why it is folded.
          { id: 'lock', path: 'package-lock.json', added: 2, removed: 0, hunks: true, folded: { reason: 'Written by a tool, not by hand', show: 'Show 2 lines', glyph: 'package' } },
        ],
        onViewChange: view => changes.update({ view }),
        onLoad: file => Promise.resolve([{ oldStart: 0, newStart: 1, lines: file === 'lock' ? lines('added', '{', '}') : lines('added', "test('no name', () => {", "  equal(greet(''), 'Hello you')") }]),
        // A press on '40 unchanged lines' asks for their text.
        onLoadLines: (file, { from, to }) => Promise.resolve(Array.from({ length: to - from + 1 }, (_, i) => '// line ' + (from + i))),
      })
      // The list scrolls by itself, so it needs a height.
      const box = document.createElement('div')
      box.style.cssText = 'width: 100%; height: 280px'
      box.append(changes)
      const hint = document.createElement('p')
      hint.setAttribute('role', 'status')
      hint.textContent = 'Scroll to pause following, then choose Resume to follow again.'
      const actions = document.createElement('div')
      actions.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap'
      function reveal(line, resume) {
        hint.textContent = changes.revealLine('greet', line, { resume })
          ? 'Following line ' + line + ' in greet.js.' : 'Following paused or file closed.'
      }
      actions.append(
        button('Follow line 47', { onPress: () => reveal(47, false) }),
        button('Resume at line 1', { onPress: () => reveal(1, true) }))
      root.append(box, actions, hint)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/virtual-list.css'
import '@remixxx/ui/diff-lines.css'
import '@remixxx/ui/spinner.css'
import '@remixxx/ui/diff.css'
import { Diff } from '@remixxx/ui/react-shell'
import type { DiffFile, DiffLabels, DiffRange, DiffView } from '@remixxx/ui/diff'

const labels: DiffLabels = {
  view: 'View', unified: 'One column', split: 'Side by side', retry: 'Try again', added: 'added', removed: 'removed', newFile: 'new', deletedFile: 'deleted',
  totals: (added, removed) => added + ' lines added, ' + removed + ' removed',
  hidden: count => count + ' unchanged lines', change: (at, of) => 'Change ' + at + ' of ' + of, previousChange: 'Previous change', nextChange: 'Next change',
}
const files: DiffFile[] = [{ id: 'greet', path: 'src/greet.js', added: 2, removed: 1, hunks: [
  { oldStart: 1, newStart: 1, lines: [{ kind: 'removed', text: "greet('you')" }, { kind: 'added', text: 'greet(name)' }] },
  { oldStart: 40, newStart: 40, lines: [{ kind: 'added', text: 'part(name)' }] },
] }, { id: 'lock', path: 'package-lock.json', added: 3204, removed: 1117, hunks: true, folded: { reason: 'Written by a tool, not by hand' } }]
// The text of unchanged lines, from the host.
const read = async (_file: string, { from, to }: DiffRange) => Array.from({ length: to - from + 1 }, (_, i) => '// line ' + (from + i))

export default function Changes() {
  const [view, setView] = useState<DiffView>('unified')
  return <div className="rx2" style={{ height: 280 }}>
    <Diff label="Changes of today" files={files} labels={labels} view={view} onViewChange={setView} paths="full" onLoadLines={read} />
  </div>
}`,
  },

  'code-editor': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/code-editor': ['codeEditor'] },
    css: ['code-editor.css'],
    run(root) {
      const text = '/* The colours\n   of a sample page */\n' + Array.from({ length: 400 }, (_, i) => '.card-' + (i + 1) + ' {\n  width: ' + (i + 1) + 'px;\n  content: "sample";\n}').join('\n') + '\n'
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Saved'
      const editor = codeEditor({
        label: 'sample.css',
        documentId: 'sample.css',
        defaultValue: text,
        language: 'css',
        undoLimit: 500,
        labels: { exitHint: 'Press Escape, then Tab, to leave the editor' },
        onDirtyChange(dirty) { status.textContent = dirty ? 'Not saved' : 'Saved' }
      })
      // The editor scrolls by itself, so it needs a height.
      const box = document.createElement('div')
      box.style.cssText = 'width: 100%; height: 280px'
      box.append(editor)
      root.append(button('Go to line 1200', { onPress() { editor.revealLine(1200); editor.focus() } }), button('Save', { onPress: () => editor.markSaved() }), box, status)
    },
    react: `import { useRef, useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/code-editor.css'
import { CodeEditor } from '@remixxx/ui/react-shell'
import type { CodeEditorElement } from '@remixxx/ui/react-shell'

export default function Editor({ text = 'first line\\nsecond line', onSave = () => {} }: { text?: string, onSave?: (text: string) => void }) {
  const editor = useRef<CodeEditorElement>(null)
  const [dirty, setDirty] = useState(false)
  const save = () => {
    if (!editor.current) return
    onSave(editor.current.getValue())
    editor.current.markSaved()
  }
  return <div className="rx2" style={{ height: 280 }}>
    <button disabled={!dirty} onClick={save}>Save</button>
    <CodeEditor ref={editor} label="notes.txt" documentId="notes.txt" defaultValue={text} undoLimit={500}
      labels={{ exitHint: 'Press Escape, then Tab, to leave the editor' }} onDirtyChange={setDirty} />
  </div>
}`,
  },

  'code-view': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/code-view': ['codeView'] },
    css: ['virtual-list.css', 'code-view.css'],
    run(root) {
      const text = Array.from({ length: 2000 }, (_, i) => 'item ' + (i + 1) + ': ' + 'a sample of text '.repeat(i % 5 + 1)).join('\n')
      // The host brings its own colours, one line at a time: here the numbers and the first word.
      const highlight = line => ({ words: [...line.matchAll(/(^\w+)|(\d+)|[^\d]+/g)].map(([text, first, number]) => first ? { kind: 'keyword', text } : number ? { kind: 'value', text } : text) })
      const jump = button('Go to line 1200', { onPress() {
        if (file.revealLine(1200)) jump.textContent = 'Go to line 1200'
      } })
      const file = codeView({ label: 'items.txt', documentId: 'items.txt', text, highlight,
        onManualScroll() { jump.textContent = 'Return to line 1200' } })
      // The view scrolls by itself, so it needs a height.
      const box = document.createElement('div')
      box.style.cssText = 'width: 100%; height: 240px'
      box.append(file)
      root.append(jump, box)
    },
    react: `import { useRef, useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/virtual-list.css'
import '@remixxx/ui/code-view.css'
import { CodeView } from '@remixxx/ui/react-shell'
import type { CodeViewElement } from '@remixxx/ui/react-shell'

export default function Reader({ text = 'first line\\nsecond line\\n' + 'sample line\\n'.repeat(80) }: { text?: string }) {
  const file = useRef<CodeViewElement>(null)
  const [moved, setMoved] = useState(false)
  return <div className="rx2" style={{ height: 240 }}>
    <button type="button" onClick={() => { if (file.current?.revealLine(2)) setMoved(false) }}>
      {moved ? 'Return to line 2' : 'Go to line 2'}
    </button>
    <CodeView ref={file} label="items.txt" documentId="items.txt" text={text} onManualScroll={() => setMoved(true)} />
  </div>
}`,
  },

  terminal: {
    uses: { '@remixxx/ui/terminal': ['terminal'] },
    css: ['terminal.css'],
    run(root) {
      // A sample program in this page. In an app the host runs a shell and passes its bytes on.
      const box = document.createElement('div')
      box.style.height = '340px'
      const prompt = '\x1b[36msample\x1b[0m % '
      const commands = {
        help: 'Try \x1b[1mcolors\x1b[0m, \x1b[1mbuild\x1b[0m, \x1b[1mlines\x1b[0m or \x1b[1mclear\x1b[0m.\r\n',
        colors: Array.from({ length: 8 }, (_, i) => '\x1b[3' + i + 'mtext\x1b[0m \x1b[9' + i + 'mbright\x1b[0m \x1b[' + (i ? 30 : 97) + ';4' + i + 'm fill \x1b[0m').join('\r\n') + '\r\n',
        lines: Array.from({ length: 2000 }, (_, i) => 'line ' + (i + 1)).join('\r\n') + '\r\n',
      }
      let line = ''
      const shell = terminal({
        label: 'Sample terminal',
        scrollback: 5000,
        labels: { exitHint: 'Press Control+Shift+Tab to leave the terminal' },
        onInput(data) {
          if (data === '\r') {
            const command = line.trim()
            line = ''
            shell.write('\r\n')
            if (command === 'clear') return void shell.write('\x1b[H\x1b[2J\x1b[3J' + prompt)
            if (command === 'build') return build(0)
            shell.write((commands[command] ?? (command && 'The sample does not know ' + command + '\r\n')) + prompt)
          } else if (data === '\x7f') {
            if (line) shell.write('\b \b')
            line = line.slice(0, -1)
          } else if (/^[ -~]+$/.test(data)) {
            line += data
            shell.write(data)
          }
        },
        onResize(cols, rows) { box.dataset.size = cols + ' × ' + rows },
      })
      function build(done) {
        shell.write('\r\x1b[32m' + '█'.repeat(done / 5) + '\x1b[90m' + '░'.repeat(20 - done / 5) + '\x1b[0m ' + done + '%')
        if (done < 100) setTimeout(build, 60, done + 5)
        else shell.write('\r\n\x1b[1;32mReady\x1b[0m in 1.2 s\r\n' + prompt)
      }
      box.append(shell)
      shell.write(commands.help + prompt)
      root.append(box)
    },
    react: `import { useEffect, useRef } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/terminal.css'
import { Terminal } from '@remixxx/ui/react-shell'
import type { TerminalElement } from '@remixxx/ui/react-shell'

export default function Shell() {
  const shell = useRef<TerminalElement>(null)
  useEffect(() => shell.current?.write('Type to see it here\\r\\n'), [])
  return <div className="rx2" style={{ height: 340 }}>
    <Terminal ref={shell} label="Sample terminal" scrollback={5000}
      labels={{ exitHint: 'Press Control+Shift+Tab to leave the terminal' }}
      onInput={data => shell.current?.write(data)} onResize={(cols, rows) => console.log(cols, rows)} />
  </div>
}`,
  },

  'resource-card': {
    uses: { '@remixxx/ui': ['button', 'iconButton'], '@remixxx/ui/components': ['buttonGroup'], '@remixxx/ui/resource-card': ['resourceCard'] },
    css: ['resource-card.css'],
    run(root) {
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing opened yet'
      const say = text => () => { status.textContent = text }
      const buttons = document.createDocumentFragment()
      buttons.append(
        buttonGroup('Open', [button('Open', { onPress: say('Opened the site') }), iconButton('Choose where to open', 'chevronDown', say('Asked where to open'))], { joined: true }),
        button('Share', { tone: 'solid', glyph: 'upload', onPress: say('Shared the site') }),
      )
      const list = document.createElement('div')
      list.style.cssText = 'display: grid; gap: 12px'
      list.append(
        resourceCard({ title: 'plan.md', note: 'Document', glyph: 'file', color: 'var(--ui-blue)', openLabel: 'Open preview of plan.md', onOpen: say('Opened plan.md'), actions: iconButton('Download plan.md', 'download', say('Downloaded plan.md')) }),
        resourceCard({ title: 'Spring exhibition', note: 'Only visible to you', noteGlyph: 'lock', glyph: 'apps', color: 'var(--ui-blue)', tile: true, wide: true, onOpen: say('Opened the page of the site'), actions: buttons }),
      )
      root.append(list, status)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/resource-card.css'
import { ResourceCard } from '@remixxx/ui/react-shell'

export default function Results() {
  const [note, setNote] = useState('Nothing opened yet')
  return <div className="rx2">
    <ResourceCard title="plan.md" note="Document" glyph="file" color="var(--ui-blue)" onOpen={() => setNote('Opened plan.md')}
      actions={<button className="r-button" onClick={() => setNote('Downloaded plan.md')}>Download</button>} />
    <p role="status">{note}</p>
  </div>
}`,
  },

  'markdown-view': {
    uses: { '@remixxx/ui/markdown-view': ['markdownView'] },
    css: ['markdown-view.css'],
    run(root) {
      const text = '# Spring exhibition\n\nThe **plan** for three rooms. See [the budget](budget.md) and [the venue](https://example.com).\n\n## Rooms\n\n| Room | Pictures |\n|---|---|\n| North | 12 |\n| South | 8 |\n\n- [x] Choose the pictures\n- [ ] Print the labels\n'
      const said = document.createElement('p')
      const page = markdownView({
        label: 'plan.md', documentId: 'plan.md', text, labels: { copy: 'Copy Markdown', copied: 'Copied' },
        onOpenLink: (href, kind) => { said.textContent = (kind === 'file' ? 'Open the file ' : 'Open the page ') + href },
      })
      // The page scrolls by itself, so it needs a height.
      const box = document.createElement('div')
      box.style.cssText = 'width: 100%; height: 280px'
      box.append(page)
      root.append(box, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/markdown-view.css'
import { MarkdownView } from '@remixxx/ui/react-shell'

export default function Reader({ onOpen = () => {} }: { onOpen?: (href: string) => void }) {
  return <div className="rx2" style={{ height: 280 }}>
    <MarkdownView label="plan.md" documentId="plan.md" text="# Spring exhibition" labels={{ copy: 'Copy Markdown' }} onOpenLink={onOpen} />
  </div>
}`,
  },

  'tab-strip': {
    uses: { '@remixxx/ui/tab-strip': ['tabStrip'], '@remixxx/ui/menu': ['menu'] },
    css: ['tab-strip.css'],
    run(root) {
      const names = { notes: 'Notes', budget: 'Budget', output: 'Output', build: 'Build' }
      let count = 0
      // The signs: an answer is needed, something is new, it failed.
      const states = { budget: { status: 'asks' }, output: { status: 'unread' }, build: { status: 'error', message: 'failed' } }
      let tabs = Object.entries(names).map(([id, label]) => ({ id, label, state: states[id] }))
      let selected = 'notes'
      const show = () => strip.update({ tabs, selected })
      const strip = tabStrip({
        label: 'Open files', tabs, selected,
        labels: {
          more: 'More tabs', add: 'New tab', close: tab => 'Close ' + tab,
          moved: (tab, position, total) => tab + ' moved to ' + position + ' of ' + total,
          asks: 'needs an answer', unread: 'something new', hidden: (state, count) => count + { error: ' failed', asks: ' with a question', unread: ' with something new' }[state],
        },
        // Called once for a tab. Its content then stays until the tab is closed.
        renderPanel(id) {
          const page = document.createElement('textarea')
          page.setAttribute('aria-label', 'Text of ' + id)
          page.value = 'Type here, then drag another tab. Press Escape to cancel without opening it.'
          page.style.cssText = 'box-sizing: border-box; width: 100%; min-height: 96px; border: 0; padding: 12px; background: none; color: inherit; font: inherit; resize: none'
          return page
        },
        // The state goes when the tab is opened.
        onSelect(id) {
          selected = id
          tabs = tabs.map(tab => tab.id === id ? { ...tab, state: undefined } : tab)
          show()
        },
        // The right mouse button, or Shift+F10 on a tab.
        onMenu(id, anchor) {
          asked = id
          commands.update({ anchor })
        },
        onAdd() {
          count += 1
          selected = 'new-' + count
          tabs = [...tabs, { id: selected, label: 'Untitled ' + count }]
          show()
        },
        onClose(id) {
          const at = tabs.findIndex(tab => tab.id === id)
          tabs = tabs.filter(tab => tab.id !== id)
          if (selected === id) selected = (tabs[at] ?? tabs[at - 1])?.id ?? ''
          show()
        },
        onReorder(id, index) {
          const moved = tabs.find(tab => tab.id === id)
          tabs = tabs.filter(tab => tab.id !== id)
          tabs.splice(index, 0, moved)
          show()
        },
      })
      let asked = ''
      const commands = menu({
        label: 'This tab', anchor: null,
        items: [{ id: 'others', label: 'Close the other tabs' }],
        onSelect() {
          tabs = tabs.filter(tab => tab.id === asked)
          selected = asked
          commands.update({ anchor: null })
          show()
        },
        onClose: () => commands.update({ anchor: null }),
      })
      root.append(strip, commands)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/tab-strip.css'
import { TabStrip } from '@remixxx/ui/react-shell'

const labels = {
  more: 'More tabs', close: (tab: string) => 'Close ' + tab,
  moved: (tab: string, position: number, count: number) => tab + ' moved to ' + position + ' of ' + count,
}

export default function Files() {
  const [tabs, setTabs] = useState([{ id: 'notes', label: 'Notes' }, { id: 'budget', label: 'Budget' }])
  const [selected, setSelected] = useState('notes')
  const move = (id: string, index: number) => setTabs(items => {
    const tab = items.find(item => item.id === id)
    if (!tab) return items
    const next = items.filter(item => item.id !== id)
    next.splice(index, 0, tab)
    return next
  })
  const close = (id: string) => {
    const rest = tabs.filter(tab => tab.id !== id)
    setTabs(rest)
    if (id === selected) setSelected(rest[0]?.id ?? '')
  }
  return <div className="rx2">
    <TabStrip label="Open files" tabs={tabs} selected={selected} labels={labels}
      renderPanel={id => <textarea aria-label={'Text of ' + id} defaultValue={'The content of ' + id} />}
      onSelect={setSelected} onReorder={move} onClose={close} />
  </div>
}`,
  },

  'status-block': {
    uses: { '@remixxx/ui/status-block': ['statusBlock'] },
    css: ['status-block.css'],
    run(root) {
      const failed = {
        tone: 'error', title: 'The import stopped', level: 3,
        what: 'The file “Budget” could not be read.',
        safe: 'The 11 files before it are saved.',
        next: 'Try again, or leave this file out.',
        actions: [{ id: 'retry', label: 'Try again', tone: 'primary' }, { id: 'skip', label: 'Leave it out' }],
        progress: undefined,
        log: { lines: ['Read Notes', 'Read Roadmap', 'Budget: the file is not complete'] },
      }
      let timer
      const block = statusBlock({
        ...failed,
        onAction(id) {
          if (id === 'skip') {
            block.update({ tone: 'done', title: 'The import is done', what: '11 of 12 files are saved.', safe: undefined, next: undefined, actions: [] })
            return
          }
          let done = 11
          const stop = () => {
            clearInterval(timer)
            block.update(failed)
          }
          const running = () => ({ label: 'Reading the files', done, total: 12, unit: 'files', stopName: 'Stop the import', onStop: stop })
          block.update({ tone: 'running', title: 'Importing', what: 'Reading “Budget” again.', safe: undefined, next: undefined, actions: [], progress: running() })
          clearInterval(timer)
          timer = setInterval(() => {
            if (!block.isConnected) return clearInterval(timer)
            if (done === 12) {
              clearInterval(timer)
              block.update({ tone: 'done', title: 'The import is done', what: 'All 12 files are saved.', progress: undefined })
              return
            }
            done = 12
            block.appendLog('Read Budget')
            block.update({ progress: running() })
          }, 1200)
        },
      })
      root.append(block)
      // The quiet states, one row each: two bars, a square, a clock and a broken link.
      for (const [tone, title, what] of [
        ['paused', 'Paused until 15:30', 'It goes on by itself.'], ['stopped', 'The import is stopped', 'You stopped it at 14:02.'],
        ['unknown', 'The state is 2 minutes old', 'Asking again.'], ['off', 'Not connected', 'This sample works alone.'],
      ]) root.append(statusBlock({ tone, title, what, compact: true }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/status-block.css'
import { StatusBlock } from '@remixxx/ui/react-status'

export default function ImportFailed({ onRetry }: { onRetry(): void }) {
  return <div className="rx2">
    <StatusBlock tone="error" title="The import stopped" what="The file “Budget” could not be read."
      safe="The 11 files before it are saved." next="Try again when the file is complete."
      actions={[{ id: 'retry', label: 'Try again', tone: 'primary' }]} onAction={onRetry} />
  </div>
}`,
  },

  progress: {
    uses: { '@remixxx/ui/progress': ['progress'] },
    css: ['progress.css'],
    run(root) {
      const download = progress({
        label: 'Sample data, part 2 of 4', done: 58, total: 99, unit: 'MB', secondsLeft: 40, stopName: 'Stop the download',
        // The host stops the work. The button waits as “Stopping…” until it says that the work has ended.
        onStop() {
          download.update({ stopping: true })
          setTimeout(() => download.update({ stopping: false, onStop: undefined, secondsLeft: undefined, detail: 'Stopped' }), 1200)
        },
      })
      // The total and the time left are not known yet. The line says so and the bar shows it.
      const pages = progress({ label: 'Reading the archive', done: 212, unit: 'pages', secondsLeft: null })
      root.append(download, pages)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/progress.css'
import { Progress } from '@remixxx/ui/react-status'

export default function Download({ onStop }: { onStop(): void }) {
  return <div className="rx2">
    <Progress label="Sample data" done={58} total={99} unit="MB" secondsLeft={40} onStop={onStop} />
  </div>
}`,
  },

  'log-block': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/log-block': ['logBlock'] },
    css: ['log-block.css'],
    run(root) {
      // Long logs build only the lines in view.
      let count = 5000
      const lines = Array.from({ length: count }, (_, index) => 'Line ' + (index + 1) + ': checked')
      const log = logBlock({ lines, search: true, defaultOpen: true })
      const add = button('Add 100 lines', {
        onPress() {
          log.append(...Array.from({ length: 100 }, () => 'Line ' + ++count + ': added'))
        },
      })
      root.append(log, add)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/log-block.css'
import { LogBlock } from '@remixxx/ui/react-status'

export default function Output({ lines = ['Ready', 'Checked 12 files'] }: { lines?: string[] }) {
  return <div className="rx2"><LogBlock lines={lines} search defaultOpen /></div>
}`,
  },

  'log-list': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/log-list': ['logList'] },
    css: ['log-list.css'],
    run(root) {
      let count = 0
      const line = () => {
        count += 1
        const level = count % 17 === 0 ? 'error' : count % 7 === 0 ? 'warn' : 'info'
        return { id: String(count), time: '14:' + String(Math.floor(count / 60)).padStart(2, '0') + ':' + String(count % 60).padStart(2, '0'), level, part: count % 3 ? 'Sample' : 'Pages', text: 'Step ' + count + ' of the sample job' + (count % 5 ? '' : ': the sample page was read again, its pictures were made smaller and every link in it was followed once') }
      }
      let lines = Array.from({ length: 300 }, line)
      const log = logList({ label: 'Lines of the sample log, oldest first', lines, live: true, foot: 'Sample lines', onSelect(id) { log.update({ selected: id }) } })
      const add = button('Add 10 lines', {
        onPress() {
          lines = [...lines, ...Array.from({ length: 10 }, line)]
          log.update({ lines })
        },
      })
      // The host owns wrapping: a toggle button sets it.
      let wrap = false
      const toggle = button('Wrap lines', { pressed: false, onPress() { wrap = !wrap; toggle.setAttribute('aria-pressed', String(wrap)); log.update({ wrap }) } })
      root.append(log, add, toggle)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/log-list.css'
import { LogList } from '@remixxx/ui/react-shell'

export default function Lines() {
  return <div className="rx2">
    <LogList label="Lines of the sample log, oldest first" live foot="2 lines today" lines={[
      { id: '1', time: '14:25:09', part: 'Sample', text: 'The job started' },
      { id: '2', time: '14:25:11', part: 'Sample', level: 'error', text: 'The port is in use' },
      { id: '2n', time: '14:25:12', part: 'Sample', level: 'notice', text: 'A new version is ready' },
      { id: '2f', time: '14:25:13', part: 'Sample', level: 'fault', text: 'The process stopped unexpectedly' },
    ]} />
  </div>
}`,
  },

  'log-errors': {
    uses: { '@remixxx/ui/log-list': ['logList'] },
    css: ['log-list.css'],
    run(root) {
      const lines = Array.from({ length: 120 }, (_, i) => ({
        id: String(i), time: '14:31:' + String(i % 60).padStart(2, '0'), part: i % 3 ? 'Page' : 'Server', level: i === 62 || i === 67 ? 'error' : 'info',
        text: i === 62 ? "Could not resolve './parts/Drawer.sample'" : i === 67 ? 'TypeError: menu.items is undefined' : i % 3 ? 'Card ' + (i % 4 + 1) + ' drawn · ' + (i % 9 + 3) + ' ms' : 'src/parts/Card.sample changed, page reloaded',
      }))
      let errors = [
        { id: 'menu', text: 'TypeError: menu.items is undefined', part: 'Page', note: 'last at 14:31:07 · src/Menu.sample:14', count: 14 },
        { id: 'drawer', text: "Could not resolve './parts/Drawer.sample'", part: 'Server', note: '14:31:02 · src/Menu.sample:3' },
      ]
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Nothing asked yet'
      const log = logList({
        label: 'Everything the page and the server wrote, oldest first', lines, live: true, errors,
        labels: { logErrors: count => count + (count === 1 ? ' error' : ' errors') + ', newest first' },
        errorAction: { label: 'Ask to fix', action: 'sample.fix' },
        onErrorAction(id) {
          said.textContent = 'Asked to fix: ' + errors.find(error => error.id === id).text
          errors = errors.filter(error => error.id !== id)
          log.update({ errors })
        },
        // A filter gives fewer lines. The errors stay where they are.
        actions: [{ id: 'server', label: 'Only the server' }, { id: 'all', label: 'Everything' }],
        onAction(id) { log.update({ lines: id === 'server' ? lines.filter(line => line.part === 'Server') : lines }) },
      })
      root.append(log, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/log-list.css'
import { LogList } from '@remixxx/ui/react-shell'

export default function Console({ onFix }: { onFix: (id: string) => void }) {
  return <div className="rx2">
    <LogList label="Everything the page and the server wrote, oldest first" live
      errors={[
        { id: 'menu', text: 'TypeError: menu.items is undefined', part: 'Page', note: 'last at 14:31:07', count: 14 },
        { id: 'drawer', text: 'A file is missing', part: 'Server', note: '14:31:02' },
      ]}
      errorAction={{ label: 'Ask to fix', action: 'sample.fix' }} onErrorAction={onFix}
      lines={[
        { id: '1', time: '14:31:02', part: 'Server', level: 'error', text: 'A file is missing' },
        { id: '2', time: '14:31:07', part: 'Page', level: 'error', text: 'TypeError: menu.items is undefined' },
      ]} />
  </div>
}`,
  },

  preview: {
    uses: { '@remixxx/ui/preview': ['anchorCard', 'pin', 'previewFrame'], '@remixxx/ui/segment-bar': ['segmentBar'], '@remixxx/ui/status-block': ['statusBlock'] },
    css: ['preview.css', 'segment-bar.css', 'status-block.css'],
    run(root) {
      const names = { 390: 'Phone', 768: 'Tablet', 1280: 'Desktop' }
      const page = document.createElement('iframe')
      page.title = 'Sample page'
      page.srcdoc = '<body style="margin:0;font:18px Georgia,serif;color:#1f2a22;background:#f6f4ee"><h1 id="t" style="margin:24px;width:fit-content;max-width:80%">A sample page</h1><p style="margin:24px;height:1200px">Scroll it: the pin and the card follow the heading.</p>'
      let width = 1280
      let open = true
      const widths = segmentBar({
        label: 'Width of the page', value: width,
        items: [390, 768, 1280].map(value => ({ value, label: names[value] + ', ' + value + ' px wide', glyph: value === 390 ? 'smartphone' : value === 768 ? 'tablet' : 'monitor', only: true })),
        onChange(next) {
          width = next
          widths.update({ value: next })
          draw()
        },
      })
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      const note = document.createElement('div')
      const close = document.createElement('button')
      close.type = 'button'
      close.className = 'r-button'
      close.dataset.tone = 'outline'
      close.dataset.size = 'small'
      close.tabIndex = 0
      close.textContent = 'Close'
      close.style.marginBlockStart = '8px'
      close.addEventListener('click', shut)
      note.append('This card stays beside the heading and inside the page. Close or Escape in it closes it, the pin opens it.', document.createElement('br'), close)
      const frame = previewFrame({
        label: 'Preview of a sample page', width, toolbar: widths, page,
        above: statusBlock({ strip: true, tone: 'warning', title: 'A sample line above the page.', actions: [{ id: 'more', label: 'Show more' }] }),
        onPin() {
          open = !open
          draw()
        },
        onPlace(place) {
          said.textContent = place ? 'A native view would lie at ' + Math.round(place.x) + ', ' + Math.round(place.y) + ', ' + Math.round(place.width) + ' by ' + Math.round(place.height) + ' points, zoomed to ' + place.scale.toFixed(3) + '.' : ''
        },
      })
      function shut() {
        open = false
        draw()
        frame.querySelector('.ui-pin')?.focus()
      }
      function draw() {
        const box = page.contentDocument?.getElementById('t')?.getBoundingClientRect()
        const rect = box && { x: box.x, y: box.y, width: box.width, height: box.height }
        frame.update({
          width, caption: names[width] + ' · ' + width + ' px wide',
          pins: [{ id: 'one', n: 1, name: 'Note 1 on the heading. Open or close it', rect }],
          card: open && rect ? { rect, label: 'Note 1 on the heading', content: note, onClose: shut } : undefined,
        })
      }
      page.addEventListener('load', () => {
        page.contentWindow.addEventListener('scroll', draw, { passive: true })
        draw()
      })
      frame.style.blockSize = '420px'
      const looks = document.createElement('p')
      looks.append(pin({ n: 1, name: 'Note 1, ready' }), ' ready ', pin({ n: 2, look: 'sent', name: 'Note 2, sent' }), ' sent ', pin({ n: 3, look: 'gone', name: 'Note 3, its element is gone' }), ' its element is gone')
      const room = document.createElement('div')
      room.style.cssText = 'position: relative; block-size: 120px; border: 1px dashed var(--ui-stroke); border-radius: 8px'
      room.append(anchorCard({ label: 'A card on its own', anchor: { x: 12, y: 12, width: 0, height: 0 }, content: 'anchorCard alone, beside a point of its container.' }))
      root.append(frame, said, looks, room)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/preview.css'
import '@remixxx/ui/segment-bar.css'
import { useState } from 'react'
import { PreviewFrame, SegmentBar } from '@remixxx/ui/react-shell'

const names: Record<number, string> = { 390: 'Phone', 768: 'Tablet', 1280: 'Desktop' }

export default function Preview() {
  const [width, setWidth] = useState(1280)
  const [place, setPlace] = useState('')
  return <div className="rx2" style={{ blockSize: 420 }}>
    <PreviewFrame label="Preview of a sample page" width={width} caption={names[width] + ' · ' + width + ' px wide'}
      toolbar={<SegmentBar label="Width of the page" value={width} onChange={setWidth} items={[
        { value: 390, label: 'Phone, 390 px wide', glyph: 'smartphone', only: true },
        { value: 768, label: 'Tablet, 768 px wide', glyph: 'tablet', only: true },
        { value: 1280, label: 'Desktop, 1280 px wide', glyph: 'monitor', only: true },
      ]} />}
      page={<iframe title="Sample page" srcDoc="<h1>A sample page</h1>" />}
      pins={[{ id: 'one', n: 1, name: 'Note 1 on the heading. Open it', rect: { x: 8, y: 21, width: 240, height: 37 } }]}
      onPlace={next => setPlace(next ? 'Zoomed to ' + next.scale.toFixed(3) : '')} />
    <p role="status">{place}</p>
  </div>
}`,
  },

  'segment-bar': {
    uses: { '@remixxx/ui/segment-bar': ['segmentBar'] },
    css: ['segment-bar.css'],
    run(root) {
      let errors = 2
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Preview is shown'
      const items = () => [
        { value: 'preview', label: 'Preview' },
        { value: 'console', label: 'Console', count: errors || undefined, tone: errors ? 'error' : undefined, name: errors ? 'Console, ' + errors + ' errors' : undefined, action: 'sample.show', args: { view: 'console' } },
        { value: 'network', label: 'Network', disabled: true },
      ]
      const bar = segmentBar({
        label: 'What the pane shows', value: 'preview', items: items(),
        onChange(value) {
          if (value === 'console') errors = 0
          bar.update({ value, items: items() })
          said.textContent = (value === 'console' ? 'Console' : 'Preview') + ' is shown'
        },
      })
      const widths = segmentBar({
        label: 'Width of the page', value: 768,
        items: [{ value: 390, label: 'Phone, 390 px wide', glyph: 'smartphone', only: true }, { value: 768, label: 'Tablet, 768 px wide', glyph: 'tablet', only: true }, { value: 1280, label: 'Desktop, 1280 px wide', glyph: 'monitor', only: true }],
        onChange(value) {
          widths.update({ value })
          said.textContent = value + ' px wide'
        },
      })
      const device = segmentBar({
        label: 'Device', value: 'phone', fill: true,
        items: [{ value: 'phone', label: 'Phone' }, { value: 'computer', label: 'Computer' }],
        onChange(value) {
          device.update({ value })
          said.textContent = 'Set up with a ' + value
        },
      })
      root.append(bar, widths, device, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/segment-bar.css'
import { useState } from 'react'
import { SegmentBar } from '@remixxx/ui/react-shell'

export default function Views() {
  const [view, setView] = useState('preview')
  return <div className="rx2">
    <SegmentBar label="What the pane shows" value={view} onChange={setView} items={[
      { value: 'preview', label: 'Preview' },
      { value: 'console', label: 'Console', count: 2, tone: 'error', name: 'Console, 2 errors' },
    ]} />
  </div>
}`,
  },

  'shade-picker': {
    uses: { '@remixxx/ui/shade-picker': ['shadePicker'], '@remixxx/ui/components': ['popover'], '@remixxx/ui': ['button'] },
    css: ['shade-picker.css'],
    run(root) {
      // In a popover without a head, as for the colour of a text.
      const open = button('#2C68C7')
      const picker = shadePicker({ label: 'Text colour', defaultValue: '#2C68C7', onChange: colour => { open.textContent = colour } })
      root.append(popover(open, 'Text colour', picker, { header: false, gap: 5 }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/shade-picker.css'
import { useState } from 'react'
import { ShadePicker } from '@remixxx/ui/react-shell'

export default function TextColour() {
  const [colour, setColour] = useState('#2C68C7')
  return <div className="rx2">
    <ShadePicker label="Text colour" value={colour} onChange={setColour} />
    <p>{colour}</p>
  </div>
}`,
  },

  'symbol-picker': {
    uses: { '@remixxx/ui': ['iconButton'], '@remixxx/ui/components': ['popover'], '@remixxx/ui/symbol-picker': ['symbolPicker'] },
    css: ['symbol-picker.css'],
    run(root) {
      const icons = [['folder', 'Folder'], ['file', 'Sheet'], ['star', 'Star'], ['pencil', 'Pencil'], ['braces', 'Code'], ['terminal', 'Terminal'], ['palette', 'Palette'], ['chart', 'Chart'], ['globe', 'Globe'], ['wrench', 'Wrench'], ['heart', 'Heart'], ['tag', 'Tag']].map(([glyph, label]) => ({ id: glyph, label, glyph }))
      const emoji = [['🌱', 'Seedling'], ['📚', 'Books'], ['🎧', 'Headphones'], ['🧭', 'Compass'], ['🧪', 'Test tube'], ['🪴', 'Plant']].map(([char, label]) => ({ id: label, label, char }))
      const colors = [['default', 'Default colour', 'var(--ui-ink)'], ['red', 'Red', '#ff6764'], ['yellow', 'Yellow', '#ffd240'], ['green', 'Green', '#40c977'], ['blue', 'Blue', '#339cff'], ['purple', 'Purple', '#ad7bf9']].map(([id, label, value]) => ({ id, label, value }))
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Folder, default colour'
      let kind = 'icons', value = 'folder', color = 'default', typed = ''
      // The host owns the values: each handler sets them again.
      const shown = () => (kind === 'icons' ? icons : emoji).filter(symbol => symbol.label.toLowerCase().includes(typed))
      const draw = () => { picker.update({ kind, value, color, symbols: shown() }); status.textContent = value + ', ' + color }
      const picker = symbolPicker({
        label: 'Marker of the project', labels: { kinds: 'Kind of symbol', colors: 'Colour of the icon', symbols: 'Symbols' },
        kinds: [{ id: 'emoji', label: 'Emoji' }, { id: 'icons', label: 'Icons' }], kind, onKind(id) { kind = id; draw() },
        search: { placeholder: 'Search symbols' }, onSearch(text) { typed = text.trim().toLowerCase(); draw() },
        colors, color, onColor(id) { color = id; draw() },
        symbols: shown(), value, onSelect(id) { value = id; draw() }, empty: 'No symbol has this name.',
      })
      root.append(popover(iconButton('Change the marker of Garden', 'folder', null, { popup: true }), 'Marker', picker, { header: false }), status)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/symbol-picker.css'
import { SymbolPicker } from '@remixxx/ui/react-shell'

const symbols = [{ id: 'folder', label: 'Folder', glyph: 'folder' }, { id: 'star', label: 'Star', glyph: 'star' }, { id: 'plant', label: 'Plant', char: '🪴' }] as const
const colors = [{ id: 'default', label: 'Default colour', value: 'var(--ui-ink)' }, { id: 'green', label: 'Green', value: '#40c977' }]

export default function Marker() {
  const [value, setValue] = useState('folder')
  const [color, setColor] = useState('default')
  const [typed, setTyped] = useState('')
  return <div className="rx2">
    <SymbolPicker
      label="Marker of the project"
      labels={{ kinds: 'Kind of symbol', colors: 'Colour of the icon', symbols: 'Symbols' }}
      search={{ placeholder: 'Search symbols' }}
      onSearch={text => setTyped(text.trim().toLowerCase())}
      colors={colors}
      color={color}
      onColor={setColor}
      symbols={symbols.filter(symbol => symbol.label.toLowerCase().includes(typed))}
      value={value}
      onSelect={setValue}
      empty="No symbol has this name."
    />
    <p role="status">{value}, {color}</p>
  </div>
}`,
  },

  'prompt-chips': {
    uses: { '@remixxx/ui': ['button', 'composer'], '@remixxx/ui/prompt-chips': ['promptChips'] },
    css: ['prompt-chips.css'],
    run(root) {
      // What the host keeps: the notes and errors that go with the next message.
      let chips = [
        { id: 'note-1', label: 'Note 1', glyph: 'pin', name: 'Note 1 on the menu button. Open it', action: 'sample.note', args: { n: 1 } },
        { id: 'note-2', label: 'Note 2', tone: 'warning', name: 'Note 2 on the footer, its element is no longer on the page. Open it' },
        { id: 'error-1', label: 'Error · src/Menu.sample:14', tone: 'error', name: 'Error of the page: menu is not defined, src/Menu.sample:14. Open it', removeLabel: 'Remove the error src/Menu.sample:14' },
      ]
      let notes = 2
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Nothing is sent from this sample.'
      const row = promptChips({
        label: 'Goes with your message', chips,
        onPress(id) { said.textContent = 'Opened ' + chips.find(chip => chip.id === id).label },
        // The text of the field, its caret and its selection stay as they are.
        onRemove(id) { row.update({ chips: chips = chips.filter(chip => chip.id !== id) }) },
      })
      const field = composer({
        chips: row, placeholder: 'Apply these notes.', note: 'Sends the notes as they are',
        onSend(text) {
          said.textContent = 'Would send “' + (text || 'Apply these notes.') + '” with ' + chips.length + (chips.length === 1 ? ' chip' : ' chips')
          row.update({ chips: chips = [] })
        },
      })
      const add = button('Add a note', {
        tone: 'outline', glyph: 'pin',
        onPress() {
          notes++
          row.update({ chips: chips = [...chips, { id: 'note-' + notes, label: 'Note ' + notes, glyph: 'pin', name: 'Note ' + notes + ' on a sample element. Open it' }] })
        },
      })
      root.append(field, add, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/prompt-chips.css'
import { useRef, useState } from 'react'
import { PromptChips } from '@remixxx/ui/react-shell'
import type { PromptChipsElement } from '@remixxx/ui/react-shell'
import type { PromptChip } from '@remixxx/ui/prompt-chips'

const START: PromptChip[] = [
  { id: 'note-1', label: 'Note 1', glyph: 'pin', name: 'Note 1 on the menu button. Open it' },
  { id: 'error-1', label: 'Error · src/Menu.sample:14', tone: 'error' },
]

export default function MessageField() {
  const [chips, setChips] = useState(START)
  const row = useRef<PromptChipsElement>(null), field = useRef<HTMLTextAreaElement>(null)
  return <form className="rx2 r-composer" onSubmit={event => event.preventDefault()}>
    <PromptChips ref={row} field={field} label="Goes with your message" chips={chips}
      onPress={id => console.log('open', id)} onRemove={id => setChips(chips.filter(chip => chip.id !== id))} />
    <textarea ref={field} rows={1} aria-label="Message" placeholder="Apply these notes."
      onKeyDown={event => { row.current?.fieldKey(event) }} />
  </form>
}`,
  },

  'list-foot': {
    uses: { '@remixxx/ui/list-foot': ['listFoot'] },
    css: ['list-foot.css'],
    run(root) {
      let shown = 12
      const options = () => ({
        text: shown + ' of 37 sample rows',
        actions: shown < 37 ? [{ id: 'more', label: 'Show ' + Math.min(25, 37 - shown) + ' more' }] : [],
      })
      const foot = listFoot({
        ...options(),
        onAction() {
          shown = Math.min(37, shown + 25)
          foot.update(options())
        },
      })
      root.append(foot)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/list-foot.css'
import { ListFoot } from '@remixxx/ui/react-status'

export default function Foot({ onConnect }: { onConnect(): void }) {
  return <div className="rx2">
    <ListFoot text="12 of 37 sample rows" actions={[{ id: 'more', label: 'Show 25 more' }]} onAction={onConnect} />
  </div>
}`,
  },

  'tab-launcher': {
    uses: { '@remixxx/ui': ['searchField'], '@remixxx/ui/components': ['tabLauncher'] },
    css: [],
    run(root) {
      const kinds = [
        ['Chat', 'message', 'A second chat beside this one'],
        ['Browser', 'globe', 'Any address'],
        ['Files', 'folder', 'The files of the project'],
        ['Terminal', 'terminal', 'Needs a folder', true],
      ]
      const files = ['budget.csv', 'garden-plan.md', 'menu.css', 'menu.js', 'opening-hours.json', 'plan-of-the-week.md']
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing opened'
      const open = name => { status.textContent = 'Open ' + name }
      const search = searchField('Search files', {
        size: 'large', placeholder: 'Search files',
        // Answer at each input. Results of a slow search come with a later show().
        onInput(value) {
          const text = value.trim().toLowerCase()
          if (!text) return page.show(null)
          const found = files.filter(name => name.includes(text))
          page.show([
            ...(found.length ? [{ title: 'Files', rows: found.map(name => ({ name, glyph: 'file', detail: 'Sample project', activate: () => open(name) })) }] : []),
            { title: 'Or', rows: [{ name: 'Ask about “' + value.trim() + '”', glyph: 'message', detail: 'Opens a chat', activate: () => open('a chat about ' + value.trim()) }] },
          ])
        },
      })
      const page = tabLauncher({
        names: kinds.map(kind => kind[0]), glyphs: kinds.map(kind => kind[1]), activate: open,
        page: { title: 'Open', search, details: kinds.map(kind => kind[2]), disabled: kinds.map(kind => kind[3] === true), foot: 'Down goes to the list, Return opens' },
      })
      // The page fills a window body. Here a frame gives it a height.
      const frame = document.createElement('div')
      frame.style.cssText = 'display: flex; height: 480px; border: 1px solid var(--rx-border); border-radius: 8px; overflow: hidden'
      frame.append(page)
      root.append(frame, status)
    },
  },

  'empty-page': {
    uses: { '@remixxx/ui': ['button', 'emptyState'] },
    css: [],
    run(root) {
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing pressed'
      const choose = button('Choose a file', { onPress: () => { status.textContent = 'Choose a file pressed' } })
      // The page fills a window body. Here a frame gives it a height.
      const frame = document.createElement('div')
      frame.style.cssText = 'display: flex; flex-direction: column; height: 320px; border: 1px solid var(--rx-border); border-radius: 8px'
      frame.append(emptyState('No file is open', 'Choose a file to read it here.', 'file', choose, { size: 'page' }))
      root.append(frame, status)
    },
    react: `import '@remixxx/ui/ui.css'
import { EmptyState } from '@remixxx/ui/react'

export default function NoFile() {
  return <div className="rx2" style={{ display: 'flex', flexDirection: 'column', height: 320 }}>
    <EmptyState title="No file is open" hint="Choose a file to read it here." glyph="file" size="page" />
  </div>
}`,
  },

  'step-list': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/step-list': ['stepList'] },
    css: ['step-list.css'],
    run(root) {
      const labels = ['Read the files', 'Check the links', 'Build the pages', 'Write the index']
      const steps = at => labels.map((label, index) => ({
        id: String(index), label, state: index < at ? 'done' : index === at ? 'running' : 'waiting',
      }))
      let at = 1
      const list = stepList({ label: 'Steps of the build', steps: steps(at) })
      const next = button('Finish this step', {
        onPress() {
          at = at === labels.length ? 0 : at + 1
          list.update({ steps: steps(at) })
        },
      })
      const fail = button('Let it fail', {
        onPress() {
          list.update({ steps: steps(at).map(step => step.state === 'running' ? { ...step, state: 'failed', reason: '2 links lead nowhere' } : step) })
        },
      })
      const actions = document.createElement('div')
      actions.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap'
      actions.append(next, fail)
      root.append(list, actions)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/step-list.css'
import { StepList } from '@remixxx/ui/react-status'

export default function Build() {
  return <div className="rx2">
    <StepList label="Steps of the build" steps={[
      { id: 'read', label: 'Read the files', state: 'done' },
      { id: 'links', label: 'Check the links', state: 'failed', reason: '2 links lead nowhere' },
      { id: 'pages', label: 'Build the pages', state: 'skipped' },
    ]} />
  </div>
}`,
  },

  'action-bar': {
    uses: { '@remixxx/ui/action-bar': ['actionBar'], '@remixxx/ui/form-field': ['formField'] },
    css: ['action-bar.css', 'form-field.css'],
    run(root) {
      const end = ready => [{ id: 'cancel', label: 'Cancel' }, { id: 'connect', label: 'Connect', tone: 'primary', disabled: !ready }]
      const bar = actionBar({
        label: 'Connect a device', pinned: false,
        start: [{ id: 'back', label: 'Back', tone: 'ghost' }],
        end: end(false), reason: 'Enter the six digits.',
        onAction(id) {
          bar.update({ reason: id === 'connect' ? 'This sample connects nothing.' : 'You pressed ' + id + '.' })
        },
      })
      const code = formField({
        label: 'Code', value: '',
        onChange(value) {
          const ready = /^\d{6}$/.test(value)
          code.update({ value })
          bar.update({ end: end(ready), reason: ready ? '' : 'Enter the six digits.' })
        },
      })
      root.append(code, bar)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/action-bar.css'
import { ActionBar } from '@remixxx/ui/react-status'

export default function Footer({ ready = false, onConnect }: { ready?: boolean, onConnect(): void }) {
  return <div className="rx2">
    <ActionBar label="Connect a device" reason={ready ? '' : 'Enter the six digits.'} onAction={onConnect}
      end={[{ id: 'connect', label: 'Connect', tone: 'primary', disabled: !ready }]} />
  </div>
}`,
  },

  spinner: {
    uses: { '@remixxx/ui/spinner': ['spinner'] },
    css: ['spinner.css'],
    run(root) {
      const row = document.createElement('div')
      row.style.cssText = 'display: flex; gap: 24px; align-items: center; flex-wrap: wrap'
      // Every spinner has a name. The first one is only spoken, the second also shows it.
      row.append(spinner({ label: 'Checking' }), spinner({ label: 'Looking for devices', showLabel: true }), spinner({ label: 'Loading the page', area: true }))
      root.append(row)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/spinner.css'
import { Spinner } from '@remixxx/ui/react-status'

export default function Looking() {
  return <div className="rx2"><Spinner label="Looking for devices" showLabel /></div>
}`,
  },

  'code-check': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/code-check': ['codeCheck'], '@remixxx/ui/spinner': ['spinner'] },
    css: ['code-check.css', 'spinner.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Nothing answered yet'
      // The side that asks only shows the characters and waits.
      const asks = document.createElement('div')
      asks.style.cssText = 'display: grid; gap: 8px; margin-block-end: 24px'
      asks.append(codeCheck({ label: 'Check on the other device', code: '7F3A' }), spinner({ label: 'Waiting for the answer', showLabel: true }))
      // The side that decides has the two answers under them.
      const decides = codeCheck({
        label: 'A sample device asks to join. Check that it shows the same four characters', code: '7F3A',
        actions: [
          button('Refuse', { tone: 'outline', onPress() { said.textContent = 'Refused' } }),
          button('Allow', { tone: 'primary', onPress() { said.textContent = 'Allowed' } }),
        ],
      })
      root.append(asks, decides, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/code-check.css'
import { CodeCheck } from '@remixxx/ui/react-status'

export default function Request({ onRun }: { onRun: () => void }) {
  return <div className="rx2">
    <CodeCheck label="Check on the other device" code="7F3A" actions={<>
      <button className="r-button" data-tone="outline">Refuse</button>
      <button className="r-button" data-tone="primary" onClick={onRun}>Allow</button>
    </>} />
  </div>
}`,
  },

  'command-line': {
    uses: { '@remixxx/ui/command-line': ['commandLine'] },
    css: ['command-line.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Nothing copied'
      // The host copies. Here it only says what it was handed.
      const onCopy = (text, source) => { said.textContent = 'Copied from ' + source + ': ' + text }
      const build = document.createElement('p')
      build.append('Build ', commandLine({ label: 'Build number', text: '204', source: 'build', look: 'plain', copyName: 'Copy the build number', onCopy }))
      root.append(
        commandLine({ label: 'Command for the other device', text: 'sample join --code 7F3A', source: 'join', onCopy }),
        build, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/command-line.css'
import { CommandLine } from '@remixxx/ui/react-status'

export default function Join() {
  return <div className="rx2">
    <CommandLine label="Command for the other device" text="sample join --code 7F3A" source="join"
      onCopy={text => navigator.clipboard.writeText(text)} />
    <p>Build <CommandLine label="Build number" text="204" source="build" look="plain" copyName="Copy the build number" /></p>
  </div>
}`,
  },

  'status-strip': {
    uses: { '@remixxx/ui/status-strip': ['statusStrip'] },
    css: ['status-strip.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Press a part to open its page.'
      let paused = true
      const segments = () => [
        { id: 'engine', title: 'Engine', detail: 'Ready', tone: 'ok' },
        { id: 'hub', title: 'Hub', detail: 'Connected', tone: 'ok' },
        { id: 'jobs', title: 'Jobs', detail: paused ? 'New jobs paused' : '2 running · 1 queued', tone: paused ? 'caution' : 'active' },
        { id: 'preview', title: 'Preview', detail: 'localhost:4000', tone: 'ok' },
        { id: 'code', title: 'Code', detail: 'No model', tone: 'neutral' },
        { id: 'autopilot', title: 'Autopilot', detail: 'Live', tone: 'ok', fraction: 0 },
        { id: 'memory', title: 'Memory', detail: '26.8 of 48 GB', fraction: 26.8 / 48, end: true },
      ]
      const strip = statusStrip({
        label: 'Status of the sample Mac', segments: segments(),
        onOpen(id) {
          if (id === 'jobs') paused = !paused
          said.textContent = 'Pressed ' + id + '.'
          strip.update({ segments: segments() })
        },
      })
      // The same strip in a small window with its sidebar open: whole parts give way, first their words. No word is cut.
      const narrow = document.createElement('div')
      narrow.style.cssText = 'inline-size:430px;max-inline-size:100%;margin-block-start:12px'
      narrow.append(statusStrip({ label: 'Status of the sample Mac, in a narrow window', segments: segments() }))
      root.append(strip, said, narrow)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/status-strip.css'
import { StatusStrip } from '@remixxx/ui/react-status'

export default function Status() {
  return <div className="rx2">
    <StatusStrip label="Status of the sample Mac" onOpen={id => console.log(id)} segments={[
      { id: 'engine', title: 'Engine', detail: 'Ready', tone: 'ok' },
      { id: 'jobs', title: 'Jobs', detail: 'New jobs paused', tone: 'caution' },
      { id: 'memory', title: 'Memory', detail: '26.8 of 48 GB', fraction: 0.56, end: true },
    ]} />
  </div>
}`,
  },

  'search-button': {
    uses: { '@remixxx/ui/search-button': ['searchButton'] },
    css: ['search-button.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'The search is closed.'
      const bar = document.createElement('div')
      bar.style.cssText = 'display: flex; align-items: center; gap: 8px'
      // The host opens its own search here, a spotlight or a palette.
      const open = () => { said.textContent = 'The host opens its search.' }
      bar.append(searchButton({ keys: 'Meta+K', onPress: open }), searchButton({ label: 'Search settings', shortcut: '', compact: true, onPress: open }))
      root.append(bar, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/search-button.css'
import { SearchButton } from '@remixxx/ui/react-status'

export default function Bar() {
  return <div className="rx2">
    <SearchButton keys="Meta+K" onPress={() => console.log('open the search')} />
  </div>
}`,
  },

  'machine-footer': {
    uses: { '@remixxx/ui/machine-footer': ['machineFooter'] },
    css: ['machine-footer.css'],
    run(root) {
      const side = document.createElement('div')
      side.style.cssText = 'inline-size: 262px; padding: 8px; background: var(--rx-side); border-radius: 12px'
      let level = 40
      const sharing = () => ({ level, greenMax: 50, yellowMax: 80, summary: level ? 'Sharing' : 'Not sharing', detail: 'Shared jobs run while this much of the Mac is free.' })
      const footer = machineFooter({
        name: 'Sample MacBook Pro', tone: 'ok', connection: 'Engine online. Connected to the Hub.', defaultExpanded: true, metadata: 'v1.0.0 · 204 · up 2h 4m',
        meters: [
          { id: 'ram', label: 'RAM', fraction: 26.8 / 48, marker: 0.75, reading: '26.8 / 48 GB' },
          { id: 'cpu', label: 'CPU', fraction: 0.12, reading: '12% / 14 cores', tint: 'cpu' },
          { id: 'gpu', label: 'GPU', fraction: 0.03, reading: '3%', tint: 'gpu' },
        ],
        sharing: sharing(),
        // The host saves the level, then hands back what is true now.
        onShare(next) { level = next; footer.update({ sharing: sharing() }) },
      })
      side.append(footer)
      root.append(side)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/machine-footer.css'
import { MachineFooter } from '@remixxx/ui/react-status'

export default function Sidebar() {
  const [level, setLevel] = useState(40)
  return <div className="rx2">
    <MachineFooter name="Sample MacBook Pro" tone="ok" connection="Engine online. Connected to the Hub." defaultExpanded
      meters={[{ id: 'ram', label: 'RAM', fraction: 0.56, reading: '26.8 / 48 GB' }]}
      sharing={{ level, greenMax: 50, yellowMax: 80, summary: 'Sharing' }} onShare={setLevel} />
  </div>
}`,
  },

  'metric-tiles': {
    uses: { '@remixxx/ui/metric-tiles': ['metricTiles'] },
    css: ['metric-tiles.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      const items = [
        { id: 'requests', title: 'Requests', value: '4', note: 'Engine · retained log' },
        { id: 'spend', title: 'API spend', value: '—', note: '0 dated responses', tint: 'gpu' },
        { id: 'success', title: 'Success', value: '100.0%', note: '0 failed', tint: 'cpu' },
        { id: 'latency', title: 'Latency', value: '0.04 s', note: '95th percentile', tint: 'orange' },
      ]
      const show = id => { said.textContent = 'The graph shows ' + items.find(item => item.id === id).title + '.' }
      const tiles = metricTiles({ label: 'Metrics', items, selected: 'requests', onSelect(id) { tiles.update({ selected: id }); show(id) } })
      show('requests')
      root.append(tiles, said)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/metric-tiles.css'
import { MetricTiles } from '@remixxx/ui/react-status'

export default function Metrics() {
  const [metric, setMetric] = useState('requests')
  return <div className="rx2">
    <MetricTiles label="Metrics" selected={metric} onSelect={setMetric} items={[
      { id: 'requests', title: 'Requests', value: '4', note: 'Engine · retained log' },
      { id: 'latency', title: 'Latency', value: '0.04 s', note: '95th percentile', tint: 'orange' },
    ]} />
  </div>
}`,
  },

  'insight-card': {
    uses: { '@remixxx/ui/insight-card': ['insightCard'] },
    css: ['insight-card.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Nothing opened.'
      const box = document.createElement('div')
      box.style.maxInlineSize = '405px'
      box.append(insightCard({
        label: 'Routing insight', kicker: 'Routing insight · 24h', headline: 'Settings · 4 calls', caption: '0 remote responses · 0 unpriced', art: './mark.svg',
        action: { label: 'Compare routes →', name: 'Compare routes', onPress: () => { said.textContent = 'The host opens the comparison.' } },
      }))
      root.append(box, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/insight-card.css'
import { InsightCard } from '@remixxx/ui/react-status'

export default function Insight() {
  return <div className="rx2">
    <InsightCard label="Routing insight" kicker="Routing insight · 24h" headline="Settings · 4 calls" caption="0 remote responses · 0 unpriced"
      action={{ label: 'Compare routes →', name: 'Compare routes', onPress: () => console.log('compare') }} />
  </div>
}`,
  },

  'route-flow': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/route-flow': ['routeFlow'] },
    css: ['route-flow.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Select a task to inspect.'
      const routes = [
        { id: 'settings', title: 'settings', detail: 'Engine', amount: '4 calls', weight: 4, value: '0.03 s median' },
        { id: 'titles', title: 'titles', detail: 'Local model', amount: '2 calls', weight: 2, value: '1.20 s median' },
        { id: 'chat', title: 'chat', detail: 'Remote API', amount: '1 call', weight: 1, value: '0.80 s median' },
      ]
      // At rest the dashes stand still. They run for a few seconds after each arrival of work, and only then.
      let calls = 0
      const flow = routeFlow({ label: 'Task routing', source: { title: 'Model', detail: '3 routes' }, routes, onSelect(id) { said.textContent = 'The host opens ' + id + '.' } })
      const send = button('Send work', { onPress() { flow.update({ active: true, pulse: ++calls }); said.textContent = 'Work arrived: the dashes run for a few seconds, then rest.' } })
      root.append(flow, send, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/route-flow.css'
import { RouteFlow } from '@remixxx/ui/react-status'

// The dashes stand still at rest: they run for a few seconds after each new value of pulse, while active is true.
export default function Routing({ calls = 0 }) {
  return <div className="rx2">
    <RouteFlow label="Task routing" source={{ title: 'Model', detail: '1 routes' }} active={calls > 0} pulse={calls} onSelect={id => console.log(id)} routes={[
      { id: 'settings', title: 'settings', detail: 'Engine', amount: '4 calls', weight: 4, value: '0.03 s median' },
    ]} />
  </div>
}`,
  },

  'notice-strip': {
    uses: { '@remixxx/ui/notice-strip': ['noticeStrip'] },
    css: ['notice-strip.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Press a part to open it.'
      let parts = [
        { id: 'autopilot', text: 'Autopilot does not answer', tone: 'error' },
        { id: 'budget', text: 'Budget used up', tone: 'warn' },
        { id: 'index', text: 'Indexing 34 of 50 files', tone: 'busy' },
      ]
      // A part that was looked at goes. With none left the strip is hidden.
      const strip = noticeStrip({ label: 'Needs a look', parts, onOpen(id) {
        parts = parts.filter(part => part.id !== id)
        said.textContent = 'Opened ' + id + '. ' + (parts.length ? parts.length + ' left.' : 'All is well: the strip is hidden.')
        strip.update({ parts })
      } })
      root.append(strip, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/notice-strip.css'
import { NoticeStrip } from '@remixxx/ui/react-status'

export default function Notices() {
  return <div className="rx2">
    <NoticeStrip label="Needs a look" onOpen={id => console.log(id)} parts={[
      { id: 'autopilot', text: 'Autopilot does not answer', tone: 'error' },
      { id: 'budget', text: 'Budget used up', tone: 'warn' },
    ]} />
  </div>
}`,
  },

  'welcome': {
    uses: { '@remixxx/ui/welcome': ['checkList', 'choiceCards', 'welcomeActions', 'welcomeLayout'] },
    css: ['welcome.css'],
    run(root) {
      const frame = document.createElement('div')
      frame.style.cssText = 'block-size: 640px; border-radius: 12px; overflow: hidden'
      let hub = 'local', checked = false
      const step = () => checked ? [
        checkList({ label: 'System check', items: [
          { id: 'engine', name: 'Engine', state: 'ok', detail: 'Local engine' },
          { id: 'node', name: 'Node.js', state: 'ok', detail: 'v22.23.4' },
          { id: 'hub', name: 'Local Hub', state: 'optional', detail: 'Optional for a remote cluster', command: 'sample install hub', copyName: 'Copy the command for the local Hub' },
        ], onCopy() {} }),
        welcomeActions({ primary: { label: 'Check again', onPress() { draw() } }, error: 'Could not start pairing. Check the engine.', secondary: { label: 'Continue without a Hub', onPress() { checked = false; draw() } } }),
      ] : [
        choiceCards({ label: 'Where the Hub runs', value: hub, items: [
          { id: 'local', title: 'This Mac', detail: 'Use a local Hub', glyph: 'monitor' },
          { id: 'remote', title: 'Another Hub', detail: 'Use a Hub address and a six-digit code', glyph: 'globe' },
        ], onChange(id) { hub = id; draw() } }),
        welcomeActions({ primary: { label: 'Check required tools', onPress() { checked = true; draw() } }, secondary: { label: 'Continue without a Hub' } }),
      ]
      const draw = () => frame.replaceChildren(welcomeLayout({
        brand: { name: 'Sample' }, title: 'Welcome to\nSample', dot: 'i', subtitle: 'Connect this Mac to a Hub, then choose which models to run.',
        steps: [{ id: 'hub', label: 'Choose a Hub' }, { id: 'pair', label: 'Pair this Mac' }, { id: 'models', label: 'Set up models' }], current: 'hub',
        corner: checked ? { label: 'Back to setup', tone: 'warn', onPress() { checked = false; draw() } } : { label: 'System check · 2 of 3', tone: 'warn', onPress() { checked = true; draw() } },
        back: { label: 'Back', disabled: !checked, onPress() { checked = false; draw() } },
        heading: checked ? 'System check' : 'Choose a Hub', detail: checked ? 'Install missing tools, then check again.' : 'Use the Hub on this Mac or connect to one on another computer.',
        content: step(),
      }))
      draw()
      root.append(frame)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/welcome.css'
import { ChoiceCards, WelcomeActions, WelcomeLayout } from '@remixxx/ui/react-status'

export default function Welcome() {
  const [hub, setHub] = useState('local')
  return <div className="rx2">
    <WelcomeLayout brand={{ name: 'Sample' }} title={'Welcome to\\nSample'} dot="i" subtitle="Connect this Mac to a Hub."
      steps={[{ id: 'hub', label: 'Choose a Hub' }, { id: 'pair', label: 'Pair this Mac' }]} current="hub"
      heading="Choose a Hub" detail="Use the Hub on this Mac or connect to one on another computer."
      content={<>
        <ChoiceCards label="Where the Hub runs" value={hub} onChange={setHub} items={[
          { id: 'local', title: 'This Mac', detail: 'Use a local Hub', glyph: 'monitor' },
          { id: 'remote', title: 'Another Hub', detail: 'Use a Hub address and a six-digit code', glyph: 'globe' },
        ]} />
        <WelcomeActions primary={{ label: 'Check required tools', onPress: () => console.log(hub) }} secondary={{ label: 'Continue without a Hub' }} />
      </>} />
  </div>
}`,
  },

  'action-card': {
    uses: { '@remixxx/ui/action-card': ['actionCard'] },
    css: ['action-card.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Press the button.'
      const open = document.createElement('button')
      open.type = 'button'
      open.className = 'r-button'
      open.dataset.tone = 'outline'
      open.textContent = 'Site online'
      let card = null, working = false
      const close = () => { card?.dispose(); card?.remove(); card = null }
      const options = () => working
        ? { anchor: open, title: 'Putting the new version online', steps: [{ id: 'pack', text: 'Packed', state: 'done' }, { id: 'send', text: 'Sending', state: 'running' }], progress: 0.4, time: '0:12', stop: { label: 'Stop', onPress() { working = false; close(); said.textContent = 'Stopped.' } }, onClose: close }
        : { anchor: open, title: 'sample.example', message: 'Online since this morning.', actions: [
            { id: 'open', label: 'Open', glyph: 'globe' }, { id: 'copy', label: 'Copy address', glyph: 'copy' },
            { id: 'ship', label: 'Put the new version online…', glyph: 'upload' }, { id: 'offline', label: 'Take offline…', glyph: 'pause', tone: 'danger' }],
          onAction(id) { said.textContent = 'Pressed ' + id + '.'; if (id === 'ship') { working = true; card.update(options()) } else close() }, onClose: close }
      open.onclick = () => { if (card) return close(); card = actionCard(options()); root.append(card) }
      root.append(open, said)
    },
    react: `import { useRef, useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/action-card.css'
import { ActionCard } from '@remixxx/ui/react-status'

export default function Online() {
  const button = useRef<HTMLButtonElement>(null), [open, setOpen] = useState(false)
  return <div className="rx2">
    <button ref={button} type="button" className="r-button" data-tone="outline" onClick={() => setOpen(!open)}>Site online</button>
    {open && button.current && <ActionCard anchor={button.current} title="sample.example" message="Online since this morning."
      actions={[{ id: 'open', label: 'Open', glyph: 'globe' }, { id: 'offline', label: 'Take offline…', glyph: 'pause', tone: 'danger' }]}
      onAction={() => setOpen(false)} onClose={() => setOpen(false)} />}
  </div>
}`,
  },

  'share-slider': {
    uses: { '@remixxx/ui/share-slider': ['shareSlider'] },
    css: ['share-slider.css'],
    run(root) {
      let level = 40
      const view = shareSlider({ label: 'How much of this Mac to share', level, greenMax: 55, yellowMax: 80, recommended: 50, detail: 'Other Macs may use up to 51 GB of memory.',
        onChange(next) { view.update({ detail: 'Other Macs may use up to ' + Math.round(128 * next / 100) + ' GB of memory.' }) },
        onCommit(next) {
          level = next
          view.update({ level, status: 'Saving…' })
          setTimeout(() => view.update({ status: { text: 'Saved', tone: 'ok' } }), 600)
        } })
      root.append(view)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/share-slider.css'
import { useState } from 'react'
import { ShareSlider } from '@remixxx/ui/react-status'

export default function Sharing() {
  const [level, setLevel] = useState(40)
  const [status, setStatus] = useState('')
  return <div className="rx2">
    <ShareSlider label="How much of this Mac to share" level={level} greenMax={55} yellowMax={80} recommended={50} status={status}
      onCommit={next => { setLevel(next); setStatus('Saved') }} />
  </div>
}`,
  },

  'resource-cards': {
    uses: { '@remixxx/ui/resource-cards': ['resourceCards'] },
    css: ['resource-cards.css'],
    run(root) {
      root.append(resourceCards({ label: 'What this Mac shares',
        items: [
          { id: 'ram', label: 'Memory', glyph: 'database', used: 38.4, shared: 51, total: 128, unit: 'GB', limit: 96, value: 'up to 51 GB', caption: 'per shared job', zone: 'green', reading: '38.4 of 128 GB in use', say: 'A shared job may use up to 51 GB; 38 GB always stays free.' },
          { id: 'cpu', label: 'CPU', glyph: 'cpu', used: 12, shared: 36, total: 100, unit: '%', limit: 48, value: 'under 48%', caption: 'other apps, to start', zone: 'green', say: 'Shared jobs start only while other apps use under 48% of the processor.' },
          { id: 'gpu', label: 'GPU', used: 5, shared: 40, total: 100, unit: '%', value: 'Shared', caption: 'one job at a time', say: 'The graphics processor is not split: one shared job uses it at a time.' },
        ],
        legend: [{ tone: 'used', label: 'In use now' }, { tone: 'shared', label: 'For other Macs' }, { tone: 'limit', label: 'Limit' }],
        fitsTitle: 'Which jobs fit',
        fits: [
          { id: 'titles', name: 'Titles and translations', ok: true, detail: 'needs 12 GB' },
          { id: 'images', name: 'Images', ok: true, detail: 'needs 34 GB' },
          { id: 'video', name: 'Video', ok: false, detail: 'needs 72 GB' },
        ] }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/resource-cards.css'
import { ResourceCards } from '@remixxx/ui/react-status'

export default function Shares() {
  return <div className="rx2">
    <ResourceCards label="What this Mac shares"
      items={[{ id: 'ram', label: 'Memory', used: 38.4, shared: 51, total: 128, unit: 'GB', limit: 96, value: 'up to 51 GB', caption: 'per shared job' }]}
      legend={[{ tone: 'used', label: 'In use now' }, { tone: 'shared', label: 'For other Macs' }, { tone: 'limit', label: 'Limit' }]}
      fits={[{ id: 'titles', name: 'Titles and translations', ok: true, detail: 'needs 12 GB' }]} />
  </div>
}`,
  },

  'annotation': {
    uses: { '@remixxx/ui/annotation': ['annotationBar', 'annotationEditor', 'annotationGrip', 'annotationInspector', 'annotationReview'] },
    css: ['annotation.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Nothing pressed yet.'
      const state = { selecting: true, hidden: false, comparing: false, text: '', expanded: false, picture: false, values: { color: '#1A1A1A', backgroundColor: '', opacity: '1', fontFamily: '', fontSize: '14', fontWeight: '600' } }
      const bar = annotationBar({ title: 'Select an element', selecting: true, canUndo: true, count: 2, sendShortcut: '⌘↩', sendKeys: 'Meta+Enter',
        grip: annotationGrip({ title: 'toolbar', onMove(x, y) { said.textContent = 'The host moves the bar by ' + x + ', ' + y + '.' }, onReset() { said.textContent = 'The host puts the bar back.' } }),
        onAction(id) {
          if (id === 'select') state.selecting = !state.selecting
          if (id === 'hide') state.hidden = !state.hidden
          if (id === 'compare') state.comparing = !state.comparing
          bar.update({ selecting: state.selecting, hidden: state.hidden, comparing: state.comparing })
          said.textContent = 'The host hears ' + id + '.'
        } })
      const inspector = () => annotationInspector({ title: 'button.primary', values: state.values, fonts: ['Inter', 'Georgia', 'Menlo'],
        invalid: Number(state.values.opacity) > 1 ? { opacity: 'Use a number from 0 to 1.' } : {},
        onChange(name, value) { state.values = { ...state.values, [name]: value }; draw() }, onReset() { said.textContent = 'The host resets the style.' } })
      const editor = annotationEditor({ text: '', canPicture: true, canDictate: true, ready: false, onText(text) { state.text = text; draw() },
        onAction(id) {
          if (id === 'style') state.expanded = !state.expanded
          if (id === 'picture') state.picture = !state.picture
          said.textContent = 'The host hears ' + id + '.'
          draw()
        } })
      function draw() { editor.update({ text: state.text, expanded: state.expanded, picture: state.picture, ready: state.text.trim().length > 0, review: state.values.backgroundColor !== '', inspector: state.expanded ? inspector() : undefined }) }
      const review = annotationReview({ kind: 'apply', project: 'Sample site', plan: { path: 'styles/site.css', lines: [
        { text: '.hero h1 {' }, { mark: '-', text: '  color: #1A1A1A;' }, { mark: '+', text: '  color: #0B57D0;' }, { text: '}' }] },
        onAction(id) { said.textContent = 'The host hears ' + id + ' and closes the dialog.' } })
      root.append(bar, editor, review, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/annotation.css'
import { useState } from 'react'
import { AnnotationBar, AnnotationEditor } from '@remixxx/ui/react-status'

export default function Annotate({ notes = 2, onSend }: { notes?: number, onSend?: () => void }) {
  const [selecting, setSelecting] = useState(true)
  const [text, setText] = useState('')
  return <div className="rx2">
    <AnnotationBar title="Select an element" selecting={selecting} count={notes} sendShortcut="⌘↩"
      onAction={id => id === 'select' ? setSelecting(!selecting) : id === 'send' ? onSend?.() : undefined} />
    <AnnotationEditor text={text} onText={setText} ready={text.trim().length > 0} onAction={id => console.log(id)} />
  </div>
}`,
  },

  'pick-list': {
    uses: { '@remixxx/ui/pick-list': ['pickList'] },
    css: ['pick-list.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      const ticked = new Set(['a', 'b'])
      const items = () => [
        { id: 'a', text: 'A walk along the river in the morning', lines: ['Travel'], checked: ticked.has('a'), label: 'A walk along the river in the morning, with 1 reply', children: [{ id: 'a1', text: 'Which river is it?' }] },
        { id: 'b', text: 'Three things to pack for a short trip', checked: ticked.has('b'), lines: ['Its picture lies elsewhere and does not go along'] },
        { id: 'c', text: 'A long story with many pictures', checked: false, disabled: true, why: 'It does not fit beside the ticked posts.' },
        { id: 'old', text: 'Sent in the earlier try, and gone here since: A first note', tick: false, quiet: true },
      ]
      const tell = () => { said.textContent = ticked.size ? 'Take ' + ticked.size + (ticked.size === 1 ? ' post' : ' posts') + ' along.' : 'Go on without posts.' }
      const list = pickList({ label: 'Posts of this Mac', items: items(), onToggle(id, on) { on ? ticked.add(id) : ticked.delete(id); list.update({ items: items() }); tell() } })
      tell()
      root.append(list, said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/pick-list.css'
import { useState } from 'react'
import { PickList } from '@remixxx/ui/react-status'

const sample = [{ id: 'a', text: 'A walk along the river' }, { id: 'b', text: 'Three things to pack' }]

export default function Posts({ posts = sample }: { posts?: { id: string, text: string }[] }) {
  const [ticked, setTicked] = useState<string[]>(posts.map(post => post.id))
  return <div className="rx2">
    <PickList label="Posts of this Mac" items={posts.map(post => ({ ...post, checked: ticked.includes(post.id) }))}
      onToggle={(id, on) => setTicked(on ? [...ticked, id] : ticked.filter(one => one !== id))} />
  </div>
}`,
  },

  'capacity-cards': {
    uses: { '@remixxx/ui/capacity-cards': ['capacityCards'] },
    css: ['capacity-cards.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Press a card to open its Mac.'
      root.append(capacityCards({
        label: 'Memory by Mac',
        items: [
          { id: 'studio', title: 'Studio Mac', used: 38, total: 128, facts: ['GPU 21.4 GB', '12 jobs · 40 images (1 h)'] },
          { id: 'desk', title: 'Desk Mac', used: 20, total: 64, facts: ['GPU 6.0 GB', '3 jobs · 9 images (1 h)'], alert: '2 errors' },
          { id: 'book', title: 'MacBook', used: 11, total: 32, facts: ['GPU 0.0 GB', '0 jobs · 0 images (1 h)'] },
        ],
        onOpen(id) { said.textContent = 'The host opens ' + id + '.' },
      }), said)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/capacity-cards.css'
import { CapacityCards } from '@remixxx/ui/react-status'

const sample = [{ id: 'studio', title: 'Studio Mac', used: 38, total: 128 }, { id: 'desk', title: 'Desk Mac', used: 20, total: 64 }]

export default function Memory({ macs = sample, open = () => {} }: { macs?: { id: string, title: string, used: number, total: number }[], open?: (id: string) => void }) {
  return <div className="rx2">
    <CapacityCards label="Memory by Mac" items={macs} onOpen={open} />
  </div>
}`,
  },

  'link-lines': {
    uses: { '@remixxx/ui/link-lines': ['linkLines'] },
    css: ['link-lines.css'],
    run(root) {
      const box = (id, title, detail) => {
        const el = document.createElement('div')
        el.dataset.node = id
        el.style.cssText = 'padding:10px 12px;border:1px solid var(--ui-stroke);border-radius:12px;background:var(--rx-bg)'
        const name = document.createElement('strong'), more = document.createElement('small')
        name.textContent = title
        more.textContent = detail
        more.style.cssText = 'display:block;color:var(--ui-subtle)'
        el.append(name, more)
        return el
      }
      const column = (...boxes) => { const el = document.createDocumentFragment(); el.append(...boxes); return el }
      root.append(linkLines({
        label: 'Who asks and which Mac answers',
        columns: [
          column(box('site', 'Shop site', 'Sends work through the Hub'), box('caller', 'Chat', '4 requests')),
          column(box('hub', 'Hub', 'connected')),
          column(box('mac-a', 'Studio Mac', 'Working'), box('mac-b', 'Desk Mac', 'Idle')),
        ],
        edges: [
          { from: 'site', to: 'hub', dashed: true }, { from: 'caller', to: 'hub', active: true, dashed: true },
          { from: 'hub', to: 'mac-a', active: true }, { from: 'hub', to: 'mac-b' },
        ],
      }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/link-lines.css'
import { LinkLines } from '@remixxx/ui/react-status'

export default function Routes({ busy = true }: { busy?: boolean }) {
  return <div className="rx2">
    <LinkLines label="Who asks and which Mac answers"
      columns={[<div data-node="chat">Chat</div>, <div data-node="hub">Hub</div>, <div data-node="mac">Studio Mac</div>]}
      edges={[{ from: 'chat', to: 'hub', active: busy, dashed: true }, { from: 'hub', to: 'mac', active: busy }]} />
  </div>
}`,
  },

  'machine-panel': {
    uses: { '@remixxx/ui/machine-panel': ['machinePanel'] },
    css: ['machine-panel.css'],
    run(root) {
      const box = document.createElement('div'), said = document.createElement('p')
      box.style.cssText = 'inline-size: 340px; max-inline-size: 100%; box-sizing: border-box; padding: 10px 14px 6px; border-radius: 12px; background: var(--rx-side)'
      said.setAttribute('role', 'status')
      let paused = true
      const options = () => ({
        label: 'Sample app status',
        card: paused ? { title: 'Paused by you', detail: ['Shared jobs wait until you resume', '2 waiting in line'], action: 'Resume', tone: 'caution' } : undefined,
        title: 'This Mac',
        meters: [
          { id: 'ram', label: 'Memory', fraction: 26.8 / 48, own: 14.2 / 48, reading: '26.8 of 48 GB', title: 'The app uses 14.2 GB' },
          { id: 'gpu', label: 'GPU', fraction: 0.31, reading: '31%', tint: 'gpu' },
          { id: 'cpu', label: 'CPU', fraction: 0.44, own: 0.12, reading: '44%', tint: 'cpu' },
        ],
        legend: ['Sample app', 'Other apps'],
        note: 'Disk 61% full · Not hot · On power',
        lines: [{ id: 'queue', start: paused ? '2 waiting' : 'Nothing waiting', end: '12 made today' }, { id: 'hub', start: 'Hub connected', end: 'Sharing 40%' }],
        onAction() { paused = false; panel.update(options()); said.textContent = 'Resumed.' },
      })
      const panel = machinePanel(options())
      box.append(panel)
      root.append(box, said)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/machine-panel.css'
import { MachinePanel } from '@remixxx/ui/react-status'

export default function Status() {
  const [paused, setPaused] = useState(true)
  return <div className="rx2">
    <MachinePanel label="Sample app status" title="This Mac"
      card={paused ? { title: 'Paused by you', action: 'Resume', tone: 'caution' } : null} onAction={() => setPaused(false)}
      meters={[{ id: 'ram', label: 'Memory', fraction: 0.56, own: 0.3, reading: '26.8 of 48 GB' }]}
      lines={[{ id: 'queue', start: 'Nothing waiting', end: '12 made today' }]} />
  </div>
}`,
  },

  'size-steps': {
    uses: { '@remixxx/ui/size-steps': ['sizeSteps'] },
    css: ['size-steps.css'],
    run(root) {
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Standard'
      const steps = [{ value: 'compact', label: 'Compact', name: 'Compact size' }, { value: 'standard', label: 'Standard', name: 'Standard size' }, { value: 'expanded', label: 'Expanded', name: 'Expanded size' }]
      const control = sizeSteps({
        label: 'Monitor size', steps, value: 'standard',
        onChange(value) { control.update({ value }); said.textContent = steps.find(step => step.value === value).label },
      })
      root.append(control, said)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/size-steps.css'
import { SizeSteps } from '@remixxx/ui/react-status'

const steps = [
  { value: 'compact', label: 'Compact', name: 'Compact size' },
  { value: 'standard', label: 'Standard', name: 'Standard size' },
  { value: 'expanded', label: 'Expanded', name: 'Expanded size' },
]

export default function MonitorSize() {
  const [size, setSize] = useState('standard')
  return <div className="rx2">
    <SizeSteps label="Monitor size" steps={steps} value={size} onChange={setSize} />
  </div>
}`,
  },

  zoom: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/zoom': ['zoomControl', 'zoomState'] },
    css: ['zoom.css'],
    run(root) {
      // The sample zooms this card alone. An app leaves out root and the whole window follows; its host passes apply.
      const card = document.createElement('div'), title = document.createElement('strong'), text = document.createElement('p'), said = document.createElement('p')
      card.className = 'ex-zoom-card'
      title.textContent = 'Everything grows together'
      text.textContent = 'Text, icons, buttons and the room between them, in steps from 80% to 150%.'
      card.append(title, text, button('A button'))
      said.setAttribute('role', 'status')
      const zoom = zoomState({ root: card, keys: false })
      const control = zoomControl({ percent: zoom.percent, onChange: percent => zoom.set(percent) })
      zoom.subscribe(({ percent, atLimit }) => {
        control.update({ percent })
        said.textContent = percent + '%' + (atLimit ? ', the last step' : '')
      })
      root.append(control, card, said)
    },
    react: `import { useEffect, useMemo, useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/zoom.css'
import { ZoomControl, zoomState } from '@remixxx/ui/react-status'

// One state for the whole window. Command with +, - and 0 step it; a host with its own menu passes apply and keys: false.
export default function InterfaceSize() {
  const zoom = useMemo(() => zoomState(), [])
  const [percent, setPercent] = useState(zoom.percent)
  useEffect(() => {
    const stop = zoom.subscribe(change => setPercent(change.percent))
    return () => { stop(); zoom.destroy() }
  }, [zoom])
  return <div className="rx2">
    <ZoomControl percent={percent} onChange={next => zoom.set(next)} />
  </div>
}`,
  },

  'fact-list': {
    uses: { '@remixxx/ui/fact-list': ['factList'] },
    css: ['fact-list.css'],
    run(root) {
      const facts = shown => [
        { id: 'name', label: 'Name', value: 'Sample device' },
        { id: 'address', label: 'Address', value: 'sample-device.example', action: { id: 'copy', label: 'Copy', name: 'Copy the address' } },
        { id: 'code', label: 'Code', value: shown ? '204 815' : '••• •••', action: { id: 'show', label: shown ? 'Hide' : 'Show', name: shown ? 'Hide the code' : 'Show the code' } },
      ]
      let shown = false
      const list = factList({
        label: 'Sample device', facts: facts(shown),
        onAction(fact, action) {
          if (action === 'show') shown = !shown
          if (action === 'copy') navigator.clipboard?.writeText('sample-device.example').catch(() => {})
          list.update({ facts: facts(shown) })
        },
      })
      root.append(list)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/fact-list.css'
import { FactList } from '@remixxx/ui/react-status'

export default function Device() {
  return <div className="rx2">
    <FactList label="Sample device" facts={[
      { id: 'name', label: 'Name', value: 'Sample device' },
      { id: 'address', label: 'Address', value: <code>sample-device.example</code> },
    ]} />
  </div>
}`,
  },

  'column-list': {
    uses: { '@remixxx/ui': ['emptyState', 'segmented'], '@remixxx/ui/components': ['pagination'], '@remixxx/ui/column-list': ['columnList', 'virtualColumnList'] },
    css: ['column-list.css', 'tooltip.css'],
    run(root) {
      const number = value => value.toLocaleString('en-US')
      const words = ['Garden', 'Bakery', 'Harbor', 'Orchard', 'Library', 'Workshop']
      const make = index => ({ id: 'site-' + index, name: words[index % words.length] + ' ' + (index + 1), posts: (index * 7919) % 1500, state: index % 5 ? 'Online' : 'Stopped' })
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing pressed'
      const say = text => { status.textContent = text }
      // A row is made once for each site. The list draws a row again only when it gets another object for it.
      const row = site => ({
        id: site.id, title: site.name, href: '#' + site.id, meta: site.name.toLowerCase().replace(' ', '-') + '.example',
        cells: [number(site.posts), site.state], expanded: false, detail: 'Last backup today at 09:00. Nothing waits.',
        actions: [{ id: 'stop', label: 'Stop', name: 'Stop ' + site.name, action: 'sites.stop', args: { site: site.id } }],
      })
      const columns = [
        { id: 'name', label: 'Site', sortable: true },
        { id: 'posts', label: 'Posts', tooltip: 'Published posts, excluding drafts', align: 'end', width: 90, sortable: true, first: 'descending' },
        { id: 'state', label: 'State', width: 110 },
      ]
      function build(factory, count) {
        const sites = Array.from({ length: count }, (_, index) => make(index))
        const data = new Map(sites.map(site => [site.id, site]))
        let rows = sites.map(row)
        const list = factory({
          label: 'Sample sites', columns, rows, actionsColumn: { width: 64 }, sort: { id: 'name', order: 'ascending' },
          empty: () => emptyState('No sites', 'Every sample site was removed.'),
          onOpen: id => say('Open ' + data.get(id).name),
          onAction: (id, action, typed) => say(typed.action + ' ' + JSON.stringify(typed.args)),
          onToggle(id, expanded) {
            rows = rows.map(item => item.id === id ? { ...item, expanded } : item)
            list.update({ rows })
          },
          onSort(id, order) {
            const way = order === 'ascending' ? 1 : -1
            const compare = id === 'posts' ? (a, b) => a.posts - b.posts : (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })
            rows = rows.toSorted((a, b) => way * compare(data.get(a.id), data.get(b.id)))
            list.update({ rows, sort: { id, order } })
          },
          onSelect: selection => list.update({ selection }),
          selectionActions: [{ id: 'remove', label: 'Remove', glyph: 'trash', action: 'sites.remove' }],
          onSelectionAction(action, selection) {
            rows = rows.filter(item => selection.ids.has(item.id) === !!selection.all)
            list.update({ rows, selection: { ids: new Set() } })
          },
        })
        return list
      }
      // Pages: the list shows the rows of one page, and the page numbers under it choose which.
      function paged() {
        const rows = Array.from({ length: 98 }, (_, index) => row(make(index))), size = 5
        const at = page => rows.slice((page - 1) * size, page * size)
        const list = columnList({ label: 'Sample sites', columns: columns.map(column => ({ ...column, sortable: false })), rows: at(1), total: rows.length, onOpen: id => say('Open ' + id) })
        return [list, pagination({ label: 'Pages of sample sites', total: Math.max(1, Math.ceil(rows.length / size)), onChange: page => list.update({ rows: at(page) }) })]
      }
      // In a frame: rows filled from edge to edge with square corners, the chosen one with a mark at its start.
      function framed() {
        const rows = Array.from({ length: 5 }, (_, index) => row(make(index)))
        let current = rows[0].id
        const list = columnList({ label: 'Sample sites', framed: true, columns: columns.map(column => ({ ...column, sortable: false })), rows: rows.map(item => ({ ...item, current: item.id === current })),
          onOpen(id) { current = id; list.update({ rows: rows.map(item => ({ ...item, current: item.id === current })) }); say('Chosen ' + id) } })
        return list
      }
      const place = document.createElement('div')
      let parts = []
      const show = kind => {
        for (const part of parts) part.dispose()
        parts = kind === 'pages' ? paged() : kind === 'frame' ? [framed()] : [kind === 'many' ? build(virtualColumnList, 10000) : build(columnList, 5)]
        // The virtual list fills a height that its container gives.
        place.style.blockSize = kind === 'many' ? '420px' : ''
        place.replaceChildren(...parts)
      }
      show('few')
      root.append(segmented('Rows', [{ label: '5 rows', value: 'few' }, { label: 'Pages', value: 'pages' }, { label: 'In a frame', value: 'frame' }, { label: '10,000 rows', value: 'many' }], 'few', show), place, status)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/column-list.css'
import { ColumnList } from '@remixxx/ui/react-shell'
import type { RowSelection } from '@remixxx/ui/column-list'

const columns = [{ id: 'name', label: 'Site' }, { id: 'posts', label: 'Posts', align: 'end' as const, width: 90 }]
// Outside the component, or in useMemo: a row is drawn again only for another object.
const rows = [
  { id: 'garden', title: 'Garden', href: '#garden', cells: ['1,204'] },
  { id: 'bakery', title: 'Bakery', href: '#bakery', cells: ['86'] },
  { id: 'harbor', title: 'Harbor', href: '#harbor', cells: [<a key="new" href="#new">Write the first</a>] },
]

export default function Sites({ onDelete }: { onDelete(ids: ReadonlySet<string>): void }) {
  const [selection, setSelection] = useState<RowSelection>({ ids: new Set() })
  return <div className="rx2">
    <ColumnList label="Sample sites" columns={columns} rows={rows} total={12}
      selection={selection} onSelect={setSelection}
      selectionActions={[{ id: 'delete', label: 'Delete', tone: 'danger', action: 'sites.delete' }]}
      onSelectionAction={(_, chosen) => onDelete(chosen.ids)}
      foot={{ text: '3 of 12 sample sites', actions: [{ id: 'more', label: 'Show 9 more' }] }} />
  </div>
}`,
  },

  'table-looks': {
    uses: { '@remixxx/ui': ['segmented', 'toggle'], '@remixxx/ui/column-list': ['columnList'] },
    css: ['column-list.css'],
    run(root) {
      const stacks = [
        ['next', 'Next.js', 'Pages and posts from one program, drawn on the server', 'Full stack', 'Node 20'],
        ['svelte', 'Svelte', 'Small pages that load fast, with a server part', 'Full stack', 'Node 20'],
        ['fastapi', 'FastAPI', 'A Python program that answers the posts and serves the pages', 'Server', 'Python 3.12'],
        ['go', 'Go', 'One small program, no runtime to install', 'Server', 'Go 1.23'],
      ]
      const when = {
        plain: 'A table on a page or in an answer. It starts on the line of the heading over it and has one line in a cell.',
        framed: 'A list among other framed blocks, with a second line under each name.',
        'framed-strong': 'A framed list that is read row by row: the names stand out and the rows have more air.',
        'framed-header': 'A long framed list whose heads stay in view: the fill tells them from the rows.',
      }
      let current = 'next', sort = { id: 'name', order: 'ascending' }, order = stacks
      const rows = () => order.map(([id, title, meta, kind, needs]) => ({ id, title, meta, cells: [kind, needs], current: id === current, actions: [{ id: 'guide', label: 'Guide', name: 'Guide to ' + title, tone: 'ghost' }] }))
      const lists = []
      const all = patch => { for (const list of lists) list.update(patch) }
      const make = more => {
        const list = columnList({
          label: 'Sample stacks', columns: [{ id: 'name', label: 'Stack', width: 'minmax(96px, 1fr)', sortable: true }, { id: 'kind', label: 'Kind', width: 110 }, { id: 'needs', label: 'Needs', width: 110 }],
          metaColumn: { label: 'What it is' }, actionsColumn: { label: 'Documentation', width: 64 }, rows: rows(), sort, ...more,
          onOpen(id) { current = id; all({ rows: rows() }) },
          onSort(id, way) { sort = { id, order: way }; order = stacks.toSorted((a, b) => (way === 'ascending' ? 1 : -1) * a[1].localeCompare(b[1], 'en')); all({ rows: rows(), sort }) },
        })
        lists.push(list)
        return list
      }
      // The four looks, one under the other, with the same rows: what is chosen and how they are sorted is the same in all.
      for (const look of Object.keys(when)) {
        const part = document.createElement('section'), name = document.createElement('h3'), text = document.createElement('p')
        part.className = 'ex-look'
        name.textContent = look === 'plain' ? 'plain (default)' : look
        text.textContent = when[look]
        part.append(name, text, make({ look }))
        root.append(part)
      }
      // One list more whose settings are set one by one. A look is only a set of them.
      const own = make({ look: 'plain' }), settings = { look: 'plain' }
      const set = patch => { Object.assign(settings, patch); own.update(patch) }
      const box = (label, key, on = false) => { const line = document.createElement('label'); line.append(toggle(label, on, now => set({ [key]: now })), label); return line }
      const bar = document.createElement('div'), part = document.createElement('section'), name = document.createElement('h3'), text = document.createElement('p')
      part.className = 'ex-look'
      bar.className = 'ex-look-settings'
      name.textContent = 'Your own'
      text.textContent = 'Start from plain and change one setting at a time. The rows, the chosen one and the order stay.'
      bar.append(box('Frame', 'framed'), box('Fill behind the heads', 'headFill'), box('Strong heads', 'headStrong', true), box('Strong names', 'nameStrong'),
        segmented('Density', [{ label: 'Compact', value: 'compact' }, { label: 'Regular', value: 'regular' }, { label: 'Roomy', value: 'roomy' }], 'compact', density => set({ density })),
        segmented('Second line', [{ label: 'In a column', value: 'column' }, { label: 'Under the name', value: 'under' }], 'column', meta => set({ meta })))
      part.append(name, text, bar, own)
      root.append(part)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/column-list.css'
import { ColumnList } from '@remixxx/ui/react-shell'

const columns = [{ id: 'name', label: 'Stack', width: 'minmax(96px, 1fr)' }, { id: 'kind', label: 'Kind', width: 110 }]
const rows = [
  { id: 'next', title: 'Next.js', meta: 'Pages and posts from one program', cells: ['Full stack'] },
  { id: 'go', title: 'Go', meta: 'One small program, no runtime to install', cells: ['Server'] },
]

// 'plain' is the default. The other looks: 'framed', 'framed-strong', 'framed-header'. A setting given by itself wins over the look.
export default function Stacks() {
  return <div className="rx2">
    <ColumnList label="Sample stacks" look="plain" columns={columns} rows={rows} metaColumn={{ label: 'What it is' }} />
    <ColumnList label="Sample stacks" look="framed-header" density="regular" columns={columns} rows={rows} />
  </div>
}`,
  },

  'search-picker': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/components': ['popover'], '@remixxx/ui/search-picker': ['searchPicker'] },
    css: ['search-picker.css'],
    run(root) {
      // Sample sites. The picker draws a few rows and searches all of them at every keystroke.
      const first = ['Garden', 'Recipe', 'Trail', 'Paper', 'Sleep', 'Tide', 'Bread', 'Chess'], second = ['notes', 'box', 'maps', 'planes', 'tips', 'tables', 'letters', 'club']
      const sites = Array.from({ length: 1284 }, (_, i) => ({
        id: 'site-' + i, label: first[i % 8] + ' ' + second[(i >> 3) % 8] + (i < 64 ? '' : ' ' + (i >> 6)), detail: 'site-' + i + '.example',
      }))
      let site = sites[0]
      const trigger = button(site.label, { after: 'chevronsUpDown' })
      const recent = () => [site, ...sites.slice(0, 5).filter(other => other !== site)].slice(0, 5)
      const picker = searchPicker({
        label: 'Choose a site', placeholder: 'Find among 1,284 sites', heading: 'Recent',
        items: sites, recent: recent(), value: site.id,
        commands: [{ id: 'all', label: 'All 1,284 sites' }, { id: 'new', label: 'New site…' }],
        onSelect(id, item) {
          site = item
          trigger.firstChild.data = item.label
          picker.update({ value: id, recent: recent() })
          close()
        },
        onCommand: () => close(),
      })
      // A pop-up without a title bar gives the focus to the field. It opens empty every time.
      const pop = popover(trigger, 'Choose a site', picker, { header: false, align: 'start' })
      const panel = pop.lastChild
      const close = () => { panel.hidePopover(); trigger.focus() }
      panel.addEventListener('toggle', () => { if (!panel.matches(':popover-open')) picker.clear() })
      // A short list looks as a menu: a command above the rows, quiet dates, and a note that cannot be chosen.
      const place = button('New note each time', { after: 'chevronDown' })
      const take = (id, item) => { place.firstChild.data = item.label; list.lastChild.hidePopover(); place.focus() }
      const list = popover(place, 'Where to write', searchPicker({
        label: 'Where to write', placeholder: 'Search notes', heading: 'Garden', look: 'menu', line: 'flush',
        commands: [{ id: 'new', label: 'New note each time', glyph: 'plus', above: true }],
        items: [{ id: 'seeds', label: 'Seeds', note: 'Dec 20', disabled: true }, { id: 'beds', label: 'Raised beds', note: 'Dec 18' }, { id: 'tools', label: 'Tools', note: 'Dec 2' }],
        onSelect: take, onCommand: take,
      }), { header: false, align: 'start' })
      root.append(pop, list)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/search-picker.css'
import { SearchPicker } from '@remixxx/ui/react-shell'

const sites = [
  { id: 'garden', label: 'Garden notes', detail: 'garden.example' },
  { id: 'recipes', label: 'Recipe box', detail: 'recipes.example' },
  { id: 'trails', label: 'Trail maps', detail: 'trails.example' },
]

/** The content of a pop-up of the host. */
export default function SitePicker({ onSearch }: { onSearch(text: string): void }) {
  return <div className="rx2">
    <SearchPicker label="Choose a site" placeholder="Find among 3 sites" heading="Recent" items={sites} value="garden"
      commands={[{ id: 'all', label: 'All 3 sites' }, { id: 'new', label: 'New site…' }]}
      onQuery={onSearch} onSelect={id => onSearch(id)} />
    <SearchPicker label="Where to write" placeholder="Search notes" heading="Garden" look="menu" line="flush"
      commands={[{ id: 'new', label: 'New note each time', glyph: 'plus', above: true }]}
      items={[{ id: 'seeds', label: 'Seeds', note: 'Dec 20', disabled: true }, { id: 'beds', label: 'Raised beds', note: 'Dec 18' }]}
      onSelect={id => onSearch(id)} />
  </div>
}`,
  },

  settings: {
    uses: { '@remixxx/ui': ['badge', 'button', 'iconButton', 'toggle'], '@remixxx/ui/settings': ['settingsPage', 'settingsSection', 'settingsRow', 'settingsText', 'settingsTable', 'settingsUsage'] },
    css: ['settings.css'],
    run(root) {
      const status = settingsText({ content: 'Nothing changed yet', tone: 'caption', live: true })
      const say = text => status.update({ content: text })
      // As a page of an app: the edges come from the frame (--ui-page-inset), the title is the page header's.
      let asPage = false
      const edges = button('Spacing: page', { onPress() { asPage = !asPage; edges.setAttribute('aria-pressed', String(asPage)); page.update({ spacing: asPage ? 'page' : undefined }); say(asPage ? 'Edges of the frame, title 22/27, first block 22 under the head' : 'Edges of the settings layout') } })
      edges.setAttribute('aria-pressed', 'false')
      root.append(edges)
      const page = settingsPage({
        title: 'Sample settings', hint: 'A page with every kind of row', status: badge('Installed', 'success', { dot: true }),
        actions: button('Reset', { onPress: () => say('Reset') }),
        content: [
          settingsSection({
            title: 'General',
            content: [
              settingsRow({ title: 'Keep a copy', hint: 'Saves the last version before a change', state: { label: 'Working', tone: 'success' }, control: toggle('Keep a copy', true, on => say(on ? 'Copies on' : 'Copies off')) }),
              settingsRow({ title: 'Ask first', hint: 'Shows a question before a copy is removed', child: true, control: toggle('Ask first', false, on => say(on ? 'Asks first' : 'Does not ask')) }),
              settingsRow({ title: 'Storage', hint: 'Opens the list of saved copies', onPress: () => say('Storage pressed') }),
              settingsRow({ title: 'Remote access', hint: 'Other devices can change this workspace', caution: 'Elevated risk', control: toggle('Remote access', false) }),
            ],
          }),
          settingsSection({
            title: 'Shortcuts', hint: 'A command can have several', large: true, actions: button('Add', { onPress: () => say('Add pressed') }),
            content: settingsRow({ title: 'New note', hint: 'Starts an empty note', lines: ['Ctrl N', 'Ctrl Shift N'].map(keys => ({ id: keys, content: [keys, iconButton('Change ' + keys, 'edit', () => say('Change ' + keys))], end: iconButton('Remove ' + keys, 'trash', () => say('Remove ' + keys)) })) }),
          }),
          settingsSection({
            title: 'Space', rule: false,
            content: settingsUsage({ label: 'What takes space', total: 20, parts: [{ id: 'copies', label: 'Copies', value: 7, text: '7 GB' }, { id: 'files', label: 'Files', value: 4, text: '4 GB' }] }),
          }),
          settingsSection({
            title: 'Limits', rule: false,
            content: settingsUsage({ look: 'card', label: 'Copies this week', hint: 'Starts again in 5 days', text: '40% left', parts: [{ id: 'left', label: 'Left', value: 40 }], total: 100 }),
          }),
          settingsSection({
            title: 'Rules', hint: 'What a folder may do', rule: false,
            content: settingsTable({
              label: 'Rules by folder', columns: ['Folder', 'Read', 'Change', 'Share', 'Remove'].map(name => ({ id: name, title: name })),
              rows: ['Notes', 'Pictures'].map(name => ({ id: name, cells: [name, ...['Always', 'Ask', 'Ask', 'Never'].map(rule => button(rule, { tone: 'well', after: 'chevronDown', onPress: () => say(rule + ' pressed') }))] })),
            }),
          }),
          status,
        ],
      })
      root.append(page)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/settings.css'
import { SettingsPage, SettingsSection, SettingsRow } from '@remixxx/ui/react-settings'

export default function General() {
  return <div className="rx2">
    <SettingsPage title="Sample settings" hint={<>What changes here, and <a href="#more">what it does</a></>} content={
      <SettingsSection title="General" actions={<button className="r-button">Reset</button>} content={<>
        <SettingsRow title="Keep a copy" hint="Saves the last version before a change" control={<input type="checkbox" aria-label="Keep a copy" />} />
        <SettingsRow title="Storage" hint="Opens the list of saved copies" href="#storage" />
      </>} />
    } />
  </div>
}`,
  },

  'settings-intro': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/settings': ['settingsPage', 'settingsIntro', 'settingsText'] },
    css: ['settings.css'],
    run(root) {
      const picture = document.createElement('div')
      picture.style.cssText = 'height:100%;background:linear-gradient(160deg,#5b8def,#a06bd6)'
      const status = settingsText({ content: 'Off', tone: 'caption', live: true })
      root.append(settingsPage({
        title: 'Sample history',
        content: [settingsIntro({
          title: 'Find what you wrote',
          text: ['Every note keeps its earlier versions for thirty days.', 'Open one to read it, or put it back in place.'],
          actions: button('Turn on', { tone: 'solid', onPress: () => status.update({ content: 'On' }) }),
          media: picture,
        }), status],
      }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/settings.css'
import { SettingsIntro, SettingsPage } from '@remixxx/ui/react-settings'

export default function History() {
  return <div className="rx2">
    <SettingsPage title="Sample history" content={<SettingsIntro
      title="Find what you wrote"
      text="Every note keeps its earlier versions for thirty days."
      actions={<button className="r-button" data-tone="solid">Turn on</button>}
      media={<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4'/%3E" alt="" />}
    />} />
  </div>
}`,
  },

  'settings-split': {
    uses: { '@remixxx/ui': ['button', 'menu', 'toggle'], '@remixxx/ui/settings': ['settingsPage', 'settingsSplit', 'settingsTable', 'settingsRow', 'settingsText'] },
    css: ['settings.css'],
    run(root) {
      const status = settingsText({ content: 'Nothing changed yet', tone: 'caption', live: true })
      const choose = (name, values) => menu(button(values[0], { tone: 'neutral', after: 'chevronDown', label: name + ', ' + values[0] }), values.map(value => ({ label: value, value })), value => status.update({ content: name + ': ' + value }))
      const picture = document.createElement('div')
      picture.style.cssText = 'aspect-ratio:4/5;border-radius:12px;background:linear-gradient(160deg,#5b8def,#a06bd6)'
      root.append(settingsPage({
        title: 'Sample snapshots',
        content: [settingsSplit({
          media: picture,
          content: [
            settingsTable({ label: 'Keys', plain: true, controlWidth: 128, columns: [{ id: 'to', title: 'Goes to', width: 129 }, { id: 'how', title: 'How' }, { id: 'key', title: 'Keys', width: 129 }],
              rows: [{ id: 'notes', cells: ['Notes', choose('How', ['Ask', 'At once']), choose('Keys', ['Ctrl 1', 'Ctrl 2'])] }] }),
            settingsRow({ title: 'Play a sound', hint: 'When a snapshot is taken', control: toggle('Play a sound', true) }),
          ],
        }), status],
      }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/settings.css'
import { SettingsPage, SettingsRow, SettingsSplit } from '@remixxx/ui/react-settings'

export default function Snapshots() {
  return <div className="rx2">
    <SettingsPage title="Sample snapshots" content={<SettingsSplit
      media={<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 5'/%3E" alt="A window becomes a note" />}
      content={<SettingsRow title="Play a sound" hint="When a snapshot is taken" control={<input type="checkbox" aria-label="Play a sound" />} />}
    />} />
  </div>
}`,
  },

  'settings-group': {
    uses: { '@remixxx/ui': ['iconButton'], '@remixxx/ui/settings': ['settingsPage', 'settingsSection', 'settingsGroup', 'settingsRow', 'settingsText'] },
    css: ['settings.css'],
    run(root) {
      const status = settingsText({ content: 'Nothing removed yet', tone: 'caption', live: true })
      const day = (title, names, defaultOpen) => settingsGroup({
        title, defaultOpen,
        content: names.map(name => settingsRow({ title: name, hint: name.toLowerCase() + '.example', control: iconButton('Remove ' + name + ', ' + title, 'trash', () => status.update({ content: name + ' pressed' })) })),
      })
      root.append(settingsPage({ title: 'Sample history', content: settingsSection({ title: 'History', content: [day('Today', ['Notes', 'Pictures'], true), day('Yesterday', ['Calendar'], false), status] }) }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/settings.css'
import { SettingsGroup, SettingsPage, SettingsRow, SettingsSection } from '@remixxx/ui/react-settings'

export default function History() {
  return <div className="rx2">
    <SettingsPage title="Sample history" content={<SettingsSection title="History" content={<>
      <SettingsGroup title="Today" defaultOpen content={<SettingsRow title="Notes" hint="notes.example" />} />
      <SettingsGroup title="Yesterday" content={<SettingsRow title="Calendar" hint="calendar.example" />} />
    </>} />} />
  </div>
}`,
  },

  'settings-output': {
    uses: { '@remixxx/ui': ['badge', 'button'], '@remixxx/ui/settings': ['settingsPage', 'settingsSection', 'settingsRow', 'settingsOutput'] },
    css: ['settings.css'],
    run(root) {
      const state = (text, tone) => ({ title: 'Example server', hint: 'Checked a moment ago', control: badge(text, tone, { dot: true }) })
      const row = settingsRow(state('Failed', 'error'))
      const again = button('Try again', {
        onPress() {
          row.update(state('Ready', 'success'))
          output.update({ text: '{\n  "status": "ready"\n}', message: 'The server answers.', tone: undefined, actions: undefined })
        },
      })
      const output = settingsOutput({ label: 'Answer of the server', text: '{\n  "error": "not found",\n  "path": "/status"\n}', message: 'The check failed. Look at the address, then try again.', tone: 'error', actions: again })
      root.append(settingsPage({ title: 'Sample servers', content: settingsSection({ title: 'Servers', content: [row, output] }) }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/settings.css'
import { Badge } from '@remixxx/ui/react'
import { SettingsOutput, SettingsPage, SettingsRow, SettingsSection } from '@remixxx/ui/react-settings'

export default function Servers() {
  return <div className="rx2">
    <SettingsPage title="Sample servers" content={<SettingsSection title="Servers" content={<>
      <SettingsRow title="Example server" hint="Checked a moment ago" control={<Badge tone="error" dot>Failed</Badge>} />
      <SettingsOutput label="Answer of the server" text={'{ "error": "not found" }'} tone="error" message="The check failed." actions={<button className="r-button">Try again</button>} />
    </>} />} />
  </div>
}`,
  },

  'settings-usage': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/settings': ['settingsPage', 'settingsSection', 'settingsRow', 'settingsText', 'settingsUsage'] },
    css: ['settings.css'],
    run(root) {
      // The button keeps its width: it has room for the longer of its two words.
      const refresh = button('Refresh', {
        widest: 'Updating…',
        onPress() {
          const words = refresh.querySelector('.r-button-room')
          words.textContent = 'Updating…'
          setTimeout(() => { words.textContent = 'Refresh' }, 1500)
        },
      })
      const usage = settingsUsage({
        label: 'What takes space', title: '11 GB of 20 GB', actions: refresh, total: 20,
        parts: [{ id: 'copies', label: 'Copies', value: 7, text: '7 GB' }, { id: 'files', label: 'Files', value: 4, text: '4 GB' }],
        details: { label: 'What the copies are', items: [{ id: 'notes', label: 'Notes', text: '5 GB' }, { id: 'pictures', label: 'Pictures', text: '2 GB' }] },
      })
      const folders = settingsSection({
        title: 'Space by folder', level: 4, small: true,
        content: [settingsRow({ title: 'Notes', control: '6 GB' }), settingsRow({ title: 'Pictures', control: '5 GB' })],
      })
      const projects = settingsSection({
        title: 'Projects', rows: 'apart',
        content: ['Garden', 'Pottery'].map(name => settingsRow({ title: name, hint: 'A sample project', control: button('Open', { label: 'Open ' + name }) })),
      })
      const shared = settingsSection({ title: 'Shared with others', content: settingsText({ content: 'Loading the shared projects', tone: 'loading' }) })
      root.append(settingsPage({ title: 'Sample storage', content: [settingsSection({ title: 'Space', content: [usage, folders] }), projects, shared] }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/settings.css'
import { useState } from 'react'
import { Button } from '@remixxx/ui/react'
import { SettingsPage, SettingsRow, SettingsSection, SettingsText, SettingsUsage } from '@remixxx/ui/react-settings'

const parts = [{ id: 'copies', label: 'Copies', value: 7, text: '7 GB' }, { id: 'files', label: 'Files', value: 4, text: '4 GB' }]
const details = { label: 'What the copies are', items: [{ id: 'notes', label: 'Notes', text: '5 GB' }, { id: 'pictures', label: 'Pictures', text: '2 GB' }] }

export default function Storage() {
  const [busy, setBusy] = useState(false)
  const refresh = () => { setBusy(true); setTimeout(() => setBusy(false), 1500) }
  return <div className="rx2">
    <SettingsPage title="Sample storage" content={<>
      <SettingsSection title="Space" content={<>
        <SettingsUsage label="What takes space" title="11 GB of 20 GB" total={20} parts={parts} details={details}
          actions={<Button widest="Updating…" onClick={refresh}>{busy ? 'Updating…' : 'Refresh'}</Button>} />
        <SettingsSection title="Space by folder" level={4} small content={<SettingsRow title="Notes" control="6 GB" />} />
      </>} />
      <SettingsSection title="Projects" rows="apart" content={<>
        <SettingsRow title="Garden" hint="A sample project" control={<Button aria-label="Open Garden">Open</Button>} />
        <SettingsRow title="Pottery" hint="A sample project" control={<Button aria-label="Open Pottery">Open</Button>} />
      </>} />
      <SettingsSection title="Shared with others" content={<SettingsText content="Loading the shared projects" tone="loading" />} />
    </>} />
  </div>
}`,
  },

  'settings-below': {
    uses: { '@remixxx/ui': ['button', 'select'], '@remixxx/ui/form-field': ['formField'], '@remixxx/ui/settings': ['settingsPage', 'settingsSection', 'settingsRow'] },
    css: ['form-field.css', 'settings.css'],
    run(root) {
      const stores = [{ value: 'file', label: 'One file on this computer' }, { value: 'folder', label: 'Files in its folder' }]
      // The second control: a field without a label to show, so it carries its name itself.
      const file = formField({ label: 'File name of the sample store', labelHidden: true, value: 'notes.sample', code: true })
      const hint = { file: 'Where the sample keeps its notes. The file is in its folder.', folder: 'Where the sample keeps its notes: in the folder data/.' }
      const store = select('Sample store', stores, 'file', value => {
        // Another store needs no file name. null keeps the first control in its place.
        row.update({ hint: hint[value], controlBelow: value === 'file' ? file : null, result: null })
      })
      const test = button('Test', {
        tone: 'outline', size: 'small', label: 'Test the sample store',
        onPress() {
          row.update({ result: { tone: 'working', text: 'Testing the sample store…' } })
          setTimeout(() => row.update({ result: { tone: 'passed', text: 'Read and write passed · it answers in 3 ms' } }), 900)
        },
      })
      const row = settingsRow({
        title: 'Store', hint: hint.file, result: null,
        control: [store, test], controlLabel: 'Sample store', controlBelow: file, controlBelowLabel: 'File name of the sample store',
      })
      root.append(settingsPage({ title: 'Sample connections', content: settingsSection({ title: 'Connections', content: row }) }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/form-field.css'
import '@remixxx/ui/settings.css'
import { useState } from 'react'
import { Select } from '@remixxx/ui/react'
import { FormField } from '@remixxx/ui/react-dialogs'
import { SettingsRow } from '@remixxx/ui/react-settings'

const stores = [{ value: 'file', label: 'One file on this computer' }, { value: 'folder', label: 'Files in its folder' }]

export default function Store() {
  const [store, setStore] = useState('file')
  const [name, setName] = useState('notes.sample')
  return <div className="rx2">
    <SettingsRow title="Store" hint="Where the sample keeps its notes."
      control={<Select label="Sample store" items={stores} value={store} onChange={setStore} />} controlLabel="Sample store"
      controlBelow={store === 'file' ? <FormField label="File name of the sample store" labelHidden code value={name} onChange={setName} /> : null}
      controlBelowLabel="File name of the sample store" />
  </div>
}`,
  },

  directory: {
    uses: { '@remixxx/ui': ['icon', 'iconButton'], '@remixxx/ui/directory': ['directoryList', 'directorySection'] },
    css: ['directory.css'],
    run(root) {
      const added = new Set(['notes'])
      const items = () => [['notes', 'Notes', 'Write and find notes', 'file'], ['calendar', 'Calendar', 'Plan the week', 'calendar'], ['photos', 'Photos', 'Sort and share pictures', 'image']]
        .map(([id, label, hint, mark]) => ({
          id, label, hint, picture: icon(mark, 20), onPress() {},
          control: added.has(id) ? icon('check', 16) : iconButton('Add ' + label, 'plus', () => { added.add(id); list.update({ items: items() }) }),
        }))
      const list = directoryList({ label: 'Sample tools', items: items() })
      root.append(directorySection({ title: 'Sample tools', count: 3, content: list }))
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/directory.css'
import { DirectoryList, DirectorySection } from '@remixxx/ui/react-directory'

export default function Tools() {
  return <div className="rx2">
    <DirectorySection title="Sample tools" count={2} content={
      <DirectoryList label="Sample tools" items={[
        { id: 'notes', label: 'Notes', hint: 'Write and find notes', href: '#notes' },
        { id: 'calendar', label: 'Calendar', hint: 'Plan the week', href: '#calendar' },
      ]} />} />
  </div>
}`,
  },

  'date-range': {
    uses: { '@remixxx/ui': ['notice'], '@remixxx/ui/date-range': ['dateRange'] },
    css: ['date-range.css'],
    run(root) {
      // The host works the days out. 'sv-SE' writes a local day as YYYY-MM-DD.
      const ago = days => {
        const day = new Date()
        day.setDate(day.getDate() - days)
        return day.toLocaleDateString('sv-SE')
      }
      const chosen = notice('Press the button to choose another period: in the calendar, or by typing the first and the last day.')
      root.append(dateRange({
        label: 'Period', min: ago(400), max: ago(0), maxDays: 90, defaultValue: { from: ago(6), to: ago(0), preset: 'week' },
        presets: [
          { id: 'today', label: 'Today', from: ago(0), to: ago(0) },
          { id: 'week', label: 'Last 7 days', from: ago(6), to: ago(0) },
          { id: 'month', label: 'Last 30 days', from: ago(29), to: ago(0) },
          { id: 'year', label: 'Last 365 days', from: ago(364), to: ago(0) },
        ],
        onChange(value) { chosen.textContent = 'From ' + value.from + ' to ' + value.to },
      }), chosen)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/date-range.css'
import { useState } from 'react'
import { DateRange } from '@remixxx/ui/react-dialogs'
import type { DateRangeValue } from '@remixxx/ui/date-range'

const presets = [
  { id: 'week', label: 'Last 7 days', from: '2026-03-25', to: '2026-03-31' },
  { id: 'march', label: 'March', from: '2026-03-01', to: '2026-03-31' },
]

export default function Period() {
  const [value, setValue] = useState<DateRangeValue>({ from: '2026-03-25', to: '2026-03-31', preset: 'week' })
  return <div className="rx2">
    <DateRange label="Period" value={value} presets={presets} min="2026-01-01" max="2026-03-31" maxDays={31} onChange={setValue} />
  </div>
}`,
  },

  'time-picker': {
    uses: { '@remixxx/ui': ['notice', 'panel', 'setting'], '@remixxx/ui/time-picker': ['timePicker'] },
    css: ['time-picker.css'],
    run(root) {
      const chosen = notice('Type a time, such as 9, 930 or 21:15, or press the arrow.')
      const say = value => { chosen.textContent = 'Every day at ' + value }
      root.append(panel(
        setting('Time', timePicker({ label: 'Time', defaultValue: '09:00', note: 'local time', onChange: say })),
        setting('In office hours', timePicker({ label: 'In office hours', defaultValue: '14:30', min: '08:00', max: '18:00', step: 30, hour12: false, onChange: say })),
        setting('Off', timePicker({ label: 'Off', placeholder: 'No time', disabled: true })),
      ), chosen)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/time-picker.css'
import { useState } from 'react'
import { TimePicker } from '@remixxx/ui/react-dialogs'

export default function Schedule() {
  const [time, setTime] = useState('09:00')
  return <div className="rx2">
    <TimePicker label="Time" value={time} step={15} onChange={setTime} />
  </div>
}`,
  },

  review: {
    uses: { '@remixxx/ui': ['emptyState', 'segmented'], '@remixxx/ui/confirm': ['confirm'], '@remixxx/ui/review': ['reviewDesk'] },
    css: ['review.css', 'dialog.css'],
    run(root) {
      // Invented sample data. The pictures are drawn here.
      const sheet = hue => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480"><rect width="360" height="480" fill="hsl(' + hue + ' 55% 62%)"/><circle cx="180" cy="200" r="90" fill="hsl(' + hue + ' 60% 82%)"/></svg>')
      const names = ['Spring menu', 'Opening hours', 'Harbor walk', 'New bread', 'Reading night', 'Workshop day']
      const reason = { label: 'Reason for rejecting', hint: 'Why is it rejected? The author sees this.', required: true, maxLength: 500 }
      const approve = more => ({ id: 'approve', label: 'Approve', groupLabel: 'Approve selection', tone: 'primary', key: 'a', ...more })
      const reject = more => ({ id: 'reject', label: 'Reject', groupLabel: 'Reject selection', key: 'r', ...more })
      const make = i => {
        const title = names[i % names.length] + ' ' + (i + 1), text = 'A sample text about ' + names[i % names.length].toLowerCase() + '.\nNothing here is real.'
        if (i % 4 === 1) return { id: 'r' + i, revision: '1', title, filter: 'render', badge: 'Render', subtitle: 'garden.example', age: (i % 50 + 2) + 'm', picture: { src: sheet(i * 47 % 360), width: 360, height: 480, note: '3:4 · 360 × 480' },
          checks: [{ label: 'Layout', state: 'passed' }, { label: 'Words', state: i % 8 === 1 ? 'failed' : 'passed', detail: i % 8 === 1 ? 'One line is too long.' : undefined }, { label: 'Links', state: 'skipped' }],
          decisions: [reject({ text: reason }), approve({ label: 'Publish', publishes: true })] }
        if (i % 7 === 3) return { id: 'i' + i, title, filter: 'report', badge: 'Report', tone: 'error', glyph: 'shield', subtitle: 'Sample report', age: (i % 20 + 1) + 'h', text: 'A reader says this sample is off topic.', open: 'Open the sample' }
        return { id: 'p' + i, revision: '1', title, filter: 'post', badge: 'Post', subtitle: 'bakery.example', age: (i % 50 + 1) + 'm', text, tags: ['sample', 'spring'], note: 'Judge 4.' + i % 10 + ' / 5',
          maker: { name: i % 3 ? 'Mira Lang' : 'Sample Writer', handle: i % 3 ? 'mira' : 'writer', note: i % 3 ? undefined : 'AI creator' }, why: i % 5 ? undefined : 'A low score in the sample check',
          facts: [{ label: 'Goes to', value: 'bakery.example' }, { label: 'Planned for', value: 'today 14:35' }], open: 'Open decision',
          decisions: [reject(), { id: 'edit', label: 'Edit and approve', key: 'e', single: true, text: { label: 'Text to approve', value: text, rows: 5, submit: 'Save and approve' } }, approve()] }
      }
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.textContent = 'Nothing decided'
      const place = document.createElement('div')
      place.style.cssText = 'display: flex; block-size: 560px; border: 1px solid var(--ui-stroke); border-radius: 12px; overflow: hidden'
      const count = (n, name) => n + ' ' + name + (n === 1 ? '' : 's'), HOLD = 8000
      const pictures = list => {
        const row = document.createElement('div')
        row.style.cssText = 'display: flex; flex-wrap: wrap; gap: 8px; max-block-size: 212px; overflow: auto'
        row.append(...list.map(item => Object.assign(new Image(48, 64), { src: item.picture.src, alt: item.title, style: 'border-radius: 6px' })))
        return row
      }
      let desk, held = null, turn = 0
      function show(size) {
        desk?.dispose()
        clearTimeout(held?.timer)
        held = null
        let items = Array.from({ length: size }, (_, i) => make(i)), layout = 'list'
        const number = item => Number(item.id.slice(1)), back = list => { items = [...items, ...list].sort((a, b) => number(a) - number(b)) }
        // Sends the decision that is held. From here on there is no Undo for it. The queue of the sample always refuses the third item.
        const send = () => {
          if (!held) return
          const { verdict, taken, timer } = held
          clearTimeout(timer)
          held = null
          back(taken.filter(item => item.id === 'p2').map(item => ({ ...item, problem: 'Someone else has probably handled it.' })))
          status.textContent = 'Sent: ' + verdict.decision + ' ' + taken.map(item => item.id).join(', ') + (verdict.text ? ': ' + verdict.text : '')
        }
        desk = reviewDesk({
          items, layout, hint: 'Nothing here has been sent to a site.',
          filters: [{ id: 'all', label: 'All', all: true }, { id: 'post', label: 'Posts' }, { id: 'render', label: 'Renders' }, { id: 'report', label: 'Reports' }],
          empty: () => emptyState('Nothing to review', 'New sample items would appear here.', 'inbox'),
          onLayout(next) { desk.update({ layout: layout = next }) },
          onOpen: id => { status.textContent = 'Open ' + id },
          // The queue read again: it names what still waits, so an item without an answer can be decided again.
          onRefresh() {
            status.textContent = 'Read again: ' + items.length + ' items wait'
            return items
          },
          // One item that was seen is not asked about: it can be taken back. Several, or one that was not seen, are.
          onAsk(verdict) {
            const asked = verdict.items.map(ref => items.find(item => item.id === ref.id))
            const out = asked.filter(item => item.decisions.some(own => own.id === verdict.decision && own.publishes)), others = asked.length - out.length, unseen = verdict.unseen?.length
            if (!out.length || (asked.length === 1 && !unseen)) return true
            return confirm({
              title: 'Publish ' + (out.length === 1 ? '“' + out[0].title + '”' : count(out.length, 'render')) + '?',
              text: [unseen ? (asked.length === 1 ? 'Its picture was not in view yet.' : count(unseen, 'picture') + ' not in view yet.') : '', others ? count(others, 'other item') + ' approved at the same time.' : '', 'Everybody can see what is published.'].filter(Boolean).join(' '),
              content: pictures(out),
              action: 'Publish',
              // Cancel has the focus.
              danger: true,
            })
          },
          // The decision is held for as long as the bar offers Undo. The next one sends it at once, so the bar is always about the last.
          onDecide(verdict) {
            send()
            const ids = new Set(verdict.items.map(item => item.id)), taken = items.filter(item => ids.has(item.id))
            items = items.filter(item => !ids.has(item.id))
            held = { verdict, taken, timer: setTimeout(() => { send(); desk.update({ items, undo: null }) }, HOLD) }
            const [word] = taken.map(item => verdict.decision === 'reject' ? 'Rejected ' : item.decisions.some(own => own.id === verdict.decision && own.publishes) ? 'Published ' : 'Approved ')
            desk.update({ items, undo: { id: String(++turn), items: verdict.items, until: Date.now() + HOLD, text: (taken.length === 1 ? word + '“' + taken[0].title + '”' : (verdict.decision === 'reject' ? 'Rejected ' : 'Approved ') + count(taken.length, 'item')) + '. Goes out in a moment.' } })
          },
          onUndo() {
            clearTimeout(held.timer)
            back(held.taken)
            held = null
            status.textContent = 'Taken back. Nothing was sent.'
            desk.update({ items, undo: null })
          },
        })
        place.replaceChildren(desk)
      }
      show(12)
      root.append(segmented('Items', [{ label: '12 items', value: 12 }, { label: '1,000 items', value: 1000 }], 12, show), place, status)
    },
    react: `import { useRef, useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/review.css'
import '@remixxx/ui/dialog.css'
import { ConfirmDialog } from '@remixxx/ui/react-dialogs'
import { ReviewDesk } from '@remixxx/ui/react-review'
import type { ReviewItem, ReviewUndo, ReviewVerdict } from '@remixxx/ui/review'

const filters = [{ id: 'all', label: 'All', all: true }, { id: 'post', label: 'Posts' }]
// Outside the component, or in state: an item is drawn again only for another object.
const waiting: ReviewItem[] = [
  { id: 'menu', revision: '1', title: 'Spring menu', filter: 'post', badge: 'Post', subtitle: 'bakery.example', age: '5m',
    maker: { name: 'Mira Lang', handle: 'mira' }, text: 'A sample text. Nothing here is real.',
    decisions: [
      { id: 'reject', label: 'Reject', key: 'r', text: { label: 'Reason for rejecting', required: true, maxLength: 500 } },
      { id: 'approve', label: 'Approve', tone: 'primary', key: 'a' },
    ] },
  { id: 'hours', revision: '1', title: 'Opening hours', filter: 'post', badge: 'Post', picture: { src: '/samples/hours.png', width: 360, height: 480 },
    decisions: [{ id: 'approve', label: 'Publish', tone: 'primary', key: 'a', publishes: true }] },
]

const HOLD = 5000

export default function Review({ send }: { send(verdict: ReviewVerdict): Promise<void> }) {
  const [items, setItems] = useState(waiting)
  const [layout, setLayout] = useState<'list' | 'cards'>('list')
  const [undo, setUndo] = useState<ReviewUndo | null>(null)
  const [ask, setAsk] = useState<{ open: boolean; items: ReviewItem[]; answer(yes: boolean): void }>({ open: false, items: [], answer() {} })
  const held = useRef<{ verdict: ReviewVerdict; taken: ReviewItem[]; timer: number } | null>(null)
  const find = (verdict: ReviewVerdict) => items.filter(item => verdict.items.some(ref => ref.id === item.id))
  // From here on there is no Undo. An item the store refuses comes back and says why.
  const release = () => {
    const now = held.current
    if (!now) return
    held.current = null
    clearTimeout(now.timer)
    send(now.verdict).catch((error: Error) => setItems(left => [...now.taken.map(item => ({ ...item, problem: error.message })), ...left]))
  }
  return <div className="rx2" style={{ display: 'flex', height: 560 }}>
    <ReviewDesk items={items} filters={filters} layout={layout} onLayout={setLayout} hint="Nothing here has been sent to a site."
      onAsk={verdict => {
        const out = find(verdict).filter(item => item.decisions?.some(own => own.id === verdict.decision && own.publishes))
        return !out.length || (verdict.items.length === 1 && !verdict.unseen) ? true : new Promise(answer => setAsk({ open: true, items: out, answer }))
      }}
      onDecide={verdict => {
        // Held until the time for Undo is over. The next decision sends it at once.
        release()
        const taken = find(verdict)
        held.current = { verdict, taken, timer: window.setTimeout(() => { release(); setUndo(null) }, HOLD) }
        setItems(left => left.filter(item => !taken.includes(item)))
        setUndo({ id: crypto.randomUUID(), items: verdict.items, until: Date.now() + HOLD, text: 'Decided: ' + (taken.length === 1 ? '“' + taken[0]?.title + '”' : taken.length + ' items') + '. Goes out in a moment.' })
      }}
      undo={undo} onUndo={() => {
        const now = held.current
        if (!now) return
        clearTimeout(now.timer)
        held.current = null
        setItems(left => [...now.taken, ...left])
        setUndo(null)
      }} />
    {/* Cancel has the focus, and each picture is shown small. */}
    <ConfirmDialog open={ask.open} title={ask.items.length === 1 ? 'Publish “' + ask.items[0]?.title + '”?' : 'Publish ' + ask.items.length + ' items?'} action="Publish" danger
      content={<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{ask.items.map(item => <img key={item.id} src={item.picture?.src} alt={item.title} width={48} height={64} />)}</div>}
      onResult={yes => { setAsk({ ...ask, open: false }); ask.answer(yes) }} />
  </div>
}`,
  },

  'stat-layout': {
    uses: { '@remixxx/ui': ['select', 'statTile'] },
    css: [],
    run(root) {
      const stack = document.createElement('div')
      stack.className = 'mp-stack'
      function summary(title, note, labels, values) {
        const section = document.createElement('section'), header = document.createElement('header')
        const heading = document.createElement('h2'), hint = document.createElement('small')
        const tiles = document.createElement('div')
        section.className = 'mp-section'
        heading.textContent = title
        hint.textContent = note
        header.append(heading, hint)
        tiles.className = 'mp-tiles'
        tiles.append(...labels.map((label, i) => statTile(label, values[i] ?? '—')))
        section.append(header, tiles)
        return section
      }
      function show(mode) {
        const missing = mode === 'missing', quiet = mode === 'quiet'
        const load = missing ? [] : ['3 of 3', '45%', '44%', '21.3 GB']
        const work = missing ? [] : quiet ? ['0', '0', '0', '0', null, null, '0', '0 s'] : ['266', '260', '3', '3', '98.9%', '3.2 s', '40', '10m 57s']
        stack.replaceChildren(
          summary('Macs', missing ? 'No readings' : 'Online machines', ['Macs online', 'CPU load', 'Memory', 'GPU (Metal)'], load),
          summary('Mac Studio · Work', missing ? 'Unavailable' : 'Last 24 hours',
            ['Requests', 'Served', 'Failed', 'Canceled', 'Success', 'Avg', 'Images', 'GPU time'], work))
      }
      root.append(select('Sample data', [
        { label: 'Sample readings', value: 'sample' }, { label: 'No work', value: 'quiet' }, { label: 'Unavailable', value: 'missing' },
      ], 'sample', show), stack)
      show('sample')
    },
    react: `import '@remixxx/ui/ui.css'
import { StatTile } from '@remixxx/ui/react'

function Summary({ title, note, items }: { title: string, note: string, items: [string, string | null][] }) {
  return <section className="mp-section">
    <header><h2>{title}</h2><small>{note}</small></header>
    <div className="mp-tiles">
      {items.map(([label, value]) => <StatTile key={label} label={label} value={value ?? '—'} />)}
    </div>
  </section>
}

export default function MacSummary() {
  return <div className="rx2">
    <div className="mp-stack">
      <Summary title="Macs" note="Online machines" items={[
        ['Macs online', '3 of 3'], ['CPU load', '45%'], ['Memory', '44%'], ['GPU (Metal)', '21.3 GB'],
      ]}/>
      <Summary title="Mac Studio · Work" note="Last 24 hours" items={[
        ['Requests', '266'], ['Served', '260'], ['Failed', '3'], ['Canceled', '3'],
        ['Success', '98.9%'], ['Avg', '3.2 s'], ['Images', '40'], ['GPU time', '10m 57s'],
      ]}/>
    </div>
  </div>
}`,
  },

  timeline: {
    uses: { '@remixxx/ui': ['select'], '@remixxx/ui/timeline': ['timeline'] },
    css: ['timeline.css'],
    run(root) {
      // Synthetic seconds. Each row keeps its own start and end.
      const rows = [
        { label: 'Request received', start: 0, end: 0 },
        { label: 'Queued', start: 0, end: 1.5 },
        { label: 'Load writing model', start: 1.5, end: 4.5, tone: 'accent' },
        { label: 'Read context', start: 3, end: 6 },
        { label: 'Run writing model', start: 4.5, end: 10.5, tone: 'accent' },
        { label: 'First token', start: 6, end: 6 },
        { label: 'Stream response', start: 9, end: 12 },
        { label: 'Response sent', start: 12, end: 12 },
      ]
      const figure = timeline({
        label: 'Timeline', rows, domain: [0, 12], scale: '0 → 12 s', empty: 'No timeline recorded',
        formatTime: time => '+' + time + ' s', formatDuration: duration => duration + ' s',
        legend: { phase: 'Phase', accent: 'Model', event: 'Event' },
      })
      const controls = document.createElement('div')
      Object.assign(controls.style, { display: 'flex', flexWrap: 'wrap', gap: 'var(--rx-gap)' })
      const appearance = select('Appearance', [
        { label: 'System', value: 'light dark' }, { label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' },
      ], 'light dark', value => { figure.style.colorScheme = value })
      const width = select('Width', [
        { label: 'Adaptive', value: '100%' }, { label: '540 px', value: '540px' }, { label: '340 px', value: '340px' },
      ], '100%', value => { figure.style.maxInlineSize = value })
      const sample = select('Sample', [
        { label: 'Overlapping intervals', value: 'rows' }, { label: 'No events', value: 'empty' },
      ], 'rows', value => figure.update({ rows: value === 'rows' ? rows : [] }))
      controls.append(appearance, width, sample)
      figure.style.colorScheme = 'light dark'
      root.append(controls, figure)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/timeline.css'
import { Timeline } from '@remixxx/ui/react'

export default function RequestTimeline() {
  return <div className="rx2">
    <Timeline label="Timeline" domain={[0, 12]} scale="0 → 12 s" empty="No timeline recorded"
      formatTime={time => '+' + time + ' s'} formatDuration={duration => duration + ' s'}
      legend={{ phase: 'Phase', accent: 'Model', event: 'Event' }}
      rows={[
        { label: 'Request received', start: 0, end: 0 },
        { label: 'Queued', start: 0, end: 1.5 },
        { label: 'Load writing model', start: 1.5, end: 4.5, tone: 'accent' },
        { label: 'Read context', start: 3, end: 6 },
        { label: 'Run writing model', start: 4.5, end: 10.5, tone: 'accent' },
        { label: 'First token', start: 6, end: 6 },
        { label: 'Stream response', start: 9, end: 12 },
        { label: 'Response sent', start: 12, end: 12 },
      ]} />
  </div>
}`,
  },

  'bar-list': {
    uses: { '@remixxx/ui/components': ['chart'] },
    css: [],
    run(root) {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], hours = Array.from({ length: 12 }, (_, i) => String(i * 2).padStart(2, '0') + ':00')
      root.append(
        chart({
          kind: 'ranked', label: 'Reasons', headline: '8 imports stopped', note: 'In the last 30 days', share: true,
          labels: ['The file is not complete', 'Too large', 'No room on the disk', 'Another program had it open'], values: [3, 2, 2, 1],
        }),
        chart({
          kind: 'heatmap', label: 'Imports by hour', headline: 'Most in the evening', note: 'Last 7 days', columnNames: 6, numbers: true,
          rows: days, columns: hours, matrix: days.map((_, day) => hours.map((_, hour) => hour < 4 ? 0 : (day * 3 + hour * 5) % 9 + (hour > 8 ? 6 : 0))),
        }),
        chart({ kind: 'ranked', label: 'Reasons', headline: 'Nothing stopped', note: 'Today', labels: [], values: [], empty: 'All imports are done' }))
    },
    react: `import '@remixxx/ui/ui.css'
import { BarList, Heatmap } from '@remixxx/ui/react'

export default function Imports() {
  return <div className="rx2">
    <BarList label="Why imports stopped" share
      labels={['The file is not complete', 'Too large', 'No room on the disk']} values={[3, 2, 1]} />
    <Heatmap label="Imports by hour" columnNames="all" numbers
      rows={['Mon', 'Tue']} columns={['Morning', 'Noon', 'Evening']} matrix={[[2, 5, 9], [1, 0, 7]]} />
  </div>
}`,
  },

  funnel: {
    uses: { '@remixxx/ui/components': ['chart'] },
    css: [],
    run(root) {
      root.append(chart({
        kind: 'funnel', label: 'From visit to member', headline: '12 of 100 stay', note: 'Last 30 days',
        labels: ['Visits', 'Trials', 'Active after a week', 'Members'], values: [1200, 780, 430, 144],
      }), chart({
        kind: 'histogram', label: 'Length of a visit', headline: 'Most stay 5 to 15 minutes', note: 'Last 30 days',
        edges: [0, 5, 10, 15, 20, 25, 30, 35, 40], values: [120, 310, 290, 180, 95, 60, 24, 9], rangeUnit: ' min',
      }))
    },
    react: `import '@remixxx/ui/ui.css'
import { Funnel, Histogram } from '@remixxx/ui/react'

export default function Members() {
  return <div className="rx2">
    <Funnel label="From visit to member" labels={['Visits', 'Trials', 'Members']} values={[1200, 780, 144]} />
    <Histogram label="Length of a visit" edges={[0, 5, 10, 15, 20]} values={[120, 310, 290, 180]} rangeUnit=" min" />
  </div>
}`,
  },

  slider: {
    uses: { '@remixxx/ui/slider': ['slider'], '@remixxx/ui/form-field': ['formField'] },
    css: ['slider.css', 'form-field.css'],
    run(root) {
      const minutes = pages => 'About ' + Math.max(1, Math.round(pages * 1.5 / 60)) + ' min'
      // In a form field the label points at the range input and the hint describes it.
      const budget = formField({
        label: 'Pages per run', hint: minutes(200),
        control: link => slider({ ...link, defaultValue: 200, min: 20, max: 500, step: 10, width: 'fill', marks: ['20', '500'], onChange: pages => budget.update({ hint: minutes(pages) }) }),
      })
      const levels = ['Least', 'Low', 'Medium', 'High', 'Most']
      const care = slider({ label: 'Care', look: 'steps', max: 4, defaultValue: 1, format: level => levels[level] })
      const contrast = slider({ label: 'Contrast', defaultValue: 60 })
      const locked = slider({ label: 'Delay between pages', defaultValue: 2, min: 1, max: 10, format: seconds => seconds + ' s', disabled: true })
      const column = document.createElement('div')
      column.style.cssText = 'display: grid; gap: 20px; justify-items: start; max-inline-size: 420px'
      budget.style.inlineSize = '100%'
      // Upright: the lowest value at the bottom.
      const stroke = slider({ label: 'Stroke width', vertical: true, min: 1, max: 24, defaultValue: 4, readout: false })
      column.append(budget, contrast, care, locked, stroke)
      root.append(column)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/slider.css'
import '@remixxx/ui/form-field.css'
import { useState } from 'react'
import { FormField, Slider } from '@remixxx/ui/react-dialogs'

export default function Budget() {
  const [pages, setPages] = useState(200)
  return <div className="rx2">
    <FormField label="Pages per run" hint={'About ' + Math.round(pages * 1.5 / 60) + ' min'}
      control={link => <Slider {...link} value={pages} min={20} max={500} step={10} width="fill" onChange={setPages} />} />
    <Slider label="Care" look="steps" max={4} defaultValue={1} format={level => ['Least', 'Low', 'Medium', 'High', 'Most'][level] ?? ''} />
    <Slider label="Stroke width" vertical min={1} max={24} defaultValue={4} readout={false} />
  </div>
}`,
  },

  'range-slider': {
    uses: { '@remixxx/ui/range-slider': ['rangeSlider'], '@remixxx/ui/form-field': ['formField'] },
    css: ['range-slider.css', 'form-field.css'],
    run(root) {
      const hour = value => String(value).padStart(2, '0') + ':00'
      const said = document.createElement('p')
      said.setAttribute('role', 'status')
      said.textContent = 'Posts go out between 08:00 and 22:00'
      const awake = formField({
        label: 'Awake', hint: 'Nothing is posted outside these hours',
        control: link => rangeSlider({
          ...link, labels: ['Earliest hour', 'Latest hour'], defaultValue: [8, 22], max: 24, width: 'fill', format: hour,
          onChange: ([from, to]) => { said.textContent = 'Posts go out between ' + hour(from) + ' and ' + hour(to) },
        }),
      })
      const price = rangeSlider({ label: 'Price', labels: ['Lowest price', 'Highest price'], defaultValue: [20, 60], formatRange: (from, to) => from + ' to ' + to })
      const column = document.createElement('div')
      column.style.cssText = 'display: grid; gap: 20px; justify-items: start; max-inline-size: 420px'
      awake.style.inlineSize = '100%'
      column.append(awake, price, said)
      root.append(column)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/range-slider.css'
import '@remixxx/ui/form-field.css'
import { useState } from 'react'
import { FormField, RangeSlider } from '@remixxx/ui/react-dialogs'

export default function Awake() {
  const [hours, setHours] = useState<readonly [number, number]>([8, 22])
  return <div className="rx2">
    <FormField label="Awake" hint={'From ' + hours[0] + ' to ' + hours[1]}
      control={link => <RangeSlider {...link} labels={['Earliest hour', 'Latest hour']} value={hours} max={24} width="fill" onChange={setHours} />} />
  </div>
}`,
  },

  avatar: {
    uses: { '@remixxx/ui/avatar': ['avatar'] },
    css: ['avatar.css'],
    run(root) {
      const row = document.createElement('div')
      row.style.cssText = 'display: flex; flex-wrap: wrap; align-items: center; gap: 12px'
      // A drawn sample picture, made here: the page loads nothing.
      const picture = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="#345"/><circle cx="4" cy="3" r="1.6" fill="#fd8"/><path d="M1 8a3 3 0 0 1 6 0" fill="#fd8"/></svg>')
      row.append(
        avatar({ name: 'Mira Kovac' }),
        avatar({ name: 'Mira Kovac', size: 24, colorKey: 'mira' }),
        avatar({ name: 'Jonas Weber', size: 32, colorKey: 'jonas' }),
        avatar({ name: 'garden_notes', size: 40, colorKey: 'garden_notes' }),
        avatar({ name: 'Ines Duarte', size: 48, colorKey: 'ines', src: picture, label: 'Ines Duarte' }),
        avatar({ name: 'Ines Duarte', size: 48, colorKey: 'ines', src: 'data:,', label: 'Ines Duarte, without her picture' }),
        avatar({ name: 'Sample Person', size: 112, label: 'Sample Person' }))
      root.append(row)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/avatar.css'
import { Avatar } from '@remixxx/ui/react-shell'

export default function Author({ picture }: { picture?: string }) {
  return <div className="rx2">
    <Avatar name="Mira Kovac" colorKey="mira" size={32} label="Mira Kovac" {...(picture ? { src: picture } : null)} />
  </div>
}`,
  },

  mark: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/mark': ['mark', 'appIcon'] },
    css: ['mark.css'],
    run(root) {
      const symbol = mark({ size: 64, label: 'Remixxx' })
      const row = document.createElement('div')
      row.style.cssText = 'display: flex; gap: 8px; align-items: center; flex-wrap: wrap'
      row.append(symbol)
      for (const title of ['Rest', 'Intro', 'Working', 'Done']) {
        row.append(button(title, { onPress: () => symbol.update({ state: title.toLowerCase() }) }))
      }
      const gallery = document.createElement('a')
      gallery.href = './mark.html'
      gallery.textContent = 'Sizes and templates'
      row.append(gallery)
      // The app icon: one drawing, a palette for each app.
      const icons = document.createElement('div')
      icons.style.cssText = 'display: flex; gap: 20px; margin-top: 16px; font-size: 12px; text-align: center'
      for (const [app, name] of [['remixxx', 'Remixxx'], ['model', 'Model'], ['studio', 'Studio']]) {
        const figure = document.createElement('figure')
        figure.style.cssText = 'display: grid; gap: 4px; margin: 0'
        const image = new Image(72, 72)
        image.alt = name + ' app icon'
        image.src = 'data:image/svg+xml,' + encodeURIComponent(appIcon(app).svg)
        figure.append(image, Object.assign(document.createElement('figcaption'), { textContent: name }))
        icons.append(figure)
      }
      root.append(row, icons)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/mark.css'
import { Mark } from '@remixxx/ui/react-shell'

export default function TaskMark({ busy = false }: { busy?: boolean }) {
  return <div className="rx2">
    <Mark size={24} state={busy ? 'working' : 'rest'} label="Remixxx" />
  </div>
}`,
  },
  'brand-mark': {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/brand-mark': ['brandMark'] },
    css: ['brand-mark.css'],
    run(root) {
      const src = './mark.svg'
      const mark = brandMark({ src, label: 'Aperture' })
      const controls = document.createElement('div')
      controls.style.cssText = 'display: flex; gap: 8px; align-items: center; flex-wrap: wrap'
      controls.append(mark,
        button('White', { onPress: () => mark.update({ src, background: 'white', padding: 5 }) }),
        button('Teal', { onPress: () => mark.update({ src, background: 'teal', padding: 0 }) }),
        button('No image', { onPress: () => mark.update({ src: undefined }) }))
      root.append(controls)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/brand-mark.css'
import { BrandMark } from '@remixxx/ui/react-shell'

export default function Logo({ src }: { src?: string }) {
  return <div className="rx2">
    <BrandMark src={src ?? ''} label="Aperture" background="teal" padding={0} />
  </div>
}`,
  },
  'file-drop': {
    uses: { '@remixxx/ui/file-drop': ['fileDrop'] },
    css: ['file-drop.css'],
    run(root) {
      // The host says what happens. The part shows no name, no size and nothing of the file.
      const key = fileDrop({
        label: 'Key file', text: 'Drop the key file or paste the key', action: 'Choose a file', hint: 'One text or JSON file, up to 64 KB', accept: '.txt,.json,application/json', maxSize: 64000,
        // A pasted or dropped text goes only to this call. The part never draws it, and neither does the example.
        onText() { key.update({ status: 'Text received. It stays on this page until you join.' }) },
        onFiles() { key.update({ status: 'Received. It stays on this page until you join.' }) },
        onRefuse() { key.update({ status: undefined }) },
      })
      const pictures = fileDrop({
        label: 'Pictures of the post', text: 'Drop pictures here', action: 'Add pictures', glyph: 'plus', accept: 'image/*', multiple: true,
        onFiles(files) { pictures.update({ status: files.length + (files.length === 1 ? ' picture' : ' pictures') + ' added to the sample post' }) },
      })
      const column = document.createElement('div')
      column.style.cssText = 'display: grid; gap: 16px; max-inline-size: 480px'
      column.append(key, pictures)
      root.append(column)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/file-drop.css'
import { useState } from 'react'
import { FileDrop } from '@remixxx/ui/react-dialogs'

export default function Key({ onKey }: { onKey: (key: File | string) => void }) {
  const [held, setHeld] = useState(false)
  return <div className="rx2">
    <FileDrop label="Key file" text="Drop the key file or paste the key" action="Choose a file" hint="One JSON file, up to 64 KB" accept=".json" maxSize={64000}
      status={held ? 'Received. It is sent when you join.' : undefined}
      onFiles={([file]) => { if (file) { setHeld(true); onKey(file) } }} onText={text => { setHeld(true); onKey(text) }} onRefuse={() => setHeld(false)} />
  </div>
}`,
  },

  'duo-icon': {
    uses: { '@remixxx/ui': ['iconButton'], '@remixxx/ui/duo-icon': ['duoIcon'] },
    css: ['duo-icon.css'],
    run(root) {
      const row = document.createElement('div')
      row.style.cssText = 'display: flex; align-items: center; gap: 12px'
      // The button has the name. The sign in it is hidden from speech.
      row.append(
        iconButton('Switch to split diff', duoIcon({ name: 'diffTile' })),
        iconButton('Show sidebar, 2 unread', duoIcon({ name: 'panelLeftDot' })),
        duoIcon({ name: 'diffTile', size: 32, label: 'Split diff' }),
        duoIcon({ name: 'panelLeftDot', size: 32, label: 'Sidebar with something unread' }))
      root.append(row)
    },
    react: `import '@remixxx/ui/ui.css'
import '@remixxx/ui/duo-icon.css'
import { DuoIcon } from '@remixxx/ui/react-shell'

export default function SplitButton({ onRun }: { onRun: () => void }) {
  return <div className="rx2">
    <button className="r-button r-only" aria-label="Switch to split diff" onClick={onRun}><DuoIcon name="diffTile" /></button>
  </div>
}`,
  },

  'agent-field': {
    uses: { '@remixxx/ui/agent-field': ['agentComposer'] },
    css: ['agent-field.css'],
    run(root) {
      const atlas = {
        id: 'Atlas', name: 'Atlas', glyph: 'hexagonDot', state: 'ready',
        context: { used: 31400, size: 258400 },
        contexts: [{ id: 'base', name: '272k', tokens: 272000 }, { id: 'max', name: '872k', tokens: 872000 }],
        default_context: 'base', context_choice: 'base', context_note: 'From the next conversation',
      }
      const sources = [atlas, {
        id: 'Studio', name: 'Studio', glyph: 'diamondDot', state: 'ready', context: { used: 9600, size: 10000 },
      }]
      const field = agentComposer({
        sources, chosen: 'Atlas', value: '',
        onChange({ source, context_choice }) {
          if (source) field.update({ chosen: source })
          if (context_choice) field.update({ sources: [{ ...atlas, context_choice }, sources[1]] })
        },
        onInput(value) { field.update({ value }) },
        onSend() { field.update({ value: '' }) },
      })
      root.append(field)
    },
    react: `import { useState } from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/agent-field.css'
import { AgentComposer } from '@remixxx/ui/react-agent-field'

export default function Draft() {
  const [chosen, choose] = useState('Atlas')
  const [value, setValue] = useState('')
  const [context, setContext] = useState('base')
  const sources = [{
    id: 'Atlas', name: 'Atlas', glyph: 'hexagonDot', state: 'ready',
    context: { used: 31400, size: 258400 },
    contexts: [{ id: 'base', name: '272k', tokens: 272000 }, { id: 'max', name: '872k', tokens: 872000 }],
    default_context: 'base', context_choice: context, context_note: 'From the next conversation',
  }, {
    id: 'Studio', name: 'Studio', glyph: 'diamondDot', state: 'ready', context: { used: null, size: 10000 },
  }] as const
  return <div className="rx2">
    <AgentComposer sources={sources} chosen={chosen} value={value}
      onChange={({ source, context_choice }) => {
        if (source) choose(source)
        if (context_choice) setContext(context_choice)
      }}
      onInput={setValue} onSend={() => setValue('')} />
  </div>
}`,
  },

  'list-detail': {
    uses: { '@remixxx/ui/list-detail': ['listDetail'], '@remixxx/ui': ['button'] },
    css: ['list-detail.css'],
    run(root) {
      const sites = ['North', 'Harbour', 'Orchard', 'Quarry', 'Meadow', 'Ridge', 'Delta', 'Summit']
      let chosen = -1
      const list = document.createElement('div')
      const rows = sites.map((name, i) => {
        const row = button(name, { tone: 'ghost', onPress: () => choose(i) })
        list.append(row)
        return row
      })
      list.style.display = 'grid'
      const detail = document.createElement('p')
      const view = listDetail({ label: 'Sites', list, detail, onClose: () => choose(-1), onStep: step => choose(Math.min(sites.length - 1, Math.max(0, chosen + step))) })
      function choose(i) {
        const from = chosen
        chosen = i
        rows.forEach((row, at) => row.setAttribute('aria-pressed', String(at === i)))
        detail.textContent = i < 0 ? '' : sites[i] + ': 12 pages, published today.'
        view.update({ open: i >= 0, detailLabel: sites[i], heading: sites[i] })
        rows[i < 0 ? Math.max(0, from) : i].focus({ preventScroll: true })
      }
      view.style.height = '320px'
      root.append(view)
    },
    react: `import * as React from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/list-detail.css'
import { react } from '@remixxx/ui/core'
import { definition } from '@remixxx/ui/list-detail'
import type { ListDetailOptions } from '@remixxx/ui/list-detail'
import { Button } from '@remixxx/ui/react'

const ListDetail: React.ComponentType<ListDetailOptions<React.ReactNode>> = react(definition, React)
const sites = ['North', 'Harbour', 'Orchard', 'Quarry']

export default function Sites() {
  const [chosen, setChosen] = React.useState(1)
  return <div className="rx2" style={{ height: 320 }}>
    <ListDetail label="Sites" open={chosen >= 0} detailLabel={sites[chosen]} onClose={() => setChosen(-1)}
      onStep={step => setChosen(Math.min(sites.length - 1, Math.max(0, chosen + step)))}
      list={<div style={{ display: 'grid' }}>{sites.map((name, i) =>
        <Button key={name} tone="ghost" aria-pressed={i === chosen} onClick={() => setChosen(i)}>{name}</Button>)}</div>}
      detail={<p style={{ margin: 0 }}>{sites[chosen]}: 12 pages, published today.</p>} />
  </div>
}`,
  },

  'provider-row': {
    uses: { '@remixxx/ui/provider-row': ['providerList'], '@remixxx/ui': ['icon', 'iconButton'] },
    css: ['provider-row.css'],
    run(root) {
      let done = 0.42
      const rows = () => [
        { id: 'a', icon: icon('terminal', 20), name: 'Northwind Agent', tag: 'Pro', detail: 'sam@example.com', state: { label: 'Signed in', tone: 'ok' }, action: { label: 'Sign out' }, menu: iconButton('More for Northwind Agent', 'more') },
        { id: 'b', icon: icon('sparkles', 20), name: 'Harbour Assistant', detail: 'Writes and reviews code in a folder you choose, with a very long description that is cut at the end', progress: { label: 'Installing', value: done }, action: { label: 'Cancel', onPress() { done = 0; list.update({ rows: rows() }) } } },
        { id: 'c', icon: icon('globe', 20), name: 'Orchard API', detail: 'Key ending in 4f2a', state: { label: 'Not installed' }, action: { label: 'Install', tone: 'primary' } },
      ]
      const list = providerList({ label: 'Agents', rows: rows() })
      root.append(list)
    },
    react: `import * as React from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/provider-row.css'
import { react } from '@remixxx/ui/core'
import { definition } from '@remixxx/ui/provider-row'
import type { ProviderListOptions } from '@remixxx/ui/provider-row'
// The mark of each provider comes from the host as an SVG in currentColor.
const mark = <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor"><circle cx="10" cy="10" r="7" /></svg>
const ProviderList: React.ComponentType<ProviderListOptions<React.ReactNode>> = react(definition, React)

export default function Agents() {
  return <div className="rx2">
    <ProviderList label="Agents" rows={[
      { id: 'a', icon: mark, name: 'Northwind Agent', tag: 'Pro', detail: 'sam@example.com', state: { label: 'Signed in', tone: 'ok' }, action: { label: 'Sign out' } },
      { id: 'b', icon: mark, name: 'Harbour Assistant', detail: 'Writes and reviews code', progress: { label: 'Installing', value: 0.42 }, action: { label: 'Cancel' } },
    ]} />
  </div>
}`,
  },

  'tile-canvas': {
    uses: { '@remixxx/ui/tile-canvas': ['tileCanvas'] },
    css: ['tile-canvas.css'],
    run(root) {
      const tiles = Array.from({ length: 10000 }, (_, i) => ({
        id: String(i), label: 'Image ' + (i + 1), detail: i % 7 ? 'Ready' : 'In review',
      }))
      const grid = tileCanvas({ label: 'Image library', tiles })
      grid.style.height = '440px'
      root.append(grid)
    },
    react: `import * as React from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/tile-canvas.css'
import { react } from '@remixxx/ui/core'
import { definition } from '@remixxx/ui/tile-canvas'
import type { TileCanvasOptions } from '@remixxx/ui/tile-canvas'
import { PageHeader, PageTabs } from '@remixxx/ui/react'

const TileCanvas: React.ComponentType<TileCanvasOptions> = react(definition, React)
const tiles = Array.from({ length: 2000 }, (_, i) => ({
  id: String(i), label: 'Image ' + (i + 1), detail: i % 7 ? 'Ready' : 'In review',
}))
const review = tiles.filter(tile => tile.detail === 'In review')

export default function Images() {
  const [view, setView] = React.useState('All')
  return <div className="rx2" style={{ height: 480 }}>
    <PageHeader title="Images" variant="canvas" tabs={
      <PageTabs label="Images" value={view} options={['All', 'In review']} onChange={setView} />}>
      <TileCanvas label="Image library" tiles={view === 'All' ? tiles : review} />
    </PageHeader>
  </div>
}`,
  },

  'cluster-canvas': {
    uses: { '@remixxx/ui/cluster-canvas': ['clusterCanvas'] },
    css: ['cluster-canvas.css'],
    run(root) {
      const frame = document.createElement('div')
      frame.style.height = '460px'
      frame.append(clusterCanvas({ label: 'Sample network', nodes: [
        { id: 'studio', label: 'Studio Mac', state: 'Online', style: 'leader',
          badge: { label: 'Leads', icon: 'star' },
          satellites: [{ id: 'site', label: 'Harbour', icon: 'globe', value: 4 }] },
        { id: 'desk', label: 'Desk Mac', state: 'Online', content: '3 of 5 sites copied' },
      ], links: [{ id: 'copy', from: 'studio', to: 'desk', kind: 'copy', label: 'Up to date' }],
      legend: [['copy', 'Up to date'], ['behind', 'Behind']] }))
      root.append(frame)
    },
    react: `import * as React from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/cluster-canvas.css'
import { react } from '@remixxx/ui/core'
import { definition } from '@remixxx/ui/cluster-canvas'
import type { ClusterCanvasOptions } from '@remixxx/ui/cluster-canvas'

const ClusterCanvas: React.ComponentType<ClusterCanvasOptions> = react(definition, React)

export default function Network() {
  return <div className="rx2" style={{ height: 460 }}>
    <ClusterCanvas label="Sample network" nodes={[
      { id: 'studio', label: 'Studio Mac', state: 'Online', style: 'leader',
        badge: { label: 'Leads', icon: 'star' },
        satellites: [{ id: 'site', label: 'Harbour', icon: 'globe', value: 4 }] },
      { id: 'desk', label: 'Desk Mac', state: 'Online', content: '3 of 5 sites copied' },
    ]} links={[{ id: 'copy', from: 'studio', to: 'desk', kind: 'copy', label: 'Up to date' }]}
      legend={[['copy', 'Up to date'], ['behind', 'Behind']]} />
  </div>
}`,
  },

  'routing-canvas': {
    uses: { '@remixxx/ui/routing-canvas': ['routingCanvas'] },
    css: ['routing-canvas.css'],
    run(root) {
      const frame = document.createElement('div')
      frame.style.height = '640px'
      const state = {
        cards: {
          message: { label: 'Message' }, reading: { label: 'Auto reads it' },
          kinds: { label: 'Kind of work' }, difficulty: { label: 'Difficulty' },
          rules: { label: 'Own rules' }, criteria: { label: 'Criteria, in order' },
          destinations: { label: 'Where it goes' }, fallback: { label: 'If it cannot' },
          answer: { label: 'Answer' }
        },
        kinds: [{ id: 'code', label: 'Code', to: 'local' }],
        difficulty: [{ id: 'easy', label: 'Simple', to: null }, { id: 'hard', label: 'Hard', to: null }],
        thresholds: [{ id: 'cut', label: 'Hard from', type: 'threshold', min: 1, max: 99, value: 70 }],
        rules: [], criteria: [{ id: 'kind', label: 'Kind of work', enabled: true }],
        groups: [{ label: 'This Mac', destinations: [{ id: 'local', label: 'Local model' }] }],
        fallback: ['local'], preset: 'base', defaultPreset: 'base', counts: 'Everywhere',
        presets: [{ id: 'base', label: 'Local only', ready: true }], project: null, projects: [],
        samples: [], whatIf: [], draft: 'Review this change', picture: false
      }
      const canvas = routingCanvas({ label: 'Auto routing', state, onChange(change) {
        if (change.type === 'draft') state.draft = change.text
        canvas.update({ state: { ...state, status: change.type } })
      } })
      frame.append(canvas)
      root.append(frame)
    },
    react: `import * as React from 'react'
import '@remixxx/ui/ui.css'
import '@remixxx/ui/routing-canvas.css'
import { react } from '@remixxx/ui/core'
import { definition } from '@remixxx/ui/routing-canvas'
import type { RoutingCanvasOptions, RoutingState } from '@remixxx/ui/routing-canvas'

const RoutingCanvas: React.ComponentType<RoutingCanvasOptions> = react(definition, React)

export default function Routing() {
  const [state, setState] = React.useState<RoutingState>({
    cards: {
      message: { label: 'Message' }, reading: { label: 'Auto reads it' },
      kinds: { label: 'Kind of work' }, difficulty: { label: 'Difficulty' },
      rules: { label: 'Own rules' }, criteria: { label: 'Criteria, in order' },
      destinations: { label: 'Where it goes' }, fallback: { label: 'If it cannot' },
      answer: { label: 'Answer' }
    },
    kinds: [{ id: 'code', label: 'Code', to: 'local' }],
    difficulty: [{ id: 'easy', label: 'Simple', to: null }, { id: 'hard', label: 'Hard', to: null }],
    thresholds: [{ id: 'cut', label: 'Hard from', type: 'threshold', min: 1, max: 99, value: 70 }],
    rules: [], criteria: [{ id: 'kind', label: 'Kind of work', enabled: true }],
    groups: [{ label: 'This Mac', destinations: [{ id: 'local', label: 'Local model' }] }],
    fallback: ['local'], preset: 'base', defaultPreset: 'base', counts: 'Everywhere',
    presets: [{ id: 'base', label: 'Local only', ready: true }], project: null, projects: [],
    samples: [], whatIf: [], draft: 'Review this change', picture: false
  })
  return <div className="rx2" style={{ height: 640 }}>
    <RoutingCanvas label="Auto routing" state={state} onChange={change => {
      setState({ ...state, draft: change.type === 'draft' ? change.text : state.draft, status: change.type })
    }} />
  </div>
}`,
  },

  labels: {
    uses: { '@remixxx/ui': ['button'], '@remixxx/ui/labels': ['setLabels', 'labels'], '@remixxx/ui/confirm': ['confirm'] },
    css: ['dialog.css'],
    run(root) {
      // The built-in words of the library, in English by default. Set them once, before the first component.
      const german = {
        close: 'Schließen', cancel: 'Abbrechen', working: 'Wird ausgeführt …', failed: 'Das hat nicht geklappt.',
        typePhrase: phrase => 'Zum Bestätigen „' + phrase + '“ eingeben.',
        dismiss: 'Ausblenden', notifications: 'Mitteilungen',
      }
      const english = Object.fromEntries(Object.keys(german).map(key => [key, undefined]))
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      const show = () => { status.textContent = 'The button that leaves a confirmation reads “' + labels().cancel + '”' }
      const choose = (name, words) => button(name, {
        onPress() {
          // undefined restores the English default of a key.
          setLabels(words)
          show()
        },
      })
      const ask = button('Ask', {
        tone: 'primary',
        onPress: () => confirm({ title: 'Reset the sample?', action: 'Reset', typed: 'reset' }),
      })
      const actions = document.createElement('div')
      actions.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap'
      actions.append(choose('English', english), choose('Deutsch', german), ask)
      show()
      root.append(actions, status)
    },
  },
}

const local = { '@remixxx/ui': './lib/index.js' }
/** The file of this site that stands for a package entry. */
export const fileOf = entry => local[entry] ?? './lib/' + entry.slice('@remixxx/ui/'.length) + '.js'

function body(run) {
  const lines = String(run).split('\n').slice(1, -1)
  const indent = Math.min(...lines.filter(line => line.trim()).map(line => line.match(/^ */)[0].length))
  return lines.map(line => line.slice(indent)).join('\n')
}

/** The DOM sample of a part: its imports, the themed root, and the body that runs on this page. */
export function partCode(id) {
  const { uses, css, run } = partExamples[id]
  return ["import '@remixxx/ui/ui.css'", ...css.map(file => "import '@remixxx/ui/" + file + "'"),
    ...Object.entries(uses).map(([entry, names]) => 'import { ' + names.join(', ') + " } from '" + entry + "'"),
    '', "const root = document.querySelector('.rx2')", body(run)].join('\n')
}

let styles
const live = new Set()
function release(host) {
  for (const el of host.querySelectorAll('*')) if (typeof el.dispose === 'function') el.dispose()
  live.delete(host)
}

/**
 * Runs the examples of one page. `hosts` maps a part to the element its example fills. Examples of a
 * page that is gone are disposed first, so their timers, observers and the toaster end with them.
 */
export async function mountParts(hosts) {
  styles ??= new Promise(done => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = new URL('./parts-examples.css', import.meta.url).href
    link.onload = link.onerror = done
    document.head.append(link)
  })
  await styles
  for (const host of live) if (!host.isConnected) release(host)
  toast.dismiss()
  setLabels(Object.fromEntries(Object.keys(labels()).map(key => [key, undefined])))
  for (const [id, host] of Object.entries(hosts)) {
    if (!host.isConnected || !partExamples[id]) continue
    host.replaceChildren()
    live.add(host)
    // One example that fails leaves the others of the page alone.
    try { partExamples[id].run(host) } catch (error) { host.replaceChildren(notice('The example did not load: ' + error.message, 'error')) }
  }
}
