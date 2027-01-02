import * as ui from "./index.js";
import "./icons-more.js";
import { type ComponentPropsWithRef, type CSSProperties, type ReactElement, type ReactNode, type Ref, type RefObject } from "react";
import { type ButtonOptions, type IconName, type StatusTone } from "./index.js";
import type { PaginationOptions } from "./surfaces.js";
import { type TimelineOptions } from "./timeline.js";
export type { TimelineRow } from "./timeline.js";
export declare function useControl<T extends Element, H extends HTMLElement = HTMLSpanElement>(revision: string, create: () => T, sync?: (control: T) => void): RefObject<H | null>;
export declare function PasswordField({ className, ...props }: Omit<ComponentPropsWithRef<"input">, "type" | "value" | "defaultValue">): import("react").JSX.Element;
export declare function Spinner({ label, decorative, role }: {
    label?: string;
    /** Beside words that already say it: hidden from assistive technology, so nothing is announced. */
    decorative?: boolean;
    /** 'status' is announced when it appears; 'none' leaves that to a live region around it. @default 'status' */
    role?: "status" | "none";
}): import("react").JSX.Element;
/** The one loading sign of a page or an area: the mark, 32 px, in the middle of the space it is given. The label is spoken. */
export declare function Loading({ label, decorative, role }: {
    label?: string;
    decorative?: boolean;
    role?: "status" | "none";
}): import("react").JSX.Element;
export declare function Toggle({ label, checked, onChange, controlOnly, disabled }: {
    label: string;
    checked: boolean;
    onChange(value: boolean): void;
} & ({
    controlOnly: true;
    disabled?: boolean;
} | {
    controlOnly?: false;
    disabled?: never;
})): import("react").JSX.Element;
type Choice = {
    id: string;
    label: string;
};
type Options<Item = Choice> = {
    label: string;
    value: string;
    options: readonly (string | Item)[];
    onChange(value: string): void;
};
/** `glyph`: an icon before the label. The select that stands for tabs without room shows the labels alone. */
/** `only`: the segment shows its icon alone, and its label is its name and its tooltip. It needs a `glyph`. */
type TabState = {
    count?: number | null;
    disabled?: boolean;
    reason?: string;
};
type Tab = Choice & {
    glyph?: IconName;
    only?: boolean;
};
/**
 * A filter with several choices at once, as the areas of a log. The button says the choice; the menu stays open while
 * its items are checked and unchecked, and its first item takes every choice away.
 */
export declare function FilterChoices({ label, values, options, all, onChange, align, summary }: {
    label: string;
    values: readonly string[];
    options: readonly (string | {
        id: string;
        label: string;
    })[];
    /** On the button while nothing is chosen, and the first item of the menu: 'All areas'. */
    all: string;
    onChange(values: string[]): void;
    align?: "start" | "end";
    /** The words for several choices: count => count + ' areas'. Without it: the first one and how many more, 'Hub +2'. */
    summary?: (count: number) => string;
}): import("react").JSX.Element;
export declare function FilterSelect({ label, value, options, all, onChange, align, fit }: Options & {
    all?: string;
    align?: "start" | "end";
    /** As wide as the chosen value. */
    fit?: boolean;
}): import("react").JSX.Element;
/** `panel`: the ID of the element the tabs change. Spread `tabPanel(id, value)` of `@remixxx/ui` on it. */
export declare function PageTabs({ label, value, options, onChange, panel, look, tone, countDigits }: Options<Tab & TabState> & {
    /** The room of a count in digits, kept from the start: a count that comes late, given as null until then, moves no tab. */
    countDigits?: number;
    /** 'accent': the chosen tab has the fill of the main button, as the period of a page of figures. */
    tone?: 'accent';
    panel?: string;
    /** 'pills': free pills of 32 in the middle of the line. 'line': words on the line of the header, the chosen one with a line of 2 in the accent.
     *  Pills never stand on a line: the bar of a page draws its line for 'line' alone. */
    look?: 'pills' | 'line';
}): import("react").JSX.Element;
/** `tone: 'accent'`: the chosen segment has the fill of the main button. `track`: a filled track around 2 to 5 choices of the same view;
 *  its radius is the radius of a choice plus the inset, computed in ui.css. */
export declare function Segments({ label, value, options, onChange, tone, track }: Options<Tab> & {
    tone?: 'accent';
    track?: boolean;
}): import("react").JSX.Element;
/** Filters of a list, in the grey track of every choice with the chosen one on the chosen surface. They may wrap onto more rows. */
export declare function FilterPills({ label, value, options, onChange }: Options<Tab>): import("react").JSX.Element;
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
export declare function Search({ label, value, placeholder, onChange, className, isLoading, onSubmit, clearLabel, glyph }: SearchProps): ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export declare function FilterSearch({ label, value, placeholder, onCommit, glyph }: {
    label: string;
    value: string;
    placeholder: string;
    onCommit(value: string): void;
    /** False leaves the icon out. */
    glyph?: false;
}): ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export type Sort = {
    id: string;
    dir: "asc" | "desc";
};
export interface Column<T> {
    /** Short explanation shown on keyboard focus and hover. Load tooltip.css. */
    tooltip?: string;
    id: string;
    header: ReactNode;
    cell(row: T): ReactNode;
    sortable?: boolean;
    align?: "end";
    className?: string;
    card?: "title" | "meta" | "wide" | "actions" | "hide";
}
export type DataTableProps<T> = {
    rows: readonly T[];
    columns: readonly Column<T>[];
    rowId(row: T): string;
    label: string;
    noun: string;
    sort?: Sort | null;
    onSortChange?(sort: Sort): void;
    onRowAction?(row: T): void;
    /** What a press on a row does, as its tooltip and its description for a screen reader: 'Open the full request record'. With onRowAction. */
    rowActionLabel?: string | ((row: T) => string);
    selected?: ReadonlySet<string>;
    onSelectedChange?(ids: Set<string>): void;
    /** null: not known (yet, or its reading failed). The rows are shown all the same, with a dash in the place of the number. */
    total: number | null;
    page: number;
    /** null: not known. The table then pages with the two arrows, and `hasNext` says whether a page follows. */
    totalPages: number | null;
    /** Without `totalPages`: whether a page follows this one. */
    hasNext?: boolean;
    onPageChange(page: number): void;
    toolbar?: ReactNode;
    bulk?: ReactNode;
    empty: ReactNode;
    pending?: boolean;
    minWidth?: string;
    size?: "sm" | "md";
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
export type TimelineProps = TimelineOptions & {
    ref?: Ref<HTMLElement>;
};
/** A named, non-interactive timeline. Import @remixxx/ui/timeline.css with ui.css. */
export declare const Timeline: (props: TimelineProps) => import("react").JSX.Element;
/** Page numbers with buttons for the previous and the next page: `pagination()` for React. */
export declare const Pagination: (props: PaginationOptions & {
    ref?: Ref<HTMLElement>;
}) => import("react").JSX.Element;
export declare function DataTable<T>(p: DataTableProps<T>): import("react").JSX.Element;
export declare function Icon({ name, size }: {
    name: IconName;
    size?: number;
}): import("react").JSX.Element;
export declare function Badge({ tone, glyph, dot, plain, wrap, title, children }: {
    /** "accent": the tint of a role. "code": a short code in spaced letters of one width, with a frame. */
    tone?: "neutral" | "accent" | "code" | "mono" | StatusTone;
    glyph?: IconName;
    /** No fill and no padding, with the letters and the colour of its place. */
    plain?: boolean;
    /** false: one line. "lines": further lines where a place sets one line. */
    wrap?: boolean | "lines";
    /** No box, but a dot in the color of the tone before the text, for a state beside a control. */
    dot?: boolean;
    title?: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function Button({ tone, size, shape, glyph, after, widest, wrap, className, children, ...props }: ComponentPropsWithRef<"button"> & Pick<ButtonOptions, "tone" | "size" | "shape" | "glyph" | "widest" | "wrap"> & {
    /** A sign after the words, as `after` of button(): the name of a sign, drawn at 14, or an element of yours. */
    after?: IconName | ReactElement;
}): import("react").JSX.Element;
export declare function EmptyState({ title, hint, glyph, className, size, actions }: {
    title: string;
    hint?: string;
    glyph: IconName;
    className?: string;
    /** Buttons under the words, in the middle: 'Try again', 'Open Settings'. One or several; they wrap. */
    actions?: ReactNode;
    /** `page` fills a window body and stands in its middle. `large` is the first page of a feature. */
    size?: 'large' | 'page';
}): import("react").JSX.Element;
export { Distribution, Trend, TrendBars } from "./react-inline.js";
export declare function Surface({ title, hint, actions, children, className, bodyClassName, flush, ...props }: Omit<ComponentPropsWithRef<"section">, "title"> & {
    title?: ReactNode;
    hint?: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
    flush?: boolean;
}): import("react").JSX.Element;
export type LocalColumn<T> = Column<T> & {
    sortValue?(row: T): string | number | null | undefined;
};
export declare function LocalTable<T>({ rows, columns, defaultSort, pageSize, toolbar, minWidth, ...rest }: Pick<DataTableProps<T>, "rowId" | "label" | "noun" | "onRowAction" | "empty" | "toolbar" | "grid"> & {
    rows: readonly T[];
    columns: readonly LocalColumn<T>[];
    defaultSort: Sort;
    pageSize?: number;
    minWidth?: string;
}): import("react").JSX.Element;
/** Free content of a settings card, inside its margins: a fact list, lines of text, a small form. */
export declare function RXSettingInset({ children, ...props }: ComponentPropsWithRef<"div">): import("react").JSX.Element;
export declare function RXSettingsCard({ title, tooltip, actions, note, children, disclosure, level }: {
    title: string;
    tooltip?: string;
    actions?: ReactNode;
    note?: ReactNode;
    children: ReactNode;
    disclosure?: {
        folded: boolean;
        countLabel: string;
    };
    level?: 2 | 3;
}): import("react").JSX.Element;
export declare function RXSettingRow({ label, stacked, changed, tooltip, trailing, align, children, ...props }: {
    label: ReactNode;
    stacked?: boolean;
    changed?: boolean;
    tooltip?: string;
    trailing?: ReactNode;
    children: ReactNode;
    /** 'start': the control stands at the top of a row whose label has several lines, on the line of its name. */
    align?: 'start';
} & Omit<ComponentPropsWithRef<"li">, "className">): import("react").JSX.Element;
export declare function RXSettingValue({ label, hideLabel, children, ...props }: {
    label: string;
    hideLabel?: boolean;
    children: ReactNode;
} & ComponentPropsWithRef<"dd">): import("react").JSX.Element;
export declare function RXSettingAction({ reset, ...props }: ComponentPropsWithRef<"button"> & {
    reset?: boolean;
}): import("react").JSX.Element;
/** A state in a row, in small words. With `tone` a sign in its colour stands before them: a check for 'ok', a warning for the others. */
export declare function RXSettingStatus({ tone, children }: {
    tone?: 'ok' | 'caution' | 'critical';
    children: ReactNode;
}): import("react").JSX.Element;
export declare function RXSettingInput({ className, ...props }: ComponentPropsWithRef<"input">): import("react").JSX.Element;
/**
 * A select in a settings row, with the look and the list of `select()`. It is a native select: give it `option` and `optgroup` children
 * and any prop of one. `ref`, `className`, `style`, `name` and the events belong to that select. A `value` that no option has is shown
 * as it is until one is chosen. With `multiple` or `size` it stays the list box of the system.
 * `align` is the edge the list keeps, see `select()`.
 */
export declare function RXSettingSelect({ className, ref, align, children, ...props }: ComponentPropsWithRef<"select"> & {
    align?: "start" | "end";
}): import("react").JSX.Element;
export declare function RXSettingText({ className, ...props }: ComponentPropsWithRef<"textarea">): import("react").JSX.Element;
export declare function RXSettingChip({ value, removeLabel, icon, onRemove }: {
    value: string;
    removeLabel: string;
    icon: ReactNode;
    onRemove?: () => void;
}): import("react").JSX.Element;
/** Native table children, including colgroup, header buttons, rich cells and
 * footers, stay under React's ownership. The ref targets the table itself. */
export type TableProps = ComponentPropsWithRef<"table"> & {
    label?: string;
    caption?: ReactNode;
    wrap?: boolean;
    compact?: boolean;
    scrollClassName?: string;
};
export declare function Table({ label, caption, wrap, compact, className, scrollClassName, children, ...props }: TableProps): import("react").JSX.Element;
export { Area, AreaChart, BarList, Funnel, GroupedColumns, Heatmap, Histogram, ResourceAreas, Ring, WorkloadBars } from "./react-charts.js";
export type { AreaProps, BarListProps, ChartSeries, ColumnsProps, FunnelProps, HeatmapProps, HistogramProps, PlotProps, RingProps } from "./react-charts.js";
export { Kbd, Skeleton, SkeletonText, StatusDot, Toast, Toaster, toast, type ToastOptions } from "./react-feedback.js";
export { Dropdown, DropdownTrigger, DropdownPopover, DropdownGroup, DropdownDivider, DropdownItem, Drawer, DrawerHeader, DrawerBody } from "./react-overlays.js";
export { Choices, CommandPalette, DateRangeControls, ScrollFade, useScrollFade, type CommandResult } from "./react-navigation.js";
export type Tone = "ok" | "active" | "neutral" | "caution" | "critical";
/**
 * A round mark in a colour of the data, before the name of what has that colour. With `name` it is an image with that
 * name; without, it is hidden and the words beside it say it all. Throws a RangeError for a value that is not a colour.
 */
export declare function ColorMark({ color, name, size }: {
    color: string;
    name?: string;
    size?: "small";
}): import("react").DetailedReactHTMLElement<{
    style: CSSProperties;
    className: string;
    'data-component': string;
    'data-size'?: "small";
    role?: "img";
    'aria-label'?: string;
    'aria-hidden'?: "true";
}, HTMLElement>;
/** A state in words. Pass `dot={false}` when an icon already leads the text. */
export declare function StatusPill({ tone, dot, icon, title, children }: {
    tone?: Tone;
    dot?: boolean;
    icon?: ReactNode;
    title?: string;
    children: ReactNode;
}): import("react").DetailedReactHTMLElement<{
    title: string | undefined;
    "data-dot": string | undefined;
    className: string;
    'data-tone': ui.Tone;
    'data-component': string;
}, HTMLElement>;
export type TileTone = "default" | "good" | "warn" | "bad";
/**
 * `leading` puts one visual (a ring, a meter) before the figure. `compact` is for tiles inside a card,
 * such as the numbers of a running job.
 */
export declare function StatTile({ label, value, detail, icon, leading, compact, quiet, tone, className }: {
    label: string;
    value: ReactNode;
    detail?: ReactNode;
    icon?: ReactNode;
    leading?: ReactNode;
    compact?: boolean;
    /** A value in words, as 'Not counted yet': quiet type in the place and on the line of a figure, so the tiles of a row stay level. */
    quiet?: boolean;
    tone?: TileTone;
    className?: string;
}): ReactNode;
export declare function Field({ label, value, placeholder, onChange, className, disabled, onSubmit, autoCapitalize, autoCorrect, spellCheck }: {
    disabled?: boolean;
    onSubmit?: () => void;
    autoCapitalize?: "off" | "none" | "sentences" | "words" | "characters";
    autoCorrect?: boolean;
    spellCheck?: boolean;
    label: string;
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
    className?: string;
}): import("react").JSX.Element;
export declare function Check({ label, checked, onChange, disabled }: {
    label: string;
    checked: boolean;
    onChange: (value: boolean) => void;
    disabled?: boolean;
}): import("react").JSX.Element;
type SelectChoices = {
    label: string;
    items: ui.Choice<string>[];
    value: string;
    onChange: (value: string) => void;
};
export declare function Select({ label, items, value, onChange, disabled, placeholder, align, fit }: SelectChoices & {
    disabled?: boolean;
    placeholder?: boolean;
    align?: "start" | "end";
    /** As wide as the chosen text. */
    fit?: boolean;
}): import("react").JSX.Element;
export declare function Progress(props: {
    value: number;
    /** What a screen reader calls the bar. @default 'Progress' */
    label?: string;
} | {
    label: string;
    percent: number;
    hint?: string;
    inline?: boolean;
}): import("react").JSX.Element;
export declare function Meter({ label, value, color, height }: {
    label: string;
    value: number;
    color?: string;
    /** Height of the bar in px. Default: 5. */
    height?: number;
}): import("react").JSX.Element;
/** Pass PageTabs in tabs. With children the header owns the page margins.
 * In a sized canvas frame strip and toolbar float above the edge-to-edge child. */
export declare function PageHeader({ title, blurb, tabs, actions, variant, strip, toolbar, children }: {
    title: string;
    blurb?: ReactNode;
    actions?: ReactNode;
    tabs?: ReactNode;
    variant?: "canvas";
    strip?: ReactNode;
    toolbar?: ReactNode;
    children?: ReactNode;
}): import("react").JSX.Element;
