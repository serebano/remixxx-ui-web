// Faults that a measuring pass over all pages of an app found in parts of the library, each held by its rule.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = name => readFileSync(new URL('./ui/lib/' + name, import.meta.url), 'utf8')
const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05)
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))

test('an empty number field of a settings row is wide enough to read and to press', () => {
  assert.match(css('react.css'), /\.r-setting input\[type=number\]:not\(\.r-controls \*\) \{ inline-size: auto; min-inline-size: 64px; max-inline-size: 96px/)
})

test('in a row of the routing canvas everything pressed has the height of the row, and the grip has the colour of quiet words', () => {
  const sheet = css('routing-canvas.css')
  assert.match(sheet, /\.r \{[^}]*min-height:30px/)
  assert.match(sheet, /\.r > \.to \{ height:30px \}/)
  assert.match(sheet, /\.r > \.sw\.s \{ height:30px; padding:7px 0; box-sizing:border-box; background-clip:content-box \}/, 'the small switch is drawn 16 high in a box of 30')
  assert.match(sheet, /\.r > \.sw\.s::after \{ top:9px \}/)
  assert.match(sheet, /\.grip \{[^}]*color:var\(--rx-muted\);/)
  assert.doesNotMatch(sheet, /\.grip \{[^}]*color-mix/)
})

test('a switch that is on and disabled does not carry the colour of action', () => {
  const sheet = css('ui.css')
  assert.match(sheet, /\.rx2 \.r-switch:checked \{ background: var\(--ui-send\) \}/)
  assert.doesNotMatch(sheet, /\.r-switch:disabled \{ opacity/, 'a disabled switch is as dim as every disabled control, .4')
  assert.match(sheet, /\.rx2 \.r-button:disabled, \.rx2 \.r-nav:disabled, \.rx2 \.r-switch:disabled,[^{]*\{ opacity: \.4;/)
  assert.match(sheet, /\.rx2 \.r-switch:disabled:checked \{ background: color-mix\(in srgb, var\(--rx-text\) 42%, transparent\) \}/)
  assert.ok(sheet.indexOf('.r-switch:disabled:checked') > sheet.indexOf('.r-switch:checked {'), 'the rule of the disabled one comes later')
})

test('the counts of added and removed lines are words: 4.5 to 1 on a light and on a dark ground', () => {
  const sheet = css('thread.css')
  const added = sheet.match(/\[data-kind=added\] \{ color: light-dark\((#\w{6}), var\(--ui-add\)\) \}/), removed = sheet.match(/\[data-kind=removed\] \{ color: light-dark\(var\(--ui-remove\), (#\w{6})\) \}/)
  assert.ok(added && removed)
  assert.ok(ratio(rgb(added[1]), [255, 255, 255]) >= 4.5)
  assert.ok(ratio(rgb(removed[1]), [24, 24, 24]) >= 4.5)
})

test('in a bar the button of a filter with several choices keeps the room of its arrow', () => {
  assert.match(css('ui.css'), /& \.r-select > select:not\(\.z\), & \.r-select > button\.r-field \{ padding-inline: 9px 28px;/)
  assert.ok(css('ui.css').indexOf('& .r-select > button.r-field { padding-inline: 9px 28px') > css('ui.css').indexOf('& .r-field { padding-inline: 9px }'), 'after the rule for every field of a bar')
})

test('a stat tile with a value in words is as high as one with a figure', () => {
  assert.match(css('desktop.css'), /\.rx2 \.rd-value \{ font: 500 20px\/24px/)
  assert.match(css('desktop.css'), /\.rx2 \.rd-tile\[data-quiet\] > \.rd-value \{[^}]*color: var\(--rx-muted\); font: 430 13px\/24px/)
})

test('nothing drawn moves for a loading sign or a late answer: the rules that hold it, and the check in a browser', () => {
  assert.match(css('mark.css'), /\[data-leaving="over"\] \{ position: absolute !important;/, 'a mark that leaves over content is out of the flow')
  assert.match(css('welcome.css'), /\.ui-welcome-primary-words > \.ui-spin \{ position: absolute;/, 'the ring of the main action takes no room')
  assert.match(css('welcome.css'), /\.ui-welcome-primary-sign\[data-kept\] \{ visibility: hidden \}/, 'its arrow keeps its room while it works')
  assert.match(css('column-list.css'), /\.ui-columns\[data-density=compact\] \.ui-col-wait \{ block-size: 1lh; align-content: center \}/, 'a row on its way is as high as a row')
  assert.match(css('action-bar.css'), /\.ui-actions-end \{ display: flex; flex: 1 1 auto;/, 'the end of an action bar takes the room that is left, so a reason moves nothing')
  assert.match(css('action-bar.css'), /\.r-button\[data-busy=over\] > \.ui-spin \{ position: absolute; inset: 0; margin: auto \}/, 'the mark of a working button stands over its words')
  assert.match(css('action-bar.css'), /\.r-button\[data-busy=over\] > \.ui-actions-words, \.r-button\[data-busy=over\] > :where\(kbd\):not\(\.z\) \{ visibility: hidden \}/)
  assert.match(readFileSync(new URL('./ui/lib/action-bar.js', import.meta.url), 'utf8'), /'data-busy': a\.busy \? a\.glyph \? '' : 'over' : undefined/)
  const check = readFileSync(new URL('./ui-checks/no-shift.mjs', import.meta.url), 'utf8')
  for (const name of ['area sign, then content of the same box', 'main action: idle, then busy', 'list: refresh with its rows in place', 'list: the same number of rows arrives', 'tabs: another tab is chosen', 'log: new lines arrive while it is read', 'chat composer: a reply starts', 'chat composer: a reply ends', 'chat composer: Send is held back', 'composer: a line appears beside Send', 'toolbar: a button starts to work', 'toolbar: a reason appears before the buttons']) assert.ok(check.includes("'" + name + "'"), name)
  assert.match(check, /type: 'layout-shift'/)
})

test('a label that stands alone in a menu begins with a capital: the note beside the default effort', () => {
  assert.match(readFileSync(new URL('./ui/lib/agent-labels.js', import.meta.url), 'utf8'), /\n  default: 'Default',\n/)
  assert.match(readFileSync(new URL('./ui/lib/agent-choices.js', import.meta.url), 'utf8'), /add\(e\.id, e\.name, undefined, \{ note: e\.id === m\.default_effort \? text\(p, 'default'\) : undefined \}\)/, 'the name the consumer gives is passed as it is')
})

test('a coloured state keeps its room: the list beside a detail, and a row of choices', () => {
  const panes = css('list-detail.css'), inputs = css('inputs.css')
  assert.match(panes, /\.rx2 \.ui-list-detail-list \{ margin-inline: -12px; padding-inline: 12px \}/, 'the list scrolls, so it has room of its own on both sides')
  assert.match(panes, /\.rx2 \.ui-list-detail\[data-open\] \.ui-list-detail-list \{ margin-inline-end: calc\(var\(--ui-list-detail-gap, 12px\) - 4px\) \}/, 'and ends before the line')
  assert.match(inputs, /\n\.ri-choices \{ display: grid; gap: 2px \}/, 'a row of choices does not reach out of its column')
  assert.match(inputs, /\.ri-control \.ri-choice \{ display: flex; align-items: flex-start; gap: 9px; padding: 8px 12px; border-radius: 8px;/)
  assert.match(inputs, /\.ri-choices:not\(\[data-grouped\]\) \.ri-choice:has\(> \.ri-radio:checked\) \{ background: var\(--ri-hover\) \}/, 'the chosen row has the fill of the row under the pointer')
  assert.match(inputs, /\.ri-choices:not\(\[data-grouped\]\) \.ri-choice:has\(> \.ri-radio:focus-visible\) \{ outline: 2px solid/)
  for (const name of ['state-room.mjs', 'pane-gap.mjs']) assert.ok(readFileSync(new URL('./ui-checks/' + name, import.meta.url), 'utf8').includes('getBoundingClientRect'), name)
})

test('a name keeps two fifths of its line: the words beside it give way and are cut', () => {
  const keep = 'flex: 0 1 auto; min-inline-size: 0; max-inline-size: 60%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap'
  for (const [file, part] of [['tree.css', '.ui-tree-meta'], ['thread.css', '.ui-tool-meta'], ['resource-cards.css', '.ui-resources-job-detail'], ['capacity-cards.css', '.ui-capacity-reading']]) {
    const sheet = css(file)
    assert.ok(sheet.includes(part + ' { ' + keep + ';'), part)
    assert.equal(new RegExp(part.replace('.', '\\.') + ' \\{ flex: none').test(sheet), false, part + ' shrinks too')
  }
})

test('a part that scrolls gives its rows room: the body of a wizard step', () => {
  assert.match(css('wizard.css'), /\.ui-wizard-body \{ min-block-size: 0; margin-inline: -12px; padding: var\(--ui-panel\) 12px; overflow: hidden auto \}/)
  const check = readFileSync(new URL('./ui-checks/row-room.mjs', import.meta.url), 'utf8')
  for (const word of ['item list', 'column list', 'tree', 'navigation', 'text button', 'choices', "'page'", "'wizard'", "'dialog'", 'list beside a detail', 'detail beside a list', '[320, 640]', "['light', 'dark']"]) assert.ok(check.includes(word), word)
})

test('a count that comes late moves no tab: its room is kept, and one that is still to come has no fill', () => {
  const sheet = css('desktop.css')
  assert.match(sheet, /\.rx2 \.rd-page-tabs \.rd-tab-count \{ box-sizing: content-box; min-inline-size: var\(--rd-count-room, 0px\); text-align: center \}/)
  assert.match(sheet, /\.rx2 \.rd-tab-count\[data-pending\] \{ background: none \}/)
  assert.match(sheet, /\.rx2 \.rd-total-number \{ display: inline-block; min-inline-size: 1ch; font-variant-numeric: tabular-nums \}/)
})
