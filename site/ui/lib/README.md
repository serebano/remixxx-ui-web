# Remixxx UI

Version 2.161.0 · build 243 · [Workspace](https://ui.remi.xxx/) · [Component explorer](https://ui.remi.xxx/#playground) · [Changelog](https://ui.remi.xxx/#changelog)

A browser library with native DOM elements, ES modules, TypeScript declarations and system fonts. The DOM entries have no runtime dependencies, telemetry, accounts or network clients. Only the React entries require React 19.

## Install

Install the package in your project.

<!-- install:begin -->
```sh
npm install @remixxx/ui
```

With pnpm, yarn or bun:

```sh
pnpm add @remixxx/ui
yarn add @remixxx/ui
bun add @remixxx/ui
```

For offline use, the archive of this version is [remixxx-ui-2.161.0.tgz](https://ui.remi.xxx/remixxx-ui-2.161.0.tgz).
<!-- install:end -->

The same file can be downloaded from [the explorer](https://ui.remi.xxx/#changelog) and installed from disk.

Import the stylesheet once. Put every view inside an element with the class `rx2`. Then import what you use by name.

```js
import '@remixxx/ui/ui.css'
import { button } from '@remixxx/ui'
```

Without a build tool, let the browser resolve the package name through an import map. Add one line to the map for every other entry you import, such as `"@remixxx/ui/dialog": "https://ui.remi.xxx/lib/dialog.js"`. This address always serves the newest version; install the package when you need a fixed one.

## The smallest page

In DOM form, without a build step:

```html
<!doctype html>
<link rel="stylesheet" href="https://ui.remi.xxx/lib/ui.css">
<script type="importmap">
{ "imports": { "@remixxx/ui": "https://ui.remi.xxx/lib/index.js" } }
</script>
<main class="rx2"></main>
<script type="module">
  import { button } from '@remixxx/ui'

  document.querySelector('main').append(
    button('Continue', { tone: 'primary', onPress: () => console.log('Continue') }))
</script>
```

In React 19:

```tsx
import '@remixxx/ui/ui.css'
import { Button } from '@remixxx/ui/react'

export default function App() {
  return <main className="rx2">
    <Button tone="primary" onClick={() => console.log('Continue')}>Continue</Button>
  </main>
}
```

Each DOM factory returns a new element. The host owns state, data, permissions and storage. Callbacks report what the user did.

## Entries

Entries with code:

| Entry | What it holds |
|---|---|
| `@remixxx/ui` | The DOM factories for buttons, fields, menus, the window, the sidebar, the composer, settings, tables, monitoring and icons. |
| `@remixxx/ui/components` | 53 more DOM controls: inputs, surfaces, blocks, charts and agent components. |
| `@remixxx/ui/react` | React components for controls, tables, charts, navigation and feedback. |
| `@remixxx/ui/timeline` | `timeline` compares time ranges and point events. The React entry exports `Timeline`. |
| `@remixxx/ui/react-controls` | The older name of the React entry. It exports the same components. |
| `@remixxx/ui/virtual-list` | `virtualList`: a list that builds only the rows in view, with keyboard rows and selection. |
| `@remixxx/ui/wizard` | `wizard`: steps with progress, an error with a retry, and steps that can be skipped. |
| `@remixxx/ui/nav` | `navEmpty` and `navMore`: the text of an empty list in the sidebar, and its Show more row. |
| `@remixxx/ui/pane-group` | `paneGroup`: panes that resize and fold away, from a layout the host saves. `paneReflow` projects a saved layout at the current width. |
| `@remixxx/ui/tab-strip` | `tabStrip`: tabs that can be closed, moved and dropped on another pane. Tabs that do not fit go into a menu. A tab can show that it works, failed, asks or has something unread, also in that menu, and a right click or Shift+F10 can open a menu of yours for it. |
| `@remixxx/ui/thread` | `thread`: a conversation that streams, with Markdown, code, commands, tool calls, diffs, changed files and pictures. It folds finished work, asks for older messages and keeps its place while they arrive. With `look: 'messages'` it is a conversation between people: bubbles on both sides that fit their text, the time between them (`separator`), the buttons of a message beside its bubble, and a `head` that stays over the messages. |
| `@remixxx/ui/markdown` | `parse`, `render` and `linkKind`: the Markdown of the thread. HTML in the text stays text. |
| `@remixxx/ui/diff-lines` | `diffRows` and `diffLine`: the rows of a unified diff. |
| `@remixxx/ui/tree` | `tree`: files in folders. It loads a branch when it is opened, marks changed files and keeps the open folders in view. |
| `@remixxx/ui/diff` | `diff`: changed files in one list, in one column or side by side. Files fold, and their lines load when they come into view. Unchanged lines between the changes load on a press, a file can start folded with the reason, and the header of a file goes from change to change. Use `revealLine` on the element or React ref to follow a loaded line. |
| `@remixxx/ui/code-editor` | `codeEditor`: a text file with line numbers, to edit, with the undo, selection and input methods of the system. Colours come from the host. |
| `@remixxx/ui/code-view` | `codeView`: a text file with line numbers, to read and copy. The host's `highlight` colours it. Use `revealLine` to show a line and `onManualScroll` to pause following. |
| `@remixxx/ui/terminal` | `terminal`: the surface of a process, with colors, full-screen programs, a bounded number of kept lines and a written way out for the keyboard. The host runs the process. |
| `@remixxx/ui/resource-card` | `resourceCard`: one result to open, such as a file, a site or a page of the browser, with buttons at its end. |
| `@remixxx/ui/markdown-view` | `markdownView`: a Markdown file as a page to read, with a button that copies its source. `look: 'chat'` sets it like an answer in a chat. |
| `@remixxx/ui/held-key` | A key held down is one press: Enter and Space act only on the element they began on. The window that loads the library has this already. `guardHeldKeys(window)` brings it to another one, such as a popup. `focusOnOpen(trigger, panel, find)` opens a popover from its button with the focus inside in the same step, so that a quick key after it is not lost. |
| `@remixxx/ui/rest` | Rest: while the page is hidden the root element has `data-ui-rest` and `ui.css` pauses every animation of the library. The window that loads the library has this already. `restAfter(render, rest)` lets decoration move only for a while after an arrival, as the dashes of `routeFlow` do. See Rest below. |
| `@remixxx/ui/welcome-mark` | `remixxxMark`: the Remixxx mark for a dark ground as the address of a picture, cut to its drawing, for `brand: { name, mark: remixxxMark, form: 'mark' }` of `welcomeLayout`. |
| `@remixxx/ui/dialog` | `dialog`: a dialog or a drawer with a description, a footer and a busy state. |
| `@remixxx/ui/confirm` | `confirm`: asks before an action and resolves to true or false. A typed phrase can guard it. |
| `@remixxx/ui/form-field` | `formField`: an input, or your own control, with its label, hint and error. `result` is what a check gave: a line with a mark (passed, failed, working) in the place of the hint, read with the control. `settingsRow` has the same `result`. |
| `@remixxx/ui/viewer` | `viewer`: one picture, a drawing or a wide table on a strong dim, with round controls and zoom. `actions` takes round icon buttons and buttons with words. Styles in `viewer.css`, after `dialog.css`. |
| `@remixxx/ui/sort-list` | `sortList`: rows that are switched on and off and moved to another place, with the pointer or the keyboard. `look: 'tiles'` shows them as the tiles of a new tab; give that list to `show()` of `tabLauncher` to customize its page in place. |
| `@remixxx/ui/card-grid` | `cardGrid`: pictures with a name to choose from, such as templates or models. `look: 'frame'` puts a border around each card and a sentence under its name. |
| `@remixxx/ui/toast` | `toast` and `toaster`: messages that update by ID, stack up to a limit and stay above dialogs. |
| `@remixxx/ui/tooltip` | `tooltip`: a description on hover and keyboard focus, with an optional shortcut. |
| `@remixxx/ui/menu` | `menu`: a menu on a button or at the pointer, with groups, check marks, shortcuts, switches, a stepper, states, typed actions, submenus and a search field, also in a submenu. `foot` holds items that stay in view at the end while the others scroll, as 'Open a folder…' under a long list: they are the last items for the keys and a search never hides them. `title` on an item is the whole of a label that may be cut, as the path of a folder. `indent` on an item without a glyph leaves its room, so its label stands under the others. `layout: 'bar'` puts the items in one line on a capsule, each with its `char` (a character such as an emoji) or glyph, as the reactions to a message; `rows: 'large'` gives rows of 36. `align: 'center'` puts it on the middle of its button. `search.line: false` leaves out the line under the search field, and `'flush'` also the space. `pin` puts a pin with its own name and state at the end of an item. `preview` shows a sample of type in its colours before an item, `hintSize` sets the size of the descriptions (`'large'` gives such items roomy rows of 54, for a menu with a few places to choose from), and `labels: 'medium'` makes the labels one weight heavier, `keys: 'capsule'` puts the shortcuts on a capsule. `marks: 'chosen'` keeps room for a check mark only where one is shown, so a short menu is no wider than its rows. `ground: 'solid'` lets nothing of the page show through. |
| `@remixxx/ui/status-block` | `statusBlock`: what happened, what is still fine and what comes next, with actions, progress and a log. With `strip` it is one line above or below a pane, with its buttons at the end. |
| `@remixxx/ui/progress` | `progress`: a bar with amounts, time left and Stop. |
| `@remixxx/ui/log-block` | `logBlock`: one closed line that opens to a log. Long logs build only the rows in view. |
| `@remixxx/ui/log-list` | `logList`: a page of log lines with time, level (`fault`, `error`, `warn`, `notice`, `info`) and part, live or paused, with a count of new lines. `errors` puts the errors in front: a block above the lines that stays in view, each error with its part, its count and one button. |
| `@remixxx/ui/preview` | `previewFrame`, `pin` and `anchorCard`: a running page scaled to the room it has, with its scale said and its exact place reported for a native view; round numbered pins in three looks; a small card that stays beside a point and inside its container. |
| `@remixxx/ui/command-line` | `commandLine`: one short line in the code font with a Copy button that says 'Copied', for a command or a value a person takes elsewhere. `onCopy` copies through the host. |
| `@remixxx/ui/status-strip` | `statusStrip`: one line at the lower edge of a window with the state of its parts: a dot in the colour of the state, the name, an optional bar and a few words. Each part is a button that opens the page behind it. Too narrow for all of them, whole parts give way in a set order, first their words and then the parts: no word is cut. `keep` of a part says how long it stays. |
| `@remixxx/ui/search-button` | `searchButton`: the look of a search field in the bar of a window, with its words and its key. A press opens the search of the host, such as `spotlight`. `compact` is the sign alone. |
| `@remixxx/ui/machine-footer` | `machineFooter`: this Mac at the foot of a sidebar. A row with its state and name opens its meters, and a slider in green, yellow and red sets how much of the Mac is shared. Nothing is saved until the release. |
| `@remixxx/ui/metric-tiles` | `metricTiles`: a few figures of a page as tiles, one of them chosen for the graph or table under them. Each tile is a button with a coloured dot, its name, the figure and a quiet note. |
| `@remixxx/ui/insight-card` | `insightCard`: one finding of a page on a dark picture card: a cyan line, the headline, a line of detail and a single white button. Navy in the light and the dark theme. |
| `@remixxx/ui/route-flow` | `routeFlow`: where the work of one source goes: a source box, a curve to each route as wide as its share, and a row per route with its amount and what comes out. Each row is a button. The dashes stand still; they run only with `active`, for a few seconds after each `pulse`. |
| `@remixxx/ui/notice-strip` | `noticeStrip`: one line under the bar of a window for what needs a look: small buttons with a sign in the colour of their tone. With no parts it is hidden and takes no room. |
| `@remixxx/ui/welcome` | `welcomeLayout`: `welcomeLayout`, `checkList`, `choiceCards` and `welcomeActions`: the first screen of an app in two zones, a list of checks with commands to copy, cards to choose one of as radio buttons, and the main action of a step with its error and a second action. `back: { label, onPress, disabled }` puts the way to the step before above the heading; disabled, it keeps its place. The rose accent is of this screen alone; white words stand on its deeper fill (`--ui-welcome-fill`, 4.8 to 1). |
| `@remixxx/ui/action-card` | `actionCard`: a small card tied to the button that opened it: a title, a message, then rows to press with their signs, or the steps of what runs with a bar, the time and Stop. A press outside and Escape close it, and the focus goes back to the button. |
| `@remixxx/ui/share-slider` | `shareSlider`: how much of this Mac other Macs may use: the level in large digits with the name of its zone, a track of three zones with a tick at the recommended level and a button that takes it, and a line that says what happens to the value. `onChange` while it moves, `onCommit` at the release. |
| `@remixxx/ui/resource-cards` | `resourceCards`: what a Mac has and what it leaves to others: a card for each resource with a bar of the part in use, the part for other Macs and the limit as a mark, a legend, and the jobs that fit, each with a mark that is also said in words. |
| `@remixxx/ui/annotation` | `annotationBar`: `annotationBar`, `annotationEditor`, `annotationInspector`, `annotationGrip`, `annotationButton` and `annotationReview`: the floating controls for marking a page shown beside them. A bar for the session (select, hide, compare, undo, delete all, Send, Close), an editor for the note of one element with dictation, an inspector of six style values, a grip that moves a control by keys or by dragging, and a round button with a sign. The host owns every value and every effect. |
| `@remixxx/ui/capacity-cards` | `capacityCards`: what each of several things holds and how much is in use. One bar shows the share of each in the whole; each has a card with its name, its reading, its own bar, a few facts and an `alert`; `onOpen` makes the cards buttons. Nothing moves. Styles: `capacity-cards.css`. |
| `@remixxx/ui/list-detail` | [`listDetail`](list-detail.d.ts): a list that narrows to 320 beside the detail of its chosen row, with no overlap. Under 900 wide the detail takes the whole place with Back. Escape closes and the list is where it was; the arrows report a step. Load `list-detail.css` after `ui.css`. |
| `@remixxx/ui/provider-row` | [`providerRow`, `providerList`](provider-row.d.ts): an agent or a provider in one row. Icon from the host, name with a small tag, one more line cut at the end, state with a dot, one action of the same width in every row, and a menu. Work under way stands where the state was, with one percentage. Load `provider-row.css` after `ui.css`. |
| `@remixxx/ui/tile-canvas` | [`tileCanvas`](tile-canvas.d.ts) draws a searchable grid with a parallel keyboard list. Load `tile-canvas.css` after `ui.css` in a sized host. |
| `@remixxx/ui/routing-canvas` | [`routingCanvas`](routing-canvas.d.ts) displays routing settings and host trials. Load `routing-canvas.css` after `ui.css`. |
| `@remixxx/ui/cluster-canvas` | [`clusterCanvas`](cluster-canvas.d.ts) displays a graph or its accessible list. Load `cluster-canvas.css` separately after `ui.css`. Give the parent a height. |
| `@remixxx/ui/link-lines` | `linkLines`: columns of things of the host, each marked with `data-node`, and lines between the pairs named in `edges`; `active` makes a line heavier and coloured, `dashed` marks a way that is only possible. The lines are measured after a render and on a change of size and stand still. `linkPath` gives the curve alone. Styles: `link-lines.css`. |
| `@remixxx/ui/machine-panel` | `machinePanel`: what the app does and this Mac, as in the panel under the icon of the menu bar. A card with a strip in its tone and one button, meter lines with the part of the app solid and other apps lighter, a legend and lines of plain words. The bar takes its height and shares from `--rx-meter-size`, `--rx-meter-other` and `--rx-meter-track`. Nothing moves. Styles: `machine-panel.css`. |
| `@remixxx/ui/zoom` | `zoomState`: the size of the whole interface in steps from 80 to 150, with Command and +, - and 0, applied by the page or by the host of an app, once. `zoomControl`: a minus, the size and a plus. `zoomSteps`, `zoomStep`, `zoomNext`. Styles: `zoom.css`. |
| `@remixxx/ui/size-steps` | `sizeSteps`: a few sizes of one thing as bars that grow, one chosen, as a radio group with arrow keys. Styles: `size-steps.css`. |
| `@remixxx/ui/pick-list` | `pickList`: rows to tick in a frame that scrolls, each with its words, small lines, rows of what goes with it and, where it has one, a small picture that `onPicture` asks for when its place comes into view, twenty at most at a time. A tick can be locked with its reason. The host owns the ticks and the pictures. |
| `@remixxx/ui/code-check` | `codeCheck`: a few large characters to compare with those on another device, selected as one word and spoken one by one, with a slot for the two answers. |
| `@remixxx/ui/check-combinations` | The rules of combination for choosers, in one place. `checkCombinations(root)` reads a drawn page and names what breaks a rule; `warnCombinations()` does it in development after each change; `checkCss(text)` reads a host style sheet. The command `check-combinations src` (or `node node_modules/@remixxx/ui/check-combinations-cli.js src`) fails a build where a style sheet gives a chooser a radius or a line by hand. See [Rules](../rules.html). |
| `@remixxx/ui/segment-bar` | `segmentBar`: one choice among icons, or among words with a sign and a count. Each segment speaks its value. `fill: true` makes equal parts in a filled track, `pill: true` a floating pill of icons for the tools of a surface. |
| `@remixxx/ui/shade-picker` | `shadePicker`: any colour from an area and a hue bar, each a slider for keys, pointer and touch. It stands in a popover of the host. |
| `@remixxx/ui/symbol-picker` | `symbolPicker`: the mark of a thing, such as a project: a kind (emoji or icons), a search field, a row of colours and a grid of symbols. It stands in a popover of the host. |
| `@remixxx/ui/agent-field` | `agentComposer`, `sourceButton`, `factsLine`, `usageRing`, `usagePanel`, `meterRow`, `factRow` and `attachmentChip`. Load `agent-field.css` after `ui.css`. |
| `@remixxx/ui/react-agent-field` | The React 19 forms with the same props, including `AgentComposer`, `SourceButton` and `FactsLine`. |
| `@remixxx/ui/prompt-chips` | `promptChips`: what goes with the next message, as chips in the message field. Each chip has a body to press and its own cross. Give the row to `composer` or `promptBox` as `chips`. |
| `@remixxx/ui/list-foot` | `listFoot`: how much of a list is shown, and the button for more. |
| `@remixxx/ui/date-range` | `dateRange`: a button that shows the chosen period, with the host's presets, a calendar for the first and last day, limits that say why, Cancel and Apply. |
| `@remixxx/ui/time-picker` | `timePicker`: a field that takes a typed time, with an arrow for the list of times. The clock of 12 or 24 hours and the writing follow the language; the value is always `HH:MM`. |
| `@remixxx/ui/column-list` | `columnList` and `virtualColumnList`: rows with columns that hold links and buttons. A row opens a page or folds open, boxes choose several, heads sort. The second one draws only the rows in view. `look` picks one of four looks (`columnListLooks`): `plain` (the default), `framed`, `framed-strong`, `framed-header`. A look is a set of settings that can also be given one by one: `framed`, `headFill`, `headStrong`, `nameStrong`, `density` and `meta` with `metaColumn`. |
| `@remixxx/ui/review` | `reviewDesk`: waiting items as a list with the current one beside it, or as cards, with their decisions, a text where a decision asks for one, marks for several at once, filters and Undo. Plain items; the host decides and says what is left. |
| `@remixxx/ui/progress-button` | `progressButton`: a small button that shows how far a job is. |
| `@remixxx/ui/profile-head` | `profileHead`: the picture and the name of the other party as one button, over a conversation (`thread` takes it as `head`) or, with `size: 'large'`, over a profile. The picture is the host's own. |
| `@remixxx/ui/slider` | `slider`: one number on a track, as a native range input, with its value in words after it. `look: 'steps'` is the wide track with a dot per step, for a few levels. |
| `@remixxx/ui/range-slider` | `rangeSlider`: a lowest and a highest number on one track. Each thumb has its name, its keys and its value in a form. |
| `@remixxx/ui/avatar` | `avatar`: a picture, an `icon`, or initials on a disc whose colour comes from a key, in any size. The `avatar(initials, size, fill)` of `@remixxx/ui` stays. |
| `@remixxx/ui/mark` | `mark` draws the Remixxx symbol at rest, on arrival, during work or on completion. |
| `@remixxx/ui/brand-mark` | `brandMark` fits a logo inside a 42 px square. Pass `src` and a `fallback` icon. Use `label` when the mark stands alone. |
| `@remixxx/ui/file-drop` | `fileDrop`: a place that takes files by a drop, a paste or its button and hands them to the host. It never shows what it received and says in words why a file is refused. The `fileDrop` of `@remixxx/ui/components` lists the chosen files. |
| `@remixxx/ui/step-list` | `stepList`: steps with a mark, a color and a spoken word for their state. |
| `@remixxx/ui/action-bar` | `actionBar`: the buttons at the lower edge of a page, with the reason why the main one is locked. |
| `@remixxx/ui/spinner` | `spinner`: a busy mark with a name that is always spoken. |
| `@remixxx/ui/fact-list` | `factList`: rows of a label, a value and an optional action. `columns` sets the width of the labels, so that they stand beside their values in a narrow card too. |
| `@remixxx/ui/search-picker` | `searchPicker`: a field that filters, the rows found and commands under them, for a pop-up that chooses among thousands. `look: 'menu'` draws it as a menu with a search field. |
| `@remixxx/ui/page` | `page`, `pageSection` and `itemList`: one page of an app with its title, tools and tabs, a part of it with a small heading, and the things of the page one per row, as files, as a table that turns into two lines when narrow, as an outline that opens, or as a feed (`kind: 'feed'`): what happened, with a picture, a name and two lines each, in a narrow pane. `pictures: 'square'` draws square pictures, and rows that load keep the room of the buttons of a row (`hasActions`). `page({ headRoom: true })` puts the title 23 lower and the tabs further under it. |
| `@remixxx/ui/settings` | `settingsPage`, `settingsHeader`, `settingsSection`, `settingsRow`, `settingsText`, `settingsTable`, `settingsSplit`, `settingsIntro`, `settingsUsage`, `settingsGroup` and `settingsOutput`: a page of settings with slots for buttons, tabs, a bar that stays in view, icons and warnings, a framed table, rows beside a picture, a text with its button beside a picture, a bar that shows what takes how much or how much of a limit is left, rows that open under a heading and the answer of a command. `settingsRow` takes `controlBelow` for a second control under the first, each with a spoken name, `result` for what a check gave, `state` for a dot before the description with a word for screen readers, and `wide` for a long description. `settingsSection` takes `rows: 'apart'` for rows without rules and `small` for a heading that belongs to the part above, `settingsUsage` takes `details` for a list of amounts that opens. `settingsText` with `tone: 'loading'` stands in a section while its rows are fetched. |
| `@remixxx/ui/directory` | `directoryPage`, `directoryHead`, `directorySection`, `directoryList` and `directoryPrompts`: a page of things to browse and open, such as plugins or templates, and the page of one entry. |
| `@remixxx/ui/labels` | `setLabels`, `labels`, `setLocale` and `locale`: the built-in words of the library and its language tag. |
| `@remixxx/ui/composed` | `composed` and `composing`: a field that reports what is typed says nothing while a text is composed (Chinese, Japanese, Korean, a letter with its accent) and reports its end once. Search, the field of a menu, `searchPicker` and `combobox` use it. |
| `@remixxx/ui/paged` | `pagedRows`: rows that come in pieces of a hundred, in an array as long as the whole, for `virtualColumnList` and `virtualList`. |
| `@remixxx/ui/many` | `limits` and `many`: the number of rows above which a part that draws every row warns on a development page. |
| `@remixxx/ui/chart-samples` | `thin`, `runs` and `distribution`: a long line reduced to the points of its width, and the runs of a series with gaps. |
| `@remixxx/ui/react-shell` | The React forms `VirtualList`, `ColumnList`, `VirtualColumnList`, `Wizard`, `PaneGroup`, `TabStrip`, `Menu`, `Thread`, `Tree`, `Diff`, `CodeView`, `CodeEditor`, `Terminal`, `MarkdownView`, `ResourceCard`, `NavEmpty`, `NavMore`, `ProgressButton`, `DuoIcon`, `ProfileHead`, `Avatar`, `Mark`, `BrandMark`, `SymbolPicker`, `PreviewFrame`, `Pin`, `AnchorCard`, `SegmentBar`, `ShadePicker` and `PromptChips`. |
| `@remixxx/ui/react-dialogs` | The React forms `Dialog`, `ConfirmDialog`, `FormField`, `Viewer`, `SortList`, `CardGrid`, `DateRange`, `TimePicker`, `Slider`, `RangeSlider`, `FileDrop`, `Toaster` and `Tooltip`, and the same `toast`. |
| `@remixxx/ui/react-status` | The React forms `MetricTiles`, `InsightCard`, `RouteFlow`, `NoticeStrip`, `WelcomeLayout`, `CheckList`, `ChoiceCards`, `WelcomeActions`, `ActionCard`, `ShareSlider`, `ResourceCards`, `AnnotationBar`, `AnnotationButton`, `AnnotationEditor`, `AnnotationGrip`, `AnnotationInspector`, `PickList`, `CapacityCards`, `LinkLines`, `MachinePanel`, `SizeSteps`, `StatusBlock`, `Progress`, `LogBlock`, `StepList`, `ActionBar`, `Spinner`, `FactList`, `CodeCheck`, `CommandLine`, `StatusStrip`, `SearchButton` and `MachineFooter`. |
| `@remixxx/ui/react-settings` | The React forms `SettingsPage`, `SettingsHeader`, `SettingsSection`, `SettingsRow`, `SettingsText`, `SettingsTable`, `SettingsSplit`, `SettingsIntro`, `SettingsUsage`, `SettingsGroup` and `SettingsOutput`, and `Page`, `PageSection` and `ItemList`. |
| `@remixxx/ui/react-directory` | The React forms `DirectoryPage`, `DirectoryHead`, `DirectorySection`, `DirectoryList` and `DirectoryPrompts`. |
| `@remixxx/ui/react-review` | The React form `ReviewDesk`. |
| `@remixxx/ui/duo-icon` | `duoIcon`: the signs whose second colour is their meaning: `diffTile` (a red bar over a green one), `panelLeftDot` (the sidebar with a dot) and `eraserDot` (an eraser with a dot). Styles in `duo-icon.css`. |
| `@remixxx/ui/icons-more` | 27 more signs, such as `thumbs`, `atPlugin`, `notebook`, `reply` and `clipboard`. The main entry and the React entry load them. Import this entry once, for its effect, where you pass one of these names to a part of another entry, such as `@remixxx/ui/menu`. |
| `@remixxx/ui/core` | `dom`, `react` and `h`: one component definition gives the DOM factory and the React component. |
| `@remixxx/ui/tab-panel` | `panelId`: the element ID of the content of a tab. It has no declarations yet. |

Styles:

| Entry | What it holds |
|---|---|
| `@remixxx/ui/ui.css` | The styles of the main entry, the components entry, the React entry and the toasts. It imports `tokens.css`. |
| `@remixxx/ui/stat-layout.css` | Responsive statistics for DOM and React. Already included in `ui.css`. |
| `@remixxx/ui/tokens.css` | The tokens: colors, type, sizes, radii and motion. |
| `@remixxx/ui/remixxx.css` | The Remixxx review stylesheet, for review pages only. |
| `@remixxx/ui/dialog.css` | Dialog, drawer and confirmation. |
| `@remixxx/ui/timeline.css` | Timeline styles for both DOM and React, loaded after `ui.css`. |
| `@remixxx/ui/form-field.css`, `viewer.css`, `sort-list.css`, `card-grid.css`, `page.css`, `tooltip.css`, `menu.css`, `wizard.css`, `pane-group.css`, `tab-strip.css`, `virtual-list.css`, `thread.css`, `diff-lines.css`, `tree.css`, `diff.css`, `code-view.css`, `code-editor.css`, `terminal.css`, `markdown.css`, `markdown-view.css`, `resource-card.css`, `status-block.css`, `duo-icon.css`, `slider.css`, `range-slider.css`, `avatar.css`, `mark.css`, `brand-mark.css`, `file-drop.css`, `progress.css`, `log-block.css`, `log-list.css`, `code-check.css`, `annotation.css`, `pick-list.css`, `resource-cards.css`, `share-slider.css`, `action-card.css`, `welcome.css`, `notice-strip.css`, `route-flow.css`, `insight-card.css`, `metric-tiles.css`, `command-line.css`, `status-strip.css`, `search-button.css`, `machine-footer.css`, `preview.css`, `segment-bar.css`, `shade-picker.css`, `symbol-picker.css`, `prompt-chips.css`, `date-range.css`, `time-picker.css`, `list-foot.css`, `step-list.css`, `action-bar.css`, `spinner.css`, `fact-list.css`, `column-list.css`, `review.css`, `search-picker.css`, `settings.css`, `directory.css` | One file for each of these entries. |
| `@remixxx/ui/toast.css` | The toasts. `ui.css` already imports it. |
| `@remixxx/ui/releases.js` | The release notes as data: `releases`, newest first. |
| `@remixxx/ui/package.json` | The version and build of the installed package. |

`ui.css` does not import the styles of these entries and of the dialog. Import the file of each entry you use, after `ui.css`.

Entries with declarations only:

| Entry | Contract for |
|---|---|
| `@remixxx/ui/shell-types` | The types that several entries share, such as `TaskState`. |

It holds types and no code: importing a value from it fails when the app is built. The `menu` of `@remixxx/ui/menu` and the older `menu` of `@remixxx/ui` both work: the older one keeps its form.

The [explorer](https://ui.remi.xxx/) shows each new entry with a live example, its code and the React form.

## New entries in short

A new DOM factory takes one options object and returns the element with `update(changed)`, `signal` and `dispose()`. `update` changes the element in place. The React form takes the same options as props.

```js
import '@remixxx/ui/ui.css'
import '@remixxx/ui/dialog.css'
import { button } from '@remixxx/ui'
import { confirm } from '@remixxx/ui/confirm'
import { toast, toaster } from '@remixxx/ui/toast'

const root = document.querySelector('.rx2')
root.append(toaster({ max: 3, queue: 20 }))
root.append(button('Delete the notes', {
  tone: 'danger',
  async onPress() {
    const confirmed = await confirm({ title: 'Delete the sample notes?', action: 'Delete', danger: true, typed: 'delete' })
    if (confirmed) toast({ tone: 'success', title: 'Notes deleted' })
  },
}))
```

- Mount one toaster for the document. A second DOM `toaster()` throws.
- A confirmation opens with Cancel in focus, so a second Enter does not confirm. An element with `autofocus` in `content` and the phrase field keep the focus they ask for. For a harmless question `focus: 'action'` gives it to the action.
- A typed phrase must match exactly, upper and lower case included. The older `typedConfirmation` ignores case.
- The tooltip gives the description of a control that already has its own name. Remove a `title` from the target, as `iconButton` sets one.
- Call `setLabels` before the first component is made to translate Close, Cancel and the other built-in words.
- The virtual list, the virtual column list, the pane group and the wizard take their size from their container.
- The wizard, column list, fact list, log list, item list, page, directory, site preview, settings page, data table and a window with `data-window-controls` take the width there is, also in a flex row or a centred container. A width you set wins. Write `inline-size: auto` on one with `flex: auto` beside something that may shrink, and in Safari 17 on one placed between `left` and `right`.

## Full screen on both canvases

Try [Cluster](../cluster-canvas.html#two) or [Routing](../routing-canvas.html#start) in the gallery. Pan and zoom, open details, then use the four corners beside Help. **Fit** (`0`) frames the graph in its current space. **Full screen** (`F` outside fields) fills the app window and fits the graph once. The list stays a list. Escape closes a menu or panel first. Press Escape again, press F or use **Exit full screen** to return to the previous pan, zoom, list position and focus.

Both controls use the browser’s manual Popover API on the original stage. Its parent, selection, drafts and moved cards stay in place. Other page content is inert until exit. In a desktop window the first group clears `--ui-window-controls` and the empty top strip carries `data-tauri-drag-region`. No browser full screen permission is needed.

Supply `labels.fullScreen` and `labels.exitFullScreen` or set the same keys with `setLabels`. Use `labels.keys` for translated instructions. The optional `onFullScreen(active)` receives `true` on entry and `false` on exit, including when the host sets `visible: false` or disposes an expanded canvas. The automatic fit and return leave `onLayout` alone.

## Routing canvas

Load `@remixxx/ui/ui.css` and then `@remixxx/ui/routing-canvas.css` in a sized `.rx2` host. See [the declarations](routing-canvas.d.ts) for every field. The explorer's Chat page includes DOM and React 19 examples. In a checkout, `site/ui/routing-canvas.html#fallback&dark` opens the interactive sample host.

```js
import { routingCanvas } from '@remixxx/ui/routing-canvas'

export function mountRouting(parent, host) {
  const canvas = routingCanvas({
    label: host.title, labels: host.labels, state: host.snapshot(),
    onChange(change) { host.request(change) },
    onLayout(layout) { host.saveLayout(layout) }
  })
  parent.append(canvas)
  const unsubscribe = host.subscribe(state => canvas.update({ state }))
  return () => { unsubscribe(); canvas.dispose(); canvas.remove() }
}
```

In React, use `react(definition, React)` with `definition` from the routing entry and `react` from `@remixxx/ui/core`. Pass the same options as props. Replace the state after each accepted edit, including draft text. The host validates every request, runs trials, supplies results, handles files, stores presets and owns undo and redo.

| Snapshot | Host contract |
| --- | --- |
| `cards` | Supply labels for all nine nodes. Provide summaries, facts, descriptions and inspector fields as needed. Override the built-in control and keyboard text with `labels`. |
| `kinds`, `difficulty`, `rules` | Rows use a stable id, label and destination id in `to` or null. Pass sorted percentage thresholds between adjacent difficulty rows. A kind can have a local-only `keep` flag and a separate fallback order. |
| `criteria`, `groups` | Order criteria in the array. Mark permanent criteria fixed. Each destination can show usage as a percent with a readable label and optional tone. Provide an explicit permission with a warning for **every** gated destination. Start each agent and cloud connection off until the person allows it on this device. |
| `presets`, `projects` | Give the displayed preset, changed flag, where it counts, default preset and project bindings. A null binding inherits the default. Supply preview changes, row ids to highlight and any permission warning. Optional `preview.routes` replaces the displayed `kinds`, `difficulty`, `rules`, `fallback`, `criteria` or `thresholds` arrays during preview only. Omitted arrays and all destination permissions come from the live state. Keep grants outside saved, imported and restored configurations. Apply changes on the next message. |
| `trial` | Supply a fresh id per run, status, score if known and ordered steps. Each step names its source line, attempts with destination, outcome and reason, and explicit winner or null. Supply the answer text even when no one can answer. Include each step’s exact `answer` in `status` for bold emphasis, together with the choice and skip reasons in display order. Marks annotate card and row ids, including `fallback/<destination>` and `none`. Each trace plays once when motion is enabled. Pass null to clear it. |

Use nonempty unique row ids, separate from the card names, command ids and reserved prefixes `line/`, `fallback/`, `preview/`. Keep destination ids unique in each fallback order. Supply a stable id for each field. A field can be a threshold, choice, toggle or phrase list. All data and labels are plain text.

`RoutingChange` distinguishes `set-line`, `move-criterion` (zero-based index), `toggle` with its target, `threshold`, `choice`, `phrases`, `rule` and `fallback`. A null fallback kind edits the common order. A null order restores inheritance. A permission toggle requests a grant or revocation. Assigning a line or using a preset never grants access. To confirm a line to a gated destination, return the proposed pair and button labels in `pendingLine` with `selected` set to `allowLine`. Only explicit acceptance emits `confirm-line`. Revalidate both ids and the current permission in the host before applying it. Closing the dialog discards the proposal. Preset requests include the action, id and applicable name or project. A null project on use sets the default. Draft, picture, project, What if toggles and try requests describe the trial inputs. The library never selects a winner or sends a message.

Tab visits controls. Enter opens details and Escape returns focus. Drag an output dot to a destination or activate the adjacent name. Drag grips or use Alt with Up and Down to reorder. On card headings the same modifier moves cards. Ground arrows pan, + and − zoom, 0 fits. Command or Control Z requests undo and adding Shift requests redo. Below 760 CSS pixels the trial and cards form one column. Pass `visible: false` when inactive. Omit `selected` for internal selection or return `onSelect` ids to control it.

For `sourceButton` and `agentComposer`, pass an Auto source and `autoPresets` with ordered `items`, a conversation `selected` id or null, optional inherited label and an `open` callback. The menu shows up to four presets with the conversation choice first. Search includes all preset labels and descriptions and all source labels. Choosing a preset emits `{ source, preset }` for this conversation. Supply `project: { preset, use }` for the separate project action, reached with Right on the checked row. Omit it without an open project. See [AutoPresets](agent-field.d.ts) for text overrides.

## Cluster canvas

Load the two canvas entries only on the page that uses them. Give the parent a height. Use a stable, unique id for each node, service, summary, satellite, chip and link. The host supplies the text, permitted actions, known endpoints and any plan.

```js
import '@remixxx/ui/ui.css'
import '@remixxx/ui/cluster-canvas.css'
import { clusterCanvas } from '@remixxx/ui/cluster-canvas'

let layout
const graph = clusterCanvas({
  label: 'Sample network',
  anchor: 'one',
  nodes: [
    { id: 'one', label: 'First', state: 'Ready', tone: 'ok',
      details: { actions: [{ id: 'inspect', label: 'Inspect' }] } },
    { id: 'two', label: 'Second', state: null },
  ],
  links: [{ id: 'path', from: 'one', to: 'two', label: 'Connection', kind: 'idle' }],
  onAction(action, part) { console.log(action, part) },
  onLayout(next) { layout = next },
})
document.querySelector('.rx2').append(graph)
```

Set `selected` and return changes through `onSelect` to control which details are open. Omit `selected` for built-in selection. Use `update` with new arrays for changed data, `plan: null` to remove a plan and `visible: false` for an inactive page. Call `dispose()` on removal.

The host can save the version 1 layout and pass it back through `layout`. Only moved nodes have coordinates. Fit preserves those positions and Arrange clears them. The list starts automatically below 600 CSS pixels and is available from the keyboard or Help at any width. A directed link stays still unless the host sets `moving` for a real transfer. Its single pass respects reduced motion.

## Agent field labels and sources

All field controls accept partial [AgentFieldLabels](agent-field.d.ts). For example, pass `labels: { send: 'Enviar', sourceValue: 'Origen {0}', thisMac: 'Local' }`. Values replace numbered slots as literal text. Omitted labels use English. Use `sendDisabledReason` to explain a host restriction.

Set a source’s `kind` to choose its behavior independently of its ID. Without it the four original IDs keep their behavior and other IDs denote agents. A source can supply `recovery` or `settings` as `{ label, run(sourceId) { … } }`, or null to hide the action. Omission preserves the legacy `onAction` callbacks.

Supply `glyph` on each agent, for example `hexagonDot` or `diamondDot`. Omit it for the general icon.

Pass the live `context: { used, size }` separately from `contexts: [{ id, name, tokens, note }]`. Use null for an automatic token count or an unknown reading. With two or more distinct options the field opens a menu. Arrow keys move between sizes, Enter selects and Escape returns focus. Set `default_context` and `context_choice` to option IDs. Handle `onChange({ context_choice })` and return the updated source. An option's optional note overrides its default or maximum hint. Use `context_note` for a footer such as “From the next conversation”. Only update the live reading when the host reports it.

## Statistics layout

Import `@remixxx/ui/ui.css` once. In an `rx2` container, use these classes on ordinary HTML elements in both DOM and React.
The optional individual stylesheet `@remixxx/ui/stat-layout.css` contains just these layout rules for hosts that already supply the kit base and tile styles.

| Class | Structure |
| --- | --- |
| `mp-stack` | One column of sections, spaced by 1.25 times the standard padding. |
| `mp-section` | A direct `header` with an `h2` and an optional note, followed by the content. The note wraps when needed. |
| `mp-tiles` | Direct children from `statTile` in `@remixxx/ui` or `StatTile` in `@remixxx/ui/react`. Columns fit automatically with a minimum of 132 px, or the whole width if narrower. |

The [Monitoring example](https://ui.remi.xxx/#monitoring) groups four figures for Model → Engine → Macs and eight for a selected Mac.
The host supplies the labels, values, permissions and time window. Keep zero distinct from an unavailable reading.
When access ends, remove the data. A layout never fetches or retains readings.

## Timeline

Import `@remixxx/ui/ui.css` once and `@remixxx/ui/timeline.css` with the chart. Use `timeline(options)` from `@remixxx/ui/timeline` or `Timeline` from `@remixxx/ui/react`. Both render the same named figure. Its ordered list exposes the start, label, category and duration as text. A point reads as an event. The figure adds no tab stops or keyboard shortcuts.

```tsx
import '@remixxx/ui/ui.css'
import '@remixxx/ui/timeline.css'
import { Timeline } from '@remixxx/ui/react'

export function Example() {
  return <div className="rx2">
    <Timeline label="Timeline" empty="No events" domain={[0, 6]} scale="0 → 6 s"
      formatTime={value => '+' + value + ' s'} formatDuration={value => value + ' s'}
      legend={{ phase: 'Phase', accent: 'Model', event: 'Event' }}
      rows={[
        { label: 'Read context', start: 3, end: 6 },
        { label: 'Run model', start: 4.5, end: 6, tone: 'accent' },
        { label: 'First token', start: 6, end: 6 },
      ]} />
  </div>
}
```

Use one unit for the domain and every row. Pass finite numbers with `min < max`, a finite span, and `min ≤ start ≤ end ≤ max`. Equal endpoints mark a known instant. Supply both endpoints explicitly. Keep records with unknown timing in the host table. Give the chart an empty array when no timed records are available. Only an empty array can omit the domain.

`label` names the figure. `scale` defaults to the formatted endpoints. `formatTime` receives the start coordinate and `formatDuration` receives only positive lengths. Both default to string conversion. Supply localized, nonempty strings, including `empty` and the optional `legend`. The default names are Phase, Highlight and Event. The legend shows only categories in use. Intervals default to `phase` and can use `tone: 'accent'`. Events use their own marker.

Rows stay in the order supplied. Replace the rows array on changes. In the DOM call `figure.update({ rows, domain })` and `figure.dispose()` on removal. React exports `TimelineProps` and `TimelineRow`. The [Monitoring example](https://ui.remi.xxx/#monitoring) uses synthetic data and lets you switch between adaptive, 540 px and 340 px widths.

## Mark

[Try the states and sizes](https://ui.remi.xxx/mark.html). Load `ui.css` and `mark.css` once. Use `mark({ size, state, label })` or `<Mark size={24} state="working" label="Saving" />` from `@remixxx/ui/react-shell`. Omit the label beside visible text. The mark takes no focus and has no keyboard actions.

```js
import '@remixxx/ui/ui.css'
import '@remixxx/ui/mark.css'
import { mark } from '@remixxx/ui/mark'

const symbol = mark({ size: 24, state: 'working', label: 'Saving' })
document.querySelector('.rx2').append(symbol)
// When the host finishes saving
symbol.update({ state: 'done', label: 'Saved' })
// Call symbol.dispose() before removing it.
```

`rest` is the default and runs nothing: it is the filled outline of the Dock icon with the dot. The arms are as thick as the dot is wide (`shape`: stroke 22, dot radius 11 in a box of 128). `working` lets the dot go, makes the arms thin and fans the three x out into twelve rays within 200 ms, as in the spinner of macOS; a waiting mark, which comes from nothing, is thin lines at work at once. Then nothing turns. Each x is lit in its turn and fades, so a light walks clockwise around the rays, once in 620 ms. From 32 px on this is one endless fade on the compositor. Below 32 px one clock for all marks moves the light in three steps a turn and no animation runs between two steps, which keeps a mark beside a long answer cheap. Leaving `working` gathers the rays clockwise from where they are, also in the middle of an opening, thickens them in the same movement into the one x and lands the dot, in 400 ms in all. `intro` opens, lets the light go around once and closes. A mark mounted in `done` starts open and joins once. Updating the label or size preserves the motion. Hidden pages and marks out of sight pause. Reduced motion changes the pose with a fade of the whole mark.

The default size is 32 CSS pixels. Every size has the same shape. The dot uses `--ui-mark-red`. Set `className` to `ui-mark-template` for one colour inherited from the surrounding text.

At rest the mark runs no animation and no timer. `spinner`, and every part of the library that waits, draws this mark at work in the colour of the words around it, so there is one waiting mark. A `spinner` with `state: 'done'` gathers into the x and stays. Without script the waiting mark is the still x.

A waiting mark that was seen never leaves before the icon is formed: when a part swaps it for a result, the closing plays (400 ms), the icon stands for `timing.hold` (120 ms), and then it leaves. Content that the view put in its place is seen and answers clicks in the same frame: the mark forms the icon over it, out of the flow where it stood (`data-leaving="over"`), takes no click and no focus, moves nothing when it goes, and with reduced motion is gone at once. Only an empty sign that takes the very place of the mark, such as the tick in a button, waits behind it (`data-behind-mark`) and appears with a fade of `timing.fade` (120 ms); words beside the mark change at once. A mark that replaces a seen one in the same part and the same turn goes on at once, with no second delay and no gap. Work shorter than `timing.delay` (300 ms) shows no mark. A failure, a cancel and a stop show no icon: mark the slot with `data-mark-end="none"` or a failed `data-state`. `finished(el)` and `settle(el, 'done')` give a promise for the moment the icon stands; `finish(el, completed)` is for a host that removes a mark by hand.

The app icon is one drawing in three palettes: `appIcon('remixxx' | 'model' | 'studio')` returns `{ name, svg }`, the file of that name in `assets/mark` (Remixxx on white, Model on ink, Studio on rose). `assets/mark/make-icons.sh <folder> <palette>` makes the icon files of one app.

The earlier calligraphic x is kept as a creative alternative, never the app icon or the spinner unless you choose it: `mark({ art: 'calligraphic', tone: 'ink' | 'ivory' | 'rose' | 'mono' | 'current', shape: 'rounded' | 'square' | 'circle' | 'maskable' | 'none' })` draws it from one path and it does not move. `calligraphic({ tone, shape, small })` gives the text of the SVG file. [See every tone and shape](https://ui.remi.xxx/mark-alternative.html).

## Moving a tab

Use `tabStrip` from `@remixxx/ui/tab-strip` or `TabStrip` from `@remixxx/ui/react-shell` with `@remixxx/ui/tab-strip.css`. Keep the selected ID, tab order, draft and read state in the host. A press on a draggable tab waits for release. A click on an inactive tab calls `onSelect(id)` once. A drag leaves selection unchanged. Escape, pointer cancellation and release outside all targets leave the tabs untouched.

Reorder only in `onReorder(id, index)`. Insert at that index after removing the moved tab. The bottom edge of the tab row is available for a pane drop. With `dragKind`, a matching destination can accept the item and handle `onDrop`. The strip consumes the trailing click. Option and an arrow move the focused tab one place. Enter or Space activates it.

In the [workspace example](https://ui.remi.xxx/#workspace-kit), type in Notes, drag an unread tab and press Escape. The draft and the unread mark remain. Click the unread tab to open it.

## Four panels and following a diff

[Try Four panels and Diff](https://ui.remi.xxx/#workspace-kit) or [try BrandMark](https://ui.remi.xxx/#icons).
Import `paneReflow` from `@remixxx/ui/pane-group` or `@remixxx/ui/react-shell`.
Call `paneReflow(saved, { width, compactBelow: 700, compactPane: 'all', wideAt: 1200 })` with the available width.
Pass the resulting `layout` to the pane group. In compact mode put all tabs in the named pane.
Keep the tab order and selection in the host and let the group own `renderPanel` so moving a tab keeps its content.
At the wide breakpoint a two-by-two layout shows the first pane at full height beside the other three.
Omit `wideAt` for custom layouts. Save `view.restore(next)` only from a user resize on that view.
Changing the width alone never saves a layout.

After updating a diff, call `element.revealLine(fileId, line)` with a one-based new-file line.
A manual scroll or change jump pauses following. Pass `{ resume: true }` only when the reader chooses to follow again.
A missing, hidden or folded line returns false without starting a load. This method never moves focus.

For a single file, call `codeView(...).revealLine(line)` or use the React `CodeView` ref.
The number includes `firstLine`. A valid call marks the line and centres it without moving focus.
Pass `onManualScroll` to pause automatic reveals when the reader moves vertically, including by dragging
the scrollbar. The callback takes no arguments and can run repeatedly during a drag. An internal reveal,
reflow, text update or document reset leaves the host's following state alone. A direct write to the
inner list's scroll position looks like manual navigation, so use the public method for jumps.

```js
import { codeView } from '@remixxx/ui/code-view'

let following = true
const reader = codeView({
  label: 'notes.txt', text: 'First line\nSecond line',
  onManualScroll() { following = false },
})
function showChange(text, line) {
  reader.update({ text })
  // DOM updates commit in a microtask. Let the new lines arrive before revealing one.
  queueMicrotask(() => { if (following) reader.revealLine(line) })
}
function resume(line) {
  following = reader.revealLine(line)
}
```

### Code that is being written

A document that arrives piece by piece is not sent whole each time. Give the text once and add the pieces to the end:

```js
import { codeView } from '@remixxx/ui/code-view'

const view = codeView({ label: 'page.js', documentId: 'page.js', text: '', language: 'js', follow: 'end', onManualScroll: pause })
// For each piece the host hears of, as often as it comes:
view.append(piece)
```

`append` grows the last line and adds the new ones; no line above is split, coloured or drawn again, and the colours go on from the end of the line before. Several calls in one task are one change, and `append('')` does nothing. With `follow: 'end'` the last line stays in view at the foot, without a mark, until the reader moves up; back at the end, or after `revealEnd()`, the view follows again. A whole `text` given later puts the document in that state.

## Sliders, avatars and files

```js
import '@remixxx/ui/ui.css'
import '@remixxx/ui/range-slider.css'
import '@remixxx/ui/avatar.css'
import '@remixxx/ui/file-drop.css'
import { slider } from '@remixxx/ui/slider'
import { rangeSlider } from '@remixxx/ui/range-slider'
import { avatar } from '@remixxx/ui/avatar'
import { fileDrop } from '@remixxx/ui/file-drop'

const delay = slider({ label: 'Delay', defaultValue: 2, min: 1, max: 10, name: 'delay', format: seconds => seconds + ' s', onChange: console.log })
const hours = rangeSlider({ label: 'Awake', labels: ['Earliest hour', 'Latest hour'], defaultValue: [8, 22], max: 24, name: ['from', 'to'] })
const face = avatar({ name: 'Mira Kovac', colorKey: 'user-17', size: 32 })
const key = fileDrop({
  label: 'Key file', text: 'Drop the key file here', action: 'Choose a file', accept: '.json', maxSize: 64000,
  onFiles: ([file]) => key.update({ status: 'Received. It is sent when you join.' }),
})
```

- `range-slider.css` imports `slider.css`. A slider is 192 wide; `width: 'fill'` takes the room there is. Both are native range inputs: keys, touch, right to left and the value in a form are the platform's. A reset of the form brings the first value back and calls `onChange`.
- With `value` the host owns it: the part shows it and waits for you to pass each change of `onChange` back, corrected if you like. With `defaultValue`, or neither, the part keeps its own. In `formField`, spread the argument of `control` on the slider: the label then names the input, or the group of a range slider, whose thumbs keep their own names.
- A value between two steps, such as a stored 12 with `step: 5`, is shown, said and sent as it is, and in a range only the thumb you move changes. Nothing is reported until a move. Steps count from `min`, and `max` can be reached also when it is no step. From such a value an arrow goes to the next step that way (12 gives 15 or 10), Page Up and Down a tenth of the track in whole steps, Home and End to the ends, a pointer to the nearest step or `max`; a value outside `min` and `max` is shown at the end, and a reversed pair with the second thumb on the first. The end of a range that you do not move comes back from `onChange` exactly as you gave it, so such a pair can still be outside the track or reversed: only the moved end is new. `step: 'any'` takes every number.
- The value after the track keeps room for the longest text of `min`, `max` and `format`, so the track does not move while the value changes.
- A finger takes a thumb on 44 by 44 points. Both thumbs of a range slider stay reachable on one value: each takes its own side of the disc. A press on a thumb changes nothing until the pointer has moved 3 pixels, in every engine; a press on the track of a single slider still jumps there.
- `avatar`: white letters on the green or on a colour from a key; `tone: 'neutral'` is a quiet disc with the ordinary text colour, for a count.
- A file drop takes files by a drop, a paste of copied files or its button. With `onText` it also takes a pasted or dropped plain text, such as a key: the text goes only to that call and is never drawn, kept in an attribute or said; `accept` and `maxSize` are about files, not text. Without `onText` a text is left to the page.
- The words are yours: `label`, `labels` of the two thumbs, `format` for the value, `text`, `action`, `hint` and `status` of the file drop. Only the three reasons for a refusal are built in (`fileKind`, `fileSize`, `fileCount` in `setLabels`, or `labels` on the part).
- A file drop reads no file and sends nothing: the `File` objects go to `onFiles`, and with `name` they are also the value of the field in its form. A file that is refused never reaches `onFiles`. Say what happens with `status`.
- The variables and boxes of the four style sheets are set without weight (`:where`), so one class of yours wins: `.mine { --ui-slider-on: green }`, `.mine { min-block-size: 160px }`. Some rules weigh more, such as the pill of the file button, the neutral tone and large letters of an avatar, the step look and the focus ring for a finger: there write two or three classes.

## Which list or table

| What the rows are | Use |
|---|---|
| Things with several values each; a row opens, folds, holds buttons or is chosen | `columnList` |
| The same, from a few hundred rows on | `virtualColumnList` |
| Plain values to read and sort | `dataTable`, `DataTable` |
| A small framed table on a settings page, wider than the page | `settingsTable` |
| Things to browse by name and picture | `directoryList` |
| Labels and values of one thing | `factList` |
| Rows of your own, with keys that move between them | `virtualList` |
| Items that wait for a decision: approve, reject with a reason, several at once | `reviewDesk` |

```js
import '@remixxx/ui/ui.css'
import '@remixxx/ui/column-list.css'
import { columnList } from '@remixxx/ui/column-list'

const list = columnList({
  label: 'Backups',
  columns: [{ id: 'made', label: 'Made', sortable: true }, { id: 'size', label: 'Size', align: 'end' }],
  rows: [{ id: 'b1', title: 'Today at 09:00', href: '#b1', cells: ['224 MB'], actions: [{ id: 'delete', label: 'Delete', name: 'Delete the backup of today' }] }],
  actionsColumn: {},
  onAction: (row, action) => console.log(row, action),
})
```

With pages, give the list the rows of one page and put `pagination` under it. It draws up to seven pages; with more it draws the first, the three around the one on screen and the last, or five in a row at an end. In a place too narrow for them it writes "Page 3 of 20" between its arrows, and `compact: true` always does.

```js
import { pagination } from '@remixxx/ui/components'

const size = 20, at = page => rows.slice((page - 1) * size, page * size)
const list = columnList({ label: 'Backups', columns, rows: at(1), total: rows.length })
const pages = pagination({ label: 'Pages of backups', total: Math.max(1, Math.ceil(rows.length / size)), onChange: page => list.update({ rows: at(page) }) })
// Another number of rows or another page from outside. The focus stays, and onChange is not called.
pages.update({ total: 4, page: 1 })
```

In React it is `<Pagination label="Pages of backups" total={pages} page={page} onChange={setPage} />` from `@remixxx/ui/react`. `total` starts at 1, also for an empty list, and `page` may not be above it. `DataTable` and `LocalTable` have it built in.

### A long `DataTable`

`DataTable` draws every row of its page. From a few hundred rows on, give them to `VirtualColumnList` with `grid`: the arrow keys are the same and also reach rows that are not drawn.

| `DataTable` | `VirtualColumnList` |
|---|---|
| `rowId`, first column | `id` and `title` of each row. The first column is the name of the row |
| `cell(row)` of the other columns | `cells`. Pass a function for each element, so it is made when its row is shown |
| `onRowAction(row)` | `onOpen(id)`. The name becomes a button, so the action always has a key; with `href` it is a link |
| `selected`, `onSelectedChange` | `selection={{ ids }}`, `onSelect({ all, ids })`. The box in the head takes all rows, not those of a page |
| `sort={{ id, dir: 'asc' }}` | `sort={{ id, order: 'ascending' }}`. The host sorts in both |
| `bulk` | `selectionActions` and `onSelectionAction`: buttons, not content of your own |
| `pending` | `loading` |

What only `DataTable` has: columns as wide as their content, rows as high as their content, wrapped text, pages with a pager, a `toolbar` and the count of all rows over the table, `size`, cards on a narrow screen with a menu to sort by. `VirtualColumnList` has one height for all rows (`rowHeight`, and `rowHeightNarrow` below 560 px), cuts text that does not fit, needs a container with a height, and puts the cells under the name below 560 px.

For more columns than fit, `VirtualColumnList` has `sideways`: it scrolls to the side and the first column stays in view.

Keep the object of a row that did not change: the list draws a row again only for another object. A row on a long list has no `position`, `transform` or `overflow` of its own, because WebKit makes a layer for each of them. Keep it so in your cells too.

## Engines

Safari and WKWebView 17.5 and later, and current Chrome. The oldest supported system is macOS 14.5. The colors use `light-dark()`, which Safari has from 17.5, and there is no second set of colors: an older engine drops these colors, so text stands in the color of the page without grounds, lines or accents, in light and in dark. The library is also checked in a WebKit 17.4 build that has `light-dark()`. Where an engine has no CSS anchor positioning, menus, select lists and tooltips are placed by script. Where it has no `field-sizing`, `composer` and `promptBox` set the height of their text by script. Entry fades may be missing in the oldest engine.

## Theming

Set `data-theme` to `light`, `dark` or `system` on the `rx2` element. Without it the theme follows the system. Set `data-density` to `compact` for lower rows and controls. Coarse pointers get larger controls.

Less transparency: with "Reduce transparency" on in the system settings, menus, dialogs, the search palette, notices and bars get a solid ground, without blur or fade. The dim behind a dialog stays. Chrome and Edge know the setting from version 118. WebKit does not (checked in macOS 27.2), so Safari and a Tauri app on macOS need the attribute `data-transparency="reduced"`, on the `html` element or on the `rx2` element. It does the same as the setting, in every engine.

```js
// reduced comes from the host: NSWorkspace.shared.accessibilityDisplayShouldReduceTransparency
export function setTransparency(reduced) {
  if (reduced) document.documentElement.dataset.transparency = 'reduced'
  else delete document.documentElement.dataset.transparency
}
```

Read it before the first view is shown, and again on `NSWorkspace.accessibilityDisplayOptionsDidChangeNotification`. For a see-through surface of your own write `background: var(--ui-solid-page, <see-through colour>)` and `backdrop-filter: var(--ui-solid-none, blur(8px))` below `.rx2`: with the setting the first name wins, without it the value after the comma. A token such as `--ui-menu-surface` that you override yourself keeps your value.

All values are custom properties in `tokens.css`. Override them on the `rx2` element, after the stylesheet:

```css
.rx2 {
  --ui-radius: 8px;
  --ui-control: 32px;
  --ui-dialog-radius: 12px;
  --ui-blue: light-dark(#0b6bcb, #6cb4ff);
}
```

| Token | Is |
|---|---|
| `--ui-ring` | The colour of the focus ring. The link colour in light, a fuller blue in dark; with more contrast always the link colour. In dark it no longer follows `--rx-link` or `--ui-accent`: set `--ui-ring`. |

`ui.css` loads the tokens of the Remixxx review stylesheet in the cascade layer `remixxx-base`. The rules of that stylesheet for review pages (`html[data-rx]`) are not in `ui.css`. A page that uses them adds the file, which ships unchanged:

```css
@import "@remixxx/ui/remixxx.css" layer(remixxx-base);
```

## What an app ships

Sizes of 2.161.0 after bundling with esbuild 0.28.2, minified and compressed with gzip level 9. React is external.

| The app imports | Size |
|---|---|
| One button | 8.6 KB |
| The same button in React | 8.4 KB |
| A menu | 16.7 KB |
| A dialog | 5.8 KB |
| A conversation | 29.7 KB |
| `ui.css` | 37.6 KB |

The package marks its stylesheets, `held-key.js`, `icons-more.js` and `index.js` as having side effects. Use the individual entry points when you need only a few controls.

## Components and charts

The [example gallery](https://ui.remi.xxx/examples.html#inventory) demonstrates 177 cases. Its eight [resizable layouts](https://ui.remi.xxx/examples.html#127) compose the same splitter used by the workspace. The 21 page recipes combine controls with local sample data. The examples, simulated terminal and model choices are separate from the installed library.

Import 53 additional controls and helpers through the components entry point. The existing stylesheet covers both entry points. Without a bundler, use `./lib/components.js` and `./lib/ui.css` over HTTP.

```js
import '@remixxx/ui/ui.css'
import { monthCalendar, taskList, chart } from '@remixxx/ui/components'

const main = document.querySelector('main')
main.classList.add('rx2')
main.append(
  monthCalendar({ onChange: console.log }),
  taskList([{ label: 'Review the layout' }], console.log),
  chart({ kind: 'line', label: 'Weekly', headline: '8', note: 'Open tasks',
          labels: ['Mon', 'Tue', 'Wed'], values: [12, 10, 8] })
)
```

- Inputs include combobox, radioGroup, tokenInput, oneTimeCode, colorPicker, monthCalendar, datePicker, timeField and fileDrop. radioGroup takes `width: 'fill'`, `labelHidden`, and per item `content` (shown under the chosen row), `disabled` and `reason`.
- button and the React Button take `widest`, the longest words they will show or a list of them. The button keeps room for them and does not change its width when its text changes. In the plain library change the text of its `.r-button-room`.
- notice takes `{ title, actions }`. callout takes `tone` ('warning' or 'error', with its sign), `detail`, `stack` (buttons under the text) and `onDismiss`. The `text` of a notice, and the `title`, `text` and `detail` of a callout, are a string or a list of strings and elements, such as a link or code; a string is always plain text, never HTML. meterBar takes `{ tone: 'warning' | 'full', size: 'small' }`. maskedField takes `{ placeholder, saved, onReplace }`: with `saved` the page never holds the secret.
- Surfaces include accordion, carousel, contextMenu, drawer, popover (`{ header: false, align: 'end', gap }` draws it without title and in line with the end of its button; `{ fill: true }` lets it reach down to the end of the window, for facts about what is open; a control with `data-autofocus` has the focus as soon as it opens), tooltip, pagination, treeView, toast and announcement. With `tools` a popover is a panel: a head of 44 with the title, your buttons at its end and a line under it, no close button, and content that brings its own room and reaches the edges (with `fill` its sections keep 12 at the sides), as notifications. `skeleton(label, rows, { picture: true })` draws its loading rows: a disc and two bars each.
- Blocks include buttonGroup (`{ joined: true }` puts its buttons in one capsule, where an icon button with the glyph `chevronDown` is the narrow, quiet arrow to other choices; in your own markup set `data-arrow` on that button. `{ tight: true }` stands icon buttons 2 px apart), pathGroup (the steps of a path in one capsule, with a slash between them), changeTotals (added and removed lines, green and red), counter, chip, tagGroup, divider, linkButton, providerButton, spinner, editableGrid, taskList, inbox and questionnaire.
- The chart factory accepts a single specification or an array of switchable views. See the typed data shapes in charts.d.ts. When every list of the data is empty it shows `empty` in place of the plot.
- `chart` of kind line, area, columns or stacked has a cursor for the keys and the pointer. `cursorLabel` names it, `selected` is the point at the start, `onSelect(index)` reports another one, and `read(index)` returns your own `headline`, `note` and spoken `text` for a point.
- `chart` of kind ranked is a list of bars: `share: true` prints the share of the total. Kind heatmap takes `columnNames` (a number, or 'all') and `numbers: true` for the value in each cell. Kind funnel compares each step with the first one and with the one before it. Kind histogram takes `edges`, one more than `values`, with `rangeUnit` or `formatEdge` for their words. All have one tab stop, arrow keys and a tooltip. React has them as `BarList`, `Heatmap`, `Funnel` and `Histogram`, with a data table and without the headline.
- The chart colors `--rc-blue`, `--rc-green`, `--rc-amber` and `--rc-purple` are there on every `rx2` container.

Hosts supply authentication, data, storage, authorization and command execution. A provider button only reports the choice. An attachment stays local until the host decides how to handle it.

## Long words

Names that never break are cut with an ellipsis by default. A region that shows names in full says so once, on any element of yours:

```html
<section data-text="wrap">…</section>
```

Inside it buttons with words, rows of a list and their second line, badges, and the title and hint of a page and of a directory go to further lines, and buttons and rows grow with them. One control alone takes `wrap` on `button`, `navRow` and `badge`. Dialogs, notices, tiles, messages and setting labels always break a word that is longer than its line.

## Rest

A page on which nothing happens costs nothing. An endless dash animation on a page at rest once took 9 % of a processor core while nothing arrived; that is the precedent for this rule.

- **No motion without an end at rest.** Motion runs while something happens and stops with it: a spinner exists only while something waits, progress of unknown length only while the work has no measure, the cursor of the terminal blinks only while the terminal has the keyboard, and for about twenty seconds after its last move.
- **Decoration needs traffic.** Motion that only says "something is arriving", as the dashes of `routeFlow`, stands still by default. The host says `active` while work really arrives and gives a `pulse` that changes with each arrival; the dashes then run for `rest` milliseconds (6000) and stop by themselves, also when the part is out of view. Do not pass "connected" or "not offline" as `active`: that is true for hours.
- **A hidden page is paused in one place.** `rest.js`, loaded with every part that takes keys, marks the root element with `data-ui-rest` while the page is hidden (a minimised or covered window, another space, a background tab), and one rule of `ui.css` pauses every animation of the library. `prefers-reduced-motion` stops decoration for good.
- **No timer that repeats.** The library has no `setInterval` and no frame loop that asks for itself without a condition. Where time matters, one `setTimeout` is set by an event, as `restAfter` of `@remixxx/ui/rest` does.
- **Every exception is declared.** `ui-rest.test.mjs` lists each endless animation with the state it needs and the reason it may run. A new one that is not listed fails the suite. Before adding one, measure the page at rest: the processor share of the page with the part must be that of the page without it.

```js
import { routeFlow } from '@remixxx/ui/route-flow'

const flow = routeFlow({ label: 'Task routing', source, routes })
// When the host hears of new work, and only then:
flow.update({ routes: next, active: true, pulse: status.calls })
// When the traffic ends:
flow.update({ active: false })
```

## Versions and changelog

Versions follow [semantic versioning](https://semver.org/): a major version brings a breaking change, a minor version adds parts or options, and a patch version fixes something. Every version has its notes in `releases.js` and on the [changelog page](https://ui.remi.xxx/#changelog). `build` is a running number that grows with every release.

## Release notes

The [changelog](https://ui.remi.xxx/#changelog) links each component to its preview. Sidebar badges reflect only the latest release. **New** marks an addition and **Updated** marks a change to an existing component. A section with both shows **New**.

For each release, increment the package version and build. Prepend a release in `releases.js` with one change per component. Include its display name in `component`, a short `summary`, the preview page ID in `page` and either `new` or `updated` in `kind`. For icons, include their exported names in `icons`. Keep previous entries unchanged.

## DOM factories of the main entry

| Area | Exports |
|---|---|
| Controls | button, iconButton, segmented, field, searchField, select, checkbox, toggle |
| Window | appWindow, sidebar, windowBody, toolbar, controlBar, navRow, navItem, navList, navSection, navGroup, navScroll, avatar, dot, spacer, cluster, stack |
| Layout | panel, setting, splitter |
| Feedback | badge, notice, dialog, menu, disclosure |
| Conversations | message, composer, composerDock, greeting, callout, promptBox, codeBlock |
| Workspace | spotlight, preferences, applyPreferences, validPreference, preferenceDefaults |
| Settings pages | settingsPage, settingsSection, modePicker, colorWell |
| Monitoring | statusPill, statTile, meterBar, stackedMeter, sparkline, progressBar, progressRow |
| Collections | pageTabs, tabStrip, dataTable, breadcrumbs, workspacePicker, keycap, avatarButton |
| Activity | activityList, reviewList, reviewThumb, reviewPicture, reviewChecks, jobCard, reviewCard, logBox, logViewport, skeleton, emptyState |
| Settings | settingsCard, numberField, stepper, rangeField, maskedField, textEditor, typedConfirmation |
| Icons | icon, the names array, iconPath, iconAttrs and iconStroke. The token `--ui-icon-stroke` (1.5) is the line of every icon except the check mark; set it on any element to change the icons inside. A `stroke-width` in your own styles wins over it |

Use `index.d.ts` for options, callback arguments and element types. Each constructor returns a new element. Append a dialog within the styled host before calling showModal(). A menu owns its trigger and its native popover. Use a button as the trigger. Callbacks are local events. The host owns state, permissions, confirmations, clipboard access and persistence. Wire commands from keyboard, UI, chat or OS dictation to the same handler. Text is inserted as plain text. Pass only your own trusted DOM nodes for richer content.

For previews, return a fresh image element from a host-authorized loader on each attempt. The full preview reports whether decoding succeeded and offers a retry on failure. A thumbnail shows an icon if decoding fails. The host decides whether to enable a review action.

## Workspace

For a new chat in the middle of the pane, put `composerDock({ place: 'middle' }, promptBox())` after a `greeting`. Without the option the dock stays at the lower edge.

For a long section in `navScroll`, `sticky: true` keeps its title and buttons at the top while its rows scroll, until the section ends.

For a summary beside a page, such as outputs and sources, use `navSection(title, { rows: 'small', actions }, ...rows)`: quiet rows of 28 with text of 13. Put the sections in `navScroll` in a side pane, or in a `popover` with `header: false`; `stay: true` keeps it open while the user works beside it. A `navRow` takes `color` for its icon, `more` for an arrow right after its text and `quiet` for a muted row such as "Create an output"; with `indent: false` that row starts at the edge.

In dark, the text of such a quiet row and the line of an outlined button in a dialog's foot are a share of `--ui-tertiary` and `--ui-strong-stroke`: a colour you set there is followed, a little fainter.

For a list in a page, such as pages and files that open, use `navList({ rows: 'tall', place: 'page' }, ...rows)` with `navRow(name, 'fileCode', false, open, { detail: 'A page · Pottery', end: '14:31', more: 'end' })`. Rows are at least 44 high with 2 between them; the sign, the second line and the end are muted; the name and the second line each end in an ellipsis, the end never does. `more: 'end'` puts an arrow after the time. `navSection(title, { rows: 'tall', place: 'page' }, ...rows)` adds a title. `place` gives the fill under the pointer; leave it out inside a second sidebar. The focus ring reaches 4 px past a row, so give a list that scrolls that much room. Not for rows with a folding button over the icon. The height is set on each row, so `--ui-row` on the list does not change it. A `navList` inside a tall list, a "Show more" row and the line of an empty list keep the form of a sidebar. Neither the tall form nor `place` draws a line beside the list; `data-line` adds one.

In React there is no row component. The same rules read this markup:

```jsx
<div className="r-nav-list" data-rows="tall" data-place="page">
  <button type="button" className="r-nav" data-parts="lines" data-arrow="" aria-label="About page, A page, 14:31">
    <Glyph name="fileCode" />
    <span className="r-nav-lines"><span className="r-nav-text">About page</span><span className="r-nav-detail">A page</span></span>
    <span className="r-nav-after">14:31<Glyph name="chevronRight" /></span>
  </button>
</div>
```

With `compact: 'row'` a `promptBox` is one row, 44 high. It opens to two rows when the text needs a second line or a file is attached, and closes when the draft is empty again. With `end` it stays open, also while empty, where one row would leave the text less than 144 px. An empty `approvals` or `levels` list leaves that control out. When the usage is used up, `modelLimit: { text, actions }` says so over the effort slider and locks it, and `levelOnly` shows the effort alone on the button. `model: false` leaves the model button out, and `label` names the text field when the placeholder should not. `end` puts controls of the host before the microphone. `dictate` is your own dictation, or `false` for none: no microphone and no note on system dictation. `files: false` takes no files: no picker entries, no ⌘U, no dropped or pasted files, and no + when nothing else is in it; `box.update({ files })` changes it under a draft. While a reply runs call `box.update({ onStop })`, and `box.update({ onStop: null })` when it ends: Stop stands in the place of Send and the draft stays. `canSend: false` holds Send back although there is text, as while no model is chosen: a press and Enter send nothing; `box.update({ canSend })` changes it. `dictateLabel` and `stopLabel` name the two buttons.

For a conversation with several sources, use the controlled composer in a `.rx2` container. Give it the sources, chosen ID, answering and next choices from one reading. Supply an optional `auto` choice with mode `would` or `chose` if the host has made that decision. The host fills in the chat ID, changes the selection, supplies new readings and clears the draft after sending. Pass display times as text, memory in GB and speed in tokens per second. Omit unknown readings or send null.

```tsx
import '@remixxx/ui/ui.css'
import '@remixxx/ui/agent-field.css'
import { AgentComposer } from '@remixxx/ui/react-agent-field'

<AgentComposer {...reading} value={draft} onInput={setDraft} onSend={send}
  onChange={changeSource} onAction={openProgram} onAdd={pickFile}
  attachments={attachments} onRemove={removeFile} />
```

To keep an existing DOM editor, put `sourceButton(options)` in `composer({ actions })` after Add and place `factsLine(options)` immediately after the form in the same dock. Update both with the same snapshot and dispose both when removing the dock. In a custom React editor use `SourceButton` and `FactsLine` in those slots. Tab visits visible facts. Open Usage for folded controls. In the source menu Right moves to a separate row action. Escape returns focus.

For notes or errors that go with the next message, make a row with `promptChips({ label, chips, onPress, onRemove })` and give it to `composer` or `promptBox` as `chips`. The host owns the list and calls `row.update({ chips })`: the text, its caret and its selection stay as they are. While the row holds a chip, Send is on with an empty text too, and `onSend` then gets `''`. Backspace in the empty text goes to the cross of the last chip, and Backspace there removes it. In a form of your own, put the row before the text field and hand it the keys: `field.onkeydown = event => row.fieldKey(event)`.

Use `promptBox` to build an empty thread, `spotlight` for command search and `preferences` for settings. Set `featured: true` on Spotlight items to curate the empty All view. Search and category filters still reach every item. Set `unread: true` to show a dot with an accessible label. With no featured items the full list opens as before.

A tab of `spotlight` is a name or an object: `{ label, groups, placeholder, empty, tools, matched }`. When the host searches, give rows with `update`. The text, the open tab and the marked row stay:

```js
const search = spotlight({
  tabs: ['Chats', { label: 'Actions', groups: ['Quick actions', 'Settings'] }, { label: 'Text', groups: ['Lines'], empty: 'Type to search files', matched: true }],
  async onQuery(text, tab) {
    search.update({ busy: true })
    search.update({ busy: false, items: await find(text, tab) })
  }
})
```

`promptBox` lists entries over the text when the user types a sign at the start of a word. The same entries can fill the + menu. Models, effort levels, approvals and commands are yours: the library brings no names for them. Without `approvals` there is no access button, and without a `model`, `models` and `levels` there is no model button.

```js
promptBox({
  models: [{ label: 'Large' }, { label: 'Small' }],
  levels: [{ label: 'Quick' }, { label: 'Thorough', hint: 'Slower' }],
  approvals: [{ label: 'Ask every time' }, { label: 'Never ask', tone: 'warning' }],
  suggest: {
    '/': [{ label: 'Plan', hint: 'Write the steps first', glyph: 'list', insert: '/plan ' }],
    '@': words => findFiles(words)
  },
  onAction(kind, value) { if (kind === 'pick') run(value) }
})
```

Both the sidebar and bottom panel can be resized in the explorer. Model and approval controls in a preview do not grant access.

```js
import { preferences, preferenceDefaults, applyPreferences } from '@remixxx/ui'

const host = document.querySelector('.rx2')
const value = { ...preferenceDefaults }
applyPreferences(host, value)
const settings = preferences({
  value,
  onChange(key, next) {
    value[key] = next
    applyPreferences(host, value)
  },
  onBack() { settings.remove() }
})
host.append(settings)
```

The settings host needs a defined height. Set `--workspace-left` to the desired sidebar width. Pass a stable `session` object to preserve the section and search across remounts.

`preferences` shows the pages that edit these values. With `pages` you name the groups and add pages of your own, such as a profile or your shortcuts:

```js
preferences({
  value,
  pages: [
    { label: 'You', pages: [{ label: 'Profile', avatar: 'SA', hint: 'Your account', content: () => [settingsSection('Account', setting('Name', field('Name')))] }] },
    { label: 'App', pages: ['General', 'Appearance', 'Advanced'] }
  ]
})
```

It draws no window buttons. In a desktop window set `data-window-controls` on the window or on the settings element, and the sidebar keeps the room for the real ones, or at 768 px and narrower the row that replaces it. `windowControls: true` draws three for a page that only shows a window.

### What a host passes itself

`promptBox` and `preferences` had lists, texts and pages of their own. Read this table before you renew. React has no form of these two, so it holds for the DOM factories.

| Option | Without it |
|---|---|
| `promptBox({ approvals })` | No access button. `approval` alone does nothing. The last entry is chosen without `approval` |
| `promptBox({ approvalHeading })` | The list is headed "Approvals" |
| `promptBox({ levels })` | No effort: `effort` is ignored, there is no slider, and the model button opens the list of `models`. The accessible name of the button is the model alone |
| `promptBox({ model })` or `promptBox({ models })` | No model name in the button. With `levels` it shows the level alone and is named "Effort …". Without `levels` too there is no button |
| `modelNote`, `fast`, `levelOnly` | They need the button: alone, without `model`, `models` or `levels`, they show nothing |
| `promptBox({ placeholder })` | With `home` the field says "Describe a task", which is its accessible name too |
| `preferences({ pages })` | The nine built-in pages. A profile and a list of keyboard shortcuts are pages of yours, each with `label` and `content`; `avatar`, `icon`, `hint` and `keywords` are optional |
| `preferences({ windowControls: true })` | No drawn window buttons |
| `data-window-controls` on the window or the settings element | No room for the real window buttons: "Back to app" stands at the top edge. With it the row starts 46 px lower, and at 768 px and narrower the top row is 87 px high with a mouse, not 49 |

Texts of the built-in settings pages that changed: the section on Appearance is titled "Look" and the one on Color mode "Colors". The sentences beside color mode, theme, accent, background, foreground and font are new, on every page that shows these rows: General, Appearance, Color mode, Accent, Typography, Theme presets and Export settings. The search finds Appearance by "look", no longer by "visual".

`icon()`, the React `Icon` and the icons in most parts write `stroke-width="var(--ui-icon-stroke, 1.5)"`, in server output too. A test that compares the markup needs the new text, and a tool that draws the svg outside a browser must know `var()`.

## Measurements

The [measurement table](https://ui.remi.xxx/#reference) distinguishes static desktop values from the explorer's design choices. Inspect shows the actual browser dimensions. Visual fixtures do not certify identity with a running desktop app. No fonts are distributed.

## Application surfaces

Pass local data to the constructors. The components keep no global account or machine state. Select a component in the explorer and open Code for a complete example.

- Tables sort a copy of the rows. The optional callback receives the column index and order. Use Left, Right, Home and End to select tabs.
- Give each review item a unique value. The change handler receives checked values in display order. The host is responsible for eligibility, authorization and persistence.
- Supply numeric bounds and a positive step. Use null for indeterminate progress. The sparkline accepts a nonempty array of finite numbers or null gaps.
- A masked field only obscures text visually. Keep credentials out of logs, configuration and chat. The confirmation form checks a nonempty phrase, ignoring case and surrounding whitespace, and resets the input before the callback. The host must bind approval to the intended operation, scope and arguments, and invalidate it when these change.

This web package supports shared UI patterns. SwiftUI applications still need host adapters, native accessibility and integration tests.

## Agent components

[Explore the 19 agent components](https://ui.remi.xxx/examples.html#agent-kit). Select any title to try the control, reset it or see its code. All example content is separate from the installed library.

```js
import '@remixxx/ui/ui.css'
import { modelComposer, toolConsent } from '@remixxx/ui/components'

export function mountAgent(root, models, request, handlers) {
  root.classList.add('rx2')
  root.append(
    modelComposer({ models, file: request.file, submit: handlers.submit }),
    toolConsent({
      title: request.title, path: request.path, scope: request.scope,
      decide: allowed => handlers.decide(request.id, allowed)
    })
  )
}
```

The composer passes the draft, selected model, index and optional attachment label to the host. Pass a nonempty list of profiles. The permission control emits one decision. Its reset option is for demonstrations. Keep authorization, execution, file access, cost enforcement and speech recognition in the host. Each preview control works without a connection. Pass localized labels using the optional labels object.

| Control | Host callback |
| --- | --- |
| modelComposer | submit, onInput, onModelChange, onAttachmentChange |
| toolConsent, changeReview | decide |
| sourceAnswer, projectFiles, changeSummary | open |
| voiceDraft | use |
| threadFamily, tabLauncher | activate |
| executionTarget, agentSteps | change |
| spendPolicy, attachmentTray | onChange |
| commandPicker | run |
| projectPicker, accountMenu, resultShelf | choose |
| reasoningPicker | selectLevel |
| themePreview | choose, onReference |

For the whole page of a new tab give `tabLauncher` a `page`: a search field, a tile for each name, and results in place of the tiles.

```js
import { searchField } from '@remixxx/ui'
import { tabLauncher } from '@remixxx/ui/components'

const search = searchField('Search files', { size: 'large', onInput: text => page.show(text ? [{ title: 'Files', rows: find(text) }] : null) })
const page = tabLauncher({ names: ['Chat', 'Files'], glyphs: ['message', 'folder'], activate: open, page: { title: 'Open', search } })
```

Put it alone in a window body. Call `show` at each input, also while a search still runs, because Return opens the first choice that shows. For the denser page at the upper edge add `place: 'top'` to `page` and `glyph: false` to the field. `--ui-search-height` sets another height of the field.

`emptyState(title, text, glyph, action, { size: 'page' })` stands in the middle of a window body with nothing to show, also over a `composerDock`. In React it is `<EmptyState size="page">`, without a button.

## Dashboard integration

Use `windowBody(toolbar(...), content)` alongside `sidebar(...)` in a flex row with the `--rx-side` background. Toggle `data-docked` on the window body while the sidebar occupies a column. A floating or hidden sidebar leaves the body flush with the window. Set `data-rx-docked` on a child document marked `data-rx-shell="true"` when its lower corner meets that column.

### A second sidebar inside the page

Only the sidebar of the window has the grey of `--ui-side`. A sidebar or list inside the page has the background of the page (`--rx-bg`) and one line (`--ui-stroke`) towards the content.

- A `sidebar(...)` inside `windowBody` or a page is a second sidebar by itself. `sidebar({ place: 'page' }, ...rows)` says so where the library cannot see it, and `sidebar({ place: 'window' }, ...rows)` keeps the grey inside the body. The sidebar of a window nested in the body, of a dialog and of a popover is the first one of that surface and keeps the grey.
- Any element of your own takes `data-place="page"`, such as a `nav` or `aside` in a grid. In React there is no Sidebar component: write `<aside className="r-sidebar">` or `<nav data-place="page">` yourself, with `data-line` where needed. It gets the background, the line, the fill of rows under the pointer, the colours of selected and quiet rows and the surface of sticky section titles. A dialog, a menu or other popover, a window or an element with `data-place="window"` that stands inside it has the colours of the first sidebar again. It does not get the width, padding, scrolling, gap or bars of a sidebar.
- The line stands at the end, and at the start when the element is the last of several in its row. That is read from the order in the source; a `splitter`, a dialog, a popover and what has the `hidden` attribute do not count. Where `order` or `row-reverse` shows the sidebar elsewhere, or where a class of yours hides its neighbour or takes it out of the row, name the side. `line` (`data-line`) names a side: `inline-end`, `inline-start`, `block-end`, `block-start` or `none`. It is a plain border without weight: where a query of yours puts the sidebar above the content, `border-width: 0 0 1px` in that query moves the line under it.
- Rows get a fill under the pointer there (`--ui-row-hover`), weaker than the fill of the selected row. In the sidebar of the window they get none.
- The list of steps of a `wizard` inside `windowBody` or a page follows the same rule: page background, a line towards the step, and under the steps when the wizard is narrow. A wizard that is the window keeps its grey list: in a window body with no sidebar before it, in a dialog or a popover. `place: 'window'` or `'page'` on the wizard says it where the library cannot see it, as beside a hidden sidebar at the first start.
- Remove your own `background`, `border` and hover rules for such a list. A class of yours wins over the background and the line of your own element. Over the background of a `.r-sidebar` write `.rx2` and two classes. For another fill under the pointer set `--ui-row-hover` with a class on the sidebar.

Import `@remixxx/ui/ui.css` once inside the host and place every view under `.rx2`. Set `data-theme` to `light` or `dark` for an explicit palette. Remove it to follow the system. Use named imports from the DOM entries in a desktop webview. Mount controls once, preserve nodes while typing and release observers when leaving a view.

```js
import { dataTable, field, pageTabs } from '@remixxx/ui'

export function mount(root, jobs, sections, active, navigate) {
  const tabs = pageTabs('Sections', sections, active, navigate)
  const rows = jobs.map(job => [job.name, job.state])
  const keys = rows.map(row => row[0].toLocaleLowerCase())
  const table = dataTable('Jobs', ['Name', 'State'], rows, false)
  const search = field('Search jobs', { search: true, onInput(text) {
    const query = text.toLocaleLowerCase()
    table.setFilter((row, i) => keys[i].includes(query))
  } })
  root.replaceChildren(tabs, search, table)
  return () => { tabs.dispose(); root.replaceChildren() }
}
```

`table.setFilter()` restores every row. The predicate gets the original source index even after a sort. The result is a count of matching rows. Keep server pagination for large or remote datasets. A step of `breadcrumbs` with `href` is a link. Use `tabs.setValue(id)` to follow a navigation change without dispatching the action again. A compact multiline input is available through `textEditor(label, initial, onInput, { rows, placeholder, compact: true })`. Use `logViewport(label)` for append-only text and keep redaction in the host.

An action inside a sentence takes the tone `text`; the tone `inline`, with its dotted line, is a link to a page. `select(name, items, value, onChange, { fit: true })` is as wide as the chosen value. Rows of `diffLine` wrap when the element that holds them has `data-wrap`.

`pageTabs` with `{ panel }` makes the choices tabs of that element. `{ look: 'pills' }` draws them as free pills of 32 in the middle of the line, as the sections of a profile in a narrow pane. In React the panel is drawn by you, so give both the same ID:

```jsx
<PageTabs label="Site" value={page} options={pages} onChange={setPage} panel="site-panel" />
<section {...tabPanel('site-panel', page)}>...</section>
```

An option can have a `glyph`, an icon before its label: `{ value, label, glyph }` in `pageTabs` and `segmented`, `{ id, label, glyph }` in the React `PageTabs` and `Segments`. The icon counts in the width of the bar. A bar that does not fit turns into a select as a whole, and that shows the labels without icons.

React consumers can import `PageTabs`, `FilterSelect`, `FilterChoices`, `FilterSearch`, `LocalTable`, `EmptyState` and the settings controls from `@remixxx/ui/react`. `Search` and `FilterSearch` look as `searchField()`: `glyph={false}` leaves the icon out, and `Field` with `onSubmit` is a plain search input. A search field is 32 px high, 28 on a compact page and 44 on touch, and buttons have a height of their own: put a row of fields, selects and buttons in `r-controls`, there all of them have one height. The compatibility entry `@remixxx/ui/react-controls` re-exports the same components. Use a client boundary for interactive controls. Empty states provide their title and hint in server HTML. The host retains its data APIs, action permissions and streaming lifecycle.

`FilterChoices` is a filter with several choices at once, as the areas of a log: `values`, `options`, `all` for the words while nothing is chosen, and `onChange(values)`. Its menu stays open while items are checked; `summary: count => count + ' areas'` names several choices, else the button says the first and how many more.

`RXSettingsCard` holds rows (`RXSettingRow` in a list), and two more things as direct children. `RXSettingInset` is the element with `data-inset` as a component; a `FactList` in it keeps label and value side by side at any width, in the type of the rows. An element with `data-inset` holds free content on the line of the title: a `SettingsUsage`, `SettingsText`, a `Progress`, a `StatusBlock`. They stand 8 apart in the sizes of a row; the legend of the usage bar has each amount under its name, and the status block says its headline in 13. A `SettingsGroup` is a row that opens: a rule above it, its mark before the name and inside the card, and its rows are rows of the card. A box that holds rows takes no `data-inset`.

`RXSettingSelect` is a native `select` with the look and the list of `select()`. Give it `option` and `optgroup` children and the props of a select: `value` and `onChange` with `event.target.value`, `name`, `disabled`, `ref`. A `value` without an option is shown as it is, not as the first option. It fills its place, as a field does; with a width class or `style.width` it takes that width.

## React tables and monitoring

Both React entries expose the same controls. Keep `DataTable` or `LocalTable` for column definitions. Use `Table` when the application already owns native children, grouping, row handlers or sorting.

A `DataTable` with a row action or selection is a grid: its rows are one tab stop and the arrow keys go from cell to cell. Enter or F2 goes into a cell with controls, Escape goes back. A cell with a single button, link or box gives it the focus at once, and Enter and Space belong to it; elsewhere Enter in a cell without controls and Space run the row action, so give a row with an action a cell of plain content. A table that only shows data stays a table, which screen readers read with their own commands. `grid={true}` or `grid={false}` decides it for one table, also in `LocalTable`; `dataTable(label, columns, rows, onSort, { grid: true })` gives the same keys without React. `ColumnList` and `VirtualColumnList` have them with `grid`.

```tsx
import { Table, Ring, Area, GroupedColumns } from '@remixxx/ui/react'

<Table caption="Mac activity" wrap compact>
  <thead><tr><th scope="col">Mac</th><th scope="col" data-align="end">Usage</th></tr></thead>
  <tbody>{machines.map(mac => (
    <tr key={mac.id} aria-selected={mac.id === selected} data-tone={mac.tone}>
      <th scope="row">{mac.name}</th>
      <td data-align="end"><Ring label="Memory" value={mac.used} max={mac.total} color="var(--rx-link)" /></td>
    </tr>
  ))}</tbody>
</Table>

<Area label="Requests" values={counts} height={20} />
<GroupedColumns label="Activity" labels={names} series={metrics} />
```

Place the sort action inside a header with `aria-sort`. The host owns the comparator, keyboard behavior and callbacks. Add `data-interactive` only to rows that support activation. A table ref points to the table, and `scrollClassName` styles its scrolling container.

Each series in `AreaChart` and `GroupedColumns` has a label, one value per category, optional color, and optional `side: "right"`. Use `null` for missing values. Areas leave gaps unless `connectNulls` is enabled. Use `domain`, `unit`, `rightDomain` and `rightUnit` for independent scales. Arrow keys inspect adjacent samples. Home and End select the first and last samples. Escape dismisses the readout.

`ResourceAreas` takes `series` with label, mem and cpu. `WorkloadBars` takes `perMac` with name, jobs, images, gpuMin and errors: the minutes have the right scale with their unit, and errors above 0 are written over their column. `GroupedColumns names="all"` names every group in full; without room for that the groups become rows of bars, and the chart grows with them. `print` on a series writes its values over the columns. These presets share the general chart implementations. Charts use inline SVG and render on the server without a measurement pass.

### Overview charts

Use the same interval options on React `GroupedColumns` and DOM `chart` with `kind: 'columns'`. For example, the following two views share their data.

```jsx
import { chart } from '@remixxx/ui/components'
import { GroupedColumns } from '@remixxx/ui/react'

const jobs = {
  label: 'Jobs', labels: ['Mon', 'Tue', 'Wed', 'Thu'],
  series: [{ label: 'Text', values: [3, 4, 0, 2] }, { label: 'Pictures', values: [2, 3, 0, 1] }],
  stacked: true, partialIndex: 3, partialMarker: { at: 3.4, label: 'Now' },
  overlayLine: { label: 'Last week', values: [4, 5, 6, 5], color: 'var(--ui-tertiary)' },
  bands: [{ from: 2, to: 3, label: 'Paused' }],
  target: { value: 8, label: 'Plan' }
}
const figure = chart({ kind: 'columns', headline: 'This week', note: 'By kind', ...jobs })
const plot = <GroupedColumns {...jobs} />
```

- `stacked` sums the measured values on the left scale. An entirely missing slot has no total. The DOM form also accepts `values` and `comparison` for a two-part stack.
- `overlayLine` follows the slot centers and skips nulls. It affects the automatic scale and takes no column space. `target` draws a labeled horizontal line on that scale. Include both and the totals when setting an explicit React domain.
- `legendInset={false}` centres the legend over the plot, between the axes. A band takes `radius` for its corners, 4 unless given.
- `bands` use zero-based boundaries from the start of `from` up to, excluding, `to`. Fractional boundaries work for part of an hour. Each label appears once in the legend and inside bands with enough room. `showLabel: false` keeps it out of a band. Bands have 4 px corners.
- `partialIndex` marks the current zero-based slot: its column is lighter, and a dashed line stands in its middle. `partialMarker: { at, label }` places that line at the exact moment, in slots from the start (14.53 is 14:32 on a day of hours), and writes the word beside it; no word appears by itself. `partialMarker: false` removes the line and keeps the lighter column. The line needs no `partialIndex`. A day labeled 00:00 through 23:00 has six-hour ticks ending at 24:00 where space allows. Daily plots show the first, middle and last dates.
- `AreaChart` keeps its smooth default. Use `smooth={false}` for straight segments. React `Trend`, DOM `chart` of kind area or line, and `sparkline(label, values, 'line', options)` already draw straight segments and accept `smooth: false`. Set `partialIndex` to dash the incoming segment and mark its endpoint and time. Null leaves a gap by default.
- React plots of time slots write short ticks (950, 2.5k, 200k, 1.2M). `formatTick={value => ...}` gives other words, `tickOffset={{ x, y }}` moves the tick labels in px, `baselineColor` colours the line the marks stand on and `lineCap` sets the ends of area lines (round by default). With intervals the legend starts under the left edge of the plot: `legendInset={false}` centres it and a number sets the distance. `overlayLine.symbol: 'square'` gives the overlaid line a square key.
- `Ring` draws a 6 px line 4 px inside its box, with a 13 px percentage at 72 px: `strokeWidth`, `inset` and `labelSize` change them. `Meter` takes `height` in px, and `meterBar` the same in its options.
- Use `value={null}` on `Ring` or a null entry in `values` on a DOM gauge or rings chart for an unknown reading. Give the ring a label or supply equivalent text beside it.
- Use `tone="neutral"` on `BarList` or `Distribution`. In the DOM pass `tone: 'neutral'` to a ranked chart or `{ tone: 'neutral' }` as the third argument of `stackedMeter`.

Focus a plot and use the arrow keys, Home or End to inspect the same values as the pointer. Escape dismisses the tooltip. The reading includes the total, overlay, target and active bands. Inline trends and rings remain static images.

## React navigation and feedback

Import from `@remixxx/ui/react`. Put the controls inside an `rx2` container with the package stylesheet loaded.

- Keep `isOpen` and `onOpenChange` on `Dropdown`. Add `DropdownTrigger`, a labelled `DropdownPopover` and `DropdownItem` children. Optional `DropdownGroup` and `DropdownDivider` organize the menu. Give each choice in a single-selection group a boolean `selected` prop.
- Set `isOpen`, `onOpenChange` and an accessible label on `Drawer`. Use `placement="start"` or `"end"`. Put the title in `DrawerHeader` and scrollable content in `DrawerBody`. Keep nested dialogs within that content.
- Mount one `Toaster` per document. Use `toast.info`, `toast.success`, `toast.error` and `toast.dismiss`. Reuse an ID to update the current notice. For a persistent message, set `duration` to `Infinity` and keep dismissal available.
- Fast with any number of rows: a press shows its content in under 100 ms with fifty thousand rows as with ten.
  - Draw only what is in view: `virtualColumnList`, `virtualList` and `logList` hold the same number of elements for a hundred rows and for fifty thousand. `columnList`, `itemList`, `navList` and `dataTable` draw every row and are made for up to 500 (`limits.rows` of `@remixxx/ui/many`); above that they warn once in the console of a development page and name the part to use.
  - Read rows in pieces with `pagedRows` of `@remixxx/ui/paged`: `{ total, pageSize: 100, load(page) }` gives an array as long as the whole, so the scroll bar is steady and a piece that arrives takes the place kept for it. Pass `rows` to the list and `need` as its `onRangeChange`; after another order or filter call `reset()`. Search, filter and sort belong to the source of the rows, over the whole, never to the piece in the page.
  - A menu with a search field draws at most `search.most` items (200) and says how many more there are; typing looks through all. A list of things in a menu is rows with a `glyph`, the name, a quiet `hint` under it, `checked` for the chosen one, in groups, with `search` from about eight rows on. A long `detail` or `shortcut` at the end of a row shortens first and is gone before the name loses a letter.
  - A line chart draws at most four points for each pixel of its width (`thin` of `@remixxx/ui/chart-samples`), and the table of a series longer than 500 is made when it is opened.
  - `PLAYWRIGHT_PATH=<playwright-core> node site/ui-checks/speed.mjs --check` measures the parts in Chrome with 100, 1,000 and 50,000 rows (first drawing, one changed row, a new order, frames while scrolling, elements, memory, layouts at rest) against `speed-budget.json`. `site/ui-speed.test.mjs` holds what needs no browser.
- A coloured state keeps its room: the fill of a chosen, pressed or pointed row never touches the edge of its column, a dividing line or a parent that clips. A part that scrolls rows keeps room for them inside itself, as the list of `listDetail` does (12 on both sides, and 12 from a chosen row to the line; `--ui-list-detail-gap`). `node site/ui-checks/state-room.mjs` measures every chosen state of the explorer in Chrome and `node site/ui-checks/pane-gap.mjs` the room at a dividing line. A row keeps its words on the line of its column and reaches out with its fill, so a part that clips or scrolls gives at least 12 of room inside itself: a page, a dialog, the body of a wizard step and both panes of `listDetail` do. Give a scrolling box of your own the same (`margin-inline: -12px; padding-inline: 12px`). `node site/ui-checks/row-room.mjs` puts every kind of row into each of these parts, 320 and 640 wide, and points at each row.
- A number that is not known is not 0: `Pagination` and `DataTable` take `total: null` (and `totalPages: null`) with `hasNext`, show the page in words and a dash, and put the number in the same place when it comes. `PageTabs` keeps the room of a count with `countDigits` and `count: null`.
- Nothing drawn moves: a loading sign or a late answer never moves what is already on screen. A sign stands in room that is kept for it or over the content, rows on their way are as high as the rows to come, and a button keeps its words in place while it works. `node site/ui-checks/no-shift.mjs` puts parts of the library through such a change in Chrome and fails on any layout shift the browser reports; add a case there with every part that waits.
- One loading sign: `Spinner` (the mark of the library) is the only sign of waiting without a measure, one per area, in its middle. For a page or an area use `Loading` from `@remixxx/ui/react` (`loading(label)` in the plain form) or `spinner({ label, area: true })`: the mark is 32 px and stands in the middle of the space it is given, with its label spoken. Beside words the mark stays small (12 to 17 px). Show nothing for work under 300 ms, and keep the old content on a refresh. A progress bar is for work with a real number; without a value `progress` and the wizard draw the mark in its place. `Skeleton` and `SkeletonText` remain for other products and are not for Remixxx surfaces.
- `SkeletonText` is a labelled loading region. Pair a `StatusDot` with visible text or an accessible label. `Kbd` displays a shortcut. `useScrollFade` and `ScrollFade` mark the edge of a scrolled panel.
- `CommandPalette` takes the host's result list and invokes the selected item's action. The host owns the search and permissions. `Choices` supports radio groups and tabs. For tabs supply a panel ID and label the panel with the active tab ID. `DateRangeControls` accepts the host’s calendar, date fields and locale.
- `AreaChart` supports `connectNulls` on each series. Omit the series option to inherit the plot setting. A missing measurement remains unavailable in the tooltip.

### Counts and unavailable pages

In `pageTabs` items (`value`) and React `PageTabs` options (`id`), use
`{ label: 'Drafts', count: 0 }` or `{ label: 'Shared', disabled: true, reason: 'Join a team first' }`
alongside the key. Select an enabled item initially. Arrows, Home and End skip disabled
choices. The folded selector includes counts and reasons in the option text.

### Page margins

Set `width: 'fill'` or `'text'` on page / Page (also `spacing: 'page'` on settings pages).
Override `--ui-page-margin` on the page or its .rx2 frame to change all four edges
from 24px. The top follows the cap height. Text pages keep the 760px reading measure.
Compact side panes and pages without a width retain their own spacing.

### One-row pages

Pass PageTabs to `tabs` and buttons to `actions` on React `PageHeader`. Without
children it returns just the header. Children start directly below the row.
DOM `page` and React `Page` (load page.css) take the same slots with `content`
instead of children. Use `tabs` in place of the separate `bar` row.
For a sized host set `variant: 'canvas'` and give the content 100% width and
height. Optional `strip` and `toolbar` float on one line over the canvas.
Keep commands short enough to fit alongside the folded selector.
For a persistent header with an external panel, omit content and pass the
panel ID to PageTabs. The empty inline page body takes no space.

### Column help

Load `@remixxx/ui/tooltip.css`. Add `tooltip: 'Storage in GB'` to a visible
column of dataTable, DataTable, LocalTable, columnList, virtualColumnList,
itemList or settingsTable. The sort button (or a focusable static heading)
keeps its name and gains a description. Hover or focus to read it, Escape
to dismiss. Call the DOM control's `dispose()` before removing it.
## Rules for choosers

One chooser, one purpose. [Rules](../rules.html) shows each beside what not to do.

Pass `groups: [{ id: 'east', title: 'East voters', members: ['a', 'b'] }]`
to clusterCanvas. Member IDs determine slots, independent of the leader, anchor
and node order. Omit unknown IDs or fill them later. Give each node one group.
Each row takes its tallest measured card. Unassigned nodes follow the groups.
Dragging or Alt+arrows overrides an automatic slot until Arrange. List view
keeps the groups and titles. The stage sets `data-placed` and calls `onPlaced()`
once after initial placement and when it becomes ready again after being hidden.
The world stays invisible until the fit or saved camera is applied.

### Thousands of tiles

```js
import { tileCanvas } from '@remixxx/ui/tile-canvas'
import '@remixxx/ui/tile-canvas.css'

const grid = tileCanvas({
  label: 'Images',
  tiles: [{ id: 'sky', label: 'Morning sky', detail: 'Ready' }],
  onSelectionChange: ids => console.log(ids.length),
})
document.querySelector('.rx2').append(grid)
```

Give the parent a height. The overview fits every tile, Labels and Details
draw only visible rows. Search lights matching labels and details in place.
Press Enter to focus the parallel list. Up/Down, Home/End and PageUp/PageDown
navigate. Space or a click toggles, Shift extends, Command/Control+A adds the
matches and Escape clears. Plus and minus zoom, 0 returns to the overview.
The list exposes ten options at a time with position and total size.

Use immutable arrays and stable unique IDs. Pass `selected` and update it from
`onSelectionChange` for controlled selection. Use `grid.update({ visible: false })`
to suspend drawing in an inactive panel and `grid.dispose()` on removal.
React users can bind `definition` with `react(definition, React)` from the core entry.
| Purpose | Part | Look |
| --- | --- | --- |
| Sections of one page | `pageTabs` / `PageTabs` | Free pills (default), or `look: 'line'`: plain words on the line of the header, the chosen one with a line of 2 in the accent. Pills never stand on a line: the bar of `page` draws the line itself, for `look: 'line'` alone. |
| 2 to 5 ways to see the same view | `segmented(…, { track: true })`, `Segments track`, `segmentBar({ track: true })` or `fill` | A filled track. Its radius is `--ui-choice-radius` + `--ui-track-inset`, computed; set those two, never `border-radius`. |
| Filters of a list | `filterPills` / `FilterPills` | The grey track of every choice, the chosen one on the chosen surface. They may wrap; no line under them. |
| Open documents | `tabStrip` | Tabs that own a document each. |

Run the check in the host: `check-combinations src` in its test script, and in development `warnCombinations()` from `@remixxx/ui/check-combinations`. A rule that must stay gets `/* ui-allow: hand-line, why */` on the line above.
