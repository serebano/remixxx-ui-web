import { select as picker } from './index.js'
import { dom } from './core.js'
import { bars, cells, check, format, list, make, plot as plotOf, ranges, samples, steps, sum, table } from './chart-plots.js'
import { color, el, box, svg, canvas, key, grid, graph, axis, point } from './chart-frame.js'
import { seriesPlot, seriesData } from './chart-series.js'
import { ringPlot } from './chart-rings.js'

function radarPlot(root,d) {
  const g = canvas(root,270,185,true)
  const angle = i => i*2*Math.PI/d.labels.length
  const point = (v,i) => [135+v*Math.sin(angle(i)),93-v*Math.cos(angle(i))]
  const polygon = values => values.map((v,i)=>point(v*.68,i).join(',')).join(' ')
  d.labels.forEach((label,i)=>{
    const [x,y] = point(68,i)
    svg(g,'line',{x1:135,y1:93,x2:x,y2:y,stroke:'var(--rx-border)'})
    const [tx,ty] = point(82,i)
    svg(g,'text',{x:tx,y:ty+4,'text-anchor':'middle',fill:'var(--rx-muted)','font-size':12}).textContent=label
  })
  for (const v of [25,50,75,100]) svg(g,'polygon',{points:polygon(d.values.map(()=>v)),stroke:'var(--rx-border)',fill:'none'})
  const series = d.comparison ? [d.values,d.comparison] : [d.values]
  series.forEach((vals,i)=>svg(g,'polygon',{points:polygon(vals), fill:color(i),'fill-opacity':.12,
    stroke:color(i),'stroke-width':1.8,'stroke-dasharray':i?'4 3':'none'}))
  if (d.comparison) root.append(box('readout',key(d.legend[0],0),key(d.legend[1],1)))
}
function flowPlot(root,d) {
  const incoming = d.matrix.map(sum)
  const outgoing = d.columns.map((_,j)=>sum(d.matrix.map(row=>row[j])))
  const total = sum(incoming) || 1
  const g = canvas(root,200,160)
  function side(labels, amounts, right) {
    const list = box('flow-labels')
    const gap = 32/Math.max(labels.length-1,1)
    let y = 0
    const starts = amounts.map((v,i)=>{
      const h = v/total*128
      const start = y
      svg(g,'rect',{x:right?193:0,y,width:7,height:h,rx:2,fill:right?'var(--rx-muted)':color(i)})
      const label = box('flow-label',labels[i],el('strong','',format(v)))
      label.style.top = (y+h/2)/160*100+'%'
      list.append(label)
      y += h+gap
      return start
    })
    if (right) root.append(list)
    else root.prepend(list)
    return starts
  }
  const from = side(d.rows,incoming,false)
  const to = side(d.columns,outgoing,true)
  d.matrix.forEach((row,i)=>row.forEach((v,j)=>{
    const a = from[i], b = to[j], h = v/total*128
    svg(g,'path',{d:'M7 '+a+' C96 '+a+' 104 '+b+' 193 '+b+' v'+h+
      ' C104 '+(b+h)+' 96 '+(a+h)+' 7 '+(a+h)+'Z',fill:color(i),opacity:.42})
    from[i] += h
    to[j] += h
  }))
}
function scatterPlot(root,d) {
  const max = i=>d.points.reduce((a,p)=>Math.max(a,p[i]),1)
  const xMax=max(0), yMax=max(1)
  const {frame} = grid(root,yMax)
  d.points.forEach(([x,y])=>{
    const dot = el('i','point')
    dot.style.left = 100*(x/xMax)+'%'
    dot.style.top = 100-100*(y/yMax)+'%'
    dot.title=d.axes[0]+' '+x+' · '+d.axes[1]+' '+y
    frame.append(dot)
  })
  axis(frame,['0',d.axes[0],format(xMax)])
  root.prepend(el('span','caption',d.axes[1]))
}
const clock = minutes => [Math.floor(minutes/60)%24, minutes%60].map(v=>String(v).padStart(2,'0')).join(':')
function stagesPlot(root,d) {
  const stages = d.labels.length
  const total = sum(d.sequence.map(pair=>pair[1]))
  const frame = box('frame')
  const labels = box('scale',...d.labels.map(v=>el('span','',v)))
  root.append(box('graph',labels,frame))
  const g = canvas(frame,total,stages*32)
  for (let i=0;i<stages;i++) svg(g,'line',{x1:0,y1:16+i*32,x2:total,y2:16+i*32, stroke:'var(--rx-border)'})
  let elapsed=0, prior=0
  for (const [index,minutes] of d.sequence) {
    const y=index*32
    if (elapsed) svg(g,'line',{x1:elapsed,y1:prior+16,x2:elapsed,y2:y+16,stroke:'var(--rx-muted)',opacity:.45,'vector-effect':'non-scaling-stroke'})
    svg(g,'rect',{x:elapsed,y:y+7,width:minutes,height:18,rx:4,fill:color(index)})
    elapsed+=minutes
    prior=y
  }
  axis(frame,[clock(d.start),clock(d.start+Math.round(total/2)),clock(d.start+total)])
}
function dataTable(d, data) {
  if (parts[d.kind]) return drawTable({label:d.label+' · '+d.note, ...parts[d.kind].table(d)})
  let headers, rows
  if (renderers[d.kind] === seriesPlot) {
    headers = ['Label', ...data.fields.map(field => field.label)]
    rows = d.labels.map((label,i) => [[label,...data.notes(i)].join(', '), ...data.fields.map(field => data.value(field,i))])
  } else if (d.kind === 'stages') {
    headers = ['Stage', 'Start', 'Minutes']
    let start = d.start
    rows = d.sequence.map(([stage,minutes])=>{
      const time=clock(start)
      start+=minutes
      return [d.labels[stage],time,minutes]
    })
  } else if (d.kind === 'sankey') {
    headers = ['Source',...d.columns]
    rows = d.rows.map((label,i)=>[label,...d.matrix[i]])
  } else if (d.kind === 'scatter') {
    headers = d.axes
    rows = d.points
  } else {
    headers = ['Label',...(d.legend || ['Value'])]
    if (d.goals) headers.push('Goal')
    rows = d.labels.map((label,i)=>{
      const row = [label,d.values[i] === null ? 'Unknown' : format(d.values[i],d.unit)]
      if (d.goals) row.push(format(d.goals[i],d.unit))
      if (d.comparison) row.push(format(d.comparison[i],d.unit))
      return row
    })
  }
  return tableView(d.label+' · '+d.note, headers, rows)
}
const tableView = (label, headers, rows) => drawTable({label, headers, rows})
const drawTable = /* @__PURE__ */ dom({view: table})
const renderers = {rings:ringPlot,gauge:ringPlot,area:seriesPlot,line:seriesPlot,columns:seriesPlot,stacked:seriesPlot,radar:radarPlot,sankey:flowPlot,scatter:scatterPlot,stages:stagesPlot}
// Kinds with one definition for this form and for React.
const parts = {ranked:bars, calendar:cells, heatmap:cells, funnel:steps, histogram:ranges}
// Nothing to draw is a state of its own: every list of the data is there and empty.
const nothing = d => {
  if (d.kind === 'columns' && Array.isArray(d.series)) return Array.isArray(d.labels) && !d.labels.length && d.series.every(s => Array.isArray(s?.values) && !s.values.length)
  const lists = d.kind === 'scatter' ? [d.points] : d.kind === 'stages' ? [d.sequence] : d.kind === 'histogram' ? [d.values] : 'matrix' in d ? [d.matrix, d.rows?.length ? d.columns : d.rows] : [d.labels, d.values, d.comparison ?? []]
  return lists.every(items => Array.isArray(items) && items.every(row => 'matrix' in d && Array.isArray(row) && !row.length))
}

// Validate all selectable views before creating any DOM. The plots use zero-based
// scales, a 0–100 radar, and minute offsets from midnight for stage timelines.
function validateChart(d) {
  function labels(items, name, length) {
    for (const v of list(items,name,length)) check(typeof v === 'string' && v.trim(), name)
  }
  check(d && typeof d.kind === 'string' && (Object.hasOwn(renderers,d.kind) || Object.hasOwn(parts,d.kind)), 'kind')
  labels([d.label], 'label')
  check(typeof d.headline === 'string' && typeof d.note === 'string', 'headline or note')
  check(d.unit === undefined || typeof d.unit === 'string', 'unit')
  for (const key of ['empty','cursorLabel']) check(d[key] === undefined || typeof d[key] === 'string', key)
  check(d.height === undefined || (Number.isFinite(d.height) && d.height >= 60 && d.height <= 1000), 'height')
  check(d.table === undefined || typeof d.table === 'boolean', 'table')
  check(d.header === undefined || d.header === 'reading' || d.header === 'title', 'header')
  for (const key of ['read','onSelect']) check(d[key] === undefined || typeof d[key] === 'function', key)
  if (nothing(d)) return
  if (parts[d.kind]) {
    parts[d.kind].check(d)
    if (d.kind === 'ranked' || d.kind === 'funnel') for (const key of ['goals','comparison','legend']) check(d[key] === undefined, key+' for '+d.kind)
    return
  }
  if (d.kind === 'scatter') {
    labels(d.axes,'axes',2)
    for (const point of list(d.points,'points')) samples(point,'point',2)
    return
  }
  if (d.kind === 'sankey') {
    labels(d.rows,'rows')
    labels(d.columns,'columns')
    for (const row of list(d.matrix,'matrix',d.rows.length)) samples(row,'matrix row',d.columns.length)
    check(Number.isFinite(sum(d.matrix.map(sum))), 'flow total')
    return
  }
  labels(d.labels,'labels')
  const size = d.labels.length
  if (d.kind === 'stages') {
    check(Number.isInteger(d.start) && d.start >= 0 && d.start < 1440, 'start minute')
    let end = d.start
    for (const pair of list(d.sequence,'sequence')) {
      const [index, minutes] = list(pair,'stage',2)
      check(Number.isInteger(index) && index >= 0 && index < size, 'stage index')
      check(Number.isSafeInteger(minutes) && minutes > 0 && Number.isSafeInteger(end + minutes), 'stage duration')
      end += minutes
    }
    return
  }
  check(d.selected === undefined || (Number.isInteger(d.selected) && d.selected >= 0 && d.selected < size), 'selected index')
  const limit = d.kind === 'radar' ? 100 : Infinity
  if (renderers[d.kind] === seriesPlot) {
    check(d.goals === undefined, 'goals for series')
    if (d.legend !== undefined) {
      check(d.comparison !== undefined, 'legend without comparison')
      labels(d.legend,'legend',2)
    }
    seriesData(d)
    return
  }
  const nullable = ['rings','gauge'].includes(d.kind)
  samples(nullable && Array.isArray(d.values) ? d.values.map(v=>v === null ? 0 : v) : d.values,'values',size,limit)
  if (d.kind === 'radar') check(size >= 3, 'radar axis count')
  if (d.kind === 'rings' || d.kind === 'gauge') {
    check(d.kind === 'gauge' ? size === 1 : size <= 4, 'ring count')
    samples(d.goals,'goals',size)
    check(d.goals.every(v => v > 0), 'goal value')
  } else check(d.goals === undefined, 'goals for series')
  if (d.comparison !== undefined) {
    check(d.kind === 'radar', 'comparison kind')
    samples(d.comparison,'comparison',size,limit)
  }
  if (d.legend !== undefined) {
    check(d.comparison !== undefined, 'legend without comparison')
    labels(d.legend,'legend',2)
  }
}

export function chart(specs, variantIndex = 0) {
  const choices = Array.isArray(specs) ? specs : [specs]
  if (!Number.isInteger(variantIndex) || variantIndex < 0 || variantIndex >= choices.length) throw new RangeError('Invalid chart variant')
  for (const d of choices) validateChart(d)
  const field = picker('Chart view', choices.map((d, i) => ({ label: d.label, value: String(i) })), String(variantIndex))
  const select = field.querySelector('select')
  const reading = box('reading')
  reading.setAttribute('aria-live','polite')
  const head = el('figcaption','head',reading,choices.length>1 ? field : el('span','caption',choices[0].label))
  let plot = box('plot')
  const details = el('details','details',el('summary','', 'View data'))
  // The table of a long series is made when it is opened: it has a row for every value.
  let later = null
  details.ontoggle = () => {
    details.firstChild.textContent = details.open ? 'Hide data' : 'View data'
    if (details.open && later) { details.append(later()); later = null }
  }
  const figure = el('figure','chart',head,plot,details)
  function render() {
    const selected = choices[select.selectedIndex]
    const d = selected.comparison && !selected.legend ? {...selected, legend:selected.kind === 'stacked' || selected.stacked ? ['First','Second'] : ['Current','Previous']} : selected
    figure.dataset.variant = select.value
    const titled = d.header === 'title'
    if (titled) figure.dataset.header = 'title'; else delete figure.dataset.header
    if (d.height) figure.style.setProperty('--rc-frame-h', d.height + 'px'); else figure.style.removeProperty('--rc-frame-h')
    reading.replaceChildren(...(titled ? [el('strong','title',d.label+' · '+d.note),el('span','at','')] : [el('strong','headline',d.headline),el('span','caption',d.note)]))
    // What the caller says about the chosen point is read with the value of the cursor, not twice.
    reading.setAttribute('aria-live', d.read ? 'off' : 'polite')
    const bare = nothing(d), part = !bare && parts[d.kind], next = part ? dom({view:plotOf(part), make})(d) : box('plot')
    plot.dispose?.()
    plot.replaceWith(next)
    plot = next
    plot.dataset.kind = d.kind
    plot.setAttribute('role','group')
    plot.setAttribute('aria-label',d.label+' · '+d.note)
    if (bare) {
      plot.append(box('pending',d.empty ?? 'No data yet'))
      plot.firstChild.setAttribute('role','status')
    }
    const data = !bare && !part ? renderers[d.kind](plot,d,reading) : undefined
    details.hidden = bare || d.table === false
    later = !bare && !details.open && (d.labels?.length ?? 0) > 500 ? () => dataTable(d,data) : null
    details.replaceChildren(details.firstChild, ...(bare || later ? [] : [dataTable(d,data)]))
  }
  select.onchange = render
  render()
  return figure
}

// The horizontal domain is the union of timestamps, not an ordinal scale.
// A missing observation never becomes a zero or an interpolated table entry.
function sparseData(axis, series, pending, options) {
  const check = (valid,subject) => {
    if (!valid) throw new RangeError('Invalid chart '+subject)
  }
  const text = s => typeof s === 'string' && s.trim()
  check(text(axis) && Array.isArray(series) && typeof pending === 'string','sparse series')
  check(options && typeof options === 'object','options')
  const {height, legend=true, digits=4, formatX=String} = options
  check(height === undefined || (Number.isFinite(height) && height>0),'height')
  check(Number.isInteger(digits) && digits>=0 && digits<=12,'digits')
  check(typeof formatX === 'function' && typeof legend === 'boolean','labels')
  const scales = {}
  for (const side of ['left','right']) {
    const {unit='',domain} = options[side] ?? {}
    check(typeof unit === 'string', 'unit')
    if (domain !== undefined) {
      check(Array.isArray(domain) && domain.length===2 && Number.isFinite(domain[0]) &&
        Number.isFinite(domain[1]) && domain[1]>domain[0], 'domain')
    }
    scales[side] = {unit,low:domain?.[0] ?? Infinity,high:domain?.[1] ?? -Infinity}
  }
  const samples = new Set()
  const lines = Array.from(series,(s,i)=>{
    check(text(s?.label) && Array.isArray(s.points), 'series')
    const {label, side='left', color:paint} = s
    check(side==='left' || side==='right','side')
    check(paint===undefined || (typeof paint==='string' && /^#[0-9a-f]{6}$/i.test(paint)),'series color')
    const values = new Map()
    for (const p of s.points) {
      check(Array.isArray(p) && p.length===2 && Number.isFinite(p[0]) && Number.isFinite(p[1]),'point')
      values.set(p[0],p[1])
    }
    const scale = scales[side]
    for (const [x,v] of values) {
      samples.add(x)
      scale.low = Math.min(v,scale.low)
      scale.high = Math.max(v,scale.high)
    }
    return {label,values,scale,paint:paint ?? color([0,2,1,3][i%4])}
  })
  for (const scale of Object.values(scales)) {
    if (scale.low===Infinity) { scale.low=0; scale.high=1 }
    if (scale.low===scale.high) {
      const pad = Math.max(.5,Math.abs(scale.low)*.05)
      scale.low=Math.max(-Number.MAX_VALUE,scale.low-pad)
      scale.high=Math.min(Number.MAX_VALUE,scale.high+pad)
    }
    check(Number.isFinite(scale.high-scale.low),'y span')
  }
  const xs = [...samples].sort((a,b)=>a-b)
  if (xs.length) check(Number.isFinite(xs.at(-1)-xs[0]),'x span')
  const labels = xs.map(x=>String(formatX(x)))
  return {lines,scales,xs,labels,height,legend,digits}
}

export function sparseLines(axis, series, pending, options={}) {
  const {lines,scales,xs,labels,height,legend,digits} = sparseData(axis,series,pending,options)
  const plot = box('plot')
  plot.dataset.kind = 'sparse'
  const figure = el('figure','chart')
  figure.dataset.component = 'SparseLines'
  figure.setAttribute('aria-label',axis)
  // The name of the chart as a one-line header, with the chosen sample at its far end, as chart() has it with header: 'title'.
  const titled = typeof options.title === 'string' && options.title.trim() ? el('span','at','') : null
  if (titled) {
    figure.dataset.header = 'title'
    figure.append(el('figcaption','head',el('div','reading',el('strong','title',options.title),titled)))
  }
  if (legend && lines.length) figure.append(el('figcaption','readout',...lines.map(s=>key(s.label,0,s.paint))))
  figure.append(plot)
  if (xs.length<2) {
    const empty = box('pending',pending)
    if (height) empty.style.height = height+'px'
    plot.append(empty)
    return figure
  }
  const ticks = ({low,high,unit}) => {
    const values = [high,low+(high-low)/2,low]
    const plain = values.map(v=>format(v,unit))
    return new Set(plain).size===3 ? plain : values.map(v=>String(v)+unit)
  }
  const dual = lines.some(s=>s.scale===scales.right)
  const left = lines.some(s=>s.scale===scales.left) || options.left
  const {frame,g} = graph(plot,left ? ticks(scales.left) : [],dual ? ticks(scales.right) : null)
  if (height) frame.style.height=height+'px'
  const x = v => (v-xs[0])/(xs.at(-1)-xs[0])
  const y = (v,scale) => (scale.high-v)/(scale.high-scale.low)
  const ends = [labels[0],labels.at(-1)].map(label=>{
    const tick = el('span','',label)
    tick.title = label
    return tick
  })
  frame.append(box('axis',...ends))
  const markers = lines.map(s=>{
    const values = [...s.values].sort(([a],[b])=>a-b)
    if (values.length>1) {
      const points = values.map(([t,v])=>320*x(t)+','+132*y(v,s.scale)).join(' ')
      svg(g,'polyline',{points,fill:'none',stroke:s.paint,'stroke-width':2,'stroke-linejoin':'round',
        'vector-effect':'non-scaling-stroke'})
    } else if (values.length===1) {
      const [[t,v]] = values
      const point = box('point')
      point.style.left = 100*x(t)+'%'
      point.style.top = 100*y(v,s.scale)+'%'
      point.style.backgroundColor = s.paint
      frame.append(point)
    }
    const marker = box('marker')
    marker.style.backgroundColor = s.paint
    frame.append(marker)
    return marker
  })
  // Use a native slider for keyboard and assistive technology, but map pointer
  // movement to the nearest real x. The indices can be very unevenly spaced.
  const cursor = el('input','cursor')
  cursor.type='range'
  cursor.min='0'
  cursor.max=String(xs.length-1)
  cursor.value=cursor.max
  cursor.setAttribute('aria-label','Inspect '+axis)
  const readout=box('readout')
  cursor.oninput=()=>{
    const i=cursor.valueAsNumber, t=xs[i]
    const items=[el('span','',axis+' '+labels[i])]
    lines.forEach((s,j)=>{
      const value=s.values.get(t), marker=markers[j]
      marker.hidden=value===undefined
      if (!marker.hidden) {
        marker.style.left=100*x(t)+'%'
        marker.style.top=100*y(value,s.scale)+'%'
      }
      const shown=marker.hidden ? '—' : value.toFixed(digits)+s.scale.unit
      items.push(key(s.label+' '+shown,0,s.paint))
    })
    readout.replaceChildren(...items)
    if (titled) titled.textContent = labels[i]+' · '+lines.map(s=>s.values.has(t) ? s.values.get(t).toFixed(digits)+s.scale.unit : '—').join(' · ')
    cursor.setAttribute('aria-valuetext',items.map(v=>v.textContent).join(', '))
  }
  point(frame,cursor,ratio=>{
    let lo=0, hi=xs.length-1
    while (lo<hi) {
      const mid=Math.floor((lo+hi)/2)
      if (ratio<(x(xs[mid])+x(xs[mid+1]))/2) hi=mid
      else lo=mid+1
    }
    return lo
  })
  frame.append(cursor)
  cursor.oninput()
  plot.append(readout)
  // Keep large sample histories out of the DOM until explicitly requested.
  const details=el('details','details',el('summary','', 'View data'))
  details.ontoggle=()=>{
    details.firstChild.textContent=details.open?'Hide data':'View data'
    if (!details.open || details.children.length>1) return
    const rows=xs.map((t,i)=>[labels[i],...lines.map(s=>s.values.has(t)?String(s.values.get(t))+s.scale.unit:'—')])
    details.append(tableView(axis,[axis,...lines.map(s=>s.label)],rows))
  }
  if (options.table !== false) figure.append(details)
  return figure
}
