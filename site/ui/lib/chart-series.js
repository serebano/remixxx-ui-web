import { check, list, ceiling, format } from './chart-plots.js'
import { color, el, box, svg, key, grid, point } from './chart-frame.js'
import { hours, intervals } from './chart-intervals.js'
import { runs, thin } from './chart-samples.js'

export function seriesData(d) {
  const n = d.labels.length, stacked = d.kind === 'stacked' || d.stacked
  const bars = d.kind === 'columns' || d.kind === 'stacked'
  const annotated = !!(d.series || d.stacked || d.overlayLine || d.bands || d.target || d.partialIndex != null || d.partialMarker)
  const validate = (values,name,allowMissing = false) => {
    for (const v of list(values,name,n)) check(v === null || (allowMissing && v === undefined) || (Number.isFinite(v) && v >= 0), name === 'values' ? 'value' : name+' value')
  }
  check(bars || (d.comparison === undefined && !d.series), 'comparison kind')
  check(d.series === undefined || (d.kind === 'columns' && d.values === undefined && d.comparison === undefined), 'column series')
  const series = d.series ? list(d.series,'series').map((s,i) => {
    check(typeof s?.label === 'string' && s.label.trim(), 'series label')
    return {...s, color:s.color ?? color(i)}
  }) : [{label:d.legend?.[0] ?? (annotated ? d.label : 'Value'), values:d.values, color:color(0)}]
  for (const s of series) validate(s.values,'values',!!d.series)
  let overlay = d.overlayLine
  if (d.kind === 'stacked' || d.comparison !== undefined) {
    validate(d.comparison,'comparison')
    const other = {label:d.legend?.[1] ?? 'Previous', values:d.comparison, color:color(stacked ? 2 : 1)}
    if (stacked) series.push(other)
    else {
      check(!overlay,'duplicate comparison')
      overlay = other
    }
  }
  const info = intervals({...d,stacked},series,n)
  if (overlay) {
    validate(overlay.values,'overlay',true)
    overlay = {...overlay, color:overlay.color ?? 'var(--ui-tertiary)'}
  }
  if (d.target) check(d.target.value >= 0,'target')
  const fields = [...series]
  if (info.totals && annotated) fields.push({label:'Total', values:info.totals, color:'var(--ui-secondary)'})
  if (overlay) fields.push(overlay)
  if (d.target) fields.push({label:d.target.label, values:Array(n).fill(d.target.value), color:'var(--ui-secondary)'})
  const value = (field,i) => field.values[i] == null ? 'Unknown' : format(field.values[i],d.unit)
  return {...info, fields, value, series, overlay, bars, stacked, annotated}
}

function trace(g, frame, line, x, y, area, partial, width = 2) {
  const {groups,tail} = runs(line.values,partial)
  // The plot is 320 units wide and is drawn up to four times as wide: a quarter of a unit is a pixel.
  const coords = group => thin(group.map(i => [x(i), y(line.values[i])]), .25).map(p => p[0]+','+p[1]).join(' ')
  const stroke = {fill:'none',stroke:line.color,'stroke-linejoin':'round','stroke-width':width,'vector-effect':'non-scaling-stroke'}
  const dot = i => {
    const mark = box('point')
    Object.assign(mark.style,{left:x(i)/320*100+'%',top:y(line.values[i])/132*100+'%',background:line.color})
    frame.append(mark)
  }
  for (const group of groups) {
    if (group.length === 1) {
      if (group[0] !== partial) dot(group[0])
      continue
    }
    const points = coords(group)
    if (area) svg(g,'polygon',{points:x(group[0])+',132 '+points+' '+x(group.at(-1))+',132',fill:line.color,opacity:.15})
    svg(g,'polyline',{points,...stroke})
  }
  if (tail) {
    if (tail.length === 2) svg(g,'polyline',{points:coords(tail),...stroke,'stroke-dasharray':'3 4'})
    dot(partial)
  }
}

export function seriesPlot(root, d, reading) {
  const data = seriesData(d), {series,overlay,bars,stacked,annotated} = data
  const n = d.labels.length, step = 320/n
  const peak = data.fields.reduce((max,s) => s.values.reduce((a,b) => Math.max(a,b ?? 0),max),
    data.totals?.reduce((max,v) => Math.max(max,v ?? 0),1) ?? 1)
  const top = ceiling(peak,stacked && data.totals.every(Number.isInteger))
  const {frame,g} = grid(root,top,d.unit)
  if (annotated) frame.dataset.intervals = ''
  const x = i => bars || n === 1 ? (i+.5)*step : i*320/(n-1)
  const y = value => 132 - 132 * (value/top)
  for (const band of d.bands ?? []) {
    const shade = box('band', el('span','',band.showLabel === false ? '' : band.label))
    shade.setAttribute('aria-hidden','true')
    shade.style.setProperty('--rc-word', (band.label.length+1)*.65+'em')
    if (band.radius !== undefined) shade.style.borderRadius = band.radius+'px'
    Object.assign(shade.style,{left:band.from/n*100+'%',width:(band.to-band.from)/n*100+'%'})
    frame.prepend(shade)
  }
  if (bars) {
    const slots = stacked ? 1 : series.length
    const span = (annotated || n >= 12 ? step-Math.min(2,step*.22) : step*.64)/slots
    series.forEach((s,j) => s.values.forEach((v,i) => {
      if (!v) return
      const layer = data.layers[j], base = y(layer?.base[i] ?? 0), at = y(layer?.end[i] ?? v)
      const gap = annotated && stacked && base-at > 3 ? 1.5 : 0
      const left = x(i)+((stacked ? 0 : j)-slots/2)*span, wide = slots>1 ? span*.9 : span
      const paint = {fill:s.color, opacity:i === d.partialIndex ? .5 : d.comparison && !stacked ? .66 : .94}
      // An annotated column stands on the baseline: only its top corners are round.
      const r = Math.min(2,base-at,wide/2)
      if (annotated && !stacked) svg(g,'path',{d:`M${left} ${base}V${at+r}q0 ${-r} ${r} ${-r}h${wide-2*r}q${r} 0 ${r} ${r}V${base}Z`,...paint})
      else svg(g,'rect',{x:left,y:at+gap,width:wide,height:base-at-gap,rx:stacked ? (annotated ? 1 : 0) : Math.min(4,span/3),...paint})
    }))
    if (overlay) trace(g,frame,overlay,x,y,false,undefined,annotated ? 1.5 : 2)
  } else trace(g,frame,series[0],x,y,d.kind === 'area',d.partialIndex)
  if (d.target) {
    const target = box('target',d.target.label)
    target.style.top = y(d.target.value)/132*100+'%'
    frame.append(target)
  }
  if (data.marker) {
    // In slots from the start, like the bands. Without a place of its own the line stands at the partial slot.
    const {at,label} = data.marker, place = at === undefined ? x(d.partialIndex) : bars || n === 1 ? at*step : at*320/(n-1)
    const now = box('now',label ?? '')
    now.style.left = place/320*100+'%'
    if (place>260) now.dataset.end = ''
    frame.append(now)
  }
  // Use the same coordinates as the marks, including even counts and inset bars. The first and the last word stand
  // under their mark, grow inwards and wrap where they must: only the one between them is ever cut.
  const middle = Math.floor((n-1)/2), at = i => x(i)/320*100, between = middle > 0
  const lead = Math.max(2*at(0), between ? at(middle)-16 : n > 1 ? 50 : 100)
  const tail = Math.max(2*(100-at(n-1)), between ? 84-at(middle) : 50)
  const ticks = box('axis')
  ticks.dataset.flow = ''
  if (bars && hours(d.labels)) {
    ticks.dataset.hours = ''
    for (const i of [0,6,12,18,24]) ticks.append(el('span','',i === 24 ? '24:00' : d.labels[i]))
  } else for (const i of new Set([0, ...(between ? [middle] : []), n-1])) {
    const tick = el('span','tick',d.labels[i]), end = i === n-1 && n > 1
    if (i && !end) {
      tick.style.left = at(i)+'%'
      tick.style.maxWidth = Math.min(30, 2*(at(i)-lead), 2*(100-at(i)-tail))+'%'
    } else {
      tick.dataset.edge = end ? 'end' : 'start'
      tick.style.minWidth = 2*(end ? 100-at(i) : n > 1 ? at(0) : 50)+'%'
      tick.style.maxWidth = (end ? tail : lead)+'%'
      if (bars || n === 1) tick.style.textAlign = 'center'
    }
    tick.title = d.labels[i]
    ticks.append(tick)
  }
  frame.after(ticks)
  // A native range gives each point an addressable value without dozens of tab stops.
  const slider = el('input','cursor')
  slider.type = 'range'
  slider.min = '0'
  slider.disabled = n === 1
  slider.max = String(n - 1)
  slider.value = String(d.selected ?? n - 1)
  slider.setAttribute('aria-label',d.cursorLabel ?? 'Inspect data point')
  const marker = box('marker')
  const readout = box('readout')
  let selected = slider.valueAsNumber
  const show = () => {
    const i = slider.valueAsNumber
    const active = stacked ? series.findLast(s => s.values[i]) : series.find(s => s.values[i] != null)
    const selected = data.totals?.[i] ?? overlay?.values[i] ?? active?.values[i]
    marker.hidden = !Number.isFinite(selected)
    marker.style.background = overlay && (!stacked || data.totals[i] == null) ? overlay.color : active?.color ?? color(0)
    marker.style.left = x(i)/320*100+'%'
    marker.style.top = y(selected ?? 0)/132*100+'%'
    const title = [d.labels[i],...data.notes(i)].join(', ')
    const values = data.fields.map(field => {
      const name = !annotated && !d.legend ? '' : field.label
      return key(name+' '+data.value(field,i), 0, field.color)
    })
    readout.replaceChildren(el('span','',title), ...values)
    readout.dataset.side = i < n/2 ? 'right' : 'left'
    const own = d.read?.(i)
    // A point without words of its own has those of the chart, not those of the point before.
    // With the title as header the point stands at its far end: '9:12 · 4'. Otherwise the headline and the note are the point's own, or the chart's.
    if (d.header === 'title') reading.lastChild.textContent = own?.headline ?? d.labels[i] + ' · ' + data.value(series[0],i)
    else {
      reading.firstChild.textContent = own?.headline ?? d.headline
      reading.lastChild.textContent = own?.note ?? d.note
    }
    slider.setAttribute('aria-valuetext',own?.text ?? readout.children[0].textContent+', '+values.map(v=>v.textContent).join(', '))
  }
  slider.oninput = () => {
    show()
    if (selected !== slider.valueAsNumber) d.onSelect?.(selected = slider.valueAsNumber)
  }
  show()
  frame.append(marker, slider)
  point(frame, slider, ratio => bars ? Math.min(n-1, Math.floor(ratio*n)) : Math.round(ratio*(n-1)))
  if (annotated && bars) {
    const legend = series.map(s => key(s.label,0,s.color))
    if (overlay) {
      const item = key(overlay.label,0,overlay.color)
      item.firstChild.classList.add('rc-line-key')
      legend.push(item)
    }
    for (const name of data.keys) {
      const item = key(name,0,'')
      item.firstChild.classList.add('rc-span-key')
      legend.push(item)
    }
    frame.parentNode.append(box('series-legend', ...legend))
  }
  if (annotated) {
    readout.classList.add('rc-inspect')
    readout.setAttribute('aria-hidden','true')
    readout.hidden = true
    const open = () => { readout.hidden = false }
    slider.onfocus = open
    slider.onblur = () => { readout.hidden = true }
    slider.onkeydown = event => {
      if (event.key === 'Escape' && !readout.hidden) {
        event.preventDefault()
        event.stopPropagation()
        readout.hidden = true
      }
    }
    slider.addEventListener('input',open)
    frame.addEventListener('pointermove',open)
    frame.addEventListener('pointerleave',() => {
      if (slider !== slider.ownerDocument.activeElement) readout.hidden = true
    })
    frame.append(readout)
  } else root.append(readout)
  return data
}
