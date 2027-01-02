import type { Child, Choice, Segment, IconName, PressHandler, ChangeHandler, StatusTone, ButtonOptions } from './index.js'

type Tone = StatusTone | 'active' | 'neutral'
export function statusPill(label: string, tone?: Tone): HTMLSpanElement
export function statusPill<T>(label: string, tone: Tone, create: (
  tag: 'span', props: { className: string, 'data-tone': Tone, 'data-component': string }, text: string
) => T): T
export interface ColorMarkOptions {
  /** 'small' is 8 px, for a dense row or a legend. Default: 14 px. */
  size?: 'small'
}
/**
 * Colour mark: a round mark in a colour of the data, before the name of what has that colour (a workspace, a label,
 * a series). With `name` it is an image with that name ('Violet'); without a name it is hidden from assistive
 * technology, for a place where the words beside it say it all. The colour never stands alone for a state: use a
 * status pill for that. The colour is a hex colour, a colour name, or rgb(), hsl(), oklch(), color-mix(), light-dark()
 * or var(); anything else throws a RangeError, so that a value from data never writes other style.
 */
export function colorMark(color: string, name?: string, options?: ColorMarkOptions): HTMLSpanElement
export function colorMark<T>(color: string, name: string | undefined, options: ColorMarkOptions, create: (
  tag: 'span', props: { className: string, 'data-component': string, 'data-size'?: 'small', style: string, role?: 'img', 'aria-label'?: string, 'aria-hidden'?: 'true' }
) => T): T
export interface MeterOptions {
  /** 'warning' for nearly full, 'full' for no room left. Default: the action colour. */
  tone?: 'warning' | 'full'
  /** 'small' is 3 px high, for a row. Default: 5 px. */
  size?: 'small'
  /** Height of the bar in px, when neither size fits. */
  height?: number
}
export function meterBar(label: string, value: number, max?: number, options?: MeterOptions): HTMLMeterElement
export function stackedMeter(label: string, segments: readonly { value: number; color: string; description: string }[], options?: { tone?: 'neutral' }): HTMLDivElement
type TrendOptions = { smooth?: false, partialIndex?: number }
export function sparkline(label: string, values: readonly (number | null)[], style?: 'line' | 'bars', options?: TrendOptions): SVGSVGElement
/** With the `createElement` of a host it draws the same tree there, on a server too. */
export function sparkline<T>(label: string, values: readonly (number | null)[], style: 'line' | 'bars', create: (
  tag: 'svg' | 'desc' | 'rect' | 'polyline' | 'circle' | 'line', props: Record<string, string>, ...children: (T | string)[]
) => T, options?: TrendOptions): T
export function statTile(label: string, value: string, hint?: string, accessory?: Node): HTMLDivElement
export function statTile<T>(
  label: T, value: T, hint: T | undefined, accessory: T | undefined,
  create: (tag: 'div' | 'small' | 'span', props: { className: string, 'data-component'?: string },
    ...children: (T | null | undefined)[]) => T
): T
export function progressBar(label: string, value?: number | null): HTMLProgressElement
export function progressBar<T>(label: string, value: number | null, create: (
  tag: 'progress', props: { className: string, 'data-component': string, 'aria-label': string, max: number, value?: number | undefined }
) => T): T
export function progressRow(label: string, value?: number | null, hint?: string): HTMLDivElement
/** `size: 'large'`: the first page of a feature, in the middle of its place, with the mark on a tile and the buttons of a stack one under the other, equally wide. `size: 'page'`: a quiet page in the middle of a window body, over a composer dock too. */
export function emptyState(label: string, message: string, glyph?: IconName, action?: Node | readonly Node[], options?: { size?: 'large' | 'page' }): HTMLDivElement
/**
 * Not for Remixxx surfaces: there the one sign of unknown waiting is the mark of the library (spinner), in the middle of the area that loads. No part of this library draws a skeleton by itself.
 * `picture`: each row is a disc of 32 and two bars, as people or notifications that load, 62 apart. The label is announced; the rows are silent.
 */
export function skeleton(label: string, rows?: number, options?: { picture?: boolean, layout?: 'cards' | 'tiles' | 'grid' }): HTMLDivElement
export type TableSort = { index: number, order: 'ascending' | 'descending' }
export function dataTable(label: string, columns: readonly (string | { label: string; width?: string; spoken?: boolean; tooltip?: string })[], rows: readonly (readonly (string | number | Element)[])[], onSort?: ChangeHandler<TableSort> | false, options?: {
  /** Arrow keys between the cells, with the rows as one tab stop: for a table with controls in its cells. The same keys as `grid` of the React DataTable. @default false */
  grid?: boolean
}): HTMLDivElement & {
  dispose(): void
  /** Keep the current sort. Omit the predicate to restore all rows. Returns the visible count. */
  setFilter(predicate?: (row: readonly (string | number)[], sourceIndex: number) => boolean): number
}
/** The attributes of a panel that `pageTabs` or `PageTabs` controls by its ID. `value` is the chosen page. */
export function tabPanel(id: string, value: string): { id: string, role: 'tabpanel', 'aria-labelledby': string }
/**
 * Controlled section picker. setValue is silent. Call dispose on unmount.
 * `panel`: the element the choice changes, or its ID when the host draws it. With it the choices are tabs of that panel
 * for a screen reader. With an ID, put the attributes of `tabPanel(id, value)` on the element.
 * `look: 'pills'`: free pills of 32 in the middle of the line, as the sections of a profile in a narrow pane.
 * `look: 'line'`: words on the line of the header; the chosen one has a line of 2 in the accent. Pills never stand on a line:
 * the bar of a page draws the line of the header for 'line' alone.
 * An item with a `glyph` has its icon before the label. Where the bar has no room, the select includes counts and reasons. Start with an enabled value.
 */
export function pageTabs<const T extends string>(label: string, items: readonly (Segment<T> & { count?: number | null, disabled?: boolean, reason?: string })[], value: T, onChange?: ChangeHandler<T>, options?: { panel?: HTMLElement | string, look?: 'pills' | 'line', /** The room of a count in digits, kept from the start: a count given as null until it comes moves no tab when it arrives. */ countDigits?: number }): HTMLDivElement & {
  setValue(next: T): void
  dispose(): void
}
export function tabStrip<const T>(label: string, tabs: readonly (Choice<T> & { content: Child })[], selected: T, onChange?: ChangeHandler<T>): HTMLDivElement
/** A step with `href` is a link: a plain press is reported through onSelect, and the browser handles a press with a modifier key. */
/** `inset: true`: the path is the first thing of a page and keeps the room of the page at its sides and above it. */
export function breadcrumbs<const T>(label: string, items: readonly (Choice<T> & { href?: string })[], onSelect: ChangeHandler<T>, options?: { inset?: boolean }): HTMLElement
export function workspacePicker<const T extends string>(label: string, items: readonly Choice<T>[], selected: T, onChange?: ChangeHandler<T>): HTMLLabelElement
export function keycap(text: string): HTMLElement
export function avatarButton(label: string, initials: string, onPress?: PressHandler): HTMLButtonElement
export interface ActivityAction {
  label: string
  /** Accessible name where the label alone does not say what it acts on: 'Retire the enrollment of Studio Mac' for 'Retire enrollment…'. */
  name?: string
  /** Red, for an action that removes or revokes. The host confirms it. @default false */
  danger?: boolean
  /** Stays in the Tab order of the browser's disabled buttons: it cannot be pressed or focused. @default false */
  disabled?: boolean
  onPress?: PressHandler
}
export interface ActivityEntry {
  title: string
  detail?: string
  time?: string
  /** @default 'clock' */
  glyph?: IconName
  /** Small buttons at the end of the row, each a Tab stop, in this order. In a list narrower than 420 px they stand under the text. */
  actions?: readonly ActivityAction[]
}
/**
 * Events in order, as an ordered list: a sign, a title with an optional detail, and a time. An entry with
 * `actions` has its buttons at the end of its row. Entries without them are drawn as in a list with none.
 */
export function activityList(label: string, entries: readonly ActivityEntry[]): HTMLOListElement
export function logViewport(label: string): HTMLPreElement
export function logBox(label: string, lines: readonly string[]): HTMLDivElement
export function jobCard(name: string, options: {status: string, tone?: Tone, progress?: number, hint?: string, action?: Node}): HTMLDivElement
export function reviewCard<const T>(name: string, summary: string, actions: readonly (Choice<T> & Pick<ButtonOptions,'tone' | 'disabled'>)[], onSelect: ChangeHandler<T>): HTMLDivElement
export function settingsCard(name: string, ...rows: Child[]): HTMLElement
export interface NumericOptions {
  value: number, min: number, max: number, step?: number, onChange?: ChangeHandler<number>
  /**
   * The unit of the value: 's', '%'. A number field shows it after the number in the same box and adds it to its name
   * ('Timeout, s'). A range shows it in its readout and says it as its value: '100%', '25 s'.
   */
  unit?: string
}
export interface NumberOptions extends NumericOptions {
  /**
   * The value has a fraction. The field shows it with the decimal sign of the app (the language of labels.d.ts),
   * not of the system, and takes a point or a comma. It is a text field with the role spinbutton: the arrows
   * step by `step`, and a value between steps is allowed. Read it through `onChange`, not from the element.
   * @default false
   */
  decimal?: boolean
}
/** With `unit` the element is the box of the field and its unit, and `input` on it is the field. */
export function numberField(label: string, options: NumberOptions & { unit: string }): HTMLSpanElement & { input: HTMLInputElement }
export function numberField(label: string, options: NumberOptions): HTMLInputElement
/** `readout: false`: without the number after it. */
export function rangeField(label: string, options: NumericOptions & { readout?: boolean }): HTMLDivElement
export function textEditor(label: string, value?: string, onInput?: ChangeHandler<string>, options?: {
  rows?: number, placeholder?: string, compact?: boolean,
  /** Without a frame: the text is the page. It grows with its text where the engine can do that. */
  plain?: boolean
}): HTMLTextAreaElement
/** `onConfirm` gets what the person typed, as written (the match itself ignores case and the spaces around). The field is empty by then. */
export function typedConfirmation(options: {title: string, description: string, phrase: string, action: string, onConfirm: (typed: string) => void, onCancel?: () => void, busy?: boolean}): HTMLFormElement
export interface MaskedFieldOptions {
  placeholder?: string
  /**
   * Says that the secret is kept elsewhere: 'Saved in the Keychain'. The page then never holds it. The words stand
   * in place of the field with a button that brings the empty field.
   */
  saved?: string
  /** @default 'Replace' */
  replaceLabel?: string
  /** After Replace was pressed and the empty field has the focus. */
  onReplace?: () => void
}
export function maskedField(label: string, onChange?: ChangeHandler<string>, options?: MaskedFieldOptions & { saved?: undefined }): HTMLInputElement
export function maskedField(label: string, onChange: ChangeHandler<string> | undefined, options: MaskedFieldOptions & { saved: string }): HTMLSpanElement
export function stepper(label: string, options: NumericOptions): HTMLDivElement
export interface ReviewChoice<T> extends Choice<T> { detail: string, status?: string, tone?: Tone, checked?: boolean }
export function reviewList<const T>(label: string, items: readonly ReviewChoice<T>[], onChange?: ChangeHandler<readonly T[]>): HTMLUListElement
export type PreviewLoader = () => HTMLImageElement | Promise<HTMLImageElement>
export function reviewPicture(label: string, load: PreviewLoader, onShown?: ChangeHandler<boolean>): HTMLDivElement
export function reviewThumb(label: string, load: PreviewLoader): HTMLDivElement
export function reviewChecks(label: string, checks: readonly { name: string, state: 'passed' | 'failed' | 'pending' | 'skipped', detail?: string }[]): HTMLDetailsElement
