export type Line = {
  label: string, values: readonly (number | null | undefined)[], color?: string
  /** The key of an overlaid line in the legend. Default: 'line'. */
  symbol?: 'line' | 'square'
}
export interface Intervals {
  /** Zero-based slot still in progress: its column is lighter, and the line into its point is dashed. */
  partialIndex?: number
  /**
   * The line of the present moment. Default: in the middle of the partial slot (on a line or an area: at its point),
   * without a word. `at` places it in slots from the start, so 14.53 is 14:32 on a day of hours, and needs no
   * `partialIndex`. `label` writes a word beside it, such as Now. false: no line, and the partial slot stays lighter.
   */
  partialMarker?: false | { at?: number, label?: string }
  /** Sum the columns on the left scale. */
  stacked?: boolean
  overlayLine?: Line
  /** Half-open slot boundaries, including fractional hours. */
  /** `showLabel: false` keeps the label out of the band: the legend and the reading still name it. `radius` rounds its corners, 4 unless given. */
  bands?: readonly { from: number, to: number, label: string, showLabel?: boolean, radius?: number }[]
  target?: { value: number, label: string }
}
export function intervals(options: Intervals, series: readonly Line[], count: number): {
  layers: { base: number[], end: number[] }[]
  totals?: (number | null)[]
  keys: string[]
  notes: (i: number) => string[]
  /** The line of the present moment, if there is one. Without `at` it stands at the partial slot. */
  marker?: { at?: number, label?: string }
}
export function hours(labels: readonly string[]): boolean
