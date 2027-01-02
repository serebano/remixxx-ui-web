import type { ChangeHandler, Control, DomContent, Point, RootOptions } from './shell-types.js'

/** What the list sets on a row element. The host cannot reach that element itself. */
export interface RowState {
  /** aria-selected. */
  selected?: boolean
  /** aria-disabled. The row takes focus, but onSelect is not called for it. */
  disabled?: boolean
  /**
   * For role 'tree': aria-expanded on a branch, aria-level, and the place among the rows of the same branch.
   * A tree host gives `level` for every loaded row, and may give it for rows that are not loaded. A row
   * without a level counts as not loaded.
   */
  expanded?: boolean
  level?: number
  position?: number
  size?: number
  /** Text matched when the user types letters. Omit for a list without type-ahead. */
  label?: string
  /** aria-label, for a row whose content alone does not read well. */
  name?: string
  /** aria-busy, for example while the children of a branch load. */
  busy?: boolean
}

/**
 * What the user asked for in a list with several selected rows. The host works out the new selection.
 * - replace: only this row. A click, or Up, Down, Home, End and the Page keys. A key reports it also when
 *   the active row cannot move, so several selected rows always become one.
 * - toggle: add or remove this row. Cmd+click (Ctrl+click outside macOS), or Space.
 * - extend: exactly the rows from `from` to `to`, both included, in either order. Shift+click, or Shift
 *   with a key that moves the active row. `from` is the row of the last replace or toggle. It stays with its
 *   row through splice, and is the active row when there was none or its row is gone.
 * - all: every row of the list, also those that are not loaded. Cmd+A (Ctrl+A outside macOS).
 */
export type SelectIntent =
  | { kind: 'replace' | 'toggle'; index: number }
  | { kind: 'extend'; from: number; to: number }
  | { kind: 'all' }

export interface VirtualListOptions<Content> extends RootOptions {
  /** Accessible name of the list. */
  label: string
  /**
   * Number of rows. A new number means rows were added or removed at the end. For changes elsewhere
   * call splice. The number is compared with the one passed before, so passing an old number again
   * after a splice does nothing.
   */
  count: number
  /** Stable ID of the row at an index. A mounted row is reused while its ID stays in view. Called for rows in or near view only. */
  rowKey: (index: number) => string
  /** Row height in CSS pixels. With `measured` it is the estimate for rows not yet shown. */
  rowHeight: number
  /** Rows have different heights, for example wrapped lines. Each is measured when shown, and when its size changes. @default false */
  measured?: boolean
  /** Called for rows in or near view only. */
  renderRow: (index: number) => Content
  /**
   * The rows in or near view changed: `first` and `last` are both included. Called at mount and then at
   * most once per frame. For rows that arrive in pages: `count` is the host's total, renderRow draws a
   * placeholder for a row that is not loaded, rowKey gives it a key made from its index, and the host
   * loads the page and calls refresh(first, last). A fast scroll passes many ranges, so the host waits
   * for the range to rest before it asks its server and drops answers it no longer needs.
   * It is not called while `count` is 0: the host loads its first page itself.
   */
  onRangeChange?: (first: number, last: number) => void
  /** Called with renderRow. Rows get aria-setsize and aria-posinset from `count` unless it gives position and size. */
  rowState?: (index: number) => RowState
  /** Rows have the role listitem, option or treeitem. @default 'list' */
  role?: 'list' | 'listbox' | 'tree'
  /**
   * Index of the row the keyboard is on. The list is one Tab stop. Up, Down, Home, End, Page Up and
   * Page Down move it and scroll it into view. Omit for a list without keyboard rows.
   */
  active?: number
  onActiveChange?: ChangeHandler<number>
  /** Enter, or a click, on the row at this index. A click also moves `active`. Show the result through rowState. */
  onSelect?: ChangeHandler<number>
  /**
   * Present: several rows can be selected, and the list has aria-multiselectable. Needs `active` and the
   * role listbox or tree. With the role list the attribute is left out, because ARIA does not allow it
   * there: assistive technology is then not told that several rows can be selected, so choose listbox. A click and the keys above then report here, and onSelect is called only for
   * Enter and a double click, to open the row. A range may cover rows that are not loaded, so the host
   * can keep it as a range. Text in rows is not selected by Shift+click.
   */
  onSelectRows?: ChangeHandler<SelectIntent>
  /**
   * For role 'tree': the user opened or closed the branch at this index with Right or Left. The host adds
   * or removes the rows with splice and shows the result through rowState. Right on an open branch goes
   * to its first child. Left on a closed branch or a leaf goes to its parent, the nearest row before it
   * with a lower level. Rows without a level are passed over, and when no row before it has a known lower
   * level nothing moves. Without this option Left and Right do nothing.
   */
  onExpandedChange?: (index: number, expanded: boolean) => void
  /**
   * The user asked for the menu of a row: `anchor` is the row for the keyboard (Shift+F10 or the menu
   * key) or the point of a right click. Pass it to menu as `anchor`. A menu button that the host draws in
   * the row calls the host directly. A right click or these keys on a button inside a row ask for the menu
   * of that row too. The browser's own menu stays in a text field and on a link, when text inside the row
   * is selected, and when a handler inside the row has prevented the event.
   */
  onMenu?: (index: number, anchor: Element | Point) => void
  /** Stay at the end when rows are added while the user is at the end. @default false */
  followEnd?: boolean
  /**
   * Rows wider than the list: 'clip' cuts them, 'scroll' scrolls the list sideways to the widest row
   * shown so far. For wrapped rows use `measured`. @default 'clip'
   */
  overflow?: 'clip' | 'scroll'
  /** Rows rendered on the server and in the first client render, before the size of the list is known. @default 0 */
  initialRows?: number
}

export interface VirtualListHandle {
  /**
   * Rows changed at this index: `removed` rows are gone and `added` rows are there instead. Costs only
   * the changed rows and the rows in view. Scroll position, the active row and measured heights move
   * with their rows. Several calls in one frame give one update. A bounded log that drops its oldest
   * line calls splice(0, 1, 0).
   */
  splice(index: number, removed: number, added: number): void
  /**
   * The content or state of the rows from `first` to `last` changed, both included. Without `last` one
   * row, without arguments all rows. Only shown rows are rendered again. A control inside such a row that has the focus keeps
   * it: the same control of the same row, by its `data-action` or accessible name, else by its place among the controls.
   */
  refresh(first?: number, last?: number): void
  /**
   * The rows have another order, after a sort or a row that changed its place: `indexOf` gives the index a row key has now,
   * or -1 when the row is gone. The first row in view stays where it is, with the part of it that was scrolled past, in place
   * of a jump to the top; the active row is reported at its new index; a control inside a row that has the focus keeps it.
   * All shown rows are rendered again. Heights of `measured` rows go with their rows by key, so a row of two lines is as high
   * at its new index and the first row in view is right at once; a row that is new is measured as it is shown.
   * Call it after the update that gives the new `count`, for a whole new list as well.
   */
  moved(indexOf: (key: string) => number): void
  /** @default 'nearest' */
  scrollToIndex(index: number, align?: 'nearest' | 'start' | 'center' | 'end'): void
  /** Whether the list is at its end. With `followEnd` it stays so until it is moved up, also while its height changes. */
  atEnd(): boolean
  /** Element ID of a mounted row, for aria-activedescendant on a search field that keeps focus. */
  rowId(index: number): string | undefined
}

/**
 * Size: the list never asks for all rows and holds no row data, so `count` can be in the millions. Fixed
 * rows cost no memory per row, measured rows one number each. When the total height passes the largest
 * element height of the browser, the list maps the scroll position to rows itself, and every row can
 * still be reached.
 *
 * Selection belongs to the host and is shown through rowState. 'All rows that match this filter' is a
 * value the host keeps, not a list of IDs, and rowState answers from it for any index.
 *
 * Buttons, links and fields inside a row keep their own clicks: a click on one neither calls onSelect nor
 * moves `active`. With role 'list' they are ordinary Tab stops. With 'listbox' and 'tree' the list is one
 * Tab stop and the host gives them tabindex="-1", so each needs a way without the pointer: Left and Right
 * for a fold button, Shift+F10 for a menu button, and an entry in that menu for anything else.
 *
 * The active row, the row that holds focus and rows inside a text selection stay mounted when they
 * scroll away. Heights are kept in one number array and come from a ResizeObserver only. The scroll
 * position is read once per scroll event. The list holds its own position (overflow-anchor: none).
 */
export function virtualList(options: VirtualListOptions<DomContent>): Control<VirtualListOptions<DomContent>, VirtualListHandle>
