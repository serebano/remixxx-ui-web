"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import * as ui from "./index.js";
import { iconFill, iconPath } from "./icons.js";
import "./icons-more.js";
import { glyphAttrs } from "./glyph.js";
import { createElement, useCallback, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { react } from "./core.js";
import { composed, composing } from "./composed.js";
import { definition as paginationDefinition } from "./pagination.js";
import { definition as menuDefinition } from "./menu.js";
import { definition as markDefinition } from "./mark.js";
import { definition as timelineDefinition } from "./timeline.js";
import { searchBox } from "./search-box.js";
import { keepSegment, showSegment } from "./segment-view.js";
import { selectList } from "./select-list.js";
import { tooltip } from "./tooltip.js";
import { tableKeys } from "./table-keys.js";
const focusables = "select,button,input,textarea";
// For a control the host builds itself: the binding owns an otherwise empty host. The controls of this file are elements of React.
export function useControl(revision, create, sync) {
    const root = useRef(null);
    const factory = useRef(create);
    const current = useRef(null);
    useLayoutEffect(() => { factory.current = create; });
    useLayoutEffect(() => {
        const host = root.current;
        const control = factory.current();
        current.current = control;
        host.replaceChildren(control);
        const restore = host.dataset.restore;
        if (control.matches("textarea[autofocus]"))
            host.querySelector("textarea")?.focus();
        else if (restore !== undefined) {
            const nodes = host.querySelectorAll(focusables);
            const next = nodes[Number(restore)];
            (next && !next.matches(":disabled") ? next : host.querySelector('[aria-current="page"],select,button:enabled,input'))
                ?.focus({ preventScroll: true });
            delete host.dataset.restore;
        }
        return () => {
            const active = host.ownerDocument.activeElement;
            if (active && host.contains(active)) {
                host.dataset.restore = String(Array.from(host.querySelectorAll(focusables)).indexOf(active));
            }
            current.current = null;
            if ("dispose" in control && typeof control.dispose === "function")
                control.dispose();
            // Closing an open select first lets it release global scroll/resize observers.
            for (const pop of host.querySelectorAll("[popover]")) {
                if (typeof pop.hidePopover === "function" && pop.matches(":popover-open"))
                    pop.hidePopover();
            }
            control.remove();
        };
    }, [revision]);
    useLayoutEffect(() => { if (current.current)
        sync?.(current.current); }, [sync, revision]);
    return root;
}
export function PasswordField({ className = "", ...props }) {
    return _jsx("input", { ...props, type: "password", className: "r-field " + className, "data-component": "Field", "data-variant": "form" });
}
const Mark = /* @__PURE__ */ react(markDefinition, { createElement, useId, useLayoutEffect, useState, useSyncExternalStore });
export function Spinner({ label, decorative, role = "status" }) {
    // A span where the plain form has a div: it may stand in a paragraph, and in server markup a div would end that.
    return _jsx("span", { className: "rd-inline-host", children: _jsxs("span", { className: "rk-row", role: decorative || role === "none" ? undefined : "status", "aria-hidden": decorative || undefined, children: [_jsx(Mark, { size: 17, state: "working", className: "ui-spin rk-spin" }), decorative ? null : label] }) });
}
/** The one loading sign of a page or an area: the mark, 32 px, in the middle of the space it is given. The label is spoken. */
export function Loading({ label, decorative, role = "status" }) {
    return _jsx("span", { className: "rd-inline-host", children: _jsxs("span", { className: "rk-loading", role: decorative || role === "none" ? undefined : "status", "aria-hidden": decorative || undefined, children: [_jsx(Mark, { size: 32, state: "working", className: "ui-spin rk-spin" }), decorative ? null : _jsx("span", { className: "rd-said", children: label })] }) });
}
export function Toggle({ label, checked, onChange, controlOnly, disabled }) {
    const input = useRef(null);
    // Beside its text the switch shows a press at once, before the host answers, and follows the host after that.
    useLayoutEffect(() => { if (!controlOnly && input.current.checked !== checked)
        input.current.checked = checked; }, [checked, label, controlOnly]);
    const props = { ref: input, type: "checkbox", role: "switch", className: "r-switch", "aria-label": label, "data-component": "Switch",
        onChange: (event) => onChange(event.currentTarget.checked) };
    if (controlOnly)
        return _jsx("input", { ...props, checked: checked, disabled: disabled });
    return _jsxs("label", { className: "rd-line", children: [_jsx("span", { className: "rd-inline-host", children: _jsx("input", { ...props, defaultChecked: checked }) }), label] });
}
function choices(options) {
    return options.map(o => typeof o === "string" ? { label: o, value: o } : { ...o, value: o.id, only: o.only && !!o.glyph });
}
const counted = (item) => item.count == null ? item.label : item.label + " (" + item.count + ")";
// The list of the library on a native select, from the first commit until it leaves. The one effect every select here has.
function useList(input, align, plain = false) {
    const list = useRef(undefined);
    useLayoutEffect(() => {
        if (plain)
            return;
        const control = list.current = selectList(input.current, input.current.parentNode, { align });
        return () => { list.current = undefined; control?.release(); };
    }, [plain, align]);
    return list;
}
// The select of FilterSelect, Select and PageTabs, with the markup of select(). It shows a choice at once, before the host
// answers, and follows the host when that gives a value, items or a name. `onChange` gets the select itself.
function disabledReasons(items) {
    return items.filter(item => item.disabled && item.reason).map(item => item.label + ": " + item.reason).join(". ") || undefined;
}
function Picker({ label, items, value, onChange, align, fit, disabled, placeholder }) {
    const own = useRef(null), list = useList(own, align);
    useLayoutEffect(() => {
        // A value that no option has leaves the select empty: the first option would name a choice nobody made.
        if (own.current.value !== value)
            own.current.value = value;
        list.current?.refresh();
    }, [label, items, value, disabled, placeholder]);
    return _jsxs("span", { className: "r-select", "data-component": "Select", "data-fit": fit ? "" : undefined, children: [_jsx("select", { ref: own, className: "r-field", "aria-label": label, "aria-description": disabledReasons(items), defaultValue: value, disabled: disabled, onChange: event => onChange(event.currentTarget), children: items.map((item, i) => _jsxs("option", { value: item.value, disabled: item.disabled || (placeholder && !i), children: [counted(item), item.disabled && item.reason && " — " + item.reason] }, i)) }), _jsx(Glyph, { name: "chevronDown", size: 14 })] });
}
const MenuPart = react(menuDefinition, { createElement, useCallback, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore });
/**
 * A filter with several choices at once, as the areas of a log. The button says the choice; the menu stays open while
 * its items are checked and unchecked, and its first item takes every choice away.
 */
export function FilterChoices({ label, values, options, all, onChange, align, summary }) {
    const own = useRef(null), [open, setOpen] = useState(false);
    const list = useMemo(() => options.map(o => typeof o === "string" ? { id: o, label: o.charAt(0).toUpperCase() + o.slice(1) } : o), [options]);
    const chosen = list.filter(o => values.includes(o.id));
    const words = !chosen.length ? all : chosen.length === 1 ? chosen[0].label : summary ? summary(chosen.length) : chosen[0].label + " +" + (chosen.length - 1);
    const items = useMemo(() => [
        { id: "\u0000all", label: all, checked: !chosen.length },
        { kind: "separator" },
        { kind: "group", select: "many", items: list.map(o => ({ id: o.id, label: o.label, checked: values.includes(o.id) })) },
    ], [list, values, all]);
    return _jsxs("span", { className: "rd-control-host", children: [_jsxs("span", { className: "r-select", "data-component": "FilterChoices", "data-chosen": chosen.length || undefined, children: [_jsx("button", { ref: own, type: "button", className: "r-field", "aria-label": label + ": " + (chosen.length > 1 ? chosen.map(o => o.label).join(", ") : words), onClick: () => setOpen(!open), children: words }), _jsx(Glyph, { name: "chevronDown", size: 14 })] }), _jsx(MenuPart, { label: label, items: items, anchor: open ? own.current : null, align: align, onSelect: id => onChange(id === "\u0000all" ? [] : list.filter(o => o.id === id ? !values.includes(id) : values.includes(o.id)).map(o => o.id)), onClose: () => setOpen(false) })] });
}
export function FilterSelect({ label, value, options, all, onChange, align, fit }) {
    const items = useMemo(() => {
        const result = options.map(o => typeof o === "string"
            ? { value: o, label: o.charAt(0).toUpperCase() + o.slice(1) } : { value: o.id, label: o.label });
        if (all !== undefined)
            result.unshift({ value: "", label: all });
        return result;
    }, [options, all]);
    return _jsx("span", { className: "rd-control-host", children: _jsx(Picker, { label: label, items: items, value: value, onChange: input => onChange(input.value), align: align, fit: fit }) });
}
// The choice on screen. A press shows at once, and the host decides with its next value or options.
function useChoice(value, items) {
    const [press, setPress] = useState(null);
    const ahead = press !== null && press.value === value && press.items === items;
    if (press !== null && !ahead)
        setPress(null);
    return [ahead ? press.to : value, (to) => setPress({ value, items, to })];
}
const pressed = (button) => button.getAttribute("aria-pressed") === "true" || button.getAttribute("aria-selected") === "true";
function walk(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing)
        return;
    const bar = event.currentTarget, buttons = Array.from(bar.querySelectorAll("button:enabled"));
    const index = buttons.indexOf(event.target), step = bar.closest("[dir]")?.getAttribute("dir") === "rtl" ? -1 : 1;
    const next = { Home: 0, End: buttons.length - 1, ArrowRight: index + step, ArrowLeft: index - step }[event.key];
    if (index < 0 || next === undefined)
        return;
    event.preventDefault();
    event.stopPropagation();
    const button = buttons[(next + buttons.length) % buttons.length];
    button.focus({ preventScroll: true });
    showSegment(bar, button);
    if (!pressed(button))
        button.click();
}
// The buttons of PageTabs and Segments, with the markup of segmented(). Each keeps its element by its value.
// The focus stays in the bar when its button leaves. With `follow` it goes along with the choice.
function Bar({ label, items, value, onPress, panel, follow, root, tone, track, pills, room }) {
    const own = useRef(null), bar = root ?? own;
    const active = items.findIndex(item => item.value === value);
    const stop = active < 0 || items[active].disabled ? items.findIndex(item => !item.disabled) : active;
    const inside = !!bar.current?.contains(bar.current.ownerDocument.activeElement);
    useLayoutEffect(() => {
        if (!inside)
            return;
        const box = bar.current, focused = box.ownerDocument.activeElement;
        if (follow ? active >= 0 && focused !== box.children[stop] : !box.contains(focused))
            box.children[stop]?.focus({ preventScroll: true });
    });
    // The chosen one comes into view with another choice or other labels. A bar that already scrolls keeps its width with other labels,
    // so the observer says nothing then. A new list with the same labels leaves the bar where the reader scrolled it.
    const names = items.map(item => item.label).join("\n");
    useLayoutEffect(() => keepSegment(bar.current), []);
    useLayoutEffect(() => showSegment(bar.current), [value, names]);
    return _jsx("div", { ref: bar, className: pills ? "r-segments ui-filter-pills" : "r-segments", role: panel ? "tablist" : "group", "aria-label": label, "aria-description": disabledReasons(items), "data-component": pills ? "FilterPills" : "Segmented", "data-tone": tone, "data-track": track && !tone && !pills ? "" : undefined, onKeyDown: walk, children: items.map((item, i) => _jsxs("button", { type: "button", className: item.only ? "r-button r-only" : "r-button", disabled: item.disabled, "aria-description": item.disabled ? item.reason : undefined, "aria-label": item.only || item.count != null ? counted(item) : undefined, title: (item.disabled && item.reason) || (item.only ? item.label : undefined), "data-component": "Button", "data-tone": "ghost", "data-size": "normal", tabIndex: i === stop ? 0 : -1, onClick: () => onPress(item.value), ...(panel ? { role: "tab", id: ui.tabPanel(panel, item.value)["aria-labelledby"], "aria-controls": panel, "aria-selected": i === active } : { "aria-pressed": i === active }), children: [item.glyph && _jsx(Glyph, { name: item.glyph, size: 16 }), item.only ? null : item.label, item.count != null ? _jsx("span", { className: "rd-tab-count", children: item.count }) : room && item.count === null ? _jsx("span", { className: "rd-tab-count", "data-pending": "", "aria-hidden": "true" }) : null] }, item.value)) });
}
/** `panel`: the ID of the element the tabs change. Spread `tabPanel(id, value)` of `@remixxx/ui` on it. */
export function PageTabs({ label, value, options, onChange, panel, look, tone, countDigits }) {
    const items = useMemo(() => choices(options), [options]);
    const [shown, show] = useChoice(value, items);
    const root = useRef(null), bar = useRef(null);
    const choose = (next) => {
        if (next === shown || items.find(item => item.value === next)?.disabled)
            return;
        show(next);
        onChange(next);
    };
    // Where the bar has no room its select stands for it. The hidden bar is still measured, so it comes back with the room.
    useLayoutEffect(() => {
        const box = root.current, tabs = bar.current, input = box.querySelector("select");
        const observer = new ResizeObserver(() => {
            if (!box.isConnected)
                return;
            const narrow = tabs.getBoundingClientRect().width > box.getBoundingClientRect().width;
            if (box.hasAttribute("data-menu") === narrow)
                return;
            const focused = box.contains(box.ownerDocument.activeElement), list = box.querySelector(".r-options");
            if (!narrow && list?.matches(":popover-open"))
                list.hidePopover();
            box.toggleAttribute("data-menu", narrow);
            if (focused)
                (narrow ? input : tabs.querySelector('[tabindex="0"]'))?.focus({ preventScroll: true });
        });
        observer.observe(box);
        observer.observe(tabs);
        return () => observer.disconnect();
    }, []);
    return _jsx("span", { className: "rd-control-host", children: _jsxs("div", { ref: root, className: "rd-page-tabs", "data-component": "PageTabs", "data-look": look, style: countDigits ? { "--rd-count-room": countDigits + "ch" } : undefined, children: [_jsx(Bar, { root: bar, label: label, items: items, value: shown, onPress: choose, panel: panel, tone: tone, room: !!countDigits, follow: true }), _jsx(Picker, { label: label, items: items, value: shown, onChange: input => choose(input.value) })] }) });
}
/** `tone: 'accent'`: the chosen segment has the fill of the main button. `track`: a filled track around 2 to 5 choices of the same view;
 *  its radius is the radius of a choice plus the inset, computed in ui.css. */
export function Segments({ label, value, options, onChange, tone, track }) {
    const items = useMemo(() => choices(options), [options]);
    const [shown, show] = useChoice(value, items);
    return _jsx("span", { className: "rd-control-host", children: _jsx(Bar, { label: label, items: items, value: shown, tone: tone, track: track, onPress: next => { show(next); onChange(next); } }) });
}
/** Filters of a list, in the grey track of every choice with the chosen one on the chosen surface. They may wrap onto more rows. */
export function FilterPills({ label, value, options, onChange }) {
    const items = useMemo(() => choices(options), [options]);
    const [shown, show] = useChoice(value, items);
    return _jsx("span", { className: "rd-control-host", children: _jsx(Bar, { label: label, items: items, value: shown, pills: true, onPress: next => { show(next); onChange(next); } }) });
}
// Text on screen is the reader's until the next render, which brings the value of the host. A caret stays where the text stays.
function useText(value, held) {
    const input = useRef(null), last = useRef(value);
    useLayoutEffect(() => {
        const replaced = last.current !== value;
        last.current = value;
        // A text that is being composed is left alone, because writing into the field would end the composition. A value the host
        // changed meanwhile wins over it, and the late end of that composition is not reported.
        if (held?.during && !replaced)
            return;
        if (held?.during)
            held.drop();
        if (input.current.value !== value)
            input.current.value = value;
    });
    return input;
}
export function Search({ label, value, placeholder, onChange, className, isLoading, onSubmit, clearLabel, glyph }) {
    const report = useRef(onChange);
    useLayoutEffect(() => { report.current = onChange; });
    // Nothing goes out while a text is composed, and its end goes out once.
    const typing = useMemo(() => composed(event => report.current(event.currentTarget.value)), []);
    const input = useText(value, typing);
    return searchBox(createElement, { className: ("rd-search " + (className ?? "")).trim(), "aria-busy": isLoading }, glyph === false ? null : _jsx(Glyph, { name: "search", size: 16 }), _jsx("input", { ref: input, type: "search", "data-variant": "default", "data-component": "Field", "aria-label": label, placeholder: placeholder, defaultValue: value, onInput: typing.onInput, onCompositionStart: typing.onCompositionStart, onCompositionEnd: typing.onCompositionEnd, onBlur: typing.onBlur, onKeyDown: event => {
            if (composing(event) || event.defaultPrevented)
                return;
            if (event.key === "Escape" && clearLabel && event.currentTarget.value) {
                event.preventDefault();
                event.stopPropagation();
                onChange("");
            }
            else if (event.key === "Enter" && onSubmit) {
                event.preventDefault();
                onSubmit();
            }
        } }), clearLabel && value ? _jsx(Button, { glyph: "close", tone: "ghost", size: "small", className: "r-only", "aria-label": clearLabel, onMouseDown: event => event.preventDefault(), onClick: () => {
            // Also in the middle of a composition: the field is empty at once, and the end of that composition reports nothing.
            typing.drop();
            if (input.current)
                input.current.value = "";
            input.current?.focus();
            onChange("");
        } }) : null);
}
export function FilterSearch({ label, value, placeholder, onCommit, glyph }) {
    const own = useRef(null), commit = useRef(onCommit);
    const timer = useRef(undefined);
    const composing = useRef(false);
    const lastCommit = useRef(undefined);
    useLayoutEffect(() => { commit.current = onCommit; });
    const stop = () => { clearTimeout(timer.current); timer.current = undefined; };
    const submit = () => {
        stop();
        lastCommit.current = own.current.value.trim();
        commit.current(lastCommit.current);
    };
    const schedule = () => {
        stop();
        timer.current = setTimeout(submit, own.current.value ? 300 : 0);
    };
    useLayoutEffect(() => () => { composing.current = false; stop(); }, []);
    useLayoutEffect(() => {
        const input = own.current;
        // A delayed URL acknowledgement must not erase a newer unsubmitted draft.
        if (composing.current || (timer.current !== undefined && lastCommit.current === value))
            return;
        stop();
        lastCommit.current = undefined;
        if (input.value.trim() !== value)
            input.value = value;
    }, [value]);
    return searchBox(createElement, { className: "rd-filter-search rd-control-host" }, glyph === false ? null : _jsx(Glyph, { name: "search", size: 16 }), _jsx("input", { ref: own, type: "search", "data-variant": "default", "data-component": "Field", "aria-label": label, placeholder: placeholder, defaultValue: value, onCompositionStart: () => { composing.current = true; stop(); }, onCompositionEnd: () => { composing.current = false; schedule(); }, onInput: event => { if (!composing.current && !event.nativeEvent.isComposing)
            schedule(); }, onKeyDown: event => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing && !composing.current) {
                event.preventDefault();
                submit();
            }
        } }));
}
function headingHint(text) {
    if (!text)
        return;
    return { "aria-description": text, ref: (el) => {
            if (el)
                return tooltip(el, { text }).dispose;
        } };
}
/** A named, non-interactive timeline. Import @remixxx/ui/timeline.css with ui.css. */
export const Timeline = /* @__PURE__ */ react(timelineDefinition, { createElement });
/** Page numbers with buttons for the previous and the next page: `pagination()` for React. */
export const Pagination = 
/* @__PURE__ */ react(paginationDefinition, { createElement, useId, useLayoutEffect, useState, useSyncExternalStore });
// The arrow keys of a table: the body is one tab stop, and the focus stays in the table when its rows are replaced or gone for a while.
function useTableKeys(on, act) {
    const section = useRef(null), body = useRef(null), keys = useRef(null), at = useRef({ row: 0, column: 0 }), lost = useRef(false), run = useRef(act);
    useLayoutEffect(() => { run.current = act; });
    useLayoutEffect(() => {
        const box = section.current, doc = box.ownerDocument;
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
        const tbody = body.current, control = keys.current = tableKeys(tbody, { act: row => run.current(Array.prototype.indexOf.call(tbody.rows, row)), at: at.current, resume: lost.current && free() });
        lost.current = false;
        return () => { keys.current = null; lost.current = control.release(); };
    }, [on]);
    useLayoutEffect(() => { keys.current?.settle(); });
    return { section, body, onKeyDown: (e) => keys.current?.key(e) };
}
export function DataTable(p) {
    const { rows, columns, selected, rowId, sort, label, noun } = p;
    const toggle = (id) => p.onSortChange?.({ id, dir: sort?.id === id && sort.dir === "desc" ? "asc" : "desc" });
    const selectable = selected && p.onSelectedChange;
    const grid = p.grid ?? !!(p.onRowAction || selectable);
    const role = (name) => grid ? name : undefined;
    const keys = useTableKeys(grid && rows.length > 0, i => {
        if (!p.onRowAction || rows[i] === undefined)
            return false;
        p.onRowAction(rows[i]);
    });
    const ids = rows.map(rowId);
    const check = (keys, name, row) => {
        const count = keys.reduce((n, id) => n + Number(!!selected?.has(id)), 0);
        const mixed = count > 0 && count < keys.length;
        return _jsx("input", { type: "checkbox", className: "r-check", "aria-label": name, "data-row-box": row ? "" : undefined, ref: node => { if (node && node.indeterminate !== mixed)
                node.indeterminate = mixed; }, checked: count === keys.length, onChange: e => {
                const next = new Set(selected);
                for (const id of keys)
                    e.target.checked ? next.add(id) : next.delete(id);
                p.onSelectedChange?.(next);
            } });
    };
    const all = () => check(ids, "Select all " + label + " on this page");
    const sortable = !!p.onSortChange;
    const choices = useMemo(() => columns.filter(c => c.sortable && sortable).flatMap(c => [
        { id: c.id + ":desc", label: (typeof c.header === "string" ? c.header : c.id) + " ↓" }, { id: c.id + ":asc", label: (typeof c.header === "string" ? c.header : c.id) + " ↑" }
    ]), [columns, sortable]);
    const page = Math.min(p.totalPages ?? Infinity, Math.max(1, Math.floor(p.page)));
    return _jsxs("section", { ref: keys.section, className: "r-panel rd-stack rd-data", "aria-busy": p.pending, "data-size": p.size, children: [_jsxs("div", { className: "rd-line", children: [selected?.size ? _jsxs("div", { className: "rd-line", children: [selected.size, " selected ", p.bulk] }) :
                        // The number has a room of its own, so the one that comes late stands where the dash stood and moves nothing.
                        _jsxs("span", { className: "rd-total", "data-total": p.total == null ? "unknown" : undefined, children: [_jsx("span", { className: "rd-total-number", children: p.total == null ? "—" : p.total.toLocaleString("en-US") }), " ", p.total === 1 ? noun.replace(/([a-z])s\b/, "$1") : noun] }), _jsx("div", { className: "rd-actions", children: p.toolbar })] }), _jsxs("div", { className: "rd-mobile", children: [selectable && rows.length > 0 && all(), choices.length > 0 && _jsx(FilterSelect, { label: "Sort by", value: sort ? sort.id + ":" + sort.dir : "", all: sort ? undefined : "Sort by", options: choices, onChange: key => {
                            const cut = key.lastIndexOf(":");
                            const id = key.slice(0, cut), dir = key.slice(cut + 1);
                            if (id)
                                p.onSortChange?.({ id, dir: dir === "asc" ? "asc" : "desc" });
                        } })] }), !rows.length ? _jsx("div", { role: "status", children: p.empty }) : _jsx("div", { style: { overflowX: "auto" }, children: _jsxs("table", { "aria-label": label, role: role("grid"), "aria-readonly": grid || undefined, "aria-multiselectable": grid && selectable ? true : undefined, className: "rd-table rd-cards " + (p.minWidth ?? ""), children: [_jsx("thead", { role: role("rowgroup"), children: _jsxs("tr", { role: role("row"), children: [selectable && _jsx("th", { role: role("columnheader"), children: all() }), columns.map(c => _jsx("th", { scope: "col", role: role("columnheader"), "data-align": c.align, ...(c.tooltip && !(c.sortable && p.onSortChange) ? { tabIndex: 0, ...headingHint(c.tooltip) } : {}), "aria-sort": sort?.id === c.id ? sort.dir === "asc" ? "ascending" : "descending" : undefined, children: c.sortable && p.onSortChange ? _jsx("button", { type: "button", ...headingHint(c.tooltip), className: "r-button", "data-tone": "ghost", onClick: () => toggle(c.id), children: c.header }) : c.header }, c.id))] }) }), _jsx("tbody", { ref: keys.body, role: role("rowgroup"), onKeyDown: grid ? keys.onKeyDown : undefined, children: rows.map((row, i) => _jsxs("tr", { role: role("row"), tabIndex: p.onRowAction && !grid ? 0 : undefined, "data-row-action": p.onRowAction && grid ? "" : undefined, title: p.onRowAction && p.rowActionLabel ? (typeof p.rowActionLabel === "function" ? p.rowActionLabel(row) : p.rowActionLabel) : undefined, "aria-description": p.onRowAction && p.rowActionLabel ? (typeof p.rowActionLabel === "function" ? p.rowActionLabel(row) : p.rowActionLabel) : undefined, "aria-selected": selectable ? selected?.has(ids[i]) : undefined, onClick: e => {
                                    if (!p.onRowAction || e.defaultPrevented || !(e.target instanceof Element) || !e.currentTarget.contains(e.target))
                                        return;
                                    if (!e.target.closest('a,button,input,select,label,textarea,summary,[role="button"],[role="link"],[role="option"],[role="switch"],[contenteditable]'))
                                        p.onRowAction(row);
                                }, onKeyDown: e => {
                                    if (p.onRowAction && !e.defaultPrevented && !e.repeat && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                                        e.preventDefault();
                                        p.onRowAction(row);
                                    }
                                }, children: [selectable && _jsx("td", { role: role("gridcell"), tabIndex: grid ? i ? -1 : 0 : undefined, "data-card": "wide", children: check([ids[i]], "Select " + label + " row " + (i + 1), true) }), columns.map((c, j) => _jsx("td", { role: role("gridcell"), tabIndex: grid ? i || j || selectable ? -1 : 0 : undefined, className: c.className, "data-align": c.align, "data-card": c.card ?? (!j ? "title" : c.header === "" ? "actions" : "meta"), "data-label": typeof c.header === "string" ? c.header : undefined, children: c.cell(row) }, c.id))] }, ids[i])) })] }) }), (p.totalPages == null ? page > 1 || !!p.hasNext : p.totalPages > 1) && _jsx("span", { className: "rd-control-host", children: _jsx(Pagination, { label: label + " pages", total: p.totalPages, hasNext: p.hasNext, page: page, onChange: p.onPageChange }) })] });
}
// The drawing comes from icons.js in both forms.
function Glyph({ name, size, className }) {
    return _jsx("svg", { ...glyphAttrs(size), className: className, children: _jsx("path", { d: iconPath(name), style: iconFill(name) }) });
}
export function Icon({ name, size = 14 }) {
    return _jsx("span", { "aria-hidden": true, children: _jsx(Glyph, { name: name, size: size }) });
}
export function Badge({ tone = "neutral", glyph, dot, plain, wrap, title, children }) {
    return _jsxs("span", { className: "r-badge", "data-component": "Badge", "data-tone": tone, "data-dot": dot ? "" : undefined, "data-plain": plain ? "" : undefined, "data-wrap": wrap === false ? "none" : wrap === "lines" ? "lines" : undefined, title: title, children: [glyph && _jsx(Icon, { name: glyph, size: 12 }), children] });
}
export function Button({ tone, size = "small", shape, glyph, after, widest, wrap, className = "", children, ...props }) {
    // The same element and marks as button() makes, so the rules of ui.css for a sign after the words hold here too.
    const named = typeof after === "string" && after.length > 0;
    return _jsxs("button", { type: "button", ...props, className: "r-button " + className, "data-arrow": glyph === "chevronDown" && /(^| )r-only( |$)/.test(className) ? "" : undefined, "data-component": "Button", "data-wrap": wrap ? (wrap === "ellipsis" ? "ellipsis" : "lines") : undefined, "data-tone": tone, "data-size": size, "data-shape": shape === "box" ? shape : undefined, "data-after": named ? "" : undefined, children: [glyph && _jsx(Icon, { name: glyph }), widest ? _jsx("span", { className: "r-button-room", "data-room": [widest].flat().join("\n"), children: children }) : children, named ? _jsx("svg", { ...glyphAttrs(14), "data-chevron": after === "chevronDown" ? "" : undefined, children: _jsx("path", { d: iconPath(after), style: iconFill(after) }) }) : after || null] });
}
export function EmptyState({ title, hint = "", glyph, className, size, actions }) {
    return _jsxs("div", { className: className ? "rd-empty " + className : "rd-empty", "data-component": "EmptyState", "data-size": size, children: [_jsx(Glyph, { name: glyph, size: size ? 32 : 18 }), _jsx("strong", { className: "rd-title", children: title }), _jsx("small", { children: hint }), actions ? _jsx("div", { className: "rd-empty-actions", children: actions }) : null] });
}
export { Distribution, Trend, TrendBars } from "./react-inline.js";
// The actions of a heading are one thing on its line, however many the host gives: apart they would be spread over it.
const headActions = (actions, onClick) => actions ? _jsx("span", { className: "rd-head-actions", onClick: onClick, children: actions }) : null;
export function Surface({ title, hint, actions, children, className = "", bodyClassName, flush, ...props }) {
    return _jsxs("section", { ...props, className: "r-panel " + className, "data-component": "Panel", style: { paddingInline: 0, display: "flex", flexDirection: "column", ...props.style }, children: [(title || hint || actions) && _jsxs("header", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center",
                    justifyContent: "space-between", padding: "12px var(--rx-pad) 8px" }, children: [_jsxs("div", { style: { minWidth: 0 }, children: [title && _jsx("h2", { className: "rd-title", children: title }), hint && _jsx("small", { children: hint })] }), headActions(actions)] }), _jsx("div", { className: bodyClassName, style: { minWidth: 0, flex: 1, padding: flush ? undefined : (title || hint || actions ? "0" : "12px") + " var(--rx-pad) var(--rx-pad)" }, children: children })] });
}
export function LocalTable({ rows, columns, defaultSort, pageSize, toolbar, minWidth = "min-w-[900px]", ...rest }) {
    const [sort, setSort] = useState(defaultSort);
    const [requested, setPage] = useState(1);
    const get = columns.find(c => c.id === sort.id)?.sortValue;
    const sorted = useMemo(() => get ? [...rows].sort((a, b) => {
        const x = get(a), y = get(b);
        if (x == null || y == null)
            return Number(x == null) - Number(y == null);
        const diff = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
        return sort.dir === "asc" ? diff : -diff;
    }) : rows, [rows, get, sort.dir]);
    const size = Math.max(1, pageSize && Number.isFinite(pageSize) ? Math.floor(pageSize) : rows.length);
    const pages = Math.max(1, Math.ceil(rows.length / size));
    const page = Math.min(requested, pages);
    const visible = useMemo(() => sorted.slice((page - 1) * size, page * size), [page, size, sorted]);
    const headers = useMemo(() => columns.map(c => c.sortable && !c.sortValue ? { ...c, sortable: false } : c), [columns]);
    return _jsx(DataTable, { ...rest, columns: headers, rows: visible, sort: sort, onSortChange: next => { setSort(next); setPage(1); }, total: rows.length, page: page, totalPages: pages, onPageChange: setPage, toolbar: toolbar, minWidth: minWidth });
}
/** Free content of a settings card, inside its margins: a fact list, lines of text, a small form. */
export function RXSettingInset({ children, ...props }) {
    return _jsx("div", { ...props, "data-inset": "", "data-component": "SettingInset", children: children });
}
export function RXSettingsCard({ title, tooltip, actions, note, children, disclosure, level = 3 }) {
    const Heading = level === 2 ? "h2" : "h3";
    const heading = _jsx(Heading, { title: tooltip, children: title });
    const body = _jsxs(_Fragment, { children: [note ? _jsx("p", { className: "rd-setting-note", children: note }) : null, children] });
    if (!disclosure)
        return (_jsxs("div", { role: "group", className: "r-panel rd-settings", "data-component": "SettingsCard", "data-react-settings": "", "aria-label": title, children: [_jsxs("div", { className: "rd-title", children: [heading, headActions(actions)] }), body] }));
    return (_jsxs("details", { open: !disclosure.folded, className: "r-panel rd-settings", "data-component": "SettingsCard", "data-react-settings": "", children: [_jsxs("summary", { className: "rd-title", children: [heading, _jsx("span", { className: "rd-setting-status", children: disclosure.countLabel }), headActions(actions, e => e.preventDefault())] }), body] }));
}
export function RXSettingRow({ label, stacked, changed, tooltip, trailing, align, children, ...props }) {
    return (_jsxs("li", { ...props, className: "r-setting", "data-stack": stacked || undefined, "data-align": align, children: [stacked && trailing ? _jsxs("div", { className: "rd-setting-head", children: [_jsx("div", { className: "r-setting-label", children: label }), trailing] }) : _jsx("div", { className: "r-setting-label", children: label }), _jsx("div", { className: stacked ? undefined : "rd-setting-control", "data-changed": changed || undefined, title: tooltip, children: children }), stacked ? null : trailing] }));
}
export function RXSettingValue({ label, hideLabel, children, ...props }) {
    return (_jsxs("div", { className: "r-setting", children: [_jsx("dt", { className: hideLabel ? "rd-setting-hidden" : "r-setting-label", children: _jsx("span", { children: label }) }), _jsx("dd", { ...props, children: children })] }));
}
export function RXSettingAction({ reset, ...props }) {
    return _jsx(Button, { tone: reset ? "ghost" : "neutral", className: reset ? "rd-setting-reset" : "rd-setting-action", ...props });
}
/** A state in a row, in small words. With `tone` a sign in its colour stands before them: a check for 'ok', a warning for the others. */
export function RXSettingStatus({ tone, children }) {
    return _jsxs("span", { className: "rd-setting-status", "data-tone": tone, children: [tone && _jsx(Glyph, { name: tone === 'ok' ? 'circleCheck' : 'alert', size: 14 }), children] });
}
export function RXSettingInput({ className = "", ...props }) {
    return _jsx("input", { className: "r-field " + className, ...props });
}
/**
 * A select in a settings row, with the look and the list of `select()`. It is a native select: give it `option` and `optgroup` children
 * and any prop of one. `ref`, `className`, `style`, `name` and the events belong to that select. A `value` that no option has is shown
 * as it is until one is chosen. With `multiple` or `size` it stays the list box of the system.
 * `align` is the edge the list keeps, see `select()`.
 */
export function RXSettingSelect({ className = "", ref, align, children, ...props }) {
    const { value, multiple, size } = props;
    const own = useRef(null);
    const [unlisted, setUnlisted] = useState(null);
    const attach = useCallback((node) => {
        own.current = node;
        const done = typeof ref === "function" ? ref(node) : undefined;
        if (ref && typeof ref === "object")
            ref.current = node;
        return () => {
            own.current = null;
            if (typeof done === "function")
                done();
            else if (typeof ref === "function")
                ref(null);
            else if (ref)
                ref.current = null;
        };
    }, [ref]);
    // Several choices at once stay the list box of the system.
    const plain = !!multiple || Number(size) > 1;
    const list = useList(own, align, plain);
    // A browser shows the first option for a value that no option has. That would name a choice nobody made, so the value itself is shown.
    useLayoutEffect(() => {
        const input = own.current;
        const known = plain || value == null || Array.from(input.options).some(o => o.dataset.unlisted === undefined && o.value === String(value));
        const next = known ? null : String(value);
        if (next !== unlisted)
            setUnlisted(next);
        else if (!plain && value != null && input.value !== String(value))
            input.value = String(value);
        list.current?.refresh();
    });
    const input = _jsxs("select", { className: "r-field " + className, ...props, ref: attach, children: [unlisted !== null && _jsx("option", { hidden: true, "data-unlisted": "", value: unlisted, children: unlisted }), children] });
    if (plain)
        return input;
    // A width of the caller's own is the width of the whole. Without one the select fills its place, as a field does.
    const sized = props.style?.width != null || props.style?.inlineSize != null || /(^|\s)w-(?!full)/.test(className);
    return _jsxs("span", { className: "r-select", "data-component": "Select", "data-width": sized ? "own" : "full", children: [input, _jsx(Glyph, { name: "chevronDown", size: 14 })] });
}
export function RXSettingText({ className = "", ...props }) {
    return _jsx("textarea", { className: "r-field " + className, ...props });
}
export function RXSettingChip({ value, removeLabel, icon, onRemove }) {
    return (_jsxs("span", { className: "rd-setting-chip", children: [_jsx("bdi", { children: value }), onRemove ? (_jsx(Button, { tone: "ghost", onClick: onRemove, "aria-label": removeLabel, title: removeLabel, children: icon })) : null] }));
}
export function Table({ label, caption, wrap = false, compact = false, className, scrollClassName, children, ...props }) {
    return (_jsx("div", { className: "rx-table-scroll" + (scrollClassName ? " " + scrollClassName : ""), children: _jsxs("table", { "aria-label": label, "data-wrap": wrap ? "" : undefined, "data-density": compact ? "compact" : undefined, ...props, className: "rx-table" + (className ? " " + className : ""), children: [caption != null && typeof caption !== "boolean" ? _jsx("caption", { children: caption }) : null, children] }) }));
}
export { Area, AreaChart, BarList, Funnel, GroupedColumns, Heatmap, Histogram, ResourceAreas, Ring, WorkloadBars } from "./react-charts.js";
export { Kbd, Skeleton, SkeletonText, StatusDot, Toast, Toaster, toast } from "./react-feedback.js";
export { Dropdown, DropdownTrigger, DropdownPopover, DropdownGroup, DropdownDivider, DropdownItem, Drawer, DrawerHeader, DrawerBody } from "./react-overlays.js";
export { Choices, CommandPalette, DateRangeControls, ScrollFade, useScrollFade } from "./react-navigation.js";
const STATUS = {
    ok: "success", active: "active", neutral: "neutral", caution: "warning", critical: "error",
};
/**
 * A round mark in a colour of the data, before the name of what has that colour. With `name` it is an image with that
 * name; without, it is hidden and the words beside it say it all. Throws a RangeError for a value that is not a colour.
 */
export function ColorMark({ color, name, size }) {
    return ui.colorMark(color, name, { size }, (tag, { style, ...props }) => createElement(tag, { ...props, style: { "--rd-color-mark": style.slice(style.indexOf(":") + 1) } }));
}
/** A state in words. Pass `dot={false}` when an icon already leads the text. */
export function StatusPill({ tone = "neutral", dot = true, icon, title, children }) {
    return ui.statusPill("", STATUS[tone], (tag, props) => createElement(tag, { ...props, title, "data-dot": dot && !icon ? undefined : "false" }, icon, _jsx("span", { children: children })));
}
const tileColors = {
    default: undefined, good: "var(--rx-green, var(--rx-ok))", warn: "var(--rx-caution, var(--rx-warn))", bad: "var(--rx-danger)",
};
/**
 * `leading` puts one visual (a ring, a meter) before the figure. `compact` is for tiles inside a card,
 * such as the numbers of a running job.
 */
export function StatTile({ label, value, detail, icon, leading, compact = false, quiet = false, tone = "default", className }) {
    const title = icon ? _jsxs("span", { className: "rd-label-icon", children: [icon, label] }) : label;
    const figure = tileColors[tone] ? _jsx("span", { style: { color: tileColors[tone] }, children: value }) : value;
    const accessory = leading ? _jsx("div", { className: "rd-leading", children: leading }) : undefined;
    return ui.statTile(title, figure, detail, accessory, (tag, props, ...children) => {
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
export function Field({ label, value, placeholder, onChange, className, disabled, onSubmit, autoCapitalize, autoCorrect, spellCheck }) {
    const input = useText(value);
    return _jsx("span", { className: "rd-inline-host", children: _jsx("input", { ref: input, type: onSubmit ? "search" : "text", className: className ? "r-field " + className : "r-field", "data-variant": "default", "data-component": "Field", "aria-label": label, placeholder: placeholder, disabled: disabled, autoCapitalize: autoCapitalize, autoCorrect: autoCorrect == null ? undefined : autoCorrect ? "on" : "off", spellCheck: spellCheck, defaultValue: value, onInput: event => onChange(event.currentTarget.value), onKeyDown: event => { if (event.key === "Enter" && !event.nativeEvent.isComposing)
                onSubmit?.(); } }) });
}
export function Check({ label, checked, onChange, disabled }) {
    return _jsx("span", { className: "rd-inline-host", children: _jsx("input", { type: "checkbox", className: "r-check", "data-component": "Checkbox", "aria-label": label, checked: checked, disabled: disabled, onChange: event => onChange(event.currentTarget.checked) }) });
}
export function Select({ label, items, value, onChange, disabled, placeholder, align, fit }) {
    return _jsx("span", { className: "rd-inline-host", children: _jsx(Picker, { label: label, items: items, value: value, align: align, fit: fit, disabled: disabled, placeholder: placeholder, onChange: input => {
                const next = input.value;
                // The host decides: until it does, its value stays.
                input.value = value;
                onChange(next);
            } }) });
}
export function Progress(props) {
    if ("value" in props)
        return _jsx("span", { className: "rd-inline-progress rd-compact-progress", children: ui.progressBar(props.label ?? "Progress", props.value, createElement) });
    const { label, percent, hint, inline } = props;
    // A compound row already shows the job name and percentage.
    if (inline)
        return _jsx("span", { className: "rd-inline-progress", children: ui.progressBar(label, percent, createElement) });
    return _jsx("div", { className: "rd-control-host", children: _jsxs("div", { className: "rd-stack", "data-component": "ProgressRow", children: [_jsxs("div", { className: "rd-line", children: [_jsx("strong", { className: "rd-title", children: label }), percent == null ? null : _jsx("small", { children: Math.min(100, Math.max(0, percent)) + "%" })] }), ui.progressBar(label, percent, createElement), hint && _jsx("small", { children: hint })] }) });
}
export function Meter({ label, value, color, height }) {
    return _jsx("span", { className: "rd-inline-host", children: _jsx("meter", { className: "rd-meter", "data-component": "MeterBar", "aria-label": label, max: 100, value: value, style: { "--rx-action": color, "--rd-meter-h": height && height > 0 ? height + "px" : undefined } }) });
}
/** Pass PageTabs in tabs. With children the header owns the page margins.
 * In a sized canvas frame strip and toolbar float above the edge-to-edge child. */
export function PageHeader({ title, blurb, tabs, actions, variant, strip, toolbar, children }) {
    const head = _jsxs("header", { className: "rd-page-header", children: [_jsxs("div", { children: [_jsx("h1", { children: title }), blurb && _jsx("p", { children: blurb })] }), tabs && _jsx("div", { className: "rd-inline-tabs", children: tabs }), headActions(actions)] });
    if (children == null)
        return head;
    return _jsxs("section", { className: "rd-page-frame", "aria-label": title, "data-variant": variant, children: [head, _jsxs("div", { className: "rd-page-body", children: [variant === "canvas" && (strip || toolbar) && _jsxs("div", { className: "rd-canvas-bar", children: [strip && _jsx("div", { className: "rd-canvas-strip", children: strip }), toolbar && _jsx("div", { className: "rd-canvas-tools", children: toolbar })] }), children] })] });
}
