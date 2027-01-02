// The conversation thread, its Markdown and its diff lines, without a browser: node --test site/ui-thread.test.mjs
// The React test needs React 19 and react-dom: see the head of ui-shell.test.mjs. What needs real layout
// (scrolling, both engines, the React form in a browser) requires a browser check.
import { iconPath } from './ui/lib/icons.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tinyDom } from './ui-checks/tiny-dom.mjs'
import { dom, h } from './ui/lib/core.js'
import { parse, inline, render, linkKind } from './ui/lib/markdown.js'
import { diffRows, diffLine, DIFF_ROW } from './ui/lib/diff-lines.js'
import { definition, fitBlocks, fitWidth, thread } from './ui/lib/thread.js'
// The thread fetches these two when a part first needs them. Loaded here, they are there one task later.
import './ui/lib/thread-more.js'
import './ui/lib/virtual-list.js'

const here = fileURLToPath(new URL('.', import.meta.url))
const deps = [process.env.UI_DEPS, join(here, 'node_modules'), resolve(here, '../node_modules')]
  .find(dir => dir && existsSync(join(dir, 'react/package.json')) && existsSync(join(dir, 'react-dom/package.json')))
const tick = () => new Promise(done => setTimeout(done, 0))

// Markup as text, to compare what the Markdown renderer gives.
const tag = (name, props, ...kids) => `<${name}${Object.entries(props ?? {}).filter(([, value]) => value != null && value !== false).map(([key, value]) => ` ${key}="${typeof value === 'object' ? Object.entries(value).join(';') : value}"`).join('')}>${kids.flat(9).filter(kid => kid != null && kid !== false).join('')}</${name}>`
const html = (text, open) => parse(text, open).map(block => render(block, tag)).join('')

const labels = {
  assistant: 'Assistant', user: 'You', copy: 'Copy', copied: 'Copied', waiting: 'waiting', running: 'running', done: 'done', failed: 'failed',
  toEnd: 'Jump to the end', trimmed: lines => lines + ' earlier lines not shown',
  diff: { totals: (added, removed) => added + ' added, ' + removed + ' removed', added: 'added', removed: 'removed', newFile: 'new', deletedFile: 'deleted' },
}
// The words that switch the controls on which a host can leave out.
const words = {
  ...labels, showMore: 'Show more', showLess: 'Show less', copyTable: 'Copy table', expandTable: 'Expand table', copyOutput: 'Copy output', copyDiff: 'Copy diff', copyCommand: 'Copy command',
  loadingOlder: 'Loading older messages', toMessage: number => 'Go to message ' + number,
}
// The small document, with what the thread uses beyond the list: where an element stands, and which elements are in view.
function page() {
  const env = tinyDom(), proto = Object.getPrototypeOf(env.document.createElement('p'))
  globalThis.document = env.document
  env.tops = new Map
  env.sights = new Set
  proto.getBoundingClientRect = function () { const top = env.tops.get(this) ?? 0; const height = this.getAttribute('role') === 'log' ? 600 : 100; return { top, height, bottom: top + height } }
  // The few selectors thread.js asks for: a list of [name=value], .class and :focus-visible.
  const fits = (node, selector) => !!node.getAttribute && selector.split(', ').some(one => one === ':focus-visible' ? env.document.activeElement === node
    : one[0] === '.' ? byClass(node.parentNode ?? node, one.slice(1)).includes(node) : (([, key, value]) => node.getAttribute(key) === value)(/^\[([\w-]+)=(\w+)\]$/.exec(one)))
  proto.closest = function (selector) { let node = this; while (node && !fits(node, selector)) node = node.parentNode; return node?.getAttribute ? node : null }
  const one = proto.querySelector
  proto.querySelector = function (selector) { return /^\[[\w-]+="/.test(selector) ? one.call(this, selector) : all(this, node => node !== this && fits(node, selector))[0] ?? null }
  proto.querySelectorAll = function (selector) { return all(this, node => node !== this && fits(node, selector)) }
  Object.defineProperties(proto, {
    nextElementSibling: { configurable: true, get() { const all = this.parentNode?.children ?? []; return all[all.indexOf(this) + 1] ?? null } },
    previousElementSibling: { configurable: true, get() { const all = this.parentNode?.children ?? []; return all[all.indexOf(this) - 1] ?? null } },
  })
  env.document.defaultView.IntersectionObserver = class { constructor(fn) { this.fn = fn; this.seen = new Set; env.sights.add(this) } observe(node) { this.seen.add(node) } unobserve(node) { this.seen.delete(node) } disconnect() { env.sights.delete(this) } }
  env.see = (...nodes) => { for (const sight of env.sights) sight.fn(nodes.map(target => ({ target, isIntersecting: true }))) }
  env.watches = node => [...env.observers].some(observer => observer.targets.has(node))
  return env
}
const all = (node, test, out = []) => { for (const kid of node.childNodes ?? []) { if (kid.nodeType === 1) { if (test(kid)) out.push(kid); all(kid, test, out) } } return out }
const byClass = (node, name) => all(node, el => (el.getAttribute('class') ?? '').split(' ').includes(name))
const press = (node, type = 'click', more = {}) => { const event = { type, target: node, preventDefault() { event.defaultPrevented = true }, ...more }; node.dispatchEvent(event); return event }
function open(env, options = {}) {
  const log = { actions: [], links: [], copies: [] }
  const chat = thread({ label: 'Conversation', messages: [], maxOutput: 100, labels, onAction: (message, action) => log.actions.push(message + ':' + action), onOpenLink: href => log.links.push(href), onCopy: text => log.copies.push(text), ...options })
  env.document.body.append(chat)
  const list = chat.firstElementChild
  const paint = async () => { await tick(); env.frame(); await tick() }
  return { chat, list, log, paint, articles: () => list.children, article: id => list.children.find(el => el.getAttribute('data-id') === id) }
}
const user = (id, text) => ({ id, from: 'user', parts: [{ kind: 'text', id: 'p', text }] })
const reply = (id, text, more = {}) => ({ id, from: 'assistant', parts: [{ kind: 'markdown', id: 'text', text }], ...more })

test('markdown: blocks and inline marks become elements, and HTML stays text', () => {
  assert.equal(html('# Title\n\n## Section\n\nA *soft* and **strong** word, `code`, ~~gone~~ and snake_case_name.'),
    '<h3>Title</h3><h4>Section</h4><p>A <em>soft</em> and <strong>strong</strong> word, <code>code</code>, <del>gone</del> and snake_case_name.</p>')
  assert.equal(html('***both*** and 2 * 3 * 4 and a\\*b'), '<p><em><strong>both</strong></em> and 2 * 3 * 4 and a*b</p>')
  assert.equal(html('one  \ntwo\nthree'), '<p>one<br></br>two\nthree</p>')
  assert.equal(html('- one\n- two\n  - inner\n  1. first\n- [x] done\n- [ ] open'),
    '<ul><li><p>one</p></li><li><p>two</p><ul><li><p>inner</p></li></ul><ol><li><p>first</p></li></ol></li>'
    + '<li data-task=""><span className="ui-md-check" role="checkbox" aria-checked="true" aria-disabled="true"></span><p>done</p></li>'
    + '<li data-task=""><span className="ui-md-check" role="checkbox" aria-checked="false" aria-disabled="true"></span><p>open</p></li></ul>')
  assert.equal(html('3. three\n\n4. four'), '<ol start="3" data-loose=""><li><p>three</p></li><li><p>four</p></li></ol>')
  assert.equal(html('> quoted\n> - item\n\n---\nafter'), '<blockquote><p>quoted</p><ul><li><p>item</p></li></ul></blockquote><hr></hr><p>after</p>')
  assert.equal(html('| Name | Size |\n|:--|--:|\n| a.txt | 12 |\n| b.txt |'),
    '<div className="ui-md-table"><table><thead><tr><th style="textAlign,left">Name</th><th style="textAlign,right">Size</th></tr></thead>'
    + '<tbody><tr><td style="textAlign,left">a.txt</td><td style="textAlign,right">12</td></tr><tr><td style="textAlign,left">b.txt</td><td style="textAlign,right"></td></tr></tbody></table></div>')
  assert.equal(html('```js\nconst a = 1 < 2\n\n# not a heading\n```\nafter'), '<pre><code>const a = 1 < 2\n\n# not a heading</code></pre><p>after</p>')
  // Nothing in the source can become an element: the renderer only ever makes text from it.
  const made = []
  for (const block of parse('<script>alert(1)</script> <img src=x onerror=alert(1)>\n\n<b>bold</b> &amp; <a href="https://example.com">x</a>')) render(block, (name, props, ...kids) => { made.push(name); return kids.flat().join('') })
  assert.deepEqual(made, ['p', 'p'], 'two paragraphs and nothing else')
  assert.equal(html('<b>bold</b> &amp;'), '<p><b>bold</b> &amp;</p>')
})

test('markdown: only web, mail and file links are links', () => {
  assert.deepEqual(['https://example.com/a', 'HTTP://example.com', 'mailto:someone@example.com', 'src/main.rs', './notes.md', '/tmp/a.txt', 'main.rs:12', 'main.rs:12:4', 'C:\\work\\a.txt', 'file:///tmp/a.txt'].map(linkKind),
    ['web', 'web', 'web', 'file', 'file', 'file', 'file', 'file', 'file', 'file'])
  for (const href of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,x', 'vbscript:x', 'blob:x', 'tel:1', '//example.com/x', '#top', '?q=1', '', 'java\nscript:alert(1)', 'java\tscript:x', 'x.y:alert(1)']) assert.equal(linkKind(href), null, href)
  assert.equal(html('[site](https://example.com/a_(b)) [file](src/main.rs:12) [bad](javascript:alert(1)) <https://example.org> https://example.net/x.'),
    '<p><a role="link" tabIndex="0" data-href="https://example.com/a_(b)" data-kind="web">site</a> <a role="button" tabIndex="0" data-href="src/main.rs:12" data-kind="file">file</a> bad '
    + '<a role="link" tabIndex="0" data-href="https://example.org" data-kind="web">https://example.org</a> <a role="link" tabIndex="0" data-href="https://example.net/x" data-kind="web">https://example.net/x</a>.</p>')
  assert.doesNotMatch(html('[a](javascript:x) [b](data:x) ![c](vbscript:x)'), /data-href|href=/)
  assert.equal(html('[not a link] and [half](https://example.com'), '<p>[not a link] and [half](<a role="link" tabIndex="0" data-href="https://example.com" data-kind="web">https://example.com</a></p>')
})

test('markdown: hostile input costs time in proportion to its length', () => {
  const cases = {
    'open marks': '*a **b _c '.repeat(20000), 'brackets': '['.repeat(100000), 'half links': '[a]('.repeat(25000), 'titles': '[a](b "'.repeat(15000),
    'code marks': Array.from({ length: 3000 }, (_, i) => '`'.repeat(i % 300 + 1) + 'a').join(''), 'quotes': '> '.repeat(50000) + 'x', 'bullets': '- '.repeat(50000) + 'x',
    'stairs': Array.from({ length: 2000 }, (_, i) => ' '.repeat(i) + '- a').join('\n'), 'spaces': '#' + ' '.repeat(100000) + 'x', 'dashes': '-'.repeat(100000) + 'x', 'pipes': ('|'.repeat(200) + '\n').repeat(500),
    'angles': '<'.repeat(100000), 'lines': '_'.repeat(100000), 'addresses': 'http://a.'.repeat(20000), 'closers': '**a '.repeat(30000) + '**'.repeat(30000), 'breaks': '\\\n'.repeat(50000), 'fences': '```\n'.repeat(30000),
  }
  for (const [name, text] of Object.entries(cases)) {
    for (const mode of [false, true]) {
      const start = performance.now()
      let nodes = 0
      for (const block of parse(text, mode)) render(block, () => ++nodes)
      const took = performance.now() - start
      assert.ok(took < 1500, `${name}: ${text.length} characters took ${took.toFixed(0)} ms`)
    }
  }
  // Eight times the text, about eight times the time, where a step that grows with the square of the length takes 64 times.
  // Processor time, the best of five runs and a wide margin, so a busy machine does not fail it.
  const time = text => { let best = 1e9; for (let i = 0; i < 5; i++) { const start = process.cpuUsage(); for (const block of parse(text)) render(block, () => 0); best = Math.min(best, process.cpuUsage(start).user / 1000) } return best }
  for (const unit of ['*a **b _c ', '[a](', '> > - ', '`a``b', '| a | b\n']) {
    const small = time(unit.repeat(10000)), large = time(unit.repeat(80000))
    assert.ok(large < Math.max(80, small * 28), `${JSON.stringify(unit)}: ${small.toFixed(1)} ms for 10,000 units, ${large.toFixed(1)} ms for 80,000`)
  }
  // Nesting stops: no element is more than 16 lists, quotes or marks deep.
  let depth = 0, deepest = 0
  const count = (name, props, ...kids) => name
  const walk = blocks => { for (const block of blocks) { depth++; deepest = Math.max(deepest, depth); for (const item of block.items ?? []) walk(item.c); if (block.c) walk(block.c); depth-- } }
  walk(parse('> '.repeat(500) + 'deep'))
  walk(parse(Array.from({ length: 200 }, (_, i) => '  '.repeat(i) + '- a').join('\n')))
  assert.ok(deepest <= 18, 'blocks nest ' + deepest + ' deep')
  const nest = nodes => nodes.reduce((most, node) => Math.max(most, typeof node === 'string' ? 0 : 1 + nest(node.c ?? [])), 0)
  assert.ok(nest(inline('*a _b '.repeat(500) + 'x' + ' b_ a*'.repeat(500))) <= 17)
  assert.equal(typeof count, 'function')
})

test('markdown: text that is still being written does not flicker', () => {
  // What is not closed yet is shown as if it were, and a mark that has only begun is not shown.
  assert.equal(html('Some **bo', true), '<p>Some <strong>bo</strong></p>')
  assert.equal(html('Some *', true), '<p>Some </p>')
  assert.equal(html('Call `run', true), '<p>Call <code>run</code></p>')
  assert.equal(html('See [the notes](https://exam', true), '<p>See the notes</p>')
  assert.equal(html('Some **bo'), '<p>Some **bo</p>', 'in a finished text the marks are text')
  // A line that may become a block mark waits for the character that decides.
  for (const tail of ['#', '-', '1', '1.', '>', '`', '``', '```', '|', '| a | b', '- ', '***']) assert.equal(html('Text.\n\n' + tail, true), '<p>Text.</p>', JSON.stringify(tail))
  assert.equal(html('Text.\n\n```', false), '<p>Text.</p><pre><code></code></pre>')
  // The head of a table is held back until the line under it says that it is one.
  assert.equal(html('Text.\n\n| a | b |\n', true), '<p>Text.</p>')
  assert.equal(html('Text.\n\n| a | b |\n|--', true), '<p>Text.</p>')
  assert.match(html('Text.\n\n| a | b |\n|---|---|\n', true), /^<p>Text\.<\/p><div className="ui-md-table"><table><thead><tr><th>a<\/th><th>b<\/th><\/tr><\/thead><tbody><\/tbody>/)
  assert.equal(html('Text.\n\n| a | b |\nplain\n', true), '<p>Text.</p><p>| a | b |\nplain</p>', 'a line that was no table head is shown as soon as that is known')
  assert.equal(html('| a | b |', false), '<p>| a | b |</p>', 'and at the end of the text')
  // An open fence is a code block from its first line, and stays one.
  assert.equal(html('```js\nlet a', true), '<pre><code>let a</code></pre>')
  assert.equal(html('```js\nlet a\n``', true), '<pre><code>let a</code></pre>')
  // Written character by character, every element kind that was shown stays: nothing appears as text first and turns into markup later.
  const text = '# Plan\n\nFirst **check** the `list`:\n\n- one\n- two with [a link](https://example.com)\n\n| Step | State |\n|---|---|\n| build | done |\n\n```sh\nnpm test\n```\n\nDone.'
  let before = ''
  for (let i = 1; i <= text.length; i++) {
    const now = html(text.slice(0, i), true)
    assert.doesNotMatch(now, /\*\*|```|\|--|\| Step|\]\(|# Plan|`list/, 'after ' + i + ' characters: ' + now)
    before = now
  }
  assert.equal(html(text, true), html(text))
  assert.ok(before.includes('<pre><code>npm test</code></pre>'))
})

test('markdown: every block but the last is final, so a text can be parsed from its last block', () => {
  const text = 'Intro line\nsecond line.\n\n- a\n- b\n\n  more b\n\n1. x\n2. y\n\n> quote\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```\ncode\n\nmore\n```\n\n## Head\nTail **bold** end.\n\n---\nLast.'
  for (const step of [1, 3, 7, 16]) {
    let at = 0, done = []
    for (let end = step; ; end += step) {
      const slice = text.slice(0, Math.min(end, text.length)), found = parse(slice.slice(at), true)
      for (let i = 0; i < found.length - 1; i++) done.push(render(found[i], tag))
      if (found.length) at += found.at(-1).s
      // Before the last block, the incremental result is what a parse of the whole slice gives.
      const whole = parse(slice, true)
      assert.equal(done.join(''), whole.slice(0, -1).map(block => render(block, tag)).join(''), `step ${step}, ${slice.length} characters`)
      if (end >= text.length) break
    }
    assert.equal(done.join('') + parse(text.slice(at)).map(block => render(block, tag)).join(''), html(text))
  }
  const blocks = parse(text)
  assert.deepEqual(blocks.map(block => block.t), ['p', 'ul', 'ol', 'quote', 'table', 'pre', 'h', 'p', 'hr', 'p'])
  assert.equal(text.slice(blocks[5].s, blocks[5].e), '```\ncode\n\nmore\n```\n')
})

test('diff lines: rows with numbers, a gap between hunks, and spoken kinds', () => {
  const rows = diffRows([
    { oldStart: 10, newStart: 10, lines: [{ kind: 'context', text: 'a' }, { kind: 'removed', text: 'b' }, { kind: 'removed', text: 'c' }, { kind: 'added', text: 'B' }, { kind: 'context', text: 'd' }] },
    { oldStart: 40, newStart: 39, lines: [{ kind: 'added', text: '' }] },
  ])
  assert.deepEqual(rows.map(row => row.kind + ' ' + row.number), ['context 10', 'removed 11', 'removed 12', 'added 11', 'context 12', 'gap 0', 'added 39'])
  assert.equal(diffLine(rows[1], tag, labels.diff), '<div className="ui-diff-line" data-kind="removed"><span className="ui-diff-number" aria-hidden="true">11</span><span className="ui-diff-text"><span className="ui-diff-said">removed </span>b</span></div>')
  assert.equal(diffLine(rows[0], tag, labels.diff), '<div className="ui-diff-line" data-kind="context"><span className="ui-diff-number" aria-hidden="true">10</span><span className="ui-diff-text">a</span></div>')
  assert.equal(diffLine(rows[5], tag, labels.diff), '<div className="ui-diff-line" data-kind="gap"></div>')
  assert.equal(DIFF_ROW, 21.6)
  assert.equal(typeof h, 'function')
})

test('thread: a log of articles, named and marked for speech', async () => {
  const env = page(), t = open(env, { messages: [user('m1', 'Rename the helper.'), reply('m2', 'Working on **it**.', { label: 'Sample model', state: { status: 'pending' }, actions: [{ id: 'copy', label: 'Copy', glyph: 'copy' }] })] })
  const { chat } = t
  assert.equal(chat.getAttribute('role'), 'log')
  assert.equal(chat.getAttribute('aria-live'), 'off')
  assert.equal(chat.getAttribute('aria-label'), 'Conversation')
  assert.equal(chat.tabIndex, 0)
  const [first, second] = t.articles()
  assert.deepEqual([first.localName, first.getAttribute('aria-label'), second.getAttribute('aria-label')], ['article', 'You', 'Assistant, Sample model'])
  assert.equal(second.getAttribute('aria-busy'), 'true')
  assert.equal(byClass(second, 'ui-message-action').length, 0, 'a pending message hides its actions')
  assert.equal(first.outerHTML, '<article class="ui-message" data-id="m1" data-from="user" aria-label="You"><div class="ui-message-body"><div class="ui-thread-text">Rename the helper.</div></div></article>')
  const status = chat.children.at(-1)
  assert.deepEqual([status.getAttribute('role'), status.getAttribute('aria-live'), status.textContent], ['status', 'polite', ''])
  chat.updateMessage('m2', { state: { status: 'done' }, hint: '42 tokens per second' })
  await tick()
  assert.equal(second.getAttribute('aria-busy'), null)
  assert.equal(status.textContent, 'Assistant, Sample model: done', 'the end of a pending message is announced once')
  const [button] = byClass(second, 'ui-message-action')
  assert.deepEqual([button.localName, button.getAttribute('aria-label'), button.tabIndex], ['button', 'Copy', 0])
  assert.equal(byClass(second, 'ui-message-hint')[0].textContent, '42 tokens per second')
  press(button)
  assert.deepEqual(t.log.actions, ['m2:copy'])
  chat.updateMessage('m2', { actions: [{ id: 'copy', label: 'Copied', glyph: 'check', disabled: true }] })
  await tick()
  assert.equal(byClass(second, 'ui-message-action')[0], button, 'the button is changed in place')
  assert.deepEqual([button.getAttribute('aria-label'), button.getAttribute('aria-disabled')], ['Copied', 'true'])
  press(button)
  assert.deepEqual(t.log.actions, ['m2:copy'], 'a disabled action is not reported')
  assert.equal(status.textContent, 'Assistant, Sample model: done', 'nothing more is announced')
  chat.updateMessage('m2', { state: { status: 'error', message: 'The model stopped answering.' }, hint: undefined })
  await tick()
  assert.equal(second.getAttribute('data-state'), 'error')
  assert.equal(byClass(second, 'ui-message-error')[0].textContent, 'The model stopped answering.')
  assert.equal(byClass(second, 'ui-message-action').length, 1, 'a failed message keeps its actions')
  assert.equal(byClass(second, 'ui-message-hint').length, 0, 'undefined removes the hint')
  // An empty list of actions and no hint: no footer, and nothing else in its place.
  chat.addMessage({ id: 'm3', from: 'assistant', actions: [], hint: '', parts: [{ kind: 'text', id: 'p', text: 'Plain.' }] })
  await tick()
  assert.equal(t.article('m3').textContent, 'Plain.')
  const end = byClass(chat, 'ui-thread-end')[0].firstElementChild
  assert.deepEqual([end.getAttribute('aria-label'), end.tabIndex, end.getAttribute('aria-hidden')], ['Jump to the end', -1, 'true'])
  chat.dispose()
})

test('thread: messages, parts and tool calls are matched by ID, and what is equal is not touched', async () => {
  const env = page(), disposed = []
  const card = name => Object.assign(env.document.createElement('section'), { dispose: () => disposed.push(name) })
  const cards = { a: card('a'), b: card('b') }
  const snapshot = (text, extra = []) => [
    user('m1', 'Rename the helper.'),
    { id: 'm2', from: 'assistant', label: 'Sample model', parts: [
      { kind: 'tools', id: 'tools', label: 'Read 2 files', defaultExpanded: true, items: [{ id: 't1', label: 'helper.ts', glyph: 'file', meta: '0.2 s' }, { id: 't2', label: 'helper.test.ts', glyph: 'file', state: { status: 'pending' } }] },
      { kind: 'markdown', id: 'text', text },
      { kind: 'content', id: 'card', content: cards.a },
    ] },
    ...extra,
  ]
  const first = snapshot('First paragraph.\n\nSecond'), t = open(env, { messages: first, empty: 'Ask anything.' }), { chat } = t
  const nodes = () => all(chat, () => true), before = nodes(), made = env.count.created
  // A full copy with the same values: nothing is made, moved or changed.
  chat.update({ messages: snapshot('First paragraph.\n\nSecond') })
  await tick()
  assert.equal(env.count.created, made, 'no element was made')
  assert.deepEqual(nodes(), before, 'every element is the one that was there')
  chat.update({ messages: first })
  await tick()
  assert.equal(env.count.created, made)
  // Longer text is added to what is shown, a changed tool call changes its row, a new message comes after.
  const paragraph = byClass(chat, 'ui-md')[0].children[0], row = byClass(chat, 'ui-tool')[1]
  const grown = snapshot('First paragraph.\n\nSecond one, with more.\n\nThird.', [user('m3', 'Thanks.')])
  grown[1].parts[0].items[1] = { id: 't2', label: 'helper.test.ts', glyph: 'file', meta: '0.4 s' }
  chat.update({ messages: grown })
  await tick()
  const blocks = byClass(chat, 'ui-md')[0].children
  assert.deepEqual(blocks.map(el => el.textContent), ['First paragraph.', 'Second one, with more.', 'Third.'])
  assert.equal(blocks[0], paragraph, 'the finished paragraph is the same element')
  assert.equal(byClass(chat, 'ui-tool')[1], row, 'the tool call is the same element')
  assert.equal(row.getAttribute('data-state'), 'done')
  assert.equal(byClass(row, 'ui-tool-meta')[0].textContent, '0.4 s')
  // The meta ends every row on one line: the arrow of a row that opens stands before it.
  assert.ok(readFileSync(new URL('./ui/lib/thread.css', import.meta.url), 'utf8').includes('; order: 1; margin-inline-start: auto; line-height: 21px }'))
  assert.equal(byClass(chat, 'ui-tool')[0], before.find(el => el.getAttribute('class') === 'ui-tool'), 'the tool call that did not change was not touched')
  assert.deepEqual(t.articles().map(el => el.getAttribute('data-id')), ['m1', 'm2', 'm3'])
  assert.equal(cards.a.parentNode.getAttribute('class'), 'ui-thread-content', 'content from the host is moved in, not copied')
  // Text that does not start with what is shown replaces it.
  chat.update({ messages: snapshot('Another answer.') })
  await tick()
  assert.deepEqual(byClass(chat, 'ui-md')[0].children.map(el => el.textContent), ['Another answer.'])
  assert.deepEqual(t.articles().map(el => el.getAttribute('data-id')), ['m1', 'm2'], 'a message that is not in the new list is removed')
  // A message added through the handle stays until a new list leaves it out.
  chat.addMessage(user('m9', 'Added through the handle.'))
  chat.addMessage(user('m9', 'Added through the handle, twice.'))
  await tick()
  assert.deepEqual(t.articles().map(el => el.getAttribute('data-id')), ['m1', 'm2', 'm9'])
  assert.equal(t.article('m9').textContent, 'Added through the handle, twice.', 'the same ID is the same message')
  const swapped = snapshot('Another answer.')
  swapped[1].parts[2] = { kind: 'content', id: 'card', content: cards.b }
  chat.update({ messages: swapped })
  await tick()
  assert.deepEqual(t.articles().map(el => el.getAttribute('data-id')), ['m1', 'm2'])
  assert.deepEqual(disposed, ['a'], 'content that is replaced is disposed')
  assert.equal(cards.b.parentNode.getAttribute('class'), 'ui-thread-content')
  chat.removeMessage('m2')
  chat.removeMessage('unknown')
  await tick()
  assert.deepEqual(disposed, ['a', 'b'], 'content of a removed message is disposed')
  chat.update({ messages: [] })
  await tick()
  assert.equal(t.list.textContent, 'Ask anything.', 'without messages the empty content shows')
  chat.dispose()
  assert.equal(env.count.listeners, 0, 'no listener is left')
  assert.equal(env.observers.size, 0, 'no size observer is left')
  assert.equal(env.sights.size, 0, 'no view observer is left')
})

test('thread: text that streams is stored at once and drawn once per frame, and finished blocks are never touched', async () => {
  const env = page(), t = open(env, { messages: [user('m1', 'Explain the plan.')] }), { chat } = t
  chat.addMessage(reply('m2', '', { state: { status: 'pending' } }))
  await tick()
  const md = byClass(chat, 'ui-md')[0]
  for (const piece of ['# Pl', 'an\n\nFirst ', '**che', 'ck** the list.\n\nThen ']) chat.appendText('m2', 'text', piece)
  await tick()
  assert.equal(md.textContent, '', 'nothing is drawn before the frame')
  assert.equal(env.count.frames.filter(Boolean).length, 1, 'many calls ask for one frame')
  env.frame()
  await tick()
  assert.deepEqual(md.children.map(el => el.localName + ':' + el.textContent), ['h3:Plan', 'p:First check the list.', 'p:Then'])
  const [heading, first, last] = md.children, strong = first.children[0], word = strong.firstChild, madeBefore = env.count.created
  // More text: only the last block changes. The finished ones are the same nodes, with the same text nodes inside.
  for (const piece of ['run ', 'the `te', 'sts`.']) chat.appendText('m2', 'text', piece)
  await t.paint()
  assert.deepEqual(md.children.map(el => el.textContent), ['Plan', 'First check the list.', 'Then run the tests.'])
  assert.ok(md.children[0] === heading && md.children[1] === first && md.children[2] === last, 'every block is the element it was')
  assert.ok(first.children[0] === strong && strong.firstChild === word, 'a selection inside finished text keeps its nodes')
  assert.equal(env.count.created - madeBefore, 1, 'only the code element of the last block was made')
  // A new block: the block before it becomes final and is not made again.
  chat.appendText('m2', 'text', '\n\n- one\n- two')
  await t.paint()
  assert.equal(md.children[2], last)
  assert.deepEqual(md.children.map(el => el.localName), ['h3', 'p', 'p', 'ul'])
  // Unknown targets and empty text do nothing.
  chat.appendText('m2', 'nothing', 'x')
  chat.appendText('m0', 'text', 'x')
  chat.appendText('m2', 'text', '')
  assert.equal(env.count.frames.filter(Boolean).length, 0)
  // The end of the message: what was held back is shown, and the text is read as finished.
  chat.appendText('m2', 'text', '\n\n| a |')
  await t.paint()
  assert.deepEqual(md.children.map(el => el.localName), ['h3', 'p', 'p', 'ul'], 'the possible table head waits')
  chat.updateMessage('m2', { state: { status: 'done' } })
  await tick()
  assert.deepEqual(md.children.map(el => el.localName + ':' + el.textContent), ['h3:Plan', 'p:First check the list.', 'p:Then run the tests.', 'ul:onetwo', 'p:| a |'])
  assert.ok(md.children[0] === heading && md.children[1] === first)
  // A plain text part and a code part grow the same way.
  chat.addMessage({ id: 'm3', from: 'assistant', parts: [{ kind: 'text', id: 'plain', text: 'a' }, { kind: 'code', id: 'code', text: 'let a', language: 'js' }] })
  chat.appendText('m3', 'plain', ' <b>')
  chat.appendText('m3', 'code', ' = 1\nlet b')
  await t.paint()
  assert.equal(byClass(chat, 'ui-thread-text').at(-1).textContent, 'a <b>')
  assert.equal(byClass(chat, 'ui-code')[0].textContent, 'JavaScriptlet a = 1\nlet b')
  chat.dispose()
})

test('thread: a streamed reply costs the same per frame however long the thread is', async () => {
  const env = page(), history = Array.from({ length: 500 }, (_, i) => i % 2 ? reply('a' + i, 'Sample answer ' + i + '.\n\n- one\n- two') : user('u' + i, 'Sample question ' + i))
  const t = open(env, { messages: history }), { chat } = t
  chat.addMessage(reply('live', '', { state: { status: 'pending' } }))
  await tick()
  const made = env.count.created, moved = env.count.inserted
  for (let i = 0; i < 200; i++) {
    chat.appendText('live', 'text', 'Sample sentence ' + i + ' of the reply. ' + (i % 10 === 9 ? '\n\n' : ''))
    if (i % 4 === 3) await t.paint()
  }
  assert.equal(t.articles().length, 501)
  assert.equal(env.count.created - made, 20, 'one paragraph element for each of the twenty paragraphs, and nothing else')
  assert.equal(env.count.inserted - moved, 40, 'each with its text node, and no node of the thread was moved')
  chat.dispose()
})

test('thread: links report to the host and nothing navigates', async () => {
  const env = page(), t = open(env, { messages: [reply('m1', 'Open [the site](https://example.com/a), [the file](src/main.rs:12) or [nothing](javascript:alert(1)). <a href="https://example.org">raw</a>')] }), { chat } = t
  const links = all(chat, el => el.localName === 'a')
  assert.deepEqual(links.map(el => el.getAttribute('data-kind') + ' ' + el.getAttribute('data-href')), ['web https://example.com/a', 'file src/main.rs:12'])
  assert.equal(all(chat, el => el.hasAttribute('href')).length, 0, 'no element has an address the engine could follow')
  assert.deepEqual(links.map(el => el.getAttribute('role') + el.tabIndex), ['link0', 'button0'], 'what opens in the host is a button')
  assert.equal(links[1].firstChild.localName, 'svg', 'a file link starts with its icon')
  assert.ok(chat.textContent.includes('nothing') && chat.textContent.includes('<a href="https://example.org">raw</a>'))
  assert.ok(press(links[0]).defaultPrevented)
  press(links[1], 'keydown', { key: 'Enter' })
  press(links[1], 'keydown', { key: ' ' })
  press(links[0].parentNode)
  press(links[0], 'keydown', { key: ' ' })
  assert.deepEqual(t.log.links, ['https://example.com/a', 'src/main.rs:12', 'src/main.rs:12'], 'Enter and Space press a button, only Enter follows a link')
  chat.dispose()
})

test('thread: the icon of a file link says what the file is', async () => {
  const drawn = look => {
    const t = open(page(), { look, messages: [reply('m1', '[a](run.sh:3) [b](src/main.rs:12) [c](notes.md) [d](LICENSE)')] })
    const paths = all(t.chat, el => el.localName === 'a').map(el => el.firstChild.firstChild.getAttribute('d'))
    t.chat.dispose()
    return paths
  }
  assert.deepEqual(drawn(), ['dollar', 'fileTile', 'filePlain', 'filePlain'].map(iconPath))
  assert.deepEqual(drawn('chat'), ['fileCode', 'fileCode', 'file', 'file'].map(iconPath))
})

test('thread: a command keeps its last lines, tool calls fold, and copy reports the text', async () => {
  const env = page(), t = open(env, { maxOutput: 5, messages: [{ id: 'm1', from: 'assistant', parts: [
    { kind: 'tools', id: 'group', label: 'Ran 2 commands', items: [
      { id: 't1', label: 'Ran the tests', glyph: 'terminal', parts: [{ kind: 'command', id: 'run', command: 'npm test', output: 'one\ntwo\n', state: { status: 'pending' } }] },
      { id: 't2', label: 'Edited', glyph: 'edit', parts: [{ kind: 'diff', id: 'd1', file: { id: 'f1', path: 'src/helper.ts', change: 'deleted', added: 0, removed: 2, hunks: [{ oldStart: 1, newStart: 1, lines: [{ kind: 'removed', text: 'a' }, { kind: 'removed', text: 'b' }] }] } }] },
      { id: 't3', label: 'Compacted the context' },
    ] },
    { kind: 'code', id: 'code', text: 'let a = 1', language: 'js' },
  ] }] }), { chat } = t
  const head = byClass(chat, 'ui-tools-head')[0]
  assert.deepEqual([head.localName, head.getAttribute('aria-expanded'), head.textContent], ['button', 'false', 'Ran 2 commands'])
  assert.equal(byClass(chat, 'ui-tool').length, 0, 'a closed group has no rows in the document')
  press(head)
  await tick()
  assert.equal(head.getAttribute('aria-expanded'), 'true')
  const rows = byClass(chat, 'ui-tool-row')
  assert.deepEqual(rows.map(el => el.localName + ' ' + el.getAttribute('aria-expanded')), ['button false', 'button false', 'div null'])
  assert.equal(rows[0].textContent, 'Ran the tests, done')
  assert.equal(rows[1].textContent, 'Edited helper.ts +0-2, done', 'a call that holds one diff names its file and totals')
  assert.equal(byClass(rows[1], 'ui-diff-counts')[0].getAttribute('aria-label'), '0 added, 2 removed')
  press(byClass(rows[0], 'ui-tool-text')[0])
  await tick()
  const shell = byClass(chat, 'ui-shell')[0]
  assert.equal(shell.getAttribute('data-state'), 'pending')
  assert.equal(byClass(shell, 'ui-shell-foot')[0].textContent, 'running')
  assert.equal(byClass(shell, 'ui-shell-output')[0].textContent, 'one\ntwo\n')
  // Output arrives through the handle, also for a part inside a tool call. Only the last five lines are kept.
  for (const line of ['three', 'four', 'five', 'six', 'seven']) chat.appendText('m1', 'run', line + '\n')
  await t.paint()
  assert.equal(byClass(shell, 'ui-shell-output')[0].textContent, 'three\nfour\nfive\nsix\nseven\n')
  assert.equal(byClass(shell, 'ui-shell-note')[0].textContent, '2 earlier lines not shown')
  chat.setPart('m1', { kind: 'command', id: 'run', command: 'npm test', output: 'one\ntwo\nthree\nfour\nfive\nsix\nseven\n' })
  await tick()
  assert.equal(byClass(chat, 'ui-shell')[0], shell, 'setPart reaches a part inside a tool call and keeps its element')
  assert.equal(byClass(shell, 'ui-shell-foot')[0].textContent, 'done')
  assert.equal(byClass(shell, 'ui-shell-output')[0].textContent, 'three\nfour\nfive\nsix\nseven\n', 'the same output adds nothing')
  // Closing keeps the rows in the document, hidden, so their state stays.
  press(head)
  await tick()
  assert.ok(byClass(chat, 'ui-tools-list')[0].hasAttribute('hidden'))
  assert.equal(byClass(chat, 'ui-shell')[0], shell)
  press(head)
  press(rows[1])
  await tick()
  assert.equal(byClass(chat, 'ui-diff-line').length, 2)
  assert.equal(byClass(chat, 'ui-diff-head')[0].textContent, 'helper.tsdeleted+0-2')
  assert.equal(rows[1].textContent, 'Edited, done', 'the open row leaves the file to the card')
  // Copy: the command of a command block, the text of a code block. The name changes for a moment.
  const [copyCommand, copyCode] = [byClass(shell, 'ui-thread-copy')[0], byClass(byClass(chat, 'ui-code')[0], 'ui-thread-copy')[0]]
  press(copyCommand)
  press(copyCode)
  await tick()
  assert.deepEqual(t.log.copies, ['npm test', 'let a = 1'])
  assert.deepEqual([copyCommand.getAttribute('aria-label'), copyCode.getAttribute('aria-label')], ['Copied', 'Copied'])
  // An unknown part ID is added at the end of the message.
  chat.setPart('m1', { kind: 'text', id: 'late', text: 'Added later.' })
  await tick()
  assert.equal(byClass(chat, 'ui-message-body')[0].children.at(-1).textContent, 'Added later.')
  chat.dispose()
  assert.equal(env.count.listeners, 0)
})

test('thread: a block with many lines shows a window of them', async () => {
  const env = page(), lines = Array.from({ length: 5000 }, (_, i) => 'line ' + (i + 1))
  const hunks = [{ oldStart: 1, newStart: 1, lines: lines.map((text, i) => ({ kind: i % 3 ? 'context' : 'added', text })) }]
  const t = open(env, { maxOutput: 2000, messages: [{ id: 'm1', from: 'assistant', parts: [
    { kind: 'code', id: 'code', text: lines.join('\n'), language: 'txt' },
    { kind: 'command', id: 'run', command: 'make', output: lines.join('\n') + '\n', state: { status: 'pending' } },
    { kind: 'diff', id: 'diff', file: { id: 'f', path: 'notes.txt', added: 1667, removed: 0, hunks } },
    { kind: 'markdown', id: 'text', text: '```\n' + lines.join('\n') + '\n```' },
  ] }] }), { chat } = t
  await tick()
  const lists = byClass(chat, 'ui-virtual-list')
  assert.equal(lists.length, 4, 'code, output, diff and a fenced block each hold a virtual list')
  for (const list of lists) env.resize([list, 240])
  await tick()
  assert.ok(all(chat, () => true).length < 400, 'four blocks of 5,000 lines make ' + all(chat, () => true).length + ' elements')
  assert.equal(lists[0].firstElementChild.style.height, 5000 * 19.5 + 'px')
  assert.equal(lists[1].firstElementChild.style.height, 2000 * 19.5 + 'px', 'the output kept its last 2,000 lines')
  assert.equal(byClass(chat, 'ui-shell-note')[0].textContent, '3000 earlier lines not shown')
  assert.equal(lists[2].firstElementChild.style.height, 5000 * 21.6 + 'px')
  assert.equal(byClass(lists[2], 'ui-diff-line')[0].textContent, '1added line 1')
  // More output: the list is told which lines left and which came, and stays the same element.
  chat.appendText('m1', 'run', 'new 1\nnew 2\nnew ')
  await t.paint()
  env.frame()
  await tick()
  assert.equal(byClass(chat, 'ui-virtual-list')[1], lists[1])
  assert.equal(lists[1].firstElementChild.style.height, 2000 * 19.5 + 'px')
  assert.equal(byClass(chat, 'ui-shell-note')[0].textContent, '3003 earlier lines not shown')
  lists[1].scrollTop = 2000 * 19.5 - 240
  lists[1].dispatchEvent({ type: 'scroll' })
  await tick()
  assert.equal(lists[1].firstElementChild.children.at(-1).textContent, 'new ')
  chat.appendText('m1', 'run', '3')
  await t.paint()
  env.frame()
  await tick()
  assert.equal(lists[1].firstElementChild.children.at(-1).textContent, 'new 3', 'a line that grows is drawn again')
  chat.dispose()
  assert.equal(env.count.listeners, 0, 'the lists are disposed with the thread')
  assert.equal(env.observers.size, 0)
})

test('thread: a group folds whole parts, and what moves into it stays open', async () => {
  const env = page(), tools = { kind: 'tools', id: 'tools', label: 'Read 1 file', glyph: 'file', items: [{ id: 't1', label: 'Read notes.txt', parts: [{ kind: 'text', id: 'x', text: 'Sample content' }] }] }
  const answer = { kind: 'markdown', id: 'answer', text: 'Done.' }, command = output => ({ kind: 'command', id: 'run', command: 'make', output })
  const t = open(env, { messages: [{ id: 'm1', from: 'assistant', parts: [tools, command('one\n'), answer] }] }), { chat } = t
  press(byClass(chat, 'ui-tools-head')[0])
  await tick()
  press(byClass(chat, 'ui-tool-row')[0])
  await tick()
  assert.equal(byClass(chat, 'ui-tools-head')[0].firstElementChild.localName, 'svg', 'the glyph of the part stands before the line')
  // The turn is over: the host puts what led to the answer under one line.
  chat.update({ messages: [{ id: 'm1', from: 'assistant', parts: [{ kind: 'group', id: 'work', label: 'Worked for 12s', parts: [tools, command('one\n')] }, answer] }] })
  await tick()
  const body = byClass(chat, 'ui-message-body')[0], head = byClass(chat, 'ui-group')[0].firstElementChild
  assert.deepEqual(body.children.map(el => el.getAttribute('class')), ['ui-group', 'ui-md'])
  assert.deepEqual([head.localName, head.getAttribute('aria-expanded'), head.textContent, head.firstElementChild.localName], ['button', 'false', 'Worked for 12s', 'span'])
  assert.equal(byClass(chat, 'ui-tools').length, 0, 'a closed group has no parts in the document')
  press(head)
  await tick()
  assert.equal(head.getAttribute('aria-expanded'), 'true')
  assert.deepEqual([byClass(chat, 'ui-tools-head')[0], byClass(chat, 'ui-tool-row')[0]].map(el => el.getAttribute('aria-expanded')), ['true', 'true'], 'what the user had opened is still open')
  // The handle reaches a part inside the group.
  chat.appendText('m1', 'run', 'two\n')
  await t.paint()
  assert.equal(byClass(chat, 'ui-shell-output')[0].textContent, 'one\ntwo\n')
  const shell = byClass(chat, 'ui-shell')[0]
  chat.setPart('m1', command('one\ntwo\nthree\n'))
  await tick()
  assert.equal(byClass(chat, 'ui-shell')[0], shell)
  assert.equal(byClass(chat, 'ui-shell-output')[0].textContent, 'one\ntwo\nthree\n')
  press(head)
  await tick()
  assert.ok(byClass(chat, 'ui-group-parts')[0].hasAttribute('hidden'), 'closed again, the parts stay in the document')
  // With an icon it looks like one tool call, its parts indented under it.
  chat.update({ messages: [{ id: 'm2', from: 'assistant', parts: [{ kind: 'group', id: 'seen', label: 'Viewed 1 image', glyph: 'image', defaultExpanded: true, parts: [{ kind: 'image', id: 'i', src: 'a.png', label: 'A sample' }] }] }] })
  await tick()
  const seen = byClass(chat, 'ui-tools')[0], list = seen.children.at(-1)
  assert.deepEqual([seen.firstElementChild.firstElementChild.localName, list.getAttribute('class'), list.getAttribute('role'), byClass(list, 'ui-thread-image').length, byClass(chat, 'ui-tool-row').length], ['svg', 'ui-tools-list', null, 1, 0])
  chat.dispose()
  assert.equal(env.count.listeners, 0)
})

test('thread: the time before a message, where it comes from, a note, and buttons that open or switch', async () => {
  const env = page(), pressed = []
  const t = open(env, { onAction: (message, action, button) => pressed.push([message, action, button]), messages: [
    { id: 'm1', from: 'user', separator: { label: 'Monday', detail: '9:41' }, origin: { text: 'Sent by', glyph: 'chat', link: { label: 'a plan', href: 'https://example.com/plan' } }, parts: [{ kind: 'text', id: 'p', text: 'Sample' }] },
    { id: 'm2', from: 'assistant', parts: [{ kind: 'note', id: 'n', text: 'The limit is reached.', glyph: 'gauge' }], actions: [{ id: 'more', label: 'More', glyph: 'more', popup: true }, { id: 'read', label: 'Read aloud', glyph: 'play', pressed: false }, { id: 'copy', label: 'Copy', glyph: 'copy' }] },
  ] }), { chat } = t
  const time = byClass(chat, 'ui-message-time')[0], from = byClass(chat, 'ui-message-origin')[0]
  assert.deepEqual([time.getAttribute('role'), time.getAttribute('aria-label'), time.textContent], ['separator', 'Monday 9:41', 'Monday 9:41'])
  assert.deepEqual(t.article('m1').children.slice(0, 2), [time, from])
  assert.equal(from.textContent, 'Sent by a plan')
  press(all(from, el => el.localName === 'a')[0])
  assert.deepEqual(t.log.links, ['https://example.com/plan'])
  assert.equal(byClass(chat, 'ui-thread-note')[0].textContent, 'The limit is reached.')
  const buttons = byClass(t.article('m2'), 'ui-message-action')
  assert.deepEqual(buttons.map(el => el.getAttribute('aria-haspopup') + ' ' + el.getAttribute('aria-pressed')), ['menu null', 'null false', 'null null'])
  press(buttons[0])
  assert.deepEqual(pressed, [['m2', 'more', buttons[0]]], 'the host gets the button to place its menu at')
  // Equal fields in new objects draw nothing. A changed one draws this message.
  const made = env.count.created
  chat.updateMessage('m1', { separator: { label: 'Monday', detail: '9:42' } })
  await tick()
  assert.equal(byClass(chat, 'ui-message-time')[0].textContent, 'Monday 9:42')
  assert.equal(env.count.created, made, 'only the text changed')
  chat.updateMessage('m1', { separator: undefined, origin: undefined })
  await tick()
  assert.equal(byClass(chat, 'ui-message-time').length + byClass(chat, 'ui-message-origin').length, 0)
  chat.dispose()
})

test('thread: a conversation between people has bubbles on both sides, a head over it and named buttons beside a bubble', async () => {
  const env = page(), pressed = [], head = env.document.createElement('button')
  const acts = [{ id: 'react', label: 'Choose a reaction', glyph: 'face', popup: true }, { id: 'reply', label: 'Reply', glyph: 'undo' }]
  const t = open(env, { look: 'messages', head, labels: { ...labels, actions: 'Message actions' }, onAction: (message, action, button) => pressed.push([message, action, button]), messages: [
    { id: 'm1', from: 'assistant', separator: { detail: 'Mar 3 9:02 AM' }, actions: acts, parts: [{ kind: 'markdown', id: 'p', text: 'Sample' }] },
    { id: 'm2', from: 'user', parts: [{ kind: 'text', id: 'p', text: 'Sample' }] },
  ] }), { chat } = t
  assert.deepEqual([chat.getAttribute('data-look'), chat.getAttribute('data-head')], ['messages', ''])
  const slot = byClass(chat, 'ui-thread-head')[0], list = byClass(chat, 'ui-thread-list')[0]
  assert.deepEqual([chat.children[0], chat.children[1], slot.children[0]], [slot, list, head], 'the head stands before the messages, so it can stay at the upper edge')
  const foot = byClass(chat, 'ui-message-foot')[0]
  assert.deepEqual([foot.getAttribute('role'), foot.getAttribute('aria-label'), foot.parentNode.style['--ui-message-acts']], ['group', 'Message actions', '2'], 'the bubble knows how many buttons stand beside it')
  press(byClass(foot, 'ui-message-action')[0])
  assert.deepEqual(pressed, [['m1', 'react', byClass(foot, 'ui-message-action')[0]]], 'the host gets the button to place its reactions at')
  // Without the look, the head and the word nothing of it is drawn.
  const plain = open(env, { messages: [{ id: 'm1', from: 'assistant', actions: acts, parts: [{ kind: 'markdown', id: 'p', text: 'Sample' }] }] }).chat
  const old = byClass(plain, 'ui-message-foot')[0]
  assert.deepEqual([plain.getAttribute('data-look'), plain.getAttribute('data-head'), byClass(plain, 'ui-thread-head').length, old.getAttribute('role'), old.parentNode.getAttribute('style')], [null, null, 0, null, null])
  const css = readFileSync(new URL('./ui/lib/thread.css', import.meta.url), 'utf8')
  assert.match(css, /@media \(hover: hover\) \{[^@]*\.ui-message:not\(:hover, :focus-within\) > \.ui-message-foot:has\(button\) > \.ui-message-hint \{ opacity: 0 \}\n\}/, 'the time comes with the pointer or the focus; touch and a foot without buttons keep it')
  assert.equal(css.split('\n').filter(line => line.includes(':has(> .ui-message-foot, > .ui-message-body > .ui-thread-note:last-child) + .ui-message')).length, 2, 'an answer that ends with a note is followed by the distance of a finished answer')
  // Every rule of the look names it, so a thread without it keeps its styles.
  const block = css.slice(css.indexOf("/* A conversation between people (look 'messages')"), css.indexOf('/* A head over the conversation'))
  for (const rule of block.split('\n').filter(line => /^[.\[]/.test(line))) assert.match(rule, /data-look=messages/, rule)
  assert.match(css, /\[data-look=messages\] \.ui-message > \.ui-message-body \{[^}]*max-inline-size: min\(88%, 100% - 9px - var\(--ui-message-acts, 0\) \* 28px\);[^}]*padding: 8px 16px;\s*border-radius: 20px;/)
  assert.match(css, /\.ui-thread-head \{ position: sticky; inset-block-start: 0;/)
  chat.dispose()
  plain.dispose()
})

test('thread: between people a bubble of paragraphs is as wide as its longest line, and again when its text was drawn again', async () => {
  // The width: the longest line rounded up, with the room at its sides. Nothing when the bubble already fits its text.
  assert.deepEqual([fitWidth(610.3, 32, 648), fitWidth(611, 32, 648), fitWidth(615.6, 32, 648), fitWidth(0, 32, 648), fitWidth(200, 32, 232)], [643, 643, 0, 0, 0])
  const env = page(), proto = Object.getPrototypeOf(env.document.createElement('p')), rect = proto.getBoundingClientRect, wide = new Map, read = []
  proto.getBoundingClientRect = function () { return this.getAttribute('class') === 'ui-message-body' ? { width: 648 } : rect.call(this) }
  // A paragraph says how wide its lines are: here by its text.
  env.document.createRange = () => ({ selectNodeContents(node) { this.node = node }, getClientRects() { read.push(this.node.textContent); const most = wide.get(this.node.textContent) ?? 0; return most ? [{ left: 20, right: 20 + most / 2 }, { left: 20, right: 20 + most }] : [] } })
  env.document.defaultView.getComputedStyle = () => ({ paddingLeft: '16px', paddingRight: '16px' })
  wide.set('Long text', 610.3).set('Other text', 590).set('Short', 300).set('With a list', 600).set('Still written', 500)
  const t = open(env, { look: 'messages', messages: [reply('m1', 'Long text\n\nOther text'), reply('m2', 'With a list\n\n- one'), reply('m3', 'Still written', { state: { status: 'pending' } }), user('m4', 'Short')] }), { chat } = t
  const article = id => byClass(chat, 'ui-message').find(node => node.getAttribute('data-id') === id), body = id => byClass(article(id), 'ui-message-body')[0], width = id => body(id).style.inlineSize || ''
  assert.deepEqual(fitBlocks(body('m1')).map(node => node.textContent), ['Long text', 'Other text'])
  assert.deepEqual([fitBlocks(body('m2')), fitBlocks(body('m4')).length], [null, 1], 'a list keeps the room; a plain text of the user counts')
  // The messages are laid out: the observer reports them.
  env.resize(...['m1', 'm2', 'm3', 'm4'].map(id => [article(id), 100]))
  assert.deepEqual(['m1', 'm2', 'm3', 'm4'].map(width), ['643px', '', '', '332px'], 'the longest of its lines; a list and a message that is being written keep the room')
  assert.ok(!read.includes('Still written') && !read.includes('With a list'), 'what is not fitted is not read')
  // The text changes and the height stays: no observer reports it, and the width follows all the same.
  wide.set('Brief', 120)
  chat.setPart('m1', { kind: 'markdown', id: 'text', text: 'Brief' })
  await t.paint()
  assert.equal(width('m1'), '152px')
  read.length = 0
  chat.updateMessage('m3', { state: { status: 'done' } })
  await t.paint()
  assert.deepEqual([width('m1'), width('m3'), read], ['152px', '532px', ['Still written']], 'a finished message is fitted, and only what was drawn again is read')
  // A message that the engine skips off screen is cleared and not read.
  read.length = 0
  body('m4').checkVisibility = () => false
  env.resize([article('m4'), 100])
  assert.deepEqual([width('m4'), read], ['', []])
  chat.dispose()
  assert.equal(env.observers.size, 0, 'the observer of the widths is gone too')
})

test('thread: a long message of the user shows two lines until it is opened', async () => {
  const env = page(), long = 'sample word '.repeat(60), t = open(env, { labels: words, messages: [user('m1', long), user('m2', 'Short'), user('m3', 'sample word '.repeat(15))] }), { chat } = t
  const texts = byClass(chat, 'ui-thread-text'), more = () => byClass(chat, 'ui-bubble-more')
  // The first drawing guesses from the length, so that almost nothing changes after the layout.
  assert.deepEqual(texts.map(el => el.hasAttribute('data-cut')), [true, false, false])
  assert.deepEqual(more().map(el => el.textContent + ' ' + el.getAttribute('aria-expanded')), ['Show more false'])
  assert.equal(texts[0].textContent, long, 'the whole text is in the document, for find and for speech')
  press(more()[0])
  await tick()
  assert.deepEqual([texts[0].hasAttribute('data-cut'), more()[0].textContent, more()[0].getAttribute('aria-expanded')], [false, 'Show less', 'true'])
  press(more()[0])
  await tick()
  assert.ok(texts[0].hasAttribute('data-cut'))
  // The layout knows better: five lines are cut, three are not. It is put right before the paint.
  env.count.tallest = 5 * 22.75
  env.resize([texts[2], 114])
  assert.ok(texts[2].hasAttribute('data-cut'))
  env.count.tallest = 3 * 22.75
  env.resize([texts[2], 69])
  assert.ok(!texts[2].hasAttribute('data-cut'))
  assert.equal(more().length, 1)
  // Without the words there is no such control.
  const plain = open(env, { messages: [user('m1', long)] })
  assert.equal(byClass(plain.chat, 'ui-bubble-more').length, 0)
  plain.chat.dispose()
  chat.dispose()
  assert.equal(env.observers.size, 0)
})

test('thread: a table is copied and shown large as Markdown, and a nested block copies its own text', async () => {
  const env = page(), wide = [], table = '| File | Lines |\n| --- | --: |\n| a \\| b | 12 |', cell = 'A cell with more than forty characters in it'
  const t = open(env, { labels: words, onExpandTable: (text, element) => wide.push([text, element.localName]), messages: [reply('m1', 'Before.\n\n' + table + '\n\n- item\n\n  ```js\n  let a = 1\n  ```\n\n| A |\n|---|\n| ' + cell + ' |')] }), { chat } = t
  const tools = byClass(chat, 'ui-table-tools')
  assert.equal(tools.length, 2)
  assert.deepEqual(tools[0].children.map(el => el.getAttribute('aria-label') + ' ' + el.getAttribute('aria-haspopup')), ['Copy table null', 'Expand table dialog'])
  press(tools[0].children[0])
  press(tools[0].children[1])
  press(byClass(byClass(chat, 'ui-code')[0], 'ui-thread-copy')[0])
  await tick()
  assert.deepEqual(wide, [[table, 'table']])
  assert.deepEqual(t.log.copies, [table, 'let a = 1'])
  assert.equal(byClass(chat, 'ui-table-tools')[0].children[0].getAttribute('aria-label'), 'Copied')
  assert.equal(byClass(chat, 'ui-table-tools')[1].children[0].getAttribute('aria-label'), 'Copy table', 'only the pressed button says so')
  // A column with long text may be wider: its cells say so to the stylesheet.
  assert.deepEqual(all(chat, el => el.hasAttribute('data-long')).map(el => el.textContent), [cell])
  chat.dispose()
})

test('thread: a host that answers a copy with a promise decides when the button says Copied', async () => {
  const env = page(), asked = []
  let answer
  const t = open(env, { labels: words, onCopy: text => { asked.push(text); return new Promise(done => { answer = done }) }, messages: [reply('m1', '```js\nlet a = 1\n```\n\n```js\nlet b = 2\n```')] }), { chat } = t
  const copy = at => byClass(byClass(chat, 'ui-code')[at], 'ui-thread-copy')[0], said = at => copy(at).getAttribute('aria-label')
  const rest = said(0)
  press(copy(0))
  await tick()
  assert.deepEqual([asked, said(0)], [['let a = 1'], rest], 'nothing is claimed while the host has not answered')
  answer(true)
  await tick()
  assert.equal(said(0), 'Copied')
  assert.equal(said(1), rest)
  press(copy(1))
  answer(false)
  await tick()
  assert.equal(said(1), rest, 'a copy that did not happen is not called copied')
  press(copy(1))
  answer(Promise.reject(new Error('no clipboard')))
  await tick()
  assert.equal(said(1), rest, 'nor one that failed')
  chat.dispose()
})

test('thread: the lines of a diff are coloured by the host, line by line, and copied as they are', async () => {
  const env = page(), asked = []
  // Knows only comments, and whether one is still open.
  const highlightLine = (line, language, inside) => {
    asked.push(language + ' ' + line)
    const comment = inside || line.startsWith('/*')
    return { words: comment ? [{ kind: 'comment', text: line }] : [{ kind: 'keyword', text: line.slice(0, 3) }, line.slice(3)], state: comment && !line.endsWith('*/') }
  }
  const lines = [{ kind: 'context', text: 'let a' }, { kind: 'removed', text: '/* old' }, { kind: 'added', text: 'let b' }, { kind: 'removed', text: 'end */' }]
  const file = { id: 'f', path: 'app.js', language: 'js', added: 1, removed: 2, hunks: [{ oldStart: 1, newStart: 1, lines }] }
  const say = parts => [{ id: 'm1', from: 'assistant', parts }], messages = say([{ kind: 'diff', id: 'd', file }]), copies = []
  const { chat } = open(env, { highlightLine, messages, onCopy: text => copies.push(text), labels: { ...words, diff: { ...words.diff } } })
  await tick()
  const colours = () => all(chat, el => el.hasAttribute('data-code')).map(el => el.getAttribute('data-code') + ' ' + el.textContent)
  assert.deepEqual(colours(), ['keyword let', 'comment /* old', 'keyword let', 'comment end */'], 'an open comment of the old side does not colour the new side')
  assert.deepEqual(asked, lines.map(line => 'js ' + line.text))
  chat.update({ messages: say([{ kind: 'diff', id: 'd', file: { ...file } }]) })
  await tick()
  assert.equal(asked.length, 4, 'an unchanged diff is not coloured again')
  press(byClass(byClass(chat, 'ui-diff-head')[0], 'ui-thread-copy')[0])
  assert.deepEqual(copies, [' let a\n-/* old\n+let b\n-end */'])
  chat.dispose()
  const plain = open(page(), { messages }).chat
  await tick()
  assert.deepEqual(all(plain, el => el.hasAttribute('data-code')).map(el => el.getAttribute('data-code') + ' ' + el.textContent),
    ['keyword let', 'comment /* old', 'keyword let', 'comment end */'], 'built-in diff colours keep separate state too')
  plain.update({ messages: say([{ kind: 'diff', id: 'd', file: { ...file, language: 'text' } }]) })
  await tick()
  assert.equal(all(plain, el => el.hasAttribute('data-code')).length, 0, 'explicit plain text has one colour')
  plain.dispose()
})

test('thread: a code block wraps, is coloured by the host and asks for a preview, each only where the host has a word or a function for it', async () => {
  const env = page(), shown = [], asked = [], source = 'let a = 1\n// done'
  const highlight = (code, language) => { asked.push(language); return code.split('\n').map(line => line.startsWith('let') ? [{ kind: 'keyword', text: 'let' }, line.slice(3)] : [{ kind: 'comment', text: line }]) }
  const t = open(env, { look: 'chat', highlight, labels: { ...words, wrapCode: 'Wrap lines', previewCode: 'Preview' }, onPreviewCode: (code, language, button) => shown.push([code, language, button.getAttribute('data-do')]), messages: [reply('m1', '```js\n' + source + '\n```')] }), { chat } = t
  assert.equal(chat.getAttribute('data-look'), 'chat')
  const block = () => byClass(chat, 'ui-code')[0], body = () => byClass(block(), 'ui-code-body')[0], [wrap, copy, preview] = byClass(block(), 'ui-thread-copy')
  assert.deepEqual([wrap, copy, preview].map(el => el.getAttribute('aria-label')), ['Wrap lines', 'Copy', 'Preview'])
  assert.equal(body().textContent, source, 'the coloured text is the whole text')
  assert.deepEqual(all(body(), el => el.hasAttribute('data-code')).map(el => el.getAttribute('data-code') + ' ' + el.textContent), ['keyword let', 'comment // done'])
  assert.deepEqual([wrap.getAttribute('aria-pressed'), body().hasAttribute('data-wrap')], ['true', true])
  press(wrap)
  await tick()
  assert.deepEqual([wrap.getAttribute('aria-pressed'), body().hasAttribute('data-wrap')], ['false', false])
  press(preview)
  assert.deepEqual(shown, [[source, 'js', 'preview']])
  assert.deepEqual(asked, ['js'], 'an unchanged text is not coloured again')
  chat.dispose()
  // Built-in colours work without extra controls. An unknown language stays plain.
  const plain = open(env, { messages: [reply('m1', '```js\n' + source + '\n```')] }).chat
  assert.deepEqual([byClass(plain, 'ui-thread-copy').length, plain.hasAttribute('data-look'), byClass(plain, 'ui-code')[0].getAttribute('class'), all(plain, el => el.hasAttribute('data-code')).length], [1, false, 'ui-code', 4])
  assert.equal(byClass(plain, 'ui-code-body')[0].textContent, source)
  plain.update({ messages: [reply('m1', '```unknown\n' + source + '\n```')] })
  await tick()
  assert.equal(all(plain, el => el.hasAttribute('data-code')).length, 0)
  plain.dispose()
})

test('thread: a picture with buttons keeps them beside it, never inside its own button', async () => {
  const env = page(), tools = env.document.createElement('button'), t = open(env, { onOpenImage() {}, messages: [{ id: 'm1', from: 'assistant', parts: [{ kind: 'image', id: 'p', src: 'asset://plan.svg', label: 'Plan', tools }] }] })
  const figure = byClass(t.chat, 'ui-thread-figure')[0]
  assert.deepEqual(figure.children.map(el => el.getAttribute('class')), ['ui-thread-picture', 'ui-thread-tools'])
  assert.equal(tools.parentNode, figure.children[1])
  t.chat.dispose()
})

test('thread: the shell card, changed files and pictures report to the host', async () => {
  const env = page(), images = [], t = open(env, { labels: words, onOpenImage: image => images.push(image), messages: [{ id: 'm1', from: 'assistant', parts: [
    { kind: 'command', id: 'run', command: 'npm test', title: 'Shell', output: 'ok 1\nok 2\n' },
    { kind: 'files', id: 'files', label: 'Edited 2 files', actions: [{ id: 'undo', label: 'Undo', glyph: 'undo' }, { id: 'changes', label: 'View changes' }], files: [{ path: 'src/lib/helper.ts', added: 3, removed: 1 }, { path: 'notes.txt', added: 2, removed: 4 }] },
    { kind: 'image', id: 'cover', src: 'asset://cover.png', label: 'Cover picture', width: 320, height: 180 },
  ] }] }), { chat } = t
  await tick()
  const shell = byClass(chat, 'ui-shell')[0], [command, output] = byClass(shell, 'ui-thread-copy')
  assert.equal(byClass(shell, 'ui-shell-title')[0].textContent, 'Shell')
  assert.deepEqual([command, output].map(el => el.getAttribute('aria-label')), ['Copy command', 'Copy output'])
  press(output)
  await tick()
  assert.deepEqual([command, output].map(el => el.getAttribute('aria-label')), ['Copy command', 'Copied'])
  press(command)
  assert.deepEqual(t.log.copies, ['ok 1\nok 2\n', 'npm test'])
  // The command line itself opens to its full length.
  const line = byClass(shell, 'ui-shell-command')[0]
  press(line)
  await tick()
  assert.deepEqual([line.localName, line.getAttribute('aria-expanded'), line.textContent], ['button', 'true', '$ npm test'])
  const files = byClass(chat, 'ui-files')[0], rows = byClass(files, 'ui-files-row')
  assert.equal(byClass(files, 'ui-files-title')[0].textContent, 'Edited 2 files+5-5', 'the head adds up the rows')
  assert.deepEqual(rows.map(el => el.getAttribute('role') + ' ' + el.getAttribute('aria-label')), ['button src/lib/helper.ts 3 added, 1 removed', 'button notes.txt 2 added, 4 removed'])
  press(rows[0])
  press(rows[1], 'keydown', { key: ' ' })
  assert.deepEqual(t.log.links, ['src/lib/helper.ts', 'notes.txt'])
  for (const button of byClass(files, 'ui-files-action')) press(button)
  assert.deepEqual(t.log.actions, ['m1:undo', 'm1:changes'])
  // The edge of the card is an outline, so the rows keep the full width; the head draws its own over it.
  const css = readFileSync(new URL('./ui/lib/thread.css', import.meta.url), 'utf8')
  assert.match(css, /\n\.ui-files \{ overflow: clip; outline: \.5px solid [^;]+; outline-offset: -\.5px; border-radius: 12px;/)
  assert.match(css, /\n\.ui-files-head \{[^}]* border: \.5px solid [^}]* border-radius: 12px 12px 0 0;/)
  // The text of a command in the dark is solid. Prompt and foot let the ground through, so they stay readable on a lighter one.
  const tokens = readFileSync(new URL('./ui/lib/tokens.css', import.meta.url), 'utf8')
  assert.match(tokens, /--ui-command-ink: light-dark\(var\(--ui-shell-ink\), color-mix\(in srgb, var\(--ui-ink\) 72\.7%, var\(--rx-bg\)\)\);/)
  assert.match(tokens, /prefers-contrast: more\) \{\n  \.rx2 \{[^}]*--ui-command-ink: var\(--ui-ink\); --ui-shell-dim: var\(--ui-secondary\);/)
  assert.match(css, /\.ui-shell \{[^}]*color: var\(--ui-command-ink\)/)
  assert.match(css, /\.ui-shell-prompt, \.ui-shell-note, \.ui-shell-foot \{ color: var\(--ui-shell-dim\) \}/)
  // Two lines of steps in a row: margin and paddings together are 16.5, after a closed and after an open one.
  assert.match(css, /\n:is\(\.ui-message-body, \.ui-group-parts\) > \.ui-tools \+ \.ui-tools \{ margin-block-start: 14\.75px \}\n:is\(\.ui-message-body, \.ui-group-parts\) > \.ui-tools:where\(:has\(> \.ui-tools-list:not\(\[hidden\]\)\)\) \+ \.ui-tools \{ margin-block-start: 15\.5px \}/)
  // An open group of steps that ends a message adds nothing under its rows, and beside pictures its bar is a little longer.
  assert.match(css, /\.ui-message-body > \.ui-tools:last-child:has\(> \.ui-tools-list:not\(\[hidden\]\)\) \{ padding-block-end: 0 \}/)
  assert.match(css, /\.ui-tool-parts:has\(> :is\(\.ui-thread-picture, \.ui-thread-image\)\) \{ padding-block-end: 3\.5px \}/)
  // A diff is copied with its signs, and only where the host has a word for it.
  const diff = { kind: 'diff', id: 'd', file: { id: 'f', path: 'notes.txt', added: 1, removed: 1, hunks: [{ oldStart: 1, newStart: 1, lines: [{ kind: 'context', text: 'one' }, { kind: 'removed', text: 'two' }, { kind: 'added', text: 'three' }] }] } }
  chat.addMessage({ id: 'm2', from: 'assistant', parts: [diff] })
  await tick()
  const [copy] = byClass(byClass(chat, 'ui-diff-head')[0], 'ui-thread-copy')
  assert.equal(copy.getAttribute('aria-label'), 'Copy diff')
  press(copy)
  assert.equal(t.log.copies.at(-1), ' one\n-two\n+three')
  const picture = byClass(chat, 'ui-thread-picture')[0]
  assert.deepEqual([picture.localName, picture.getAttribute('aria-label'), picture.firstElementChild.getAttribute('alt')], ['button', 'Cover picture', ''])
  press(picture.firstElementChild)
  assert.deepEqual(images, [{ src: 'asset://cover.png', label: 'Cover picture', message: 'm1', part: 'cover' }])
  chat.dispose()
})

test('thread: the card of the rail has an action of the host, for the pointer and the keyboard', async () => {
  const env = page(), kept = new Set, log = []
  const railAction = { label: 'Keep', glyph: 'bookmark', pressed: id => kept.has(id), onPress: (id, button) => { log.push([id, button.getAttribute('aria-label')]); kept.has(id) ? kept.delete(id) : kept.add(id) } }
  const { chat } = open(env, { labels: words, railAction, messages: [user('m1', 'First question'), reply('a1', 'First answer.'), user('m2', 'Second question'), reply('a2', 'Second answer.')] })
  await tick()
  const marks = () => all(byClass(chat, 'ui-thread-ticks')[0], el => el.localName === 'button'), card = () => byClass(chat, 'ui-thread-peek')[0], button = () => byClass(chat, 'ui-thread-peek-act')[0]
  const tab = (node, shiftKey = false) => press(node, 'keydown', { key: 'Tab', shiftKey }).defaultPrevented
  press(marks()[0], 'pointerover')
  await tick()
  assert.deepEqual([card().getAttribute('aria-hidden'), byClass(card(), 'ui-thread-peek-title')[0].getAttribute('aria-hidden'), button().getAttribute('aria-label'), button().getAttribute('aria-pressed')], [null, 'true', 'Keep', 'false'], 'a card with a button is not hidden, its texts are')
  // The pointer goes over to the card, and out of it.
  press(marks()[0], 'pointerout', { relatedTarget: card() })
  press(card(), 'pointerover')
  await tick()
  assert.ok(card(), 'the card stays under the pointer')
  press(button())
  await tick()
  assert.deepEqual([log, button().getAttribute('aria-pressed')], [[['m1', 'Keep']], 'true'])
  press(card(), 'pointerout', { relatedTarget: chat })
  await tick()
  assert.equal(card(), undefined, 'and closes when it leaves')
  // The keyboard: mark, its button, the next mark, and back.
  marks()[0].focus()
  await tick()
  assert.equal(tab(marks()[0]), true)
  await tick()
  assert.ok(env.document.activeElement === button() && card(), 'Tab goes into the card, which stays')
  press(card(), 'pointerout', { relatedTarget: chat })
  await tick()
  assert.ok(card(), 'a passing pointer does not close it under the focus')
  tab(button(), true)
  assert.ok(env.document.activeElement === marks()[0], 'Shift and Tab go back to the mark')
  tab(marks()[0])
  tab(button())
  await tick()
  assert.ok(env.document.activeElement === marks()[1])
  assert.deepEqual([button().getAttribute('data-id'), button().getAttribute('aria-pressed')], ['m2', 'false'], 'the card is that of the next mark')
  tab(marks()[1])
  assert.ok(!tab(button()), 'after the last one Tab leaves the rail')
  chat.dispose()
  assert.equal(env.count.listeners, 0)
})

test('thread: a tool call that opens something of the host is a button, with a picture for its icon', async () => {
  const env = page(), opened = []
  const items = [{ id: 'c1', label: 'Sample agent finished', glyph: 'chat', picture: 'asset://agent.png', opens: true }, { id: 'c2', label: 'Sent message', glyph: 'chat' }]
  const messages = [{ id: 'm1', from: 'assistant', parts: [{ kind: 'tools', id: 't', label: 'Worked', items }] }]
  const { chat } = open(env, { labels: words, messages, onOpenCall: (call, button) => opened.push([call, button.localName]) })
  await tick()
  press(byClass(chat, 'ui-tools-head')[0])
  await tick()
  const rows = () => byClass(chat, 'ui-tool-row')
  assert.deepEqual(rows().map(row => [row.localName, row.hasAttribute('aria-expanded')]), [['button', false], ['div', false]])
  assert.deepEqual([rows()[0].children[0].localName, rows()[0].children[0].getAttribute('src'), rows()[0].children[0].getAttribute('alt')], ['img', 'asset://agent.png', ''])
  press(rows()[0])
  assert.deepEqual(opened, [[{ id: 'c1', label: 'Sample agent finished', message: 'm1' }, 'button']])
  chat.dispose()
  // Without the callback it is a plain row, as before.
  const plain = open(page(), { labels: words, messages })
  await tick()
  press(byClass(plain.chat, 'ui-tools-head')[0])
  await tick()
  assert.equal(byClass(plain.chat, 'ui-tool-row')[0].localName, 'div')
  plain.chat.dispose()
})

test('thread: near the start the host is asked for older messages, once', async () => {
  const env = page()
  let asked = 0
  const t = open(env, { labels: words, onReachStart: () => asked++, messages: Array.from({ length: 40 }, (_, i) => user('m' + i, 'Sample message ' + i)) }), { chat, list } = t
  const scroll = async top => { chat._top = top; chat.dispatchEvent({ type: 'scroll' }); await tick() }
  env.resize([chat, 600], [list, 4000])
  assert.equal(asked, 0, 'a thread that opens at its end is far from its start')
  await scroll(1200)
  assert.equal(asked, 0)
  await scroll(500)
  await scroll(200)
  assert.equal(asked, 1)
  chat.update({ loadingOlder: true })
  await tick()
  const ring = byClass(chat, 'ui-thread-older')[0]
  assert.deepEqual([ring.getAttribute('role'), ring.textContent], ['status', 'Loading older messages'])
  assert.equal(list.firstElementChild, ring)
  await scroll(100)
  assert.equal(asked, 1, 'not while they load')
  chat.prependMessages([user('old', 'Older')])
  chat.update({ loadingOlder: false })
  await tick()
  assert.equal(byClass(chat, 'ui-thread-older').length, 0)
  await scroll(120)
  assert.equal(asked, 2, 'and again when the user gets to the new start')
  chat.dispose()
  // All fits in less than two views: there is nothing to scroll, so the host is asked at once.
  const short = open(env, { labels: words, onReachStart: () => asked++, messages: [user('s', 'Short')] })
  env.resize([short.chat, 600], [short.list, 100])
  assert.equal(asked, 3)
  short.chat.dispose()
})

test('thread: the rail has a mark for each message of the user, with a preview, and a press goes there', async () => {
  const env = page(), t = open(env, { labels: words, messages: [user('m1', 'First question'), reply('w1', 'Working on it.'), reply('a1', 'First **answer**.'), user('m2', 'Second question'), reply('a2', 'Second answer.')] }), { chat, list } = t
  await tick()
  const marks = () => all(byClass(chat, 'ui-thread-ticks')[0], el => el.localName === 'button')
  assert.deepEqual(marks().map(el => el.getAttribute('aria-label')), ['Go to message 1', 'Go to message 2'])
  env.resize([chat, 600], [list, 2000])
  const eyes = [...env.sights][1]
  assert.deepEqual([...eyes.seen].map(el => el.getAttribute('data-id')), ['m1', 'm2'], 'only the messages of the user are watched')
  eyes.fn([{ target: t.article('m2'), isIntersecting: true }])
  await tick()
  assert.deepEqual(marks().map(el => el.hasAttribute('data-on')), [false, true])
  assert.equal(byClass(chat, 'ui-thread-peek').length, 0)
  marks()[0].focus()
  await tick()
  const peek = byClass(chat, 'ui-thread-peek')[0]
  assert.deepEqual([peek.getAttribute('aria-hidden'), byClass(peek, 'ui-thread-peek-title')[0].textContent, byClass(peek, 'ui-thread-peek-text')[0].textContent], ['true', 'First question', 'First answer.'])
  press(marks()[0], 'pointerout')
  await tick()
  assert.equal(byClass(chat, 'ui-thread-peek').length, 0)
  // m1 stands 900 above the view: it comes to 16 under the start, and the view follows the end no longer.
  assert.equal(chat._top, 2000)
  env.tops.set(t.article('m1'), -900)
  press(marks()[0])
  assert.equal(chat._top, 1400 - 916)
  chat.removeMessage('m2')
  await tick()
  assert.equal(byClass(chat, 'ui-thread-rail').length, 0, 'one message needs no rail')
  chat.dispose()
  assert.equal(env.count.listeners, 0)
  assert.equal(env.sights.size, 0)
})

test('thread: under a bar and over a composer it keeps room for both', async () => {
  const env = page(), bar = env.document.createElement('header'), foot = env.document.createElement('form'), size = (node, height) => env.resize([node, height])
  env.document.body.append(bar)
  const { chat, list, paint } = open(env, { under: true, messages: [user('m1', 'Sample')] }), room = () => [chat.css.get('--ui-thread-start'), chat.css.get('--ui-thread-end')]
  env.document.body.append(foot)
  assert.equal(chat.getAttribute('data-under'), '')
  assert.match(readFileSync(new URL('./ui/lib/thread.css', import.meta.url), 'utf8'), /linear-gradient\(to top, #0000, [^;]*rgb\(0 0 0 \/ 96%\) 47px, #000 55px\)/, 'a trace of the messages shows under the bar')
  bar.getBoundingClientRect = () => ({ height: 46 })
  foot.getBoundingClientRect = () => ({ height: 120 })
  env.resize([chat, 600], [list, 2000])
  assert.deepEqual(room(), ['46px', '120px'])
  assert.ok(!env.watches(bar) && !env.watches(foot), 'they are watched from the next frame on: inside a report it would be an error of the window')
  await paint()
  assert.ok(env.watches(bar) && env.watches(foot))
  // The composer grows while the user writes: the room grows, and the end stays in view.
  chat._top = 1000
  size(foot, 180)
  assert.deepEqual(room(), ['46px', '180px'])
  assert.equal(chat._top, 2000)
  foot.remove()
  chat.addMessage(user('m2', 'Sample'))
  await tick()
  assert.deepEqual(room(), ['46px', '0px'], 'without a composer there is no room for one')
  chat.update({ under: 'composer' })
  await tick()
  assert.deepEqual([chat.getAttribute('data-under'), ...room()], ['composer', '46px', '0px'], 'the bar is measured in both forms')
  chat.dispose()
  assert.equal(env.observers.size, 0)
})

test('thread: a long block shows its first lines until the list has come, and a load that failed is tried again', async () => {
  const env = page(), text = Array.from({ length: 200 }, (_, i) => 'line ' + (i + 1)).join('\n'), errors = []
  let loads = 0, arrive
  const slow = dom({ view: definition.view, make: self => definition.make(self, () => ++loads === 1 ? Promise.reject(new Error('offline')) : new Promise(done => { arrive = () => import('./ui/lib/virtual-list.js').then(module => done(module.virtualList)) })) })
  // The test runner takes every rejection as its own failure: for this part it is told to look away.
  const watchers = process.listeners('unhandledRejection')
  process.removeAllListeners('unhandledRejection')
  process.on('unhandledRejection', error => errors.push(error.message))
  try {
    const chat = slow({ label: 'Conversation', maxOutput: 100, labels, onAction() {}, onOpenLink() {}, messages: [{ id: 'm1', from: 'assistant', parts: [{ kind: 'code', id: 'c', text }] }] })
    env.document.body.append(chat)
    await tick()
    await tick()
    assert.deepEqual([loads, errors], [1, ['offline']], 'the host hears of it')
    assert.equal(byClass(chat, 'ui-code-body')[0].textContent.split('\n').length, 40)
    chat.appendText('m1', 'c', '\nline 201')
    env.frame()
    await tick()
    assert.equal(loads, 2)
    await arrive()
    await tick()
    assert.equal(byClass(chat, 'ui-virtual-list').length, 1)
    assert.equal(byClass(chat, 'ui-virtual-list')[0].firstElementChild.style.height, 201 * 19.5 + 'px')
    chat.dispose()
  } finally {
    process.removeAllListeners('unhandledRejection')
    for (const watcher of watchers) process.on('unhandledRejection', watcher)
  }
})

test('thread: the view follows the end only while the user is there, and older messages do not move it', async () => {
  const env = page(), t = open(env, { messages: Array.from({ length: 40 }, (_, i) => user('m' + i, 'Sample message ' + i)) }), { chat, list } = t
  const end = () => chat.getAttribute('data-away')
  env.resize([chat, 600], [list, 2000])
  assert.equal(chat._top, 2000, 'the thread opens at its end')
  chat._top = 1400
  // A reply streams: the content grows, and the view goes with it.
  chat.addMessage(reply('live', 'Sample', { state: { status: 'pending' } }))
  await tick()
  env.resize([list, 2100])
  assert.equal(chat._top, 2100)
  chat._top = 1500
  chat.dispatchEvent({ type: 'scroll' })
  assert.equal(end(), null)
  // The user scrolls up. From the wheel event on, nothing the thread does moves the view.
  chat.dispatchEvent({ type: 'wheel', deltaY: -40 })
  env.resize([list, 2200])
  assert.equal(chat._top, 1500, 'the view is not pulled down between the wheel and its scroll event')
  chat._top = 1460
  chat.dispatchEvent({ type: 'scroll' })
  await tick()
  assert.equal(end(), '', 'away from the end the button shows')
  const button = byClass(chat, 'ui-thread-end')[0].firstElementChild
  assert.deepEqual([button.tabIndex, button.getAttribute('aria-hidden')], [0, null])
  env.resize([list, 2300])
  assert.equal(chat._top, 1460)
  // Back at the end by scrolling: following starts again.
  chat._top = 1700
  chat.dispatchEvent({ type: 'scroll' })
  await tick()
  assert.equal(end(), null)
  env.resize([list, 2400])
  assert.equal(chat._top, 2400)
  // Away again, and back with the button.
  chat.dispatchEvent({ type: 'keydown', key: 'PageUp', target: chat })
  chat._top = 900
  chat.dispatchEvent({ type: 'scroll' })
  await tick()
  press(button)
  await tick()
  assert.equal(chat._top, 2400)
  assert.equal(end(), null)
  // Older messages arrive while the user reads in the middle. The first message in view stays where it is.
  chat._top = 900
  chat.dispatchEvent({ type: 'scroll' })
  // Of the messages near the view, the first one inside it is the one that stays: m19 is above the view, m21 further down.
  const seen = t.article('m20')
  env.tops.set(t.article('m19'), -140)
  env.tops.set(seen, -40)
  env.tops.set(t.article('m21'), 60)
  env.see(t.article('m19'), seen, t.article('m21'))
  env.frame()
  assert.equal(seen.getAttribute('data-near'), '', 'a message near the view is marked at the start of a frame, so that it is laid out in full')
  chat.prependMessages([user('old1', 'Older message 1'), user('old2', 'Older message 2')])
  env.tops.set(seen, -40 + 310)
  await tick()
  assert.deepEqual(t.articles().slice(0, 3).map(el => el.getAttribute('data-id')), ['old1', 'old2', 'm0'])
  assert.equal(chat._top, 900 + 310, 'the view moved by the height that came in above, before the next frame')
  env.tops.set(seen, -40)
  env.resize([list, 2710])
  assert.equal(chat._top, 1210, 'the size report that follows finds the message in its place')
  // A message above the view gets its real height later: the view moves by the difference.
  env.tops.set(seen, -40 + 30)
  env.resize([list, 2740])
  assert.equal(chat._top, 1240)
  env.tops.set(seen, -40)
  // The reply at the end goes on while the user reads here: nothing above changes, and nothing moves.
  env.resize([list, 2800])
  assert.equal(chat._top, 1240)
  // A wheel that moves nothing, because all fits: the view still follows.
  const short = open(env, { messages: [user('s1', 'Short')] })
  env.resize([short.chat, 600], [short.list, 100])
  short.chat.dispatchEvent({ type: 'wheel', deltaY: -40 })
  await new Promise(done => setTimeout(done, 260))
  env.resize([short.list, 900])
  assert.equal(short.chat._top, 900)
  short.chat.dispose()
  chat.dispose()
  assert.equal(env.count.listeners, 0)
})

test('React: the thread renders on the server and gives the markup of the DOM form', { skip: deps ? false : 'React 19 not found: set UI_DEPS to a node_modules folder with react and react-dom' }, async () => {
  const temp = mkdtempSync(join(tmpdir(), 'remixxx-thread-'))
  try {
    symlinkSync(deps, join(temp, 'node_modules'), 'dir')
    cpSync(new URL('./ui/lib/', import.meta.url), join(temp, 'lib'), { recursive: true })
    const need = createRequire(join(temp, 'package.json')), React = need('react'), { renderToStaticMarkup, renderToString } = need('react-dom/server')
    const shell = await import(pathToFileURL(join(temp, 'lib/react-shell.js')))
    const lines = Array.from({ length: 200 }, (_, i) => 'line ' + (i + 1)).join('\n')
    const messages = [
      user('m1', 'Rename the helper and run the tests.'),
      { id: 'm2', from: 'assistant', label: 'Sample model', hint: '42 tokens per second', actions: [{ id: 'copy', label: 'Copy', glyph: 'copy' }, { id: 'retry', label: 'Try again' }], parts: [
        { kind: 'tools', id: 'tools', label: 'Read 2 files', defaultExpanded: true, items: [
          { id: 't1', label: 'helper.ts', glyph: 'file', meta: '0.2 s' },
          { id: 't2', label: 'Edited', glyph: 'edit', state: { status: 'pending', hint: 'writing' }, parts: [{ kind: 'diff', id: 'd', file: { id: 'f', path: 'src/helper.ts', added: 1, removed: 1, hunks: [{ oldStart: 3, newStart: 3, lines: [{ kind: 'removed', text: 'a' }, { kind: 'added', text: 'b' }] }] } }] },
        ] },
        { kind: 'command', id: 'run', command: 'npm test', output: 'ok 1\nok 2\n' },
        { kind: 'markdown', id: 'text', text: '# Done\n\nRenamed **two** files, see [the helper](src/helper.ts) and [the docs](https://example.com).\n\n- [x] rename\n- [ ] publish\n\n| File | Lines |\n|---|--:|\n| helper.ts | 12 |\n\n```ts\nexport const a = 1\n```' },
        { kind: 'code', id: 'code', text: 'let a = 1', title: 'notes.txt' },
        { kind: 'image', id: 'image', src: 'asset://cover.png', label: 'Cover picture', width: 320, height: 180 },
        { kind: 'content', id: 'card', content: 'A card from the host' },
      ] },
      { id: 'm3', from: 'assistant', state: { status: 'error', message: 'The model stopped answering.' }, parts: [] },
    ]
    const options = { label: 'Conversation', messages, maxOutput: 100, labels, onAction() {}, onOpenLink() {} }
    delete globalThis.document
    const server = renderToStaticMarkup(React.createElement(shell.Thread, options))
    const strict = renderToString(React.createElement(React.StrictMode, null, React.createElement(shell.Thread, { ...options, id: 'chat', className: 'mine' })))
    assert.match(strict, /^<div id="chat" class="ui-thread mine" role="log" aria-live="off" aria-label="Conversation" tabindex="0">/, 'the server needs no document')
    page()
    const local = await import(pathToFileURL(join(temp, 'lib/thread.js')))
    const chat = local.thread(options)
    // React writes the alternative text of a picture before its address, and both forms write the same attributes.
    const plain = text => text.replace(/ (width|height|loading|decoding|alt|src)="[^"]*"/g, '').replace(/ style="[^"]*"/g, '').replace('></img>', '/>')
    assert.equal(plain(server), plain(chat.outerHTML), 'the React form and the DOM form give the same markup')
    assert.equal((server.match(/<img /g) ?? []).length, 1)
    assert.match(server, /<img class="ui-thread-image"[^>]*alt="Cover picture"/)
    // The list for a long block is fetched later: the server writes the first lines.
    const long = renderToStaticMarkup(React.createElement(shell.Thread, { ...options, messages: [{ id: 'm1', from: 'assistant', parts: [{ kind: 'code', id: 'code', text: lines }] }] }))
    assert.match(long, /<div class="ui-code-body" data-big=""><pre><code>line 1\nline 2\n/)
    assert.match(long, /line 40<\/code>/)
    // The parts that come later have the same markup in both forms too.
    const rich = { ...options, labels: words, onOpenImage() {}, onExpandTable() {}, loadingOlder: true, messages: [
      { id: 'n1', from: 'user', separator: { label: 'Monday', detail: '9:41' }, origin: { text: 'Sent by', glyph: 'chat', link: { label: 'a plan', href: 'https://example.com' } }, parts: [{ kind: 'text', id: 'p', text: 'sample word '.repeat(60) }], actions: [{ id: 'more', label: 'More', glyph: 'more', popup: true }, { id: 'pin', label: 'Pin', glyph: 'pin', pressed: true }] },
      { id: 'n2', from: 'assistant', parts: [
        { kind: 'group', id: 'g', label: 'Worked for 12s', defaultExpanded: true, parts: [{ kind: 'command', id: 'c', command: 'make', title: 'Shell', output: 'ok\n' }] },
        { kind: 'markdown', id: 't', text: '| A | B |\n|---|---|\n| ' + 'long text '.repeat(6) + ' | 2 |' }, { kind: 'image', id: 'i', src: 'asset://a.png', label: 'Cover' }, { kind: 'note', id: 'n', text: 'The limit is reached.', glyph: 'gauge' }] },
    ] }
    delete globalThis.document
    const richServer = renderToStaticMarkup(React.createElement(shell.Thread, rich))
    page()
    const richLocal = local.thread(rich)
    assert.equal(plain(richServer), plain(richLocal.outerHTML))
    richLocal.dispose()
    assert.equal(typeof shell.Thread, 'function')
    chat.dispose()
  } finally {
    rmSync(temp, { recursive: true, force: true })
    delete globalThis.document
  }
})

test('the thread entries exist and import only the library', () => {
  const pkg = JSON.parse(readFileSync(new URL('./ui/lib/package.json', import.meta.url), 'utf8'))
  assert.deepEqual(pkg.exports['./thread'], { types: './thread.d.ts', default: './thread.js' })
  assert.deepEqual(pkg.exports['./markdown'], { types: './markdown.d.ts', default: './markdown.js' })
  assert.deepEqual(pkg.exports['./diff-lines'], { types: './diff-lines.d.ts', default: './diff-lines.js' })
  assert.equal(pkg.exports['./thread.css'], './thread.css')
  assert.equal(pkg.exports['./diff-lines.css'], './diff-lines.css')
  const imports = file => [...readFileSync(new URL('./ui/lib/' + file, import.meta.url), 'utf8').matchAll(/from\s+["']([^"']+)["']/g)].map(match => match[1])
  assert.deepEqual(imports('markdown.js'), [], 'the Markdown module stands alone')
  assert.deepEqual(imports('diff-lines.js'), ['./colour-lines.js'])
  assert.deepEqual(imports('thread.js').sort(), ['./colour-lines.js', './core.js', './icons.js', './markdown.js', './source.js', './spinner.js'])
  assert.deepEqual(imports('thread-more.js').sort(), ['./core.js', './diff-lines.js', './markdown.js', './source.js'])
  // What only some conversations need is not in the first load.
  assert.deepEqual([...readFileSync(new URL('./ui/lib/thread.js', import.meta.url), 'utf8').matchAll(/import\('([^']+)'\)/g)].map(match => match[1]).sort(), ['./thread-more.js', './virtual-list.js'])
  // No drawing of its own: every icon goes through iconPath and iconAttrs, in one function.
  const source = readFileSync(new URL('./ui/lib/thread.js', import.meta.url), 'utf8')
  assert.equal((source.match(/h\('svg'/g) ?? []).length, 1)
  for (const text of [source, readFileSync(new URL('./ui/lib/thread-more.js', import.meta.url), 'utf8')]) assert.doesNotMatch(text, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/)
  assert.doesNotMatch(readFileSync(new URL('./ui/lib/markdown.js', import.meta.url), 'utf8'), /innerHTML|insertAdjacentHTML|outerHTML|document\./)
})

test('thread: the buttons over a picture rest unseen, and show for the pointer, the focus, an open menu, touch and forced colours', async t => {
  const css = readFileSync(new URL('./ui/lib/thread.css', import.meta.url), 'utf8')
  const [, when, rule] = css.match(/@media ([^{\n]+) \{\n  ([^{\n]*\.ui-thread-tools[^{\n]*) \{ opacity: 0 \}\n\}/)
  assert.equal(when, '(hover: hover) and (not (forced-colors: active))')
  assert.equal(css.match(/\.ui-thread-tools[^{}]*\{[^}]*(display: none|visibility)/), null, 'the keyboard and a screen reader reach them always')
  assert.match(css, /prefers-reduced-motion: reduce\) \{\n[^}]*\.ui-thread-tools[^}]*\{ transition: none \}/)
  assert.match(css, /@media \(hover: none\), \(forced-colors: active\) \{ \.ui-table-tools \{ opacity: 1 \} \}/)
  const deps = process.env.UI_DEPS
  if (!deps) return t.diagnostic('jsdom not found: set UI_DEPS')
  const { JSDOM } = createRequire(deps + '/jsdom/package.json')('jsdom')
  const doc = new JSDOM('<div class="ui-thread-figure"><button id="picture"></button><div class="ui-thread-tools"><span class="r-menu-root"><button id="menu"></button></span><button id="wide"></button></div></div>').window.document
  const unseen = () => doc.querySelector('.ui-thread-tools').matches(rule), at = id => doc.getElementById(id)
  assert.equal(unseen(), true)
  at('menu').setAttribute('aria-expanded', 'false'); assert.equal(unseen(), true)
  at('menu').setAttribute('aria-expanded', 'true'); assert.equal(unseen(), false, 'its menu is open')
  at('menu').setAttribute('aria-expanded', 'false')
  for (const id of ['picture', 'wide']) { at(id).focus(); assert.equal(unseen(), false, id); at(id).blur() }
  assert.equal(unseen(), true)
})

test('thread: code in a chat stands in the steps of its text of 14, a picture with buttons has 3 above and 6 below', () => {
  const css = readFileSync(new URL('./ui/lib/thread.css', import.meta.url), 'utf8'), size = at => +css.match(at)[1]
  const code = [size(/\.ui-md > \* \+ \.ui-code \{ margin-block-start: ([\d.]+)px/), size(/\[data-look=chat\] \.ui-code-body > pre \{ padding: 0 20px ([\d.]+)px/), size(/\.ui-md > \.ui-code \+ \* \{ margin-block-start: ([\d.]+)px/)]
  const figure = [size(/\.ui-md \+ \.ui-thread-figure \{ margin-block-start: ([\d.]+)px/), size(/> \.ui-thread-figure \+ \* \{ margin-block-start: ([\d.]+)px/)]
  assert.deepEqual(code.map(px => px / 14), [1.25, .875, 1.25])
  // Six lines of code from the text before to the text after, and a picture of 577: the text lay exactly on the measured one with 586 between, half a point or more did not.
  assert.deepEqual([code[0] + 2 + 48 + 6 * 20 + code[1] + code[2], figure[0], figure[1], figure[0] + 577 + figure[1]], [217.25, 3, 6, 586])
})

test('thread: the host hears when following the end stops and starts, once each, with who caused it', async () => {
  const env = page(), said = []
  const t = open(env, { onFollowChange: change => said.push(change.following + ':' + change.source), messages: Array.from({ length: 40 }, (_, i) => user('m' + i, 'Sample message ' + i)) }), { chat, list } = t
  env.resize([chat, 600], [list, 2000])
  assert.deepEqual(said, [], 'opening at the end is no change')
  chat._top = 900
  chat.dispatchEvent({ type: 'scroll' })
  chat._top = 800
  chat.dispatchEvent({ type: 'scroll' })
  await tick()
  assert.deepEqual(said, ['false:user'], 'once, however far the user scrolls')
  chat._top = 1400
  chat.dispatchEvent({ type: 'scroll' })
  await tick()
  assert.deepEqual(said, ['false:user', 'true:user'])
  chat._top = 700
  chat.dispatchEvent({ type: 'scroll' })
  await tick()
  press(byClass(chat, 'ui-thread-end')[0].firstElementChild)
  await tick()
  assert.deepEqual(said.slice(2), ['false:user', 'true:user'], 'the button to the end is the user')
  chat._top = 700
  chat.dispatchEvent({ type: 'scroll' })
  await tick()
  chat.scrollToEnd()
  chat.scrollToEnd()
  assert.deepEqual(said.slice(4), ['false:user', 'true:program'], 'the handle is the program, and a second call changes nothing')
  chat.dispose()
})

test('thread: a message that is being written and has no part yet shows the one loading sign, unless the host shows its own', async () => {
  const env = page(), t = open(env, { messages: [user('m1', 'Hello')] }), { chat } = t
  chat.addMessage({ id: 'm2', from: 'assistant', parts: [], state: { status: 'pending' } })
  await tick()
  const wait = () => byClass(t.article('m2'), 'ui-message-wait')
  assert.equal(wait().length, 1)
  assert.deepEqual([wait()[0].getAttribute('aria-hidden'), wait()[0].getAttribute('class')], ['true', 'ui-thread-spin ui-message-wait'], 'the ring of the thread, not read twice')
  chat.setPart('m2', { kind: 'markdown', id: 'text', text: 'First words' })
  await t.paint()
  assert.equal(wait().length, 0, 'the first part takes its place')
  assert.match(t.article('m2').textContent, /First words/)
  chat.addMessage({ id: 'm3', from: 'assistant', parts: [], state: { status: 'done' } })
  await tick()
  assert.equal(byClass(t.article('m3'), 'ui-message-wait').length, 0, 'only while it is being written')
  chat.dispose()
  const none = open(env, { pendingMark: 'none', messages: [{ id: 'a', from: 'assistant', parts: [], state: { status: 'pending' } }] })
  await tick()
  assert.equal(byClass(none.chat, 'ui-message-wait').length, 0)
  none.chat.dispose()
})
