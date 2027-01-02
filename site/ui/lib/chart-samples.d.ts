export function distribution(label: string, segments: Parameters<typeof import('./desktop.js').stackedMeter>[1], tone?: 'neutral'):
  { name: string, bars: { title: string, flex: string, backgroundColor: string }[] }
export function runs(values: readonly (number | null | undefined)[], partialIndex?: number, connect?: boolean):
  { groups: number[][], tail?: number[] }
/**
 * At most four points for each `step` of width, in their order: the first, the lowest, the highest and the last, so a long line
 * keeps its peaks. Fewer points than that are returned as they are. @default step 1
 */
export function thin<Point extends readonly [number, number]>(points: Point[], step?: number): Point[]
