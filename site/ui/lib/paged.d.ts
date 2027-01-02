export interface PagedRowsOptions<Row> {
  /** How many rows there are in all, when the host knows it. An answer of `load` may state it again. @default 0 */
  total?: number
  /** Rows in a piece. @default 100 */
  pageSize?: number
  /** The most pieces kept. Those farthest from what is in view are let go, and asked for again when they are needed. @default 50 */
  keep?: number
  /**
   * Gives the piece with the number `page`, from 0. The signal is aborted by `reset`. The answer is the rows, or the rows with
   * the number of all rows. An answer that arrives after `reset` is dropped.
   */
  load(page: number, request: { offset: number, limit: number, signal: AbortSignal }): Promise<readonly Row[] | { rows: readonly Row[], total?: number }> | readonly Row[] | { rows: readonly Row[], total?: number }
  /** Rows arrived or were let go: pass `rows` to the list again. At most once for all that arrives in one turn. */
  onChange?(rows: readonly (Row | undefined)[], total: number): void
}

export interface PagedRows<Row> {
  /** As long as the whole. A place without its row yet is undefined: virtualColumnList and virtualList draw it as a row on its way. A new array after each change; a row that stayed is the same object. */
  readonly rows: readonly (Row | undefined)[]
  readonly total: number
  readonly pageSize: number
  /** Pass it as `onRangeChange` of the list: asks for the pieces of these rows that are not held. A piece is asked for once. */
  need(first: number, last: number): void
  /** A piece the host already has, such as the first one it kept from the last visit. */
  put(page: number, rows: readonly Row[], total?: number): void
  /** Asks again for the pieces in view. Their rows stay in place until the answers are there. */
  refresh(): void
  /** After another order or filter: lets everything go, aborts what was asked and asks for the first piece. `total` when it is known to have changed. */
  reset(total?: number): void
  /** A piece could not be read. It is asked for again the next time it is needed. */
  onError?: (error: unknown, page: number) => void
}

/**
 * Rows that come in pieces of a hundred, for a list of any length that draws only what is in view.
 *
 * The array is as long as the whole from the start, so the scroll bar is steady and nothing jumps when a piece arrives: each
 * row takes the place that was kept for it. Search, filter and sort belong to the source of the rows, over the whole: the host
 * calls `reset` and the pieces are asked for again in the new order.
 *
 * ```js
 * const sites = pagedRows({ total, load: page => read({ page, sort }), onChange: rows => list.update({ ...options, rows }) })
 * const list = virtualColumnList({ ...options, rows: sites.rows, onRangeChange: sites.need })
 * ```
 */
export function pagedRows<Row>(options: PagedRowsOptions<Row>): PagedRows<Row>
