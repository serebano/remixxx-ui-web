import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const deps = [process.env.UI_DEPS, join(here, 'ui-checks/node_modules'), join(here, 'node_modules')]
  .find(dir => dir && ['jsdom', 'react', 'react-dom'].every(name => existsSync(join(dir, name, 'package.json'))))
const skip = deps ? false : 'jsdom and React 19 not found: set UI_DEPS to a node_modules folder with jsdom, react and react-dom'
// A copy of the library beside the tools, so that its React entry finds React.
const temp = deps && mkdtempSync(join(tmpdir(), 'remixxx-welcome-'))
if (deps) {
  symlinkSync(deps, join(temp, 'node_modules'), 'dir')
  cpSync(new URL('./ui/lib/', import.meta.url), join(temp, 'lib'), { recursive: true })
  test.after(() => rmSync(temp, { recursive: true, force: true }))
}
const need = deps && createRequire(join(temp, 'package.json'))
const load = name => import(pathToFileURL(join(temp, 'lib', name + '.js')).href)
const read = name => readFileSync(new URL('./ui/lib/' + name, import.meta.url), 'utf8')
const tick = () => new Promise(done => setTimeout(done, 0))

test('the welcome parts: two zones with steps, a list of checks, cards as radio buttons and the main action', { skip }, async () => {
  const { JSDOM } = need('jsdom')
  const { window } = new JSDOM('<main class="rx2"></main>', { pretendToBeVisual: true })
  const old = { document: globalThis.document }
  try {
    globalThis.document = window.document
    const { welcomeLayout, checkList, choiceCards, welcomeActions } = await load('welcome')
    const said = []
    const cards = choiceCards({ label: 'Where the Hub runs', value: 'local', onChange: id => said.push(['choose', id]), items: [
      { id: 'local', title: 'This Mac', detail: 'Use a local Hub', glyph: 'monitor' }, { id: 'remote', title: 'Another Hub', detail: 'Address and code', glyph: 'globe' }] })
    const actions = welcomeActions({ primary: { label: 'Check required tools', action: 'setup.check', onPress: (...args) => said.push(['primary', ...args]) }, secondary: { label: 'Continue without a Hub', onPress: () => said.push(['second']) } })
    const view = welcomeLayout({ brand: { name: 'Sample' }, title: 'Welcome to\nSample kit', dot: 'i', subtitle: 'Connect this Mac.', current: 'pair',
      steps: [{ id: 'hub', label: 'Choose a Hub' }, { id: 'pair', label: 'Pair this Mac' }, { id: 'models', label: 'Set up models' }],
      corner: { label: 'System check · 4 of 7', tone: 'warn', onPress: () => said.push(['corner']) }, heading: 'Pair this Mac', detail: 'Type the code.', content: [cards, actions] })
    document.querySelector('main').append(view)
    // Two regions; the title is read as one sentence, and one letter has a rose dot in place of its own.
    assert.deepEqual([...view.children].map(el => [el.tagName, el.className]), [['ASIDE', 'ui-welcome-brand'], ['MAIN', 'ui-welcome-main']])
    const title = view.querySelector('h1.ui-welcome-title')
    assert.deepEqual([title.getAttribute('aria-label'), title.firstChild.getAttribute('aria-hidden'), [...title.querySelectorAll('.ui-welcome-line')].map(el => el.textContent), [...title.querySelectorAll('.ui-welcome-dotted')].map(el => el.textContent)],
      ['Welcome to Sample kit', 'true', ['Welcome to', 'Sample k\u0131t'], ['\u0131']])
    assert.equal(view.querySelectorAll('.ui-welcome-ribbon path').length, 64)
    assert.equal(view.querySelector('.ui-welcome-ribbon').getAttribute('aria-hidden'), 'true')
    // Done, current, next: said in words and marked, not by colour alone.
    assert.deepEqual([...view.querySelectorAll('.ui-welcome-step')].map(el => [el.dataset.state, el.getAttribute('aria-current'), el.querySelector('.ui-welcome-step-mark').textContent, el.textContent]),
      [['done', null, '', 'Choose a Hub, done'], ['current', 'step', '2', '2Pair this Mac'], ['next', null, '3', '3Set up models']])
    assert.deepEqual([view.querySelector('h2.ui-welcome-heading').textContent, view.querySelector('.ui-welcome-detail').textContent, [...view.querySelector('.ui-welcome-column').children].slice(2)], ['Pair this Mac', 'Type the code.', [cards, actions]])
    const corner = view.querySelector('.ui-welcome-corner-button')
    assert.deepEqual([corner.dataset.tone, corner.textContent], ['warn', 'System check · 4 of 7'])
    corner.click()
    // The way back stands above the heading, is a button with a name, and says its typed action as every other.
    assert.equal(view.querySelector('.ui-welcome-back'), null, 'no place is drawn without a way back')
    const returning = welcomeLayout({ brand: { name: 'Sample' }, title: 'Welcome', heading: 'Pair this Mac', back: { label: 'Back', action: 'setup.back', onPress: typed => said.push(['back', typed.action]) } })
    const back = returning.querySelector('.ui-welcome-column').firstChild
    assert.deepEqual([back.tagName, back.className, back.type, back.textContent, back.nextSibling.className, back.querySelector('svg') != null], ['BUTTON', 'ui-welcome-back', 'button', 'Back', 'ui-welcome-heading', true])
    back.click()
    assert.deepEqual(said.pop(), ['back', 'setup.back'])
    // While a step works the way back is off: it keeps its place and its name, and calls nothing.
    const busy = welcomeLayout({ brand: { name: 'Sample' }, title: 'Welcome', heading: 'Pair this Mac', back: { label: 'Back', disabled: true, onPress: () => said.push(['off']) } })
    const off = busy.querySelector('.ui-welcome-column').firstChild, before = said.length
    assert.deepEqual([off.className, off.getAttribute('aria-disabled'), off.textContent, off.tabIndex, off.nextSibling.className], ['ui-welcome-back', 'true', 'Back', 0, 'ui-welcome-heading'])
    off.click()
    assert.equal(said.length, before)
    assert.match(readFileSync(new URL('./ui/lib/welcome.css', import.meta.url), 'utf8'), /\.ui-welcome-back\[aria-disabled=true\], \.ui-welcome-back\[aria-disabled=true\]:hover \{ color: var\(--rx-muted\); opacity: \.45 \}/)
    // The cards are one group of radio buttons: one Tab stop, and the arrow keys choose.
    const [local, remote] = cards.querySelectorAll('button.ui-choice')
    assert.deepEqual([cards.getAttribute('role'), cards.getAttribute('aria-label'), [local, remote].map(el => [el.getAttribute('role'), el.getAttribute('aria-checked'), el.tabIndex, el.querySelector('.ui-choice-title').textContent])],
      ['radiogroup', 'Where the Hub runs', [['radio', 'true', 0, 'This Mac'], ['radio', 'false', -1, 'Another Hub']]])
    remote.click(); local.click()
    local.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    local.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
    cards.update({ value: 'remote' })
    await tick()
    assert.deepEqual([local, remote].map(el => [el.getAttribute('aria-checked'), el.tabIndex]), [['false', -1], ['true', 0]])
    // The main action, its error and the second action.
    const [primary, error, second] = actions.children
    assert.deepEqual([primary.className, primary.textContent, primary.dataset.action, primary.querySelector('svg') !== null, error.getAttribute('role'), error.hidden, second.textContent], ['ui-welcome-primary', 'Check required tools', 'setup.check', true, 'alert', true, 'Continue without a Hub'])
    primary.click(); second.click()
    actions.update({ error: 'Could not start pairing.', primary: { label: 'Check again', busy: true, onPress: () => said.push(['busy']) } })
    await tick()
    assert.deepEqual([error.hidden, error.textContent, primary.getAttribute('aria-busy'), primary.getAttribute('aria-disabled')], [false, 'Could not start pairing.', 'true', 'true'])
    primary.click()
    assert.deepEqual(said, [['corner'], ['choose', 'remote'], ['choose', 'remote'], ['choose', 'remote'], ['primary', { action: 'setup.check', args: undefined }], ['second']])
    // The list of checks: a state in words, a few words at the end, and a command with Copy that goes through the host.
    const copied = []
    const checks = checkList({ label: 'System check', onCopy: (text, source) => copied.push([text, source]), items: [
      { id: 'node', name: 'Node.js', state: 'ok', detail: 'v22.23.4' }, { id: 'hub', name: 'Local Hub', state: 'optional', detail: 'Optional', command: 'sample install hub', copyName: 'Copy the command for the local Hub' }, { id: 'app', name: 'Web App' }] })
    document.querySelector('main').append(checks)
    assert.deepEqual([checks.tagName, checks.getAttribute('aria-label'), [...checks.children].map(el => [el.dataset.state, el.querySelector('.ui-check-row').textContent, el.querySelector('.ui-check-command') !== null])],
      ['UL', 'System check', [['ok', 'Node.js, readyv22.23.4', false], ['optional', 'Local Hub, optionalOptional', true], ['missing', 'Web App, missing', false]]])
    const line = checks.querySelector('.ui-command')
    assert.deepEqual([line.querySelector('code').textContent, line.querySelector('button').getAttribute('aria-label'), line.dataset.source], ['sample install hub', 'Copy the command for the local Hub', 'hub'])
    line.querySelector('button').click()
    await tick(); await tick()
    assert.deepEqual(copied, [['sample install hub', 'hub']])
    // Drawn again with another state, the command keeps its element.
    checks.update({ items: [{ id: 'hub', name: 'Local Hub', state: 'busy', command: 'sample install hub' }] })
    await tick()
    assert.deepEqual([checks.children.length, checks.querySelector('.ui-command') === line, checks.firstChild.dataset.state], [1, true, 'busy'])
    // A row carries its own actions, a state in a word, its step while it works, and what the host puts under it.
    const pressed = [], log = document.createElement('pre')
    log.textContent = 'failed at step 2'
    const rows = checkList({ label: 'Parts', onAction: (...args) => pressed.push(args), items: [
      { id: 'engine', name: 'Engine', state: 'error', detail: 'v1', pill: { text: 'Broken', tone: 'error' }, actions: [{ id: 'repair', label: 'Repair' }, { id: 'log', label: 'Hide log', name: 'Hide the log of Engine', action: 'setup.log' }, { id: 'c', label: 'C' }, { id: 'd', label: 'D' }], content: log },
      { id: 'hub', name: 'Hub', state: 'busy', detail: 'Optional', step: 'Step 2 of 4 · Download…' }] })
    document.querySelector('main').append(rows)
    const [engine, hub] = rows.children, buttons = [...engine.querySelectorAll('.ui-check-row > button.ui-action')]
    assert.deepEqual([engine.querySelector('.ui-check-pill').textContent, engine.querySelector('.ui-check-pill').dataset.tone, buttons.map(el => [el.textContent, el.dataset.tone, el.dataset.size, el.getAttribute('aria-label')]), engine.querySelector('.ui-check-content').firstChild],
      ['Broken', 'error', [['Repair', 'primary', 'small', null], ['Hide log', 'outline', 'small', 'Hide the log of Engine'], ['C', 'outline', 'small', null]], log])
    for (const button of buttons.slice(0, 2)) button.click()
    assert.deepEqual(pressed, [['engine', 'repair'], ['engine', 'log', { action: 'setup.log', args: undefined }]])
    assert.deepEqual([hub.querySelector('.ui-check-detail').textContent, hub.querySelector('.ui-check-detail').getAttribute('role'), hub.querySelector('.ui-check-content')], ['Step 2 of 4 · Download…', 'status', null])
    rows.dispose()
    for (const part of [view, checks]) part.dispose()
  } finally {
    globalThis.document = old.document
    window.close()
  }
})

test('the React forms give the same markup, and the styles keep the rose for this screen alone', { skip }, async () => {
  const React = need('react'), server = need('react-dom/server'), h = React.createElement
  const { WelcomeLayout, CheckList, ChoiceCards, WelcomeActions } = await load('react-status')
  const html = server.renderToStaticMarkup(h(WelcomeLayout, { brand: { name: 'Sample' }, title: 'Welcome', steps: [{ id: 'a', label: 'One' }], current: 'a', heading: 'One',
    content: [h(ChoiceCards, { key: 'c', label: 'Pick', value: 'x', items: [{ id: 'x', title: 'X' }] }), h(CheckList, { key: 'l', label: 'Checks', items: [{ id: 'n', name: 'Node.js', state: 'ok', command: 'sample install' }] }), h(WelcomeActions, { key: 'a', primary: { label: 'Go' }, error: 'No' })] }))
  assert.match(html, /^<div class="ui-welcome"><aside class="ui-welcome-brand" aria-label="Sample"><svg class="ui-welcome-ribbon" viewBox="0 0 500 235" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="[\w-]+-ribbon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3661">/)
  assert.match(html, /<li class="ui-welcome-step" data-state="current" aria-current="step"><span class="ui-welcome-step-mark" aria-hidden="true">1<\/span>/)
  assert.match(html, /<div class="ui-choices" role="radiogroup" aria-label="Pick"><button type="button" class="ui-choice" role="radio" aria-checked="true" data-choice="x" tabindex="0">/)
  assert.match(html, /<li class="ui-check" data-state="ok">[^]*<div class="ui-check-command"><div class="ui-command" role="group" aria-label="Node\.js" data-source="n"><code class="ui-command-text"[^>]*>sample install<\/code>/)
  assert.match(html, /<button type="button" class="ui-welcome-primary" tabindex="0">[^]*<p class="ui-welcome-error" role="alert">No<\/p><\/div>/)
  const css = read('welcome.css')
  assert.match(css, /\.ui-welcome \{ --ui-welcome-rose: #ff3661;/)
  assert.match(css, /\.ui-welcome-brand \{[^}]*inline-size: min\(650px, 43%\);[^}]*color-scheme: dark/)
  assert.match(css, /\.ui-welcome-title \{ margin: 50px 0 0; font: 700 48px\/1\.12 var\(--ui-font\); letter-spacing: -1\.8px \}/)
  assert.match(css, /\.ui-welcome-step-mark \{[^}]*inline-size: 28px; block-size: 28px/)
  assert.match(css, /\.ui-choice \{[^}]*min-block-size: 85px; padding: 12px 20px; border-radius: 14px/)
  assert.match(css, /\.ui-welcome-primary \{[^}]*min-block-size: 48px;[^}]*border-radius: 11px; background: var\(--ui-welcome-fill, var\(--rx-action\)\); color: #fff; font: 590 15px\/20px/)
  // White on the fill of Continue and of the current step: at least 4.5 to 1. The bright rose alone gives 3.53.
  assert.match(css, /--ui-welcome-fill: color-mix\(in srgb, var\(--ui-welcome-rose\) 84%, #000\)/)
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
  assert.ok(1.05 / (lum([255, 0x36, 0x61].map(v => v * .84)) + .05) >= 4.5)
  assert.match(css, /\.ui-welcome-step\[data-state=current\] > \.ui-welcome-step-mark \{ background: var\(--ui-welcome-fill/)
  // At any width a long line of the title goes to a second row and is never cut; narrower than 720, under the window buttons of macOS,
  // the band starts below their row.
  assert.ok(css.includes('.ui-welcome-line { display: block; overflow-wrap: anywhere; text-wrap: balance }'))
  const [wide, narrow] = css.split('@media (max-width: 719.98px)')
  for (const rule of wide.split('\n').filter(line => /^\.ui-welcome-(line|title)/.test(line))) assert.doesNotMatch(rule, /white-space: nowrap|text-overflow|overflow: hidden/)
  assert.ok(narrow.includes('.ui-welcome[data-window-controls]::before, .r-window[data-window-controls] .ui-welcome::before { content: ""; position: sticky; inset-block-start: 0; z-index: 2; flex: none; block-size: 46px; background: #1a141c }'))
  assert.ok(narrow.includes('.ui-welcome[data-window-controls] .ui-welcome-brand-inner, .r-window[data-window-controls] .ui-welcome-brand-inner { padding-block-start: 6px }'))
  // The narrow form holds for every width under 720, so at 640, at 390 and at the narrowest window: there is no second, narrower rule that undoes it.
  assert.equal(css.split('@media (max-width:').length, 2)
  // Wide, 1320: the panel starts at least 52 from the top however low the window is, under a row of window buttons that is 45 high.
  assert.ok(wide.includes('.ui-welcome-brand-inner { position: relative; box-sizing: border-box; padding: clamp(52px, 11vh, 108px) 11.4% 0 }'))
  assert.match(server.renderToStaticMarkup(h(WelcomeLayout, { title: 'A Hub for your Macs and sites', windowControls: true })), /^<div class="ui-welcome" data-window-controls="">/)
  // The line around a docked window body has the colour of the page's theme: around a welcome screen there is none, at any width.
  const ui = read('ui.css')
  assert.ok(ui.includes('.rx2 .r-window-body[data-docked]:has(.ui-welcome) { --r-dock-line: 0px; border-radius: 0 }'))
  assert.ok(ui.includes('.rx2 .r-window-body[data-docked]:has(.ui-welcome)::after { border: 0 }'))
  // A host without a line around its page: one attribute, heavier than the rule of dense screens, and no room kept.
  assert.ok(ui.includes('.rx2 .r-window-body[data-docked][data-line=none] { --r-dock-line: 0px }'))
  assert.ok(ui.includes('.rx2 .r-window-body[data-docked][data-line=none]::after { border: 0 }'))
  // It comes after the rule of dense screens in weight, not in place: one more condition than `.r-window-body[data-docked]`.
  assert.ok(ui.indexOf(':has(.ui-welcome) { --r-dock-line: 0px') > 0 && /\.rx2 \.r-window-body\[data-docked\] \{ --r-dock-line: \.5px \}/.test(ui))
  // Outside the welcome screen the chosen card and the main action have the accent of the app, not the rose.
  assert.equal(css.split('#ff3661').length, 2)
  assert.match(css, /@media \(max-width: 719\.98px\) \{\s*\.ui-welcome \{ flex-direction: column; overflow: auto \}/)
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\) \{ \.ui-choice, \.ui-welcome-primary \{ transition:/)
})

test('the mark alone stands at the top of the panel, sized with the window, and the name stays said', { skip }, async () => {
  const { JSDOM } = need('jsdom')
  const { window } = new JSDOM('<main class="rx2"></main>', { pretendToBeVisual: true })
  const old = { document: globalThis.document }
  try {
    globalThis.document = window.document
    const { welcomeLayout } = await load('welcome')
    const { remixxxMark } = await load('welcome-mark')
    // The official mark: a picture in the file itself, 102 by 74, cut to its drawing.
    assert.match(remixxxMark, /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/)
    const png = Buffer.from(remixxxMark.split(',')[1], 'base64')
    assert.deepEqual([png.subarray(1, 4).toString(), png.readUInt32BE(16), png.readUInt32BE(20)], ['PNG', 102, 74])
    const view = welcomeLayout({ brand: { name: 'Sample', mark: remixxxMark, form: 'mark' }, title: 'Welcome', content: [] })
    document.querySelector('main').append(view)
    const mark = view.querySelector('.ui-welcome-mark')
    assert.deepEqual([mark.getAttribute('data-form'), mark.children.length, mark.firstChild.tagName, mark.firstChild.getAttribute('alt'), mark.firstChild.hasAttribute('width'), mark.textContent],
      ['mark', 1, 'IMG', 'Sample', false, ''])
    assert.equal(view.querySelector('.ui-welcome-brand').getAttribute('aria-label'), 'Sample')
    // Without `form` nothing changes: the small mark beside the written name.
    view.update({ brand: { name: 'Sample', mark: remixxxMark } })
    await new Promise(done => setTimeout(done))
    const small = view.querySelector('.ui-welcome-mark')
    assert.deepEqual([small.hasAttribute('data-form'), small.firstChild.getAttribute('alt'), small.firstChild.getAttribute('width'), small.textContent], [false, '', '34', 'Sample'])
    view.dispose?.()
  } finally {
    globalThis.document = old.document
  }
  const css = readFileSync(new URL('./ui/lib/welcome.css', import.meta.url), 'utf8'), [wide, narrow] = css.split('@media (max-width:')
  assert.ok(wide.includes('.ui-welcome-mark[data-form=mark] > img { inline-size: auto; block-size: clamp(44px, 7vh, 72px); user-select: none; -webkit-user-select: none }'))
  // Narrow: 40 high, under the strip of 46 that keeps the window buttons free; it starts 6 under the strip.
  assert.ok(narrow.includes('.ui-welcome-mark[data-form=mark] > img { block-size: 40px }'))
  assert.ok(narrow.includes('block-size: 46px; background: #1a141c }'))
  // The foot: its notes stand 14 apart and start on the edge of the title (11.4%), with no ground, radius or line of their own: nothing
  // looks like a box. The words are read because the lines of the ribbon fade out towards the foot, gone under the words (46).
  const foot = /\.ui-welcome-foot \{([^}]*)\}/.exec(wide)[1]
  assert.match(foot, /inset-inline: 11\.4%; inset-block-end: 22px; display: flex; flex-wrap: wrap; align-items: center; gap: 2px 14px; color: var\(--ui-welcome-quiet\)/)
  assert.ok(!/background|border-radius|box-shadow|border:|outline|padding/.test(foot))
  assert.ok(!wide.includes('mask-image'))
})

test('a row of buttons in a dialog goes on to a second row', () => {
  assert.ok(readFileSync(new URL('./ui/lib/ui.css', import.meta.url), 'utf8').includes('.rx2 .r-dialog .r-toolbar { flex-wrap: wrap; row-gap: 6px }'))
})

test('the lines of the ribbon fade out towards a foot, inside the drawing, and are whole without one', { skip }, async () => {
  const { JSDOM } = need('jsdom')
  const { window } = new JSDOM('<main class="rx2"></main>', { pretendToBeVisual: true })
  const old = { document: globalThis.document }
  try {
    globalThis.document = window.document
    const { welcomeLayout } = await load('welcome')
    const plain = welcomeLayout({ brand: { name: 'Sample' }, title: 'Welcome', content: [] })
    const noted = welcomeLayout({ brand: { name: 'Sample' }, title: 'Welcome', content: [], footer: ['No engine on this Mac', 'Sample 1.0'] })
    document.querySelector('main').append(plain, noted)
    const svg = view => view.querySelector('.ui-welcome-ribbon')
    assert.deepEqual([svg(plain).hasAttribute('data-fade'), svg(plain).querySelector('mask'), svg(plain).querySelector('g').getAttribute('mask'), svg(plain).querySelectorAll('g > path').length], [false, null, null, 64])
    const mask = svg(noted).querySelector('mask'), fade = svg(noted).querySelector('linearGradient[id$="-fade"]')
    assert.deepEqual([svg(noted).hasAttribute('data-fade'), svg(noted).querySelector('g').getAttribute('mask'), svg(noted).querySelectorAll('g > path').length], [true, 'url(#' + mask.id + ')', 64])
    // In the units of the drawing, 235 high: whole down to 145, gone from 199, so the lowest 36 are empty under the notes. The mask is
    // larger than the box, so a line that leaves the box is not cut.
    assert.deepEqual([fade.getAttribute('gradientUnits'), fade.getAttribute('y1'), fade.getAttribute('y2'), mask.getAttribute('maskUnits'), mask.getAttribute('y'), mask.getAttribute('height')], ['userSpaceOnUse', '145', '199', 'userSpaceOnUse', '-300', '900'])
    assert.equal(mask.firstChild.getAttribute('fill'), 'url(#' + fade.id + ')')
    // Two screens on one page have masks of their own.
    assert.notEqual(svg(plain).querySelector('linearGradient').id, svg(noted).querySelector('linearGradient').id)
    assert.deepEqual([...noted.querySelector('.ui-welcome-foot').childNodes].map(node => node.textContent), ['No engine on this Mac', 'Sample 1.0'])
  } finally {
    globalThis.document = old.document
  }
})

test('the mark can be an element of the host, and a busy main action can leave its ring out', { skip }, async () => {
  const { JSDOM } = need('jsdom')
  const { window } = new JSDOM('<main class="rx2"></main>', { pretendToBeVisual: true })
  const old = { document: globalThis.document }
  try {
    globalThis.document = window.document
    const { welcomeLayout, welcomeActions } = await load('welcome')
    const art = () => Object.assign(document.createElement('i'), { className: 'moving' })
    const one = art(), view = welcomeLayout({ brand: { name: 'Sample', mark: one, form: 'mark' }, title: 'Welcome', content: [] })
    document.querySelector('main').append(view)
    const mark = view.querySelector('.ui-welcome-mark')
    assert.deepEqual([mark.getAttribute('data-form'), mark.getAttribute('role'), mark.getAttribute('aria-label'), mark.querySelector('img'), mark.firstChild.className, mark.firstChild.firstChild],
      ['mark', 'img', 'Sample', null, 'ui-welcome-mark-art', one], 'the element of the host, named as a picture')
    // Beside the name the element is decoration: the name is the text next to it.
    const two = art(), named = welcomeLayout({ brand: { name: 'Sample', mark: two }, title: 'Welcome', content: [] })
    document.querySelector('main').append(named)
    const small = named.querySelector('.ui-welcome-mark')
    assert.deepEqual([small.firstChild.className, small.firstChild.getAttribute('aria-hidden'), small.firstChild.firstChild, small.textContent], ['ui-welcome-mark-art', 'true', two, 'Sample'])
    assert.match(read('welcome.css'), /\.ui-welcome-mark-art \{/)
    // The main action while it works: its ring by default, none when the host shows the progress elsewhere.
    const busy = more => welcomeActions({ primary: { label: 'Checking', busy: true }, ...more })
    const ring = el => el.querySelectorAll('.ui-welcome-primary .ui-spinner, .ui-welcome-primary [class*=spin]').length
    const withRing = busy(), without = busy({ showMark: false })
    document.querySelector('main').append(withRing, without)
    assert.equal(ring(withRing) - ring(without), 1, 'only the ring is left out')
    // The words keep their place when the work starts: the ring takes no room beside them, and the arrow keeps its room unseen.
    const [words, sign] = withRing.querySelector('button').children
    assert.deepEqual([words.className, words.firstChild.getAttribute('class').includes('ui-spin'), sign.className, sign.hasAttribute('data-kept'), sign.getAttribute('aria-hidden')], ['ui-welcome-primary-words', true, 'ui-welcome-primary-sign', true, 'true'])
    assert.match(read('welcome.css'), /\.ui-welcome-primary-words > \.ui-spin \{ position: absolute;/)
    assert.match(read('welcome.css'), /\.ui-welcome-primary-sign\[data-kept\] \{ visibility: hidden \}/)
    assert.equal(without.querySelector('button').textContent, 'Checking')
    assert.equal(without.querySelector('button').getAttribute('aria-busy'), withRing.querySelector('button').getAttribute('aria-busy'), 'busy is still said')
    void ring
    const { WelcomeLayout } = await load('react-status')
    const React = need('react'), server = need('react-dom/server')
    const html = server.renderToStaticMarkup(React.createElement(WelcomeLayout, { brand: { name: 'Sample', mark: React.createElement('i', { className: 'moving' }), form: 'mark' }, title: 'Welcome' }))
    assert.match(html, /<div class="ui-welcome-mark" data-form="mark" role="img" aria-label="Sample"><span class="ui-welcome-mark-art"><i class="moving"><\/i><\/span><\/div>/)
  } finally { globalThis.document = old.document }
})
