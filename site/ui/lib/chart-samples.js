export function distribution(label, segments, tone) {
  const visible = segments.filter(s => Number.isFinite(s.value) && s.value > 0)
  // Normalize to fill the track even if the fractions add up to less than one.
  const peak = visible.reduce((max, s) => Math.max(max, s.value), 0)
  return {
    name: [label, ...visible.map(s => s.description)].join(', '),
    bars: visible.map(({value, color, description}) => ({
      title: description, flex: value / peak + ' 1 0%', backgroundColor: tone === 'neutral' ? 'var(--ui-tertiary)' : color
    }))
  }
}

// Split at the running interval so it never contributes to the completed area.
/**
 * At most four points for each step of width: the first, the lowest, the highest and the last. A line of fifty thousand
 * values keeps its shape, its peaks included, and costs what a line as wide as the plot costs.
 */
export function thin(points, step = 1) {
  if (points.length < 3 || points.length <= 4 * ((points.at(-1)[0] - points[0][0]) / step + 1)) return points
  const out = []
  let at, first, low, high, last
  const put = () => {
    if (!first) return
    out.push(first)
    for (const p of low[0] <= high[0] ? [low, high] : [high, low]) if (p !== out.at(-1) && p !== last) out.push(p)
    if (last !== out.at(-1)) out.push(last)
  }
  for (const p of points) {
    const slot = Math.floor(p[0] / step)
    if (slot !== at) { put(); at = slot; first = low = high = last = p }
    else { if (p[1] < low[1]) low = p; if (p[1] > high[1]) high = p; last = p }
  }
  put()
  return out
}

export function runs(values, partialIndex, connect = false) {
  const groups = []
  let current = [], tail
  for (let i = 0; i < values.length; i++) {
    if (!Number.isFinite(values[i])) {
      if (!connect) current = []
      continue
    }
    if (i === partialIndex) {
      tail = [...current.slice(-1), i]
      current = []
    }
    if (!current.length) groups.push(current)
    current.push(i)
  }
  return { groups, tail }
}
