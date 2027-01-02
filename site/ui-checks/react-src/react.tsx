"use client";
import * as ui from "./index.js";
import { iconFill, iconPath } from "./icons.js";
import "./icons-more.js";
import { glyphAttrs } from "./glyph.js";
import { createElement, useCallback, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ChangeEvent, type ComponentPropsWithRef, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode, type Ref, type RefObject } from "react";
import { type ButtonOptions, type IconName, type StatusTone } from "./index.js";
import { react } from "./core.js";
import { composed, composing } from "./composed.js";
import type { PaginationOptions } from "./surfaces.js";
import { definition as paginationDefinition } from "./pagination.js";
import { definition as menuDefinition, type MenuOptions } from "./menu.js";
import { definition as markDefinition, type MarkOptions } from "./mark.js";
import { definition as timelineDefinition, type TimelineOptions } from "./timeline.js";
export type { TimelineRow } from "./timeline.js";
import { searchBox } from "./search-box.js";
import { keepSegment, showSegment } from "./segment-view.js";
import { selectList } from "./select-list.js";
import { tooltip } from "./tooltip.js";
import { tableKeys } from "./table-keys.js";

const focusables = "select,button,input,textarea";
// For a control the host builds itself: the binding owns an otherwise empty host. The controls of this file are elements of React.
export function useControl<T extends Element, H extends HTMLElement = HTMLSpanElement>(
  revision: string, create: () => T, sync?: (control: T) => void,
) {
  const root = useRef<H>(null);
  const factory = useRef(create);
  const current = useRef<T | null>(null);
  useLayoutEffect(() => { factory.current = create; });
  useLayoutEffect(() => {
    const host = root.current!;
    const control = factory.current();
    current.current = control;
    host.replaceChildren(control);
    const restore = host.dataset.restore;
    if (control.matches("textarea[autofocus]")) host.querySelector("textarea")?.focus();
    else if (restore !== undefined) {
      const nodes = host.querySelectorAll<HTMLElement>(focusables);
      const next = nodes[Number(restore)];
      (next && !next.matches(":disabled") ? next : host.querySelector<HTMLElement>('[aria-current="page"],select,button:enabled,input'))
        ?.focus({ preventScroll: true });
      delete host.dataset.restore;
    }
    return () => {
      const active = host.ownerDocument.activeElement;
      if (active && host.contains(active)) {
        host.dataset.restore = String(Array.from(host.querySelectorAll(focusables)).indexOf(active));
      }
      current.current = null;
      if ("dispose" in control && typeof control.dispose === "function") control.dispose();
      // Closing an open select first lets it release global scroll/resize observers.
      for (const pop of host.querySelectorAll<HTMLElement>("[popover]")) {
        if (typeof pop.hidePopover === "function" && pop.matches(":popover-open")) pop.hidePopover();
      }
      control.remove();
    };
  }, [revision]);
  useLayoutEffect(() => { if (current.current) sync?.(current.current); }, [sync, revision]);
  return root;
}

export function PasswordField({ className = "", ...props }:
  Omit<ComponentPropsWithRef<"input">, "type" | "value" | "defaultValue">) {
  return <input {...props} type="password" className={"r-field " + className} data-component="Field" data-variant="form" />;
}

const Mark: (props: MarkOptions) => import("react").JSX.Element = /* @__PURE__ */ react(markDefinition, { createElement, useId, useLayoutEffect, useState, useSyncExternalStore });

export function Spinner({ label, decorative, role = "status" }: {
  label?: string;
  /** Beside words that already say it: hidden from assistive technology, so nothing is announced. */
  decorative?: boolean;
  /** 'status' is announced when it appears; 'none' leaves that to a live region around it. @default 'status' */
  role?: "status" | "none";
}) {
  // A span where the plain form has a div: it may stand in a paragraph, and in server markup a div would end that.
  return <span className="rd-inline-host"><span className="rk-row" role={decorative || role === "none" ? undefined : "status"} aria-hidden={decorative || undefined}><Mark size={17} state="working" className="ui-spin rk-spin" />{decorative ? null : label}</span></span>;
}

/** The one loading sign of a page or an area: the mark, 32 px, in the middle of the space it is given. The label is spoken. */
export function Loading({ label, decorative, role = "status" }: { label?: string; decorative?: boolean; role?: "status" | "none" }) {
  return <span className="rd-inline-host"><span className="rk-loading" role={decorative || role === "none" ? undefined : "status"} aria-hidden={decorative || undefined}><Mark size={32} state="working" className="ui-spin rk-spin" />{decorative ? null : <span className="rd-said">{label}</span>}</span></span>;
}

export function Toggle({ label, checked, onChange, controlOnly, disabled }: {
  label: string; checked: boolean; onChange(value: boolean): void;
} & ({ controlOnly: true; disabled?: boolean } | { controlOnly?: false; disabled?: never })) {
  const input = useRef<HTMLInputElement>(null);
  // Beside its text the switch shows a press at once, before the host answers, and follows the host after that.
  useLayoutEffect(() => { if (!controlOnly && input.current!.checked !== checked) input.current!.checked = checked; }, [checked, label, controlOnly]);
  const props = { ref: input, type: "checkbox", role: "switch", className: "r-switch", "aria-label": label, "data-component": "Switch",
    onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.checked) };
  if (controlOnly) return <input {...props} checked={checked} disabled={disabled} />;
  return <label className="rd-line"><span className="rd-inline-host"><input {...props} defaultChecked={checked} /></span>{label}</label>;
}

type Choice = { id: string; label: string };
type Options<Item = Choice> = { label: string; value: string; options: readonly (string | Item)[]; onChange(value: string): void };
/** `glyph`: an icon before the label. The select that stands for tabs without room shows the labels alone. */
/** `only`: the segment shows its icon alone, and its label is its name and its tooltip. It needs a `glyph`. */
type TabState = { /** null: still to come. With `countDigits` its room is kept. */ count?: number | null; disabled?: boolean; reason?: string };
type Tab = Choice & { glyph?: IconName; only?: boolean };
function choices(options: Options<Tab>["options"]): Items {
  return options.map(o => typeof o === "string" ? { label:o, value:o } : { ...o, value:o.id, only:o.only && !!o.glyph });
}

type Items = readonly (TabState & { label: string; value: string; glyph?: IconName; only?: boolean })[];
const counted = (item: Items[number]) => item.count == null ? item.label : item.label + " (" + item.count + ")";

// The list of the library on a native select, from the first commit until it leaves. The one effect every select here has.
function useList(input: RefObject<HTMLSelectElement | null>, align?: "start" | "end", plain = false) {
  const list = useRef<ReturnType<typeof selectList>>(undefined);
  useLayoutEffect(() => {
    if (plain) return;
    const control = list.current = selectList(input.current!, input.current!.parentNode!, { align });
    return () => { list.current = undefined; control?.release(); };
  }, [plain, align]);
  return list;
}

// The select of FilterSelect, Select and PageTabs, with the markup of select(). It shows a choice at once, before the host
// answers, and follows the host when that gives a value, items or a name. `onChange` gets the select itself.
function disabledReasons(items: Items) {
  return items.filter(item => item.disabled && item.reason).map(item => item.label + ": " + item.reason).join(". ") || undefined;
}
function Picker({ label, items, value, onChange, align, fit, disabled, placeholder }: {
  label: string; items: Items; value: string; onChange(input: HTMLSelectElement): void;
  align?: "start" | "end"; fit?: boolean; disabled?: boolean; placeholder?: boolean;
}) {
  const own = useRef<HTMLSelectElement>(null), list = useList(own, align);
  useLayoutEffect(() => {
    // A value that no option has leaves the select empty: the first option would name a choice nobody made.
    if (own.current!.value !== value) own.current!.value = value;
    list.current?.refresh();
  }, [label, items, value, disabled, placeholder]);
  return <span className="r-select" data-component="Select" data-fit={fit ? "" : undefined}>
    <select ref={own} className="r-field" aria-label={label} aria-description={disabledReasons(items)} defaultValue={value} disabled={disabled} onChange={event => onChange(event.currentTarget)}>
      {items.map((item, i) => <option key={i} value={item.value} disabled={item.disabled || (placeholder && !i)}>{counted(item)}{item.disabled && item.reason && " — " + item.reason}</option>)}
    </select><Glyph name="chevronDown" size={14} />
  </span>;
}

const MenuPart = react(menuDefinition, { createElement, useCallback, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } as never) as unknown as (props: MenuOptions) => ReactNode;

/**
 * A filter with several choices at once, as the areas of a log. The button says the choice; the menu stays open while
 * its items are checked and unchecked, and its first item takes every choice away.
 */
export function FilterChoices({ label, values, options, all, onChange, align, summary }: {
  label: string; values: readonly string[]; options: readonly (string | { id: string; label: string })[];
  /** On the button while nothing is chosen, and the first item of the menu: 'All areas'. */
  all: string;
  onChange(values: string[]): void; align?: "start" | "end";
  /** The words for several choices: count => count + ' areas'. Without it: the first one and how many more, 'Hub +2'. */
  summary?: (count: number) => string;
}) {
  const own = useRef<HTMLButtonElement>(null), [open, setOpen] = useState(false);
  const list = useMemo(() => options.map(o => typeof o === "string" ? { id: o, label: o.charAt(0).toUpperCase() + o.slice(1) } : o), [options]);
  const chosen = list.filter(o => values.includes(o.id));
  const words = !chosen.length ? all : chosen.length === 1 ? chosen[0].label : summary ? summary(chosen.length) : chosen[0].label + " +" + (chosen.length - 1);
  const items = useMemo(() => [
    { id: "\u0000all", label: all, checked: !chosen.length },
    { kind: "separator" as const },
    { kind: "group" as const, select: "many" as const, items: list.map(o => ({ id: o.id, label: o.label, checked: values.includes(o.id) })) },
  ], [list, values, all]);
  return <span className="rd-control-host">
    <span className="r-select" data-component="FilterChoices" data-chosen={chosen.length || undefined}>
      <button ref={own} type="button" className="r-field" aria-label={label + ": " + (chosen.length > 1 ? chosen.map(o => o.label).join(", ") : words)} onClick={() => setOpen(!open)}>{words}</button>
      <Glyph name="chevronDown" size={14} />
    </span>
    <MenuPart label={label} items={items} anchor={open ? own.current : null} align={align}
      onSelect={id => onChange(id === "\u0000all" ? [] : list.filter(o => o.id === id ? !values.includes(id) : values.includes(o.id)).map(o => o.id))}
      onClose={() => setOpen(false)} />
  </span>;
}

export function FilterSelect({ label, value, options, all, onChange, align, fit }: Options & {
  all?: string; align?: "start" | "end";
  /** As wide as the chosen value. */
  fit?: boolean;
}) {
  const items = useMemo(() => {
    const result = options.map(o => typeof o === "string"
      ? { value: o, label: o.charAt(0).toUpperCase() + o.slice(1) } : { value: o.id, label: o.label });
    if (all !== undefined) result.unshift({ value: "", label: all });
    return result;
  }, [options, all]);
  return <span className="rd-control-host"><Picker label={label} items={items} value={value} onChange={input => onChange(input.value)} align={align} fit={fit} /></span>;
}

// The choice on screen. A press shows at once, and the host decides with its next value or options.
function useChoice(value: string, items: Items) {
  const [press, setPress] = useState<{ value: string; items: Items; to: string } | null>(null);
  const ahead = press !== null && press.value === value && press.items === items;
  if (press !== null && !ahead) setPress(null);
  return [ahead ? press.to : value, (to: string) => setPress({ value, items, to })] as const;
}

const pressed = (button: Element) => button.getAttribute("aria-pressed") === "true" || button.getAttribute("aria-selected") === "true";
function walk(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
  const bar = event.currentTarget, buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>("button:enabled"));
  const index = buttons.indexOf(event.target as HTMLButtonElement), step = bar.closest("[dir]")?.getAttribute("dir") === "rtl" ? -1 : 1;
  const next = { Home: 0, End: buttons.length - 1, ArrowRight: index + step, ArrowLeft: index - step }[event.key];
  if (index < 0 || next === undefined) return;
  event.preventDefault();
  event.stopPropagation();
  const button = buttons[(next + buttons.length) % buttons.length];
  button.focus({ preventScroll: true });
  showSegment(bar, button);
  if (!pressed(button)) button.click();
}

// The buttons of PageTabs and Segments, with the markup of segmented(). Each keeps its element by its value.
// The focus stays in the bar when its button leaves. With `follow` it goes along with the choice.
function Bar({ label, items, value, onPress, panel, follow, root, tone, track, pills, room }: {
  label: string; items: Items; value: string; onPress(value: string): void; panel?: string; follow?: boolean; root?: RefObject<HTMLDivElement | null>; tone?: 'accent'; track?: boolean; pills?: boolean; room?: boolean;
}) {
  const own = useRef<HTMLDivElement>(null), bar = root ?? own;
  const active = items.findIndex(item => item.value === value);
  const stop = active < 0 || items[active].disabled ? items.findIndex(item => !item.disabled) : active;
  const inside = !!bar.current?.contains(bar.current.ownerDocument.activeElement);
  useLayoutEffect(() => {
    if (!inside) return;
    const box = bar.current!, focused = box.ownerDocument.activeElement;
    if (follow ? active >= 0 && focused !== box.children[stop] : !box.contains(focused)) (box.children[stop] as HTMLElement | undefined)?.focus({ preventScroll: true });
  });
  // The chosen one comes into view with another choice or other labels. A bar that already scrolls keeps its width with other labels,
  // so the observer says nothing then. A new list with the same labels leaves the bar where the reader scrolled it.
  const names = items.map(item => item.label).join("\n");
  useLayoutEffect(() => keepSegment(bar.current!), []);
  useLayoutEffect(() => showSegment(bar.current!), [value, names]);
  return <div ref={bar} className={pills ? "r-segments ui-filter-pills" : "r-segments"} role={panel ? "tablist" : "group"} aria-label={label} aria-description={disabledReasons(items)} data-component={pills ? "FilterPills" : "Segmented"} data-tone={tone} data-track={track && !tone && !pills ? "" : undefined} onKeyDown={walk}>
    {items.map((item, i) => <button key={item.value} type="button" className={item.only ? "r-button r-only" : "r-button"} disabled={item.disabled}
      aria-description={item.disabled ? item.reason : undefined} aria-label={item.only || item.count != null ? counted(item) : undefined}
      title={(item.disabled && item.reason) || (item.only ? item.label : undefined)} data-component="Button" data-tone="ghost" data-size="normal"
      tabIndex={i === stop ? 0 : -1} onClick={() => onPress(item.value)}
      {...(panel ? { role: "tab", id: ui.tabPanel(panel, item.value)["aria-labelledby"], "aria-controls": panel, "aria-selected": i === active } : { "aria-pressed": i === active })}>
      {item.glyph && <Glyph name={item.glyph} size={16} />}{item.only ? null : item.label}{item.count != null ? <span className="rd-tab-count">{item.count}</span> : room && item.count === null ? <span className="rd-tab-count" data-pending="" aria-hidden="true" /> : null}</button>)}
  </div>;
}

/** `panel`: the ID of the element the tabs change. Spread `tabPanel(id, value)` of `@remixxx/ui` on it. */
export function PageTabs({ label, value, options, onChange, panel, look, tone, countDigits }: Options<Tab & TabState> & {
  /** The room of a count in digits, kept from the start: a count that comes late, given as null until then, moves no tab. */
  countDigits?: number;
  /** 'accent': the chosen tab has the fill of the main button, as the period of a page of figures. */
  tone?: 'accent';
  panel?: string;
  /** 'pills': free pills of 32 in the middle of the line. 'line': words on the line of the header, the chosen one with a line of 2 in the accent.
   *  Pills never stand on a line: the bar of a page draws its line for 'line' alone. */
  look?: 'pills' | 'line';
}) {
  const items = useMemo(() => choices(options), [options]);
  const [shown, show] = useChoice(value, items);
  const root = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null);
  const choose = (next: string) => {
    if (next === shown || items.find(item => item.value === next)?.disabled) return;
    show(next);
    onChange(next);
  };
  // Where the bar has no room its select stands for it. The hidden bar is still measured, so it comes back with the room.
  useLayoutEffect(() => {
    const box = root.current!, tabs = bar.current!, input = box.querySelector("select")!;
    const observer = new ResizeObserver(() => {
      if (!box.isConnected) return;
      const narrow = tabs.getBoundingClientRect().width > box.getBoundingClientRect().width;
      if (box.hasAttribute("data-menu") === narrow) return;
      const focused = box.contains(box.ownerDocument.activeElement), list = box.querySelector<HTMLElement>(".r-options");
      if (!narrow && list?.matches(":popover-open")) list.hidePopover();
      box.toggleAttribute("data-menu", narrow);
      if (focused) (narrow ? input : tabs.querySelector<HTMLElement>('[tabindex="0"]'))?.focus({ preventScroll: true });
    });
    observer.observe(box);
    observer.observe(tabs);
    return () => observer.disconnect();
  }, []);
  return <span className="rd-control-host"><div ref={root} className="rd-page-tabs" data-component="PageTabs" data-look={look} style={countDigits ? { "--rd-count-room": countDigits + "ch" } as CSSProperties : undefined}>
    <Bar root={bar} label={label} items={items} value={shown} onPress={choose} panel={panel} tone={tone} room={!!countDigits} follow />
    <Picker label={label} items={items} value={shown} onChange={input => choose(input.value)} />
  </div></span>;
}

/** `tone: 'accent'`: the chosen segment has the fill of the main button. `track`: a filled track around 2 to 5 choices of the same view;
 *  its radius is the radius of a choice plus the inset, computed in ui.css. */
export function Segments({ label, value, options, onChange, tone, track }: Options<Tab> & { tone?: 'accent'; track?: boolean }) {
  const items = useMemo(() => choices(options), [options]);
  const [shown, show] = useChoice(value, items);
  return <span className="rd-control-host"><Bar label={label} items={items} value={shown} tone={tone} track={track} onPress={next => { show(next); onChange(next); }} /></span>;
}

/** Filters of a list, in the grey track of every choice with the chosen one on the chosen surface. They may wrap onto more rows. */
export function FilterPills({ label, value, options, onChange }: Options<Tab>) {
  const items = useMemo(() => choices(options), [options]);
  const [shown, show] = useChoice(value, items);
  return <span className="rd-control-host"><Bar label={label} items={items} value={shown} pills onPress={next => { show(next); onChange(next); }} /></span>;
}

// Text on screen is the reader's until the next render, which brings the value of the host. A caret stays where the text stays.
function useText(value: string, held?: { readonly during: boolean; drop(): void }) {
  const input = useRef<HTMLInputElement>(null), last = useRef(value);
  useLayoutEffect(() => {
    const replaced = last.current !== value;
    last.current = value;
    // A text that is being composed is left alone, because writing into the field would end the composition. A value the host
    // changed meanwhile wins over it, and the late end of that composition is not reported.
    if (held?.during && !replaced) return;
    if (held?.during) held.drop();
    if (input.current!.value !== value) input.current!.value = value;
  });
  return input;
}

type SearchProps = {
  label: string;
  value: string;
  onChange(value: string): void;
  placeholder: string;
  /** Classes for the frame of the field, the element with `r-search`. With one, the height of the field in a column is yours to set. */
  className?: string;
  isLoading?: boolean;
  onSubmit?: () => void;
  /** The name of a button that clears the field. It stands in the field while there is text. */
  clearLabel?: string;
  /** False leaves the icon out. */
  glyph?: false;
};

export function Search({ label, value, placeholder, onChange, className, isLoading, onSubmit, clearLabel, glyph }: SearchProps) {
  const report = useRef(onChange);
  useLayoutEffect(() => { report.current = onChange; });
  // Nothing goes out while a text is composed, and its end goes out once.
  const typing = useMemo(() => composed<{ currentTarget: HTMLInputElement }>(event => report.current(event.currentTarget.value)), []);
  const input = useText(value, typing);
  return searchBox(createElement, { className: ("rd-search " + (className ?? "")).trim(), "aria-busy": isLoading },
    glyph === false ? null : <Glyph name="search" size={16} />,
    <input ref={input} type="search" data-variant="default" data-component="Field" aria-label={label} placeholder={placeholder}
      defaultValue={value} onInput={typing.onInput} onCompositionStart={typing.onCompositionStart} onCompositionEnd={typing.onCompositionEnd} onBlur={typing.onBlur} onKeyDown={event => {
        if (composing(event) || event.defaultPrevented) return;
        if (event.key === "Escape" && clearLabel && event.currentTarget.value) {
          event.preventDefault();
          event.stopPropagation();
          onChange("");
        } else if (event.key === "Enter" && onSubmit) {
          event.preventDefault();
          onSubmit();
        }
      }} />,
    clearLabel && value ? <Button glyph="close" tone="ghost" size="small" className="r-only" aria-label={clearLabel}
      onMouseDown={event => event.preventDefault()} onClick={() => {
        // Also in the middle of a composition: the field is empty at once, and the end of that composition reports nothing.
        typing.drop();
        if (input.current) input.current.value = "";
        input.current?.focus();
        onChange("");
      }} /> : null);
}

export function FilterSearch({ label, value, placeholder, onCommit, glyph }: {
  label: string; value: string; placeholder: string; onCommit(value: string): void;
  /** False leaves the icon out. */
  glyph?: false;
}) {
  const own = useRef<HTMLInputElement>(null), commit = useRef(onCommit);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const composing = useRef(false);
  const lastCommit = useRef<string | undefined>(undefined);
  useLayoutEffect(() => { commit.current = onCommit; });
  const stop = () => { clearTimeout(timer.current); timer.current = undefined; };
  const submit = () => {
    stop();
    lastCommit.current = own.current!.value.trim();
    commit.current(lastCommit.current);
  };
  const schedule = () => {
    stop();
    timer.current = setTimeout(submit, own.current!.value ? 300 : 0);
  };
  useLayoutEffect(() => () => { composing.current = false; stop(); }, []);
  useLayoutEffect(() => {
    const input = own.current!;
    // A delayed URL acknowledgement must not erase a newer unsubmitted draft.
    if (composing.current || (timer.current !== undefined && lastCommit.current === value)) return;
    stop();
    lastCommit.current = undefined;
    if (input.value.trim() !== value) input.value = value;
  }, [value]);
  return searchBox(createElement, { className: "rd-filter-search rd-control-host" }, glyph === false ? null : <Glyph name="search" size={16} />,
    <input ref={own} type="search" data-variant="default" data-component="Field"
    aria-label={label} placeholder={placeholder} defaultValue={value}
    onCompositionStart={() => { composing.current = true; stop(); }} onCompositionEnd={() => { composing.current = false; schedule(); }}
    onInput={event => { if (!composing.current && !(event.nativeEvent as InputEvent).isComposing) schedule(); }}
    onKeyDown={event => {
      if (event.key === "Enter" && !event.nativeEvent.isComposing && !composing.current) { event.preventDefault(); submit(); }
    }} />);
}

export type Sort = { id: string; dir: "asc" | "desc" };
function headingHint(text?: string) {
  if (!text) return;
  return { "aria-description": text, ref: (el: HTMLElement | null) => {
    if (el) return tooltip(el, { text }).dispose;
  } };
}
export interface Column<T> {
  /** Short explanation shown on keyboard focus and hover. Load tooltip.css. */
  tooltip?: string;
  id: string; header: ReactNode; cell(row: T): ReactNode;
  sortable?: boolean; align?: "end"; className?: string;
  card?: "title" | "meta" | "wide" | "actions" | "hide";
}
export type DataTableProps<T> = {
  rows: readonly T[]; columns: readonly Column<T>[]; rowId(row: T): string; label: string; noun: string;
  sort?: Sort | null; onSortChange?(sort: Sort): void; onRowAction?(row: T): void;
  /** What a press on a row does, as its tooltip and its description for a screen reader: 'Open the full request record'. With onRowAction. */
  rowActionLabel?: string | ((row: T) => string);
  selected?: ReadonlySet<string>; onSelectedChange?(ids: Set<string>): void;
  /** null: not known (yet, or its reading failed). The rows are shown all the same, with a dash in the place of the number. */
  total: number | null; page: number;
  /** null: not known. The table then pages with the two arrows, and `hasNext` says whether a page follows. */
  totalPages: number | null;
  /** Without `totalPages`: whether a page follows this one. */
  hasNext?: boolean; onPageChange(page: number): void;
  toolbar?: ReactNode; bulk?: ReactNode; empty: ReactNode; pending?: boolean;
  minWidth?: string; size?: "sm" | "md";
  /**
   * Arrow keys between the cells: the rows are one tab stop, and the table is a grid for screen readers. Home and End go to the ends
   * of a row, with Ctrl or Cmd to the first and the last cell, PageUp and PageDown by a view. Enter or F2 goes into a cell with
   * controls, Left and Right go from one button to the next there, Escape goes back. A cell whose one control is a button, a link or
   * a box gives it the focus at once, and Enter and Space belong to it. Enter in a cell without controls and Space in every other cell run the row action, so a row with an action needs a cell without a single control.
   * Without it: on for a table with a row action or selection, off for a table that only shows data, which stays a table that
   * screen readers read with their own commands. Give false where every control should keep its own tab stop.
   */
  grid?: boolean;
};

export type TimelineProps = TimelineOptions & { ref?: Ref<HTMLElement> };
/** A named, non-interactive timeline. Import @remixxx/ui/timeline.css with ui.css. */
export const Timeline: (props: TimelineProps) => import("react").JSX.Element = /* @__PURE__ */ react(timelineDefinition, { createElement });

/** Page numbers with buttons for the previous and the next page: `pagination()` for React. */
export const Pagination: (props: PaginationOptions & { ref?: Ref<HTMLElement> }) => import("react").JSX.Element =
  /* @__PURE__ */ react(paginationDefinition, { createElement, useId, useLayoutEffect, useState, useSyncExternalStore });

// The arrow keys of a table: the body is one tab stop, and the focus stays in the table when its rows are replaced or gone for a while.
function useTableKeys(on: boolean, act: (row: number) => boolean | void) {
  const section = useRef<HTMLElement>(null), body = useRef<HTMLTableSectionElement>(null), keys = useRef<ReturnType<typeof tableKeys> | null>(null), at = useRef({ row: 0, column: 0 }), lost = useRef(false), run = useRef(act);
  useLayoutEffect(() => { run.current = act; });
  useLayoutEffect(() => {
    const box = section.current!, doc = box.ownerDocument;
    const free = () => doc.activeElement === doc.body || doc.activeElement === box || !doc.activeElement;
    if (!on) {
      if (lost.current && free()) {
        // Without rows the panel keeps the place until they come.
        box.tabIndex = -1;
        box.addEventListener("blur", () => { box.removeAttribute("tabindex"); lost.current = false; }, { once: true });
        box.focus({ preventScroll: true });
      }
      return;
    }
    const tbody = body.current!, control = keys.current = tableKeys(tbody, { act: row => run.current(Array.prototype.indexOf.call(tbody.rows, row)), at: at.current, resume: lost.current && free() });
    lost.current = false;
    return () => { keys.current = null; lost.current = control.release(); };
  }, [on]);
  useLayoutEffect(() => { keys.current?.settle(); });
  return { section, body, onKeyDown: (e: KeyboardEvent) => keys.current?.key(e) };
}

export function DataTable<T>(p: DataTableProps<T>) {
  const { rows, columns, selected, rowId, sort, label, noun } = p;
  const toggle = (id: string) => p.onSortChange?.({ id, dir: sort?.id === id && sort.dir === "desc" ? "asc" : "desc" });
  const selectable = selected && p.onSelectedChange;
  const grid = p.grid ?? !!(p.onRowAction || selectable);
  const role = (name: string) => grid ? name : undefined;
  const keys = useTableKeys(grid && rows.length > 0, i => {
    if (!p.onRowAction || rows[i] === undefined) return false;
    p.onRowAction(rows[i]);
  });
  const ids = rows.map(rowId);
  const check = (keys: string[], name: string, row?: boolean) => {
    const count = keys.reduce((n, id) => n + Number(!!selected?.has(id)), 0);
    const mixed = count > 0 && count < keys.length;
    return <input type="checkbox" className="r-check" aria-label={name} data-row-box={row ? "" : undefined}
      ref={node => { if (node && node.indeterminate !== mixed) node.indeterminate = mixed; }}
      checked={count === keys.length} onChange={e => {
        const next = new Set(selected);
        for (const id of keys) e.target.checked ? next.add(id) : next.delete(id);
        p.onSelectedChange?.(next);
      }} />;
  };
  const all = () => check(ids, "Select all " + label + " on this page");
  const sortable = !!p.onSortChange;
  const choices = useMemo(() => columns.filter(c => c.sortable && sortable).flatMap(c => [
    { id: c.id + ":desc", label: (typeof c.header === "string" ? c.header : c.id) + " ↓" }, { id: c.id + ":asc", label: (typeof c.header === "string" ? c.header : c.id) + " ↑" }
  ]), [columns, sortable]);
  const page = Math.min(p.totalPages ?? Infinity, Math.max(1, Math.floor(p.page)));
  return <section ref={keys.section} className="r-panel rd-stack rd-data" aria-busy={p.pending} data-size={p.size}>
    <div className="rd-line">
      {selected?.size ? <div className="rd-line">{selected.size} selected {p.bulk}</div> :
        // The number has a room of its own, so the one that comes late stands where the dash stood and moves nothing.
        <span className="rd-total" data-total={p.total == null ? "unknown" : undefined}><span className="rd-total-number">{p.total == null ? "—" : p.total.toLocaleString("en-US")}</span> {p.total === 1 ? noun.replace(/([a-z])s\b/, "$1") : noun}</span>}
      <div className="rd-actions">{p.toolbar}</div>
    </div>
    <div className="rd-mobile">
      {selectable && rows.length > 0 && all()}
      {choices.length > 0 && <FilterSelect label="Sort by" value={sort ? sort.id + ":" + sort.dir : ""} all={sort ? undefined : "Sort by"}
        options={choices} onChange={key => {
          const cut = key.lastIndexOf(":");
          const id = key.slice(0, cut), dir = key.slice(cut + 1);
          if (id) p.onSortChange?.({ id, dir: dir === "asc" ? "asc" : "desc" });
        }} />}
    </div>
    {!rows.length ? <div role="status">{p.empty}</div> : <div style={{ overflowX: "auto" }}>
      <table aria-label={label} role={role("grid")} aria-readonly={grid || undefined} aria-multiselectable={grid && selectable ? true : undefined} className={"rd-table rd-cards " + (p.minWidth ?? "")}>
        <thead role={role("rowgroup")}><tr role={role("row")}>{selectable && <th role={role("columnheader")}>{all()}</th>}
          {columns.map(c => <th key={c.id} scope="col" role={role("columnheader")} data-align={c.align}
            {...(c.tooltip && !(c.sortable && p.onSortChange) ? { tabIndex: 0, ...headingHint(c.tooltip) } : {})}
            aria-sort={sort?.id === c.id ? sort.dir === "asc" ? "ascending" : "descending" : undefined}>
            {c.sortable && p.onSortChange ? <button type="button" {...headingHint(c.tooltip)} className="r-button" data-tone="ghost" onClick={() => toggle(c.id)}>{c.header}</button> : c.header}
          </th>)}
        </tr></thead>
        <tbody ref={keys.body} role={role("rowgroup")} onKeyDown={grid ? keys.onKeyDown : undefined}>{rows.map((row, i) => <tr key={ids[i]} role={role("row")} tabIndex={p.onRowAction && !grid ? 0 : undefined} data-row-action={p.onRowAction && grid ? "" : undefined} title={p.onRowAction && p.rowActionLabel ? (typeof p.rowActionLabel === "function" ? p.rowActionLabel(row) : p.rowActionLabel) : undefined} aria-description={p.onRowAction && p.rowActionLabel ? (typeof p.rowActionLabel === "function" ? p.rowActionLabel(row) : p.rowActionLabel) : undefined}
          aria-selected={selectable ? selected?.has(ids[i]) : undefined}
          onClick={e => {
            if (!p.onRowAction || e.defaultPrevented || !(e.target instanceof Element) || !e.currentTarget.contains(e.target)) return;
            if (!e.target.closest('a,button,input,select,label,textarea,summary,[role="button"],[role="link"],[role="option"],[role="switch"],[contenteditable]')) p.onRowAction(row);
          }}
          onKeyDown={e => {
            if (p.onRowAction && !e.defaultPrevented && !e.repeat && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              p.onRowAction(row);
            }
          }}>
          {selectable && <td role={role("gridcell")} tabIndex={grid ? i ? -1 : 0 : undefined} data-card="wide">{check([ids[i]], "Select " + label + " row " + (i + 1), true)}</td>}
          {columns.map((c,j) => <td key={c.id} role={role("gridcell")} tabIndex={grid ? i || j || selectable ? -1 : 0 : undefined} className={c.className} data-align={c.align}
            data-card={c.card ?? (!j ? "title" : c.header === "" ? "actions" : "meta")}
            data-label={typeof c.header === "string" ? c.header : undefined}>{c.cell(row)}</td>)}
        </tr>)}</tbody>
      </table>
    </div>}
    {(p.totalPages == null ? page > 1 || !!p.hasNext : p.totalPages > 1) && <span className="rd-control-host"><Pagination label={label + " pages"} total={p.totalPages} hasNext={p.hasNext} page={page} onChange={p.onPageChange} /></span>}
  </section>;
}

// The drawing comes from icons.js in both forms.
function Glyph({ name, size, className }: { name: IconName; size: number; className?: string }) {
  return <svg {...glyphAttrs(size)} className={className}><path d={iconPath(name)} style={iconFill(name)} /></svg>;
}

export function Icon({ name, size = 14 }: { name: IconName; size?: number }) {
  return <span aria-hidden><Glyph name={name} size={size} /></span>;
}

export function Badge({ tone = "neutral", glyph, dot, plain, wrap, title, children }: {
  /** "accent": the tint of a role. "code": a short code in spaced letters of one width, with a frame. */
  tone?: "neutral" | "accent" | "code" | "mono" | StatusTone; glyph?: IconName;
  /** No fill and no padding, with the letters and the colour of its place. */
  plain?: boolean;
  /** false: one line. "lines": further lines where a place sets one line. */
  wrap?: boolean | "lines";
  /** No box, but a dot in the color of the tone before the text, for a state beside a control. */
  dot?: boolean; title?: string; children: ReactNode;
}) {
  return <span className="r-badge" data-component="Badge" data-tone={tone} data-dot={dot ? "" : undefined} data-plain={plain ? "" : undefined}
    data-wrap={wrap === false ? "none" : wrap === "lines" ? "lines" : undefined} title={title}>
    {glyph && <Icon name={glyph} size={12} />}{children}
  </span>;
}

export function Button({ tone, size = "small", shape, glyph, after, widest, wrap, className = "", children, ...props }:
  ComponentPropsWithRef<"button"> & Pick<ButtonOptions, "tone" | "size" | "shape" | "glyph" | "widest" | "wrap"> & {
    /** A sign after the words, as `after` of button(): the name of a sign, drawn at 14, or an element of yours. */
    after?: IconName | ReactElement;
  }) {
  // The same element and marks as button() makes, so the rules of ui.css for a sign after the words hold here too.
  const named = typeof after === "string" && after.length > 0;
  return <button type="button" {...props} className={"r-button " + className} data-arrow={glyph === "chevronDown" && /(^| )r-only( |$)/.test(className) ? "" : undefined} data-component="Button" data-wrap={wrap ? (wrap === "ellipsis" ? "ellipsis" : "lines") : undefined} data-tone={tone} data-size={size} data-shape={shape === "box" ? shape : undefined} data-after={named ? "" : undefined}>
    {glyph && <Icon name={glyph as IconName} />}{widest ? <span className="r-button-room" data-room={[widest].flat().join("\n")}>{children}</span> : children}
    {named ? <svg {...glyphAttrs(14)} data-chevron={after === "chevronDown" ? "" : undefined}><path d={iconPath(after)} style={iconFill(after)} /></svg> : after || null}
  </button>;
}

export function EmptyState({ title, hint = "", glyph, className, size, actions }: {
  title: string; hint?: string; glyph: IconName; className?: string;
  /** Buttons under the words, in the middle: 'Try again', 'Open Settings'. One or several; they wrap. */
  actions?: ReactNode;
  /** `page` fills a window body and stands in its middle. `large` is the first page of a feature. */
  size?: 'large' | 'page';
}) {
  return <div className={className ? "rd-empty " + className : "rd-empty"} data-component="EmptyState" data-size={size}>
    <Glyph name={glyph} size={size ? 32 : 18} />
    <strong className="rd-title">{title}</strong>
    <small>{hint}</small>
    {actions ? <div className="rd-empty-actions">{actions}</div> : null}
  </div>;
}

export { Distribution, Trend, TrendBars } from "./react-inline.js";

// The actions of a heading are one thing on its line, however many the host gives: apart they would be spread over it.
const headActions = (actions: ReactNode, onClick?: (event: { preventDefault(): void }) => void) =>
  actions ? <span className="rd-head-actions" onClick={onClick}>{actions}</span> : null;

export function Surface({ title, hint, actions, children, className = "", bodyClassName, flush, ...props }: Omit<ComponentPropsWithRef<"section">, "title"> & {
  title?: ReactNode; hint?: ReactNode; actions?: ReactNode; children: ReactNode;
  className?: string; bodyClassName?: string; flush?: boolean;
}) {
  return <section {...props} className={"r-panel " + className} data-component="Panel"
    style={{ paddingInline: 0, display: "flex", flexDirection: "column", ...props.style }}>
    {(title || hint || actions) && <header style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center",
      justifyContent: "space-between", padding: "12px var(--rx-pad) 8px" }}>
      <div style={{ minWidth: 0 }}>{title && <h2 className="rd-title">{title}</h2>}{hint && <small>{hint}</small>}</div>
      {headActions(actions)}
    </header>}
    {/* Without a heading the content keeps the distance a heading has from the upper edge. */}
    <div className={bodyClassName} style={{ minWidth: 0, flex: 1, padding: flush ? undefined : (title || hint || actions ? "0" : "12px") + " var(--rx-pad) var(--rx-pad)" }}>{children}</div>
  </section>;
}

export type LocalColumn<T> = Column<T> & { sortValue?(row: T): string | number | null | undefined };

export function LocalTable<T>({ rows, columns, defaultSort, pageSize, toolbar, minWidth = "min-w-[900px]", ...rest }:
  Pick<DataTableProps<T>, "rowId" | "label" | "noun" | "onRowAction" | "empty" | "toolbar" | "grid"> & {
    rows: readonly T[]; columns: readonly LocalColumn<T>[]; defaultSort: Sort; pageSize?: number; minWidth?: string;
  }) {
  const [sort, setSort] = useState(defaultSort);
  const [requested, setPage] = useState(1);
  const get = columns.find(c => c.id === sort.id)?.sortValue;
  const sorted = useMemo(() => get ? [...rows].sort((a, b) => {
    const x = get(a), y = get(b);
    if (x == null || y == null) return Number(x == null) - Number(y == null);
    const diff = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    return sort.dir === "asc" ? diff : -diff;
  }) : rows, [rows, get, sort.dir]);
  const size = Math.max(1, pageSize && Number.isFinite(pageSize) ? Math.floor(pageSize) : rows.length);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(requested, pages);
  const visible = useMemo(() => sorted.slice((page - 1) * size, page * size), [page, size, sorted]);
  const headers = useMemo(() => columns.map(c => c.sortable && !c.sortValue ? { ...c, sortable: false } : c), [columns]);
  return <DataTable {...rest} columns={headers} rows={visible}
    sort={sort} onSortChange={next => { setSort(next); setPage(1); }} total={rows.length}
    page={page} totalPages={pages} onPageChange={setPage} toolbar={toolbar} minWidth={minWidth} />;
}

/** Free content of a settings card, inside its margins: a fact list, lines of text, a small form. */
export function RXSettingInset({ children, ...props }: ComponentPropsWithRef<"div">) {
  return <div {...props} data-inset="" data-component="SettingInset">{children}</div>;
}

export function RXSettingsCard({ title, tooltip, actions, note, children, disclosure, level = 3 }: {
  title: string; tooltip?: string; actions?: ReactNode; note?: ReactNode; children: ReactNode;
  disclosure?: { folded: boolean; countLabel: string }; level?: 2 | 3;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  const heading = <Heading title={tooltip}>{title}</Heading>;
  const body = <>{note ? <p className="rd-setting-note">{note}</p> : null}{children}</>;
  if (!disclosure) return (
    <div role="group" className="r-panel rd-settings" data-component="SettingsCard" data-react-settings="" aria-label={title}>
      <div className="rd-title">{heading}{headActions(actions)}</div>
      {body}
    </div>
  );
  return (
    <details open={!disclosure.folded} className="r-panel rd-settings" data-component="SettingsCard" data-react-settings="">
      <summary className="rd-title">
        {heading}
        <span className="rd-setting-status">{disclosure.countLabel}</span>
        {headActions(actions, e => e.preventDefault())}
      </summary>
      {body}
    </details>
  );
}

export function RXSettingRow({ label, stacked, changed, tooltip, trailing, align, children, ...props }: {
  label: ReactNode; stacked?: boolean; changed?: boolean; tooltip?: string; trailing?: ReactNode; children: ReactNode;
  /** 'start': the control stands at the top of a row whose label has several lines, on the line of its name. */
  align?: 'start';
} & Omit<ComponentPropsWithRef<"li">, "className">) {
  return (
    <li {...props} className="r-setting" data-stack={stacked || undefined} data-align={align}>
      {stacked && trailing ? <div className="rd-setting-head"><div className="r-setting-label">{label}</div>{trailing}</div> : <div className="r-setting-label">{label}</div>}
      <div className={stacked ? undefined : "rd-setting-control"} data-changed={changed || undefined} title={tooltip}>{children}</div>
      {stacked ? null : trailing}
    </li>
  );
}

export function RXSettingValue({ label, hideLabel, children, ...props }: { label: string; hideLabel?: boolean; children: ReactNode } & ComponentPropsWithRef<"dd">) {
  return (
    <div className="r-setting">
      <dt className={hideLabel ? "rd-setting-hidden" : "r-setting-label"}><span>{label}</span></dt>
      <dd {...props}>{children}</dd>
    </div>
  );
}

export function RXSettingAction({ reset, ...props }: ComponentPropsWithRef<"button"> & { reset?: boolean }) {
  return <Button tone={reset ? "ghost" : "neutral"} className={reset ? "rd-setting-reset" : "rd-setting-action"} {...props} />;
}

/** A state in a row, in small words. With `tone` a sign in its colour stands before them: a check for 'ok', a warning for the others. */
export function RXSettingStatus({ tone, children }: { tone?: 'ok' | 'caution' | 'critical'; children: ReactNode }) {
  return <span className="rd-setting-status" data-tone={tone}>{tone && <Glyph name={tone === 'ok' ? 'circleCheck' : 'alert'} size={14} />}{children}</span>;
}

export function RXSettingInput({ className = "", ...props }: ComponentPropsWithRef<"input">) {
  return <input className={"r-field " + className} {...props} />;
}

/**
 * A select in a settings row, with the look and the list of `select()`. It is a native select: give it `option` and `optgroup` children
 * and any prop of one. `ref`, `className`, `style`, `name` and the events belong to that select. A `value` that no option has is shown
 * as it is until one is chosen. With `multiple` or `size` it stays the list box of the system.
 * `align` is the edge the list keeps, see `select()`.
 */
export function RXSettingSelect({ className = "", ref, align, children, ...props }: ComponentPropsWithRef<"select"> & { align?: "start" | "end" }) {
  const { value, multiple, size } = props;
  const own = useRef<HTMLSelectElement>(null);
  const [unlisted, setUnlisted] = useState<string | null>(null);
  const attach = useCallback((node: HTMLSelectElement) => {
    own.current = node;
    const done = typeof ref === "function" ? ref(node) : undefined;
    if (ref && typeof ref === "object") ref.current = node;
    return () => {
      own.current = null;
      if (typeof done === "function") done();
      else if (typeof ref === "function") ref(null);
      else if (ref) ref.current = null;
    };
  }, [ref]);
  // Several choices at once stay the list box of the system.
  const plain = !!multiple || Number(size) > 1;
  const list = useList(own, align, plain);
  // A browser shows the first option for a value that no option has. That would name a choice nobody made, so the value itself is shown.
  useLayoutEffect(() => {
    const input = own.current!;
    const known = plain || value == null || Array.from(input.options).some(o => o.dataset.unlisted === undefined && o.value === String(value));
    const next = known ? null : String(value);
    if (next !== unlisted) setUnlisted(next);
    else if (!plain && value != null && input.value !== String(value)) input.value = String(value);
    list.current?.refresh();
  });
  const input = <select className={"r-field " + className} {...props} ref={attach}>
    {unlisted !== null && <option hidden data-unlisted="" value={unlisted}>{unlisted}</option>}
    {children}
  </select>;
  if (plain) return input;
  // A width of the caller's own is the width of the whole. Without one the select fills its place, as a field does.
  const sized = props.style?.width != null || props.style?.inlineSize != null || /(^|\s)w-(?!full)/.test(className);
  return <span className="r-select" data-component="Select" data-width={sized ? "own" : "full"}>{input}<Glyph name="chevronDown" size={14} /></span>;
}

export function RXSettingText({ className = "", ...props }: ComponentPropsWithRef<"textarea">) {
  return <textarea className={"r-field " + className} {...props} />;
}

export function RXSettingChip({ value, removeLabel, icon, onRemove }: {
  value: string; removeLabel: string; icon: ReactNode; onRemove?: () => void;
}) {
  return (
    <span className="rd-setting-chip">
      <bdi>{value}</bdi>
      {onRemove ? (
        <Button tone="ghost" onClick={onRemove} aria-label={removeLabel} title={removeLabel}>{icon}</Button>
      ) : null}
    </span>
  );
}

/** Native table children, including colgroup, header buttons, rich cells and
 * footers, stay under React's ownership. The ref targets the table itself. */
export type TableProps = ComponentPropsWithRef<"table"> & {
  label?: string;
  caption?: ReactNode;
  wrap?: boolean;
  compact?: boolean;
  scrollClassName?: string;
};

export function Table({
  label, caption, wrap = false, compact = false, className, scrollClassName, children, ...props
}: TableProps) {
  return (
    <div className={"rx-table-scroll" + (scrollClassName ? " " + scrollClassName : "")}>
      <table aria-label={label} data-wrap={wrap ? "" : undefined} data-density={compact ? "compact" : undefined}
        {...props} className={"rx-table" + (className ? " " + className : "")}>
        {caption != null && typeof caption !== "boolean" ? <caption>{caption}</caption> : null}
        {children}
      </table>
    </div>
  );
}

export { Area, AreaChart, BarList, Funnel, GroupedColumns, Heatmap, Histogram, ResourceAreas, Ring, WorkloadBars } from "./react-charts.js";
export type { AreaProps, BarListProps, ChartSeries, ColumnsProps, FunnelProps, HeatmapProps, HistogramProps, PlotProps, RingProps } from "./react-charts.js";
export { Kbd, Skeleton, SkeletonText, StatusDot, Toast, Toaster, toast, type ToastOptions } from "./react-feedback.js";
export { Dropdown, DropdownTrigger, DropdownPopover, DropdownGroup, DropdownDivider, DropdownItem, Drawer, DrawerHeader, DrawerBody } from "./react-overlays.js";
export { Choices, CommandPalette, DateRangeControls, ScrollFade, useScrollFade, type CommandResult } from "./react-navigation.js";

export type Tone = "ok" | "active" | "neutral" | "caution" | "critical";

const STATUS = {
  ok: "success", active: "active", neutral: "neutral", caution: "warning", critical: "error",
} as const;

/**
 * A round mark in a colour of the data, before the name of what has that colour. With `name` it is an image with that
 * name; without, it is hidden and the words beside it say it all. Throws a RangeError for a value that is not a colour.
 */
export function ColorMark({ color, name, size }: { color: string; name?: string; size?: "small" }) {
  return ui.colorMark(color, name, { size }, (tag, { style, ...props }) =>
    createElement(tag, { ...props, style: { "--rd-color-mark": style.slice(style.indexOf(":") + 1) } as CSSProperties }));
}

/** A state in words. Pass `dot={false}` when an icon already leads the text. */
export function StatusPill({ tone = "neutral", dot = true, icon, title, children }: {
  tone?: Tone; dot?: boolean; icon?: ReactNode; title?: string; children: ReactNode;
}) {
  return ui.statusPill("", STATUS[tone], (tag, props) =>
    createElement(tag, { ...props, title, "data-dot": dot && !icon ? undefined : "false" },
      icon, <span>{children}</span>));
}

export type TileTone = "default" | "good" | "warn" | "bad";

const tileColors: Record<TileTone, string | undefined> = {
  default: undefined, good: "var(--rx-green, var(--rx-ok))", warn: "var(--rx-caution, var(--rx-warn))", bad: "var(--rx-danger)",
};

/**
 * `leading` puts one visual (a ring, a meter) before the figure. `compact` is for tiles inside a card,
 * such as the numbers of a running job.
 */
export function StatTile({ label, value, detail, icon, leading, compact = false, quiet = false, tone = "default", className }: {
  label: string; value: ReactNode; detail?: ReactNode; icon?: ReactNode; leading?: ReactNode; compact?: boolean;
  /** A value in words, as 'Not counted yet': quiet type in the place and on the line of a figure, so the tiles of a row stay level. */
  quiet?: boolean;
  tone?: TileTone; className?: string;
}) {
  const title = icon ? <span className="rd-label-icon">{icon}{label}</span> : label;
  const figure = tileColors[tone] ? <span style={{ color: tileColors[tone] }}>{value}</span> : value;
  const accessory = leading ? <div className="rd-leading">{leading}</div> : undefined;
  return ui.statTile<ReactNode>(title, figure, detail, accessory, (tag, props, ...children) => {
    const attributes = props["data-component"] ? {
      ...props,
      className: className ? props.className + " " + className : props.className,
      "data-leading": accessory ? "" : undefined,
      "data-size": compact ? "compact" : undefined,
      "data-quiet": quiet ? "" : undefined,
    } : props;
    return createElement(tag, attributes, ...children);
  });
}

export function Field({ label, value, placeholder, onChange, className, disabled, onSubmit, autoCapitalize, autoCorrect, spellCheck }: {
  disabled?: boolean; onSubmit?: () => void;
  autoCapitalize?: "off" | "none" | "sentences" | "words" | "characters"; autoCorrect?: boolean; spellCheck?: boolean;
  label: string; value: string; placeholder: string; onChange: (value: string) => void;
  className?: string;
}) {
  const input = useText(value);
  return <span className="rd-inline-host"><input ref={input} type={onSubmit ? "search" : "text"} className={className ? "r-field " + className : "r-field"}
    data-variant="default" data-component="Field" aria-label={label} placeholder={placeholder} disabled={disabled}
    autoCapitalize={autoCapitalize} autoCorrect={autoCorrect == null ? undefined : autoCorrect ? "on" : "off"} spellCheck={spellCheck}
    defaultValue={value} onInput={event => onChange(event.currentTarget.value)}
    onKeyDown={event => { if (event.key === "Enter" && !event.nativeEvent.isComposing) onSubmit?.(); }} /></span>;
}

export function Check({ label, checked, onChange, disabled }: {
  label: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean;
}) {
  return <span className="rd-inline-host"><input type="checkbox" className="r-check" data-component="Checkbox" aria-label={label}
    checked={checked} disabled={disabled} onChange={event => onChange(event.currentTarget.checked)} /></span>;
}

type SelectChoices = {
  label: string; items: ui.Choice<string>[]; value: string; onChange: (value: string) => void;
};

export function Select({ label, items, value, onChange, disabled, placeholder, align, fit }: SelectChoices & { disabled?: boolean; placeholder?: boolean; align?: "start" | "end";
  /** As wide as the chosen text. */
  fit?: boolean;
}) {
  return <span className="rd-inline-host"><Picker label={label} items={items} value={value} align={align} fit={fit} disabled={disabled} placeholder={placeholder}
    onChange={input => {
      const next = input.value;
      // The host decides: until it does, its value stays.
      input.value = value;
      onChange(next);
    }} /></span>;
}

export function Progress(props: {
  value: number;
  /** What a screen reader calls the bar. @default 'Progress' */
  label?: string;
} | { label: string; percent: number; hint?: string; inline?: boolean }) {
  if ("value" in props) return <span className="rd-inline-progress rd-compact-progress">{ui.progressBar(props.label ?? "Progress", props.value, createElement)}</span>;
  const { label, percent, hint, inline } = props;
  // A compound row already shows the job name and percentage.
  if (inline) return <span className="rd-inline-progress">{ui.progressBar(label, percent, createElement)}</span>;
  return <div className="rd-control-host"><div className="rd-stack" data-component="ProgressRow">
    <div className="rd-line"><strong className="rd-title">{label}</strong>{percent == null ? null : <small>{Math.min(100, Math.max(0, percent)) + "%"}</small>}</div>
    {ui.progressBar(label, percent, createElement)}
    {hint && <small>{hint}</small>}
  </div></div>;
}

export function Meter({ label, value, color, height }: {
  label: string; value: number; color?: string;
  /** Height of the bar in px. Default: 5. */
  height?: number;
}) {
  return <span className="rd-inline-host"><meter className="rd-meter" data-component="MeterBar" aria-label={label} max={100} value={value}
    style={{ "--rx-action": color, "--rd-meter-h": height && height > 0 ? height + "px" : undefined } as CSSProperties} /></span>;
}

/** Pass PageTabs in tabs. With children the header owns the page margins.
 * In a sized canvas frame strip and toolbar float above the edge-to-edge child. */
export function PageHeader({ title, blurb, tabs, actions, variant, strip, toolbar, children }: {
  title: string; blurb?: ReactNode; actions?: ReactNode; tabs?: ReactNode;
  variant?: "canvas"; strip?: ReactNode; toolbar?: ReactNode; children?: ReactNode;
}) {
  const head = <header className="rd-page-header">
    <div><h1>{title}</h1>{blurb && <p>{blurb}</p>}</div>
    {tabs && <div className="rd-inline-tabs">{tabs}</div>}
    {headActions(actions)}
  </header>;
  if (children == null) return head;
  return <section className="rd-page-frame" aria-label={title} data-variant={variant}>
    {head}
    <div className="rd-page-body">
      {variant === "canvas" && (strip || toolbar) && <div className="rd-canvas-bar">
        {strip && <div className="rd-canvas-strip">{strip}</div>}
        {toolbar && <div className="rd-canvas-tools">{toolbar}</div>}
      </div>}
      {children}
    </div>
  </section>;
}
