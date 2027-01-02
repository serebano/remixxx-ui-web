/** The most rows a part that draws every row is made for: columnList, itemList, navList and dataTable. @default 500 */
export const limits: { rows: number }
/**
 * Warns once for each part when it is given more rows than `limits.rows`, and names the part to use in its place. It speaks
 * only on a page served over http from this machine, so a released page says nothing. True when it warned.
 */
export function many(part: string, count: number, instead: string): boolean
