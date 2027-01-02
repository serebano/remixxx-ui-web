"use client";
import * as React from "react";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { runs, thin } from "./chart-samples.js";
import { intervals, hours, type Intervals } from "./chart-intervals.js";
import { react } from "./core.js";
import { bars, cells, figure, ranges, steps, type BarListProps, type FunnelProps, type HeatmapProps, type HistogramProps } from "./chart-plots.js";

type Sample = number | null | undefined;
type Domain = readonly [number, number];
export type RingProps = {
  value: number | null; max: number; color: string; size?: number; label?: string; className?: string;
  /** Width of the line in px. Default: 6, and a sixth of a ring under 36 px. */
  strokeWidth?: number;
  /** From the edge of the box to the middle of the line, in px. Default: half the line and 1, which is 4. */
  inset?: number;
  /** Size of the percentage in px. Default: 13, and less in a ring under 56 px. */
  labelSize?: number;
};
export type AreaProps = {
  label: string; values: readonly Sample[]; color?: string; domain?: Domain;
  className?: string; height?: number; connectNulls?: boolean;
};
export type ChartSeries = {
  label: string; values: readonly Sample[]; color?: string; side?: "left" | "right"; opacity?: number; connectNulls?: boolean;
  /** Columns only: write each value above 0 over its column. */
  print?: boolean;
};
export type PlotProps = {
  label: string; labels: readonly string[]; series: readonly ChartSeries[];
  height?: number; domain?: Domain; rightDomain?: Domain; unit?: string; rightUnit?: string;
  smooth?: boolean; partialIndex?: number;
  legend?: boolean; connectNulls?: boolean; className?: string; empty?: string;
  /**
   * The words of the ticks on the value scales; the unit follows them. Default: on a plot of time slots the short
   * form (950, 2.5k, 200k, 1.2M), elsewhere the number as it is.
   */
  formatTick?: (value: number) => string;
  /** Moves the tick labels, in px: `x` those of the value scale sideways, `y` those under the plot downwards. */
  tickOffset?: { x?: number; y?: number };
  /** Colour of the line the marks stand on. Default: firmer than the grid on a plot of time slots, the grid's elsewhere. */
  baselineColor?: string;
  /** Ends of the lines of an area. Default: round. */
  lineCap?: "round" | "butt";
  /**
   * Where the legend starts. true: under the left edge of the plot; a number: that many px from the start.
   * false: centred. Default: true on a plot with intervals (bands, a target, an overlaid line, a stack or a partial slot).
   */
  legendInset?: boolean | number;
};
export type ColumnsProps = PlotProps & Intervals & {
  /** "all" names every group in full. Where the columns have no room for that, the groups become rows of bars. */
  names?: "all";
};

const valid = (value: Sample): value is number => typeof value === "number" && Number.isFinite(value);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const round = (n: number) => Math.round(n * 100) / 100;
const palette = ["var(--rx-link)", "var(--rx-ok)", "var(--rx-warn)", "var(--rx-danger)"];
const paint = (s: ChartSeries, i: number) => s.color ?? palette[i % palette.length];
const dimensions = (size: number, fallback: number) => valid(size) && size > 0 ? size : fallback;

export function Ring({ value, max, color, label, size = 72, className = "", strokeWidth, inset, labelSize }: RingProps) {
  const f = valid(value) && valid(max) && max > 0 ? clamp(value / max, 0, 1) : 0;
  const d = dimensions(size, 72), mid = d / 2, stroke = dimensions(strokeWidth!, Math.min(6, d / 6));
  const r = Math.max(0, mid - (valid(inset) && inset >= 0 ? inset : stroke / 2 + 1)), length = 2 * Math.PI * r;
  const percent = value === null ? "Unknown" : Math.round(f * 100) + "%";
  return <svg className={"rd-ring " + className} width={d} height={d} viewBox={`0 0 ${d} ${d}`}
    role={label ? "img" : undefined} aria-label={label ? label + " " + percent : undefined} aria-hidden={!label || undefined}>
    <g transform={`rotate(-90 ${mid} ${mid})`} fill="none" strokeWidth={stroke}>
      {value === null ? <circle cx={mid} cy={mid} r={r} stroke="var(--ui-stroke)" strokeDasharray="3 5"/> : <>
      <circle cx={mid} cy={mid} r={r} stroke="var(--rx-selection, var(--rx-selected))" />
      <circle cx={mid} cy={mid} r={r} stroke={color} strokeLinecap={f ? "round" : "butt"}
        strokeDasharray={`${length * f} ${length}`} />
      </>}
    </g>
    {value !== null && <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fill="currentColor"
      fontSize={dimensions(labelSize!, round(Math.min(13, d / 4.3)))} fontWeight={510}>{percent}</text>}
  </svg>;
}

function bounds(lines: readonly ChartSeries[], domain?: Domain, columns = false): Domain {
  if (domain && domain.every(valid) && domain[0] < domain[1]) return domain;
  let low = 0, high = 0;
  for (const series of lines) for (const n of series.values) {
    if (valid(n)) { low = Math.min(low, n); high = Math.max(high, n); }
  }
  if (low === high) return [0, 1];
  if (columns) {
    const step = Math.max(1, Math.ceil((high - low) / 4));
    if (low >= 0) return [0, high < 4 ? Math.ceil(high) : 4 * step];
    return [Math.floor(low / step) * step, Math.ceil(high / step) * step];
  }
  return [low, high];
}

type Point = [number, number];
// Continuous, monotone cubic segments. A change of slope sign has a horizontal tangent.
function trace(points: Point[]) {
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangent = (i: number) => {
    const a = slopes[i - 1] ?? slopes[i], b = slopes[i] ?? a;
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  };
  let d = "M" + points[0].map(round).join(" ");
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1], [u, v] = points[i], h = (u - x) / 3;
    d += "C" + [x + h, y + h * tangent(i - 1), u - h, v - h * tangent(i), u, v].map(round).join(" ");
  }
  return d;
}

function areas(s: ChartSeries, scaleX: (i: number) => number, scaleY: (v: number) => number,
  color: string, id: string, connect: boolean, smooth = true, partialIndex?: number, overlay = false, cap?: "round" | "butt") {
  const { groups, tail } = runs(s.values, partialIndex, connect);
  const pointsAt = (indices: number[]): Point[] => thin(indices.map((i): Point => [scaleX(i), scaleY(s.values[i]!)]));
  const straight = (points: Point[]) => "M" + points.map(p => p.map(round).join(" ")).join("L");
  const base = round(scaleY(0));
  return <g key={id} data-series={s.label}>
    {!overlay && <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={color} stopOpacity={s.opacity ?? .35}/>
      <stop offset="100%" stopColor={color} stopOpacity={s.opacity ?? 0}/>
    </linearGradient></defs>}
    {groups.map((indices, i) => {
      const points = pointsAt(indices);
      const start = points[0][0], end = points[points.length - 1][0];
      if (points.length === 1) return indices[0] === partialIndex ? null : <circle key={i} cx={start} cy={points[0][1]} r={2} fill={color}/>;
      const line = smooth ? trace(points) : straight(points);
      return <g key={i}>
        {!overlay && <path d={line + "L" + round(end) + " " + base + "H" + round(start) + "Z"} fill={"url(#" + id + ")"}/>}
        <path d={line} stroke={color} strokeWidth={overlay ? 1.5 : 2} strokeLinejoin="round" strokeLinecap={cap} fill="none" vectorEffect="non-scaling-stroke"/>
      </g>;
    })}
    {tail && <>
      {tail.length === 2 && <path d={straight(pointsAt(tail))} stroke={color} strokeWidth={2} strokeDasharray="3 4" strokeLinecap={cap} fill="none"/>}
      <circle cx={scaleX(partialIndex!)} cy={scaleY(s.values[partialIndex!]!)} r={4} fill={color} stroke="var(--rx-bg)" strokeWidth={2}/>
    </>}
  </g>;
}

export function Area({ label, values, color = palette[0], height = 20, className = "", domain, connectNulls = false }: AreaProps) {
  const id = useId(), h = Math.max(4, dimensions(height, 20));
  const series = { label, values };
  const [lo, hi] = bounds([series], domain);
  return <svg className={"rd-area " + className} role="img" aria-label={label} width="100%" height={h}
    viewBox={`0 0 100 ${h}`} preserveAspectRatio="none">
    {areas(series, i => values.length === 1 ? 50 : 100 * i / (values.length - 1),
      v => h - 1 - (h - 2) * clamp((v - lo) / (hi - lo), 0, 1), color, id, connectNulls)}
  </svg>;
}

function column(x: number, y: number, w: number, baseline: number, radius = 6) {
  const r = Math.min(radius, w / 2, Math.abs(baseline - y));
  const inner = y + Math.sign(baseline - y) * r;
  return `M${x} ${baseline}V${inner}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${inner}V${baseline}Z`;
}

// Only the cursor rerenders while a pointer moves. Chart geometry stays mounted.
function Cursor({ label, labels, series, unit, rightUnit, columns, left, right, bottom, view, info, target }: ColumnsProps & {
  info: ReturnType<typeof intervals>;
  columns: boolean; left: number; right: number; bottom: number; view: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  // The tooltip stands on the side of the visible part where the chosen column is not.
  const [after, setAfter] = useState(false);
  const last = labels.length - 1;
  if (last < 0) return null;
  const index = clamp(active ?? 0, 0, last);
  const ratio = columns || !last ? (index + .5) / labels.length : index / last;
  const readout = series.map(s => {
    const value = s.values[index];
    return s.label + " " + (valid(value) ? value + ((s.side === "right" ? rightUnit : unit) ?? "") : "—");
  });
  const total = info.totals?.[index];
  if (info.totals) readout.push("Total " + (valid(total) ? total + (unit ?? "") : "—"));
  if (target) readout.push(target.label + " " + target.value + (unit ?? ""));
  readout.push(...info.notes(index));
  const choose = (next: number, cursor: HTMLElement, keys = false) => {
    const scroll = cursor.closest<HTMLElement>(".rd-plot-scroll");
    const x = left + (columns || !last ? (next + .5) / labels.length : next / last) * cursor.clientWidth;
    if (scroll) {
      const half = columns ? cursor.clientWidth / labels.length / 2 : 8, seen = scroll.scrollLeft;
      if (keys && (x - half < seen || x + half > seen + scroll.clientWidth)) scroll.scrollLeft = x - scroll.clientWidth / 2;
      setAfter(x - scroll.scrollLeft <= scroll.clientWidth / 2);
    }
    setActive(next);
  };
  return <div className="rd-cursor" role="slider" tabIndex={0} aria-label={label}
    aria-valuemin={0} aria-valuemax={last} aria-valuenow={index}
    aria-valuetext={[labels[index], ...readout].join(", ")}
    style={{ left, right, bottom }}
    onPointerMove={e => {
      const box = e.currentTarget.getBoundingClientRect();
      const x = clamp((e.clientX - box.left) / Math.max(1, box.width), 0, 1);
      choose(columns ? Math.min(last, Math.floor(x * labels.length)) : Math.round(x * last), e.currentTarget);
    }}
    onPointerLeave={e => { if (e.currentTarget !== document.activeElement) setActive(null); }}
    onFocus={e => choose(index, e.currentTarget, true)} onBlur={() => setActive(null)}
    onKeyDown={e => {
      const move: Record<string, number | null> = { Home: 0, End: last, ArrowLeft: index - 1, ArrowDown: index - 1,
        ArrowRight: index + 1, ArrowUp: index + 1, Escape: null };
      if (!Object.hasOwn(move, e.key) || e.altKey || e.metaKey || (e.key === "Escape" && active === null)) return;
      e.preventDefault();
      const next = move[e.key];
      if (next !== null) return choose(clamp(next, 0, last), e.currentTarget, true);
      e.stopPropagation();
      setActive(null);
    }}>
    {active !== null && <>
      <i aria-hidden style={columns ? {left: index * 100 / labels.length + "%", width: 100 / labels.length + "%"} :
        {left: ratio * 100 + "%", width: 1}}/>
      <span className="rd-chart-tip" data-after={after || undefined} aria-hidden style={{maxWidth: Math.max(120, view - left - right)}}>
        <strong>{labels[index]}</strong>
        {readout.map((text, i) => <span key={i}>{series[i] && <i style={{backgroundColor:paint(series[i],i)}}/>}{text}</span>)}
      </span>
    </>}
  </div>;
}

// 950, 2.5k, 200k, 1.2M: a tick never takes more room than the plot can give.
const compact = (n: number) => {
  const size = Math.abs(n), short = (part: number, unit: string) => Math.round(part * 10) / 10 + unit;
  return size >= 1e6 ? short(n / 1e6, "M") : size >= 1e3 ? short(n / 1e3, "k") : String(round(n));
};

// The room a text needs at 11 px. Too much is better than too little.
const textWidth = (text: string) => text.length * 6.5;
const wordWidth = (text: string) => Math.max(...text.split(/\s+|(?<=-)/).map(textWidth));

// Groups as rows of bars: every name and every value in full, and nothing that only a pointer finds.
function Rows({ label, labels, series, unit, rightUnit, limits }: PlotProps & { limits: (s: ChartSeries) => Domain }) {
  return <ul className="rd-rows" aria-label={label}>{labels.map((name, i) => <li key={i}>
    <strong>{name}</strong>
    <dl>{series.map((s, j) => {
      const value = s.values[i], [lo, hi] = limits(s);
      return <div key={j} data-series={s.label}>
        <dt>{s.label}</dt>
        <dd>
          <span aria-hidden>{valid(value) && value > lo && <i data-value={value} style={{width: clamp((value - lo) / (hi - lo), 0, 1) * 100 + "%", backgroundColor: paint(s, j)}}/>}</span>
          {valid(value) ? value + ((s.side === "right" ? rightUnit : unit) ?? "") : "—"}
        </dd>
      </div>;
    })}</dl>
  </li>)}</ul>;
}

function Plot({ columns, names, ...props }: ColumnsProps & { columns: boolean }) {
  const { label, labels, series, height = 224, legend = true, connectNulls = false, unit = "", rightUnit = "",
    className = "", empty = "Waiting for samples" } = props;
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  // The plot takes what its legend and its names leave of the height.
  const [{ width, foot }, setSize] = useState({ width: 480, foot: legend ? 24 : 0 });
  useLayoutEffect(() => {
    if (!root.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (!(entry?.contentRect.width > 0)) return;
      const next = { width: Math.round(entry.contentRect.width), foot: 0 };
      for (const part of entry.target.querySelectorAll<HTMLElement>(".rd-plot-legend,.rd-plot-names")) next.foot += part.offsetHeight;
      setSize(old => old.width === next.width && old.foot === next.foot ? old : next);
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const count = labels.length, { stacked, bands = [], target, overlayLine, partialIndex, smooth } = props;
  const { formatTick, tickOffset, baselineColor, lineCap = "round", legendInset } = props;
  const lines = overlayLine ? [...series, { ...overlayLine, color: overlayLine.color ?? "var(--ui-tertiary)" }] : series;
  if (series.some(s => s.values.length !== count)) throw new RangeError("Provide one sample or null per label");
  const info = intervals(props, series, count);
  const hourly = columns && hours(labels);
  const mark = info.marker;
  const annotated = !!(stacked || bands.length || target || overlayLine || partialIndex != null || mark || smooth === false);
  const time = annotated || hourly || (columns && series.length === 1 && count >= 12 && !names);
  const dual = series.some(s => s.side === "right");
  const scaleLines: ChartSeries[] = lines.filter(s => s.side !== "right");
  if (target) scaleLines.push({ label: target.label, values: [target.value] });
  info.layers.forEach(layer => scaleLines.push({label:"", values:layer.end}));
  const a = bounds(scaleLines, props.domain, columns);
  const b = bounds(series.filter(s => s.side === "right"), props.rightDomain, columns);
  const gaps = time ? 2 : columns ? Math.min(4, Math.max(1, Math.round(a[1] - a[0]))) : 4;
  const words = formatTick ?? (time ? compact : String);
  const tick = ([lo, hi]: Domain, i: number) => words(round(lo + i * (hi - lo) / gaps));
  const edge = (domain: Domain, text: string) => 9 + Math.max(...Array.from({length: gaps + 1}, (_, i) => textWidth(tick(domain, i) + text)));
  const dx = (valid(tickOffset?.x) ? tickOffset.x : 0) - (time ? 1 : 0), dy = (valid(tickOffset?.y) ? tickOffset.y : 0) - (time ? 3 : 0);
  const left = Math.max(42, edge(a, unit)), right = dual ? Math.max(48, edge(b, rightUnit)) : 8;
  const w = Math.max(width, 140, columns && (!time || names) ? labels.length * Math.max(42, series.length * 10) + left + right : 0);
  const h = Math.max(70, dimensions(height, 224) - foot);
  const step = (w - left - right) / Math.max(1, columns ? count : count - 1);
  const x = (i: number) => left + (i + (columns || count === 1 ? .5 : 0)) * step;
  // Every name is in view and fits under its columns in two lines, or the names stand in rows.
  const all = columns && names === "all", rows = all && !annotated && (w > width || !labels.every(text => wordWidth(text) + 6 <= step && textWidth(text) * 1.15 <= step * 2));
  const bottom = all ? 6 : 24;
  const y = (value: number, [lo, hi]: Domain) => h - bottom - clamp((value - lo) / (hi - lo), 0, 1) * (h - bottom - 6);
  const stride = Math.max(1, Math.ceil(94 / step));
  const slots = stacked ? 1 : Math.max(1, series.length);
  const span = (time ? step - Math.min(stacked ? 3 : 2, step * .24) : Math.min(step * .8, 44 * slots)) / slots;
  const available = count && lines.some(s => s.values.some(valid));
  // The line of the present moment: at its own place in slots, or in the middle of the slot still in progress.
  const running = !mark ? undefined : mark.at === undefined ? x(partialIndex!) : left + mark.at * step;
  const end = w-right;
  const flip = running !== undefined && !!mark?.label && running > end - textWidth(mark.label) - 10;
  const inset = legendInset ?? annotated;
  const indent = inset === true ? left : inset === false ? undefined : Math.max(0, inset);
  return <div ref={root} className={"rd-plot " + className} data-component={columns ? "GroupedColumns" : "AreaChart"}>
    {!available ? <div className="rd-plot-empty" style={{height:h}} role="status">{empty}</div> :
      rows ? <Rows {...props} unit={unit} rightUnit={rightUnit} limits={s => s.side === "right" ? b : a}/> :
      <div className="rd-plot-scroll" data-fit={time && w <= width || undefined}>
        <div className="rd-plot-frame" style={{minWidth:w, height:all ? undefined : h}}>
          <svg role="img" aria-label={label} width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
            {Array.from({length:gaps+1}, (_,i) => {
              const top = y(a[0] + i * (a[1] - a[0]) / gaps, a);
              return <g key={i}>
                <line x1={left} x2={w-right} y1={top} y2={top} stroke={i ? "var(--color-border-table, var(--rx-border))" : baselineColor ?? (time ? "color-mix(in srgb, var(--ui-ink) 22%, transparent)" : "var(--color-border-table, var(--rx-border))")}
                  data-base={i ? undefined : ""} strokeDasharray={time && i ? "2 3" : undefined}/>
                <text x={left-5+dx} y={top+4} textAnchor="end">{tick(a,i)}{unit}</text>
                {dual && <text x={w-right+5-dx} y={top+4}>{tick(b,i)}{rightUnit}</text>}
              </g>;
            })}
            {!all && (hourly ? [...labels,"24:00"] : labels).map((text,i) => {
              const last = i === (hourly ? count : count - 1);
              if (hourly && i % (end-left < 220 ? 12 : 6)) return null;
              if (!hourly && i && !last && (time ? i !== Math.floor((count-1)/2) || end-left < 150 : i % stride || (count-1-i)*step < 90)) return null;
              const anchor = count === 1 ? "middle" : last ? "end" : i === 0 ? "start" : "middle";
              const pos = count === 1 ? x(i) : last ? end : !i ? left : hourly ? left+i*step : x(i);
              const room = (end-left) * (count === 1 ? 1 : .35);
              const fit = (last || !i) && textWidth(text) > room;
              return <text key={i} x={pos} y={h-6+dy} textAnchor={anchor} textLength={fit ? room : undefined}
                lengthAdjust={fit ? "spacingAndGlyphs" : undefined}>{i && !last && text.length > 13 ? text.slice(0,12)+"…" : text}</text>;
            })}
            {bands.map(({from,to,label,showLabel,radius = 4},i) => <g key={i}>
              <rect x={left+from*step} y={6} width={(to-from)*step} height={h-bottom-6} rx={radius} fill="var(--ui-stroke)"/>
              {showLabel !== false && (to-from)*step >= textWidth(label)+10 && <text x={left+(from+to)*step/2} y={(h-bottom)/2+7} textAnchor="middle">{label}</text>}
            </g>)}
            {running !== undefined && <line x1={running} x2={running} y1={2} y2={h-bottom} stroke="var(--ui-tertiary)" strokeDasharray="2 3"/>}
            {series.map((s,j) => {
              const scale = (v: number) => y(v, s.side === "right" ? b : a);
              if (!columns) return areas(s,x,scale,paint(s,j),id+"-"+j,s.connectNulls ?? connectNulls,smooth,partialIndex,false,lineCap);
              return <g key={j} data-series={s.label} fill={paint(s,j)}>
                {s.values.map((v,i) => {
                  if (!valid(v)) return null;
                  // A value beside much larger ones keeps a column that can be seen.
                  const layer = info.layers[j], zero = scale(layer?.base[i] ?? 0), top = scale(layer?.end[i] ?? v);
                  const at = !layer && v && Math.abs(zero-top) < 3 ? zero - 3 * Math.sign(v) : top;
                  const from = x(i) + ((stacked ? 0 : j) - slots/2)*span;
                  const bar = time && slots === 1 ? span : span*.9;
                  const gap = Math.abs(zero-top) > 3 ? 1.5 : 0;
                  return <React.Fragment key={i}>
                    {stacked ? <rect data-value={v} x={from} y={Math.min(top,zero)+gap} width={bar} height={Math.abs(zero-top)-gap}
                      rx={1} opacity={partialIndex === i ? .5 : undefined}/> :
                      <path data-value={v} d={column(from,at,bar,zero,time ? 2 : 6)} opacity={partialIndex === i ? .5 : undefined}/>}
                    {s.print && v > 0 && <text x={from+bar/2} y={Math.max(10, at-4)} textAnchor="middle">{v}</text>}
                  </React.Fragment>;
                })}
              </g>;
            })}
            {overlayLine && areas(overlayLine,x,v => y(v,a),overlayLine.color ?? "var(--ui-tertiary)",id+"-line",false,false,undefined,true)}
            {target && <g>
              <line x1={left} x2={end} y1={y(target.value,a)} y2={y(target.value,a)} stroke="var(--ui-secondary)" strokeDasharray="4 3"/>
              <text className="rd-note" x={left+4} y={y(target.value,a)+(y(target.value,a)<16 ? 12 : -4)}>{target.label}</text>
            </g>}
            {running !== undefined && mark?.label && <text className="rd-note" x={running+(flip ? -5 : 5)}
              y={10} textAnchor={flip ? "end" : "start"}>{mark.label}</text>}
          </svg>
          {all && <div className="rd-plot-names" aria-hidden style={{marginLeft:left, marginRight:right, gridTemplateColumns:`repeat(${count},minmax(0,1fr))`}}>
            {labels.map((text,i) => <span key={i}>{text}</span>)}
          </div>}
          <Cursor {...props} series={lines} info={info} columns={columns} left={left} right={right} bottom={bottom} view={width}/>
        </div>
      </div>}
    {legend && !(rows && available) && <div className="rd-plot-legend" data-inset={indent === undefined ? undefined : ""}
      // Not inset by choice: it stands in the middle of the plot, between the axes, not of the whole figure.
      style={indent !== undefined ? {paddingInlineStart:indent} : legendInset === false ? {paddingInlineStart:left,paddingInlineEnd:right} : undefined}>{lines.map((s,i) =>
      <span key={i}><i className={i === series.length && overlayLine?.symbol !== "square" ? "rd-overlay" : undefined} style={{backgroundColor:paint(s,i)}}/>{s.label}</span>)}
      {info.keys.map(key => <span key={key}><i className="rd-span-key" style={{backgroundColor:"var(--ui-stroke)"}}/>{key}</span>)}</div>}
  </div>;
}

export function AreaChart(props: PlotProps) { return <Plot {...props} columns={false}/>; }
export function GroupedColumns(props: ColumnsProps) { return <Plot {...props} columns/>; }

type ResourceSample = { label: string; mem: Sample; cpu: Sample };
export function ResourceAreas({series}: {series: readonly ResourceSample[]}) {
  const data = useMemo(() => ({
    labels: series.map(row => row.label),
    series: [
      { label: "Memory %", values: series.map(row => row.mem), color: "var(--resource-ram, var(--rx-link))" },
      { label: "CPU load %", values: series.map(row => row.cpu), color: "var(--resource-cpu, var(--rx-ok))" }
    ]
  }), [series]);
  return <AreaChart {...data} label="Live load" domain={[0,100]} unit="%"/>;
}

type Workload = { name: string; jobs: Sample; images: Sample; gpuMin: Sample; errors: Sample };
const workloadSeries = [
  ["jobs", "Jobs", "var(--color-chart-4, var(--rx-warn))"],
  ["images", "Images", "var(--color-chart-3, var(--rx-ok))"],
  ["gpuMin", "GPU minutes", "var(--color-chart-1, var(--rx-link))"],
  ["errors", "Errors", "var(--color-chart-5, var(--rx-danger))"]
] as const;
export function WorkloadBars({perMac}: {perMac: readonly Workload[]}) {
  const data = useMemo(() => ({
    labels: perMac.map(row => row.name),
    series: workloadSeries.map(([key,label,color]) => ({label,color,values:perMac.map(row=>row[key]),
      side: key === "gpuMin" ? "right" as const : undefined, print: key === "errors"}))
  }), [perMac]);
  // Minutes and counts are no one scale: the minutes have the right one, with their unit.
  return <GroupedColumns {...data} label="Workload per Mac" rightUnit=" min" names="all"/>;
}

export type { BarListProps, FunnelProps, HeatmapProps, HistogramProps };
export const BarList: (props: BarListProps & { ref?: React.Ref<HTMLElement> }) => React.JSX.Element = /* @__PURE__ */ react(/* @__PURE__ */ figure(bars), React);
export const Heatmap: (props: HeatmapProps & { ref?: React.Ref<HTMLElement> }) => React.JSX.Element = /* @__PURE__ */ react(/* @__PURE__ */ figure(cells), React);
export const Funnel: (props: FunnelProps & { ref?: React.Ref<HTMLElement> }) => React.JSX.Element = /* @__PURE__ */ react(/* @__PURE__ */ figure(steps), React);
export const Histogram: (props: HistogramProps & { ref?: React.Ref<HTMLElement> }) => React.JSX.Element = /* @__PURE__ */ react(/* @__PURE__ */ figure(ranges), React);
