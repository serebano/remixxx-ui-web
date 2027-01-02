// Rows that come in pieces, for a list that draws only what is in view. The array is as long as the whole, so the scroll bar
// is steady from the first piece on, and a place without its row yet is undefined: the list draws it as a row on its way.

/**
 * @param {{ total?: number, pageSize?: number, keep?: number, load: Function, onChange?: Function }} options
 */
export function pagedRows({ total = 0, pageSize = 100, keep = 50, load, onChange }) {
  if (!Number.isInteger(pageSize) || pageSize < 1) throw new RangeError('pageSize is a whole number from 1')
  let rows = Array(total), turn = 0, stop = new AbortController(), told = false, view = [0, 0]
  const held = new Map(), asked = new Set()
  const tell = () => {
    if (told) return
    told = true
    queueMicrotask(() => { told = false; onChange?.(store.rows, store.total) })
  }
  const place = (page, piece, whole) => {
    if (whole != null && whole !== rows.length) { rows = rows.slice(0, whole); rows.length = whole } else rows = rows.slice()
    for (let i = 0; i < piece.length && page * pageSize + i < rows.length; i++) rows[page * pageSize + i] = piece[i]
    held.set(page, true)
    // Pieces far from what is in view are let go, so memory does not grow with the whole.
    if (held.size > keep) {
      const middle = (view[0] + view[1]) / 2 / pageSize
      const far = [...held.keys()].sort((a, b) => Math.abs(b - middle) - Math.abs(a - middle)).slice(0, held.size - keep)
      for (const old of far) { held.delete(old); for (let i = old * pageSize, end = Math.min(rows.length, i + pageSize); i < end; i++) rows[i] = undefined }
    }
    tell()
  }
  const ask = page => {
    if (asked.has(page)) return
    asked.add(page)
    const mine = turn
    Promise.resolve().then(() => load(page, { offset: page * pageSize, limit: pageSize, signal: stop.signal })).then(answer => {
      // An answer for an order or a filter that was left is dropped.
      if (mine !== turn) return
      asked.delete(page)
      Array.isArray(answer) ? place(page, answer) : place(page, answer.rows, answer.total)
    }, error => { if (mine === turn) { asked.delete(page); store.onError?.(error, page) } })
  }
  const store = {
    get rows() { return rows },
    get total() { return rows.length },
    pageSize,
    onError: undefined,
    need(first, last) {
      view = [first, last]
      for (let page = Math.max(0, Math.floor(first / pageSize)), end = Math.floor(Math.min(last, rows.length - 1) / pageSize); page <= end; page++) if (!held.has(page)) ask(page)
    },
    put(page, piece, whole) { place(page, piece, whole) },
    refresh() {
      const [first, last] = view
      for (let page = Math.max(0, Math.floor(first / pageSize)), end = Math.floor(Math.min(last, rows.length - 1) / pageSize); page <= end; page++) ask(page)
    },
    reset(whole = rows.length) {
      turn++
      stop.abort()
      stop = new AbortController()
      held.clear()
      asked.clear()
      rows = Array(whole)
      view = [0, Math.min(whole, pageSize) - 1]
      tell()
      if (whole) store.need(view[0], view[1])
    },
  }
  return store
}
