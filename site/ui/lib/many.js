// A part that draws every row says so once, on a development page, when it is given more rows than it is made for.

/** The most rows a part that draws every row is made for. A host may change the number. */
export const limits = { rows: 500 }

const told = new Set()
const local = () => typeof location === 'object' && location.protocol === 'http:' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)

/** Warns once for each part, and only on a page served from this machine: a released page says nothing. */
export function many(part, count, instead) {
  if (count <= limits.rows || told.has(part) || !local()) return false
  told.add(part)
  console.warn('@remixxx/ui: ' + part + ' draws every one of its ' + count + ' rows. Above ' + limits.rows + ' rows use ' + instead + '.')
  return true
}
