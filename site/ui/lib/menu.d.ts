import type { TypedAction } from './action-bar.js'
import type { Definition } from './core.js'
import type { Action, ChangeHandler, Control, IconName, Point, RootOptions } from './shell-types.js'

/**
 * The state of what an item stands for, as a chat or a tab. 'pending' (a spinner), 'error' (the red stop sign)
 * and 'asks' (the amber triangle: it waits for an answer) stand in place of the glyph, 'unread' is a blue dot at the end.
 */
export interface MenuMark {
  state: 'pending' | 'error' | 'asks' | 'unread'
  /** Spoken after the label: 'working', 'needs an answer'. */
  label: string
}

/** A few letters in their colours on a disc of 24, as 'Aa' for a colour theme. Its row is 34 high. Screen readers skip it. */
export interface MenuPreview {
  text: string
  /** CSS colours. */
  color: string
  background: string
}

export interface MenuAction extends Omit<Action, 'tone'> {
  kind?: 'item'
  /** 'danger': the item destroys something. 'warning': it takes a protection away, as an entry that stops asking does. */
  tone?: Action['tone'] | 'warning'
  /** The name of the typed action the item runs, as 'jobs.stop', set as data-action. @default the id, when there are args */
  action?: TypedAction['action']
  /** Its arguments, JSON values only, set as data-args. */
  args?: TypedAction['args']
  /** The state of what the item stands for. Its sign wins over glyph, dot and swatch. */
  mark?: MenuMark
  /** A second line under the label. */
  hint?: string
  /** The whole of a label that may be cut, as the path of a folder: shown by the system when the pointer rests on the item. */
  title?: string
  /** Words after the label on its line, muted: the choice an item stands for now, as 'Cloud  Default environment'. */
  note?: string
  /** Display text only, for example '⌘T'. The host owns the key binding. */
  shortcut?: string
  /**
   * Present: the item shows a check mark when true. When false it keeps the room for the mark, so the menu
   * keeps its width when the choice changes. Its role is menuitemcheckbox, or menuitemradio in
   * a group with select 'one'.
   */
  checked?: boolean
  /**
   * Present: the item turns something on and off, and shows a switch at its end in place of a check mark. Its row is
   * 40 high, and its role menuitemcheckbox: a menu may not hold the role switch. The host keeps the menu open after
   * a choice and passes the new `items`.
   */
  switch?: boolean
  /** A CSS colour, shown as a dot of 8 where the glyph would be, for a state. `glyph` wins when both are set. */
  dot?: string
  /** A CSS colour, shown as a disc of 12 where the glyph would be, for a list of colours to choose from. */
  swatch?: string
  /** Text at the end of the row, before the shortcut: a count, a date, 'Soon'. */
  detail?: string
  /** A glyph at the end of the row, for example 'external' on an item that opens the browser. */
  endGlyph?: IconName
  /** A character where the glyph would be, for example an emoji as a reaction. `glyph` wins when both are set. */
  char?: string
  /** Separate action at the end of the row. Right reaches it, Left returns. A glyph replaces the visible label. A pin takes precedence. */
  trailing?: MenuButton & { glyph?: IconName }
  /**
   * Present: a pin at the end of the row, filled when `checked`. It is a target of its own beside the item, with the role
   * menuitemcheckbox: onSelect gets its ID, never that of the item. Right goes from the item to its pin, left goes back, and
   * up and down stay among the pins. The host keeps the menu open and passes the new `items`. Not shown in a bar.
   * A row with a pin has the smaller type of 12 and is 28 high, 1 from the next.
   */
  pin?: MenuButton & { checked: boolean }
  /** A sample of type where the glyph would be, for a list of themes. `glyph` and `char` win when they are set. */
  preview?: MenuPreview
  /** Without a glyph, dot, swatch, character or sample: the label stands under the labels of the items that have a glyph. @default false */
  indent?: boolean
}

export interface MenuSubmenu {
  kind: 'submenu'
  /** Never reported. It keeps the submenu open when `items` change while it is open. */
  id: string
  label: string
  /** Words after the label on its line, muted: the choice made in the submenu. */
  note?: string
  glyph?: IconName
  /** A sample of type where the glyph would be. `glyph` wins when both are set. */
  preview?: MenuPreview
  /** Without a glyph or a sample: the label stands under the labels of the items that have a glyph. @default false */
  indent?: boolean
  disabled?: boolean
  items: readonly MenuEntry[]
  /** 'solid': the submenu shows nothing of the page behind it. It does not follow the menu. @default a little see-through */
  ground?: 'solid'
  /** A search field above the items, as in the menu itself. It is level with the item. Left at the start of its text and Escape close only the submenu. */
  search?: MenuSearch
  /** Items that stay in view at the end of the submenu while the others scroll. */
  foot?: readonly (MenuAction | MenuSubmenu)[]
  /** Width in CSS pixels. @default as wide as the longest item, at most 360 */
  width?: number
  /** The most height in CSS pixels. A longer submenu scrolls. @default the room in the area */
  maxHeight?: number
  /** While the items load: a row with a spinner and this text after the items. The submenu has aria-busy and the text is announced. */
  busy?: string
}

/** Items that belong together, with role group. */
export interface MenuGroup {
  kind: 'group'
  /** Heading, shown above the items and used as the name of the group. */
  label?: string
  /** Muted text opposite the heading, when there is no heading action. */
  detail?: string
  /** A button at the end of the heading, as 'Restore defaults'. It needs `label`. It is reached with the keyboard, but the menu does not start at it. */
  action?: MenuButton & { glyph: IconName }
  /** 'one': the checked items exclude each other, as System, Light and Dark do. @default 'many' */
  select?: 'one' | 'many'
  items: readonly (MenuAction | MenuSubmenu)[]
}

/** A button inside a row of a menu. It is chosen like an item: onSelect gets its ID, and its typed action. */
export interface MenuButton extends Pick<MenuAction, 'id' | 'disabled' | 'action' | 'args'> {
  /** Its name, spoken and not shown: 'Zoom in'. */
  label: string
}

/**
 * A row that changes a value in steps, as a zoom does: less, the value, more, and a button that sets it back.
 * The host keeps the menu open after a step and passes the new `items`. The new value is then announced.
 * The row is a group with the label and the value as its name, and its buttons are menu items: a menu may hold
 * no spin button and no other control. For the up and down arrows the row is one stop, left and right go through
 * its buttons.
 */
export interface MenuStepper {
  kind: 'stepper'
  label: string
  /** As it is shown: '100%'. */
  value: string
  less: MenuButton
  more: MenuButton
  reset?: MenuButton
}

/**
 * What the menu is about, as the name of a file, with an icon. Put it first and a separator after it. It is not an
 * item, and assistive technology does not read it: say the same in the `label` of the menu.
 */
export interface MenuHead {
  kind: 'head'
  label: string
  glyph?: IconName
}

/**
 * A sentence among the items, as why a list is empty. It wraps to the width of the menu and does not widen it, so give a
 * menu with little else a `width`. It is not an item: it is read as part of the description of the menu.
 */
export interface MenuNote {
  kind: 'note'
  label: string
}

export interface MenuSeparator { kind: 'separator' }

export type MenuEntry = MenuAction | MenuSubmenu | MenuGroup | MenuStepper | MenuHead | MenuNote | MenuSeparator

/** A search field as the first row of a menu or a submenu. It keeps its own text, and starts empty at every opening. */
export interface MenuSearch {
  /** Shown in the empty field. */
  placeholder: string
  /** Accessible name of the field. @default the placeholder */
  label?: string
  /** Shown and announced when no item is left. */
  empty: string
  /** The words announced for the number of items left, after every change of the text, as '3 results'. */
  count?: (items: number) => string
  /**
   * The most items drawn. A menu that holds more draws the first ones and a quiet line that says how many more there are;
   * typing looks through all of them. So a menu of fifty thousand things opens as fast as one of ten. Infinity draws all.
   * @default 200
   */
  most?: number
  /** The line under the items when there are more than are drawn. @default the word `moreRows`: '49,800 more. Search to find them.' */
  more?: (left: number) => string
  /**
   * false: no line under the field, and the list begins 4 higher, as a list of languages in the settings.
   * 'flush': no line, and the list begins right under the field, as a short list of files. @default true
   */
  line?: boolean | 'flush'
  /**
   * Present: called with the text at every change, and the host passes the `items` that fit. Absent: the
   * menu shows the items whose label or hint contains the text, without regard to case. Groups and
   * separators that are left without items disappear. Items of a submenu are only searched by a field of its own.
   * The field is empty at every opening, without a call: a host that filters passes all its `items` again when it opens the menu.
   */
  onSearch?: ChangeHandler<string>
}

export interface MenuOptions extends RootOptions {
  /** Accessible name of the menu. */
  label: string
  items: readonly MenuEntry[]
  /**
   * Where the menu is open: next to an element, or at a point, as for a context menu. null means closed.
   * On an element the menu sets aria-haspopup when it first opens there, and aria-expanded while it is open.
   */
  anchor: Element | Point | null
  /**
   * Side of an element anchor the menu opens on, and the edge it lines up with. It flips when there is no room.
   * 'start' and 'end' open it beside the anchor, as the More menu of a sidebar: its first item is level with
   * the anchor, and `align` is not used. 'center' puts the middle of the menu on the middle of the anchor. Near an
   * edge of the window it moves only as far as it must, and stops 7 from it. @default 'bottom' and 'start'
   */
  side?: 'top' | 'bottom' | 'start' | 'end'
  align?: 'start' | 'center' | 'end'
  /**
   * Width in CSS pixels, or 'anchor' for the width of the anchor element, as the menus of a composer.
   * @default as wide as the longest item, at most 360
   */
  width?: number | 'anchor'
  /** The most height in CSS pixels. A longer menu scrolls, as a list of 240 by 365 with a search field. @default the room in the area */
  maxHeight?: number
  /**
   * Size of the second line of the items. 'small': 12 px and muted, rows of 42.6. 'medium': 12 px and less muted,
   * rows of 46.6 (30.6 without one), for a list where the descriptions matter for the choice. 'body': the size of the label, rows of 51,
   * as the menus of a settings page. 'body-compact': the same with the second line 2 nearer, rows of 49.
   * 'large': 12 px and muted in rows of 54, as the menu that changes between two places of an app.
   * 'roomy': 12 px and muted in rows of 56 with an icon of 20 and more air around them, for a few choices that need a sentence each. @default 'small'
   */
  hintSize?: 'small' | 'medium' | 'body' | 'body-compact' | 'large' | 'roomy'
  /**
   * 'bar': the items stand in one line on a capsule, each a round button of 36 that shows its `char` or `glyph`, as the
   * reactions to a message. The label is the name and the tooltip of the item, and the arrow keys along the line move through it.
   * Submenus keep the form of a list. @default a list
   */
  layout?: 'bar'
  /** 'capsule': the shortcuts stand on a filled capsule, as in a list of commands to learn. @default plain text */
  keys?: 'capsule'
  /** 'medium': labels of weight 500, as a menu on a button whose own label has that weight. Check marks then stand 8.6 from the longest label and not 6. @default the weight of the text, 400 */
  labels?: 'medium'
  /**
   * 'chosen': only the checked items have room for a check mark, so the menu is as wide as its longest row as it is shown, and may
   * change its width with the choice. For the menu and its submenus. @default every item that can be checked has the room
   */
  marks?: 'chosen'
  /** 'solid': the menu shows nothing of the page behind it, as over a file or a diff. A submenu has its own `ground`. @default a little see-through */
  ground?: 'solid'
  /** 'large': rows of 36, as a short menu of filters. @default rows of the menu token */
  rows?: 'large'
  /** A search field above the items, for a long menu. Typing goes there, and the arrow keys still move through the items. */
  search?: MenuSearch
  /**
   * Items that stay in view at the end while the others scroll, as 'Open a folder…' under a long list. They are the last
   * items for the arrow keys, a search never hides them, and the line that says nothing was found stays above them.
   */
  foot?: readonly (MenuAction | MenuSubmenu)[]
  /** While the items load: a row with a spinner and this text after the items. The menu has aria-busy and the text is announced. */
  busy?: string
  /** The area the menu and its submenus stay in, for example the part of the window not covered by a native view. @default the viewport */
  within?: Element
  /** ID of the chosen item, and its typed action when it has `action` or `args`. The host then sets `anchor` to null. */
  onSelect: (id: string, typed?: TypedAction) => void
  /** Escape, a press outside, or focus that left. The host sets `anchor` to null. */
  onClose: () => void
}

/**
 * New form of menu. The positional form in index.d.ts stays as it is.
 *
 * Roles menu, group, menuitem, menuitemcheckbox, menuitemradio and separator. Arrow keys, Home, End and
 * typing a letter move through the items, disabled ones included. Right and left arrows open and close a
 * submenu. Focus stays on the item with the same ID when `items` change while open.
 * IDs are unique among the items of one menu or submenu.
 * Opening: the first item is marked when the keyboard opened the menu (the anchor, or for a point the
 * focused element, matches :focus-visible), and in a menu with `search`. Otherwise no item is marked.
 * Place: in the DOM form a menu that is not in the document when it opens is placed in the themed root of
 * its anchor, and one opened from inside a modal dialog moves into that dialog while it is open. In React
 * render the Menu inside the dialog. `className` and `id` of the React form are on the root element,
 * which has no size: the surfaces inside it are `.ui-menu`.
 * Pointer: the menu answers on pointer down. The press that opened it never closes it on release. A
 * press, a drag and a release on an item chooses it. A press on the anchor element is not a press
 * outside: the menu calls nothing, and the host's own handler for that press closes it.
 * Focus: on close it returns to the anchor element, or for a point to the element that had focus when
 * the menu opened. It returns only if focus is still in the menu or on the body, so a dialog opened
 * from onSelect keeps it. If that element is gone, focus is left alone.
 * Closing: a closing menu is inert and keeps its last place and items until it has faded, whatever
 * `anchor` and `items` say by then. Opened again in that time, it continues from where it is.
 */
export function menu(options: MenuOptions): Control<MenuOptions>
/** The definition that the DOM form and the React form share. */
export const definition: Definition<MenuOptions>
