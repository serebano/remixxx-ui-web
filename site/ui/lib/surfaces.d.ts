import type { IconName } from './index.js'
import type { Labels } from './labels.js'
import type { Control } from './shell-types.js'

export interface SurfaceSection {
  label: string
  content: Node | string
}
export interface AccordionItem extends Omit<SurfaceSection, 'label'> {
  /** Text or a non-interactive DOM node with an accessible name. */
  label: string | Node
  expanded?: boolean
}
export function accordion(items: readonly AccordionItem[], options?: {
  label?: string
  multiple?: boolean
  /** One frame around the sections, with a filled line for each heading. A table fills its section. @default false */
  framed?: boolean
  onChange?: (index: number, expanded: boolean) => void
}): HTMLDivElement

/** Slide indexes start at zero. */
export function carousel(slides: readonly SurfaceSection[], options?: {
  label?: string
  initial?: number
  onChange?: (index: number) => void
}): HTMLDivElement

export interface SurfaceItem<Value = string> {
  label: string
  glyph?: IconName
  value: Value
}
export function contextMenu<Value>(trigger: HTMLButtonElement, items: readonly SurfaceItem<Value>[], onSelect?: (value: Value) => void): HTMLDivElement
export function drawer(trigger: HTMLButtonElement, title: string, content: Node | string): HTMLDivElement
export interface PopoverOptions {
  /**
   * false leaves out the title and the close button. The title stays the name of the popover; Escape and a press outside close it.
   * The focus goes to the first control inside that has `autofocus` or `data-autofocus` and is neither disabled nor hidden, such as the field of a search picker or of a form,
   * else to the close button, or without a title to the popover. It is there as soon as the popover opens: a host needs no focus() of its own, and the text of a field is marked.
   * A host that calls blur() on that field in the same click finds the focus in the popover all the same. To keep it out, give it to another element.
   */
  header?: boolean
  /** Under the middle of the button, or with both starts or both ends in line. @default 'center' */
  align?: 'center' | 'start' | 'end'
  /**
   * A popover around one part that has its own rows, as a file tree or the steps of a path: 4 px of room around it, and
   * as wide as that part, at most 576. Use it with `header: false`. @default false
   */
  fit?: boolean
  /** Width in CSS pixels, for example for a panel of notifications. @default 264, 300 without a header, or the width of the part with `fit` */
  width?: number
  /** Height in CSS pixels, for a part that scrolls inside, as a tree. @default as high as the content */
  height?: number
  /**
   * Buttons at the end of the head, as a filter and 'Mark all as read'. The popover is then a panel: a head of 44 with the title and
   * a line under it, also with `header: false`, and no close button. Escape, its own button and a press outside close it; with `stay`
   * a press outside does not. The content brings its own room and reaches the edges; with `fill` its sections keep 12 at the sides.
   */
  tools?: readonly Node[]
  /** Room between the button and the popover, in CSS pixels. @default 6 */
  gap?: number
  /** It stays while the user works beside it and while menus open, until its button or Escape in it closes it. @default false */
  stay?: boolean
  /**
   * It reaches from its button down to the end of the window, for facts about what is open: each child of the content is a section
   * with a line above it. Good sections are a stack of a name and a place, a factList with `columns`, and navSection with rows 'small'. @default false
   */
  fill?: boolean
}
export function popover(trigger: HTMLButtonElement, title: string, content: Node | string, options?: PopoverOptions): HTMLDivElement
export function tooltip(trigger: HTMLElement, text: string): HTMLDivElement

export interface PaginationOptions {
  /**
   * How many pages there are, 1 or more: an empty list has one page, and 0 is a RangeError. With fewer than before, the last one
   * is shown and is the page from then on, without a call of `onChange`. A `page` the host still gives in React counts again with the next total.
   * null or left out: the number of pages is not known (yet). The part then shows the two arrows and the page in words, and
   * `hasNext` says whether the next arrow can be pressed. The numbers appear when the total is given.
   */
  total?: number | null
  /** Without a `total`: whether a page follows this one. @default false */
  hasNext?: boolean
  /**
   * Page numbers start at one, and a page above `total` that was not given before is a RangeError. A press shows its page at once, and that
   * stays until another page or another total is given. Without it the part keeps the page itself, from the first on.
   */
  page?: number
  label?: string
  /**
   * The page in words between the two arrows, without numbers to press. Without it: where the nearest container (a parent with
   * `container-type`, as every `DataTable` is) or the window is too narrow for the numbers. false: never.
   */
  compact?: boolean
  labels?: Partial<Pick<Labels, 'previousPage' | 'nextPage' | 'pageOf'>>
  /** A press or a key. `update` does not call it. */
  onChange?: (page: number) => void
}
/**
 * Up to seven pages each have a button. With more, the first page, the three around this one and the last, or five in a row at an end, with dots where pages are left out, between arrows for the previous and the next page.
 * The arrow keys (turned round in right-to-left text), Home and End turn the pages too. `update({ page, total })` changes the numbers in place and keeps the focus.
 */
export function pagination(options: PaginationOptions): HTMLDivElement & Control<PaginationOptions>

export interface TreeItem<Value = string> extends SurfaceItem<Value> {
  expanded?: boolean
  children?: readonly TreeItem<Value>[]
}
export function treeView<Value>(items: readonly TreeItem<Value>[], options?: {
  label?: string
  onSelect?: (value: Value) => void
}): HTMLDivElement

export interface NoticeOptions {
  action?: { label: string, run: () => void }
  onDismiss?: () => void
}
/** Mount before calling showPopover(). Duration is in milliseconds. Zero disables auto-dismiss. */
export function toast(text: string, options?: NoticeOptions & { duration?: number }): HTMLDivElement
export function announcement(text: string, options?: NoticeOptions): HTMLDivElement
