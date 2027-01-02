// A field that searches reports nothing while a text is composed, and its end once: node --test site/ui-composed.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { composed, composing } from './ui/lib/composed.js'

const source = name => readFileSync(new URL('./ui/lib/' + name, import.meta.url), 'utf8')
const field = () => {
  const seen = [], input = { value: '' }, typing = composed(event => seen.push(event.target.value))
  const send = (kind, value, more) => { input.value = value; typing[kind]({ target: input, ...more }) }
  return { seen, send, typing }
}

test('plain typing is reported letter by letter', () => {
  const { seen, send } = field()
  send('onInput', 'a'); send('onInput', 'ab'); send('onInput', 'a')
  assert.deepEqual(seen, ['a', 'ab', 'a'])
})

test('a composition reports nothing on its way and once at its end, in the order of each browser', () => {
  // Chrome: every input of the composition says so, and the end comes last.
  let { seen, send, typing } = field()
  typing.onCompositionStart()
  assert.equal(typing.during, true)
  send('onInput', 'n', { isComposing: true }); send('onInput', 'ni', { isComposing: true }); send('onInput', '你', { isComposing: true })
  assert.deepEqual(seen, [])
  send('onCompositionEnd', '你')
  assert.deepEqual([seen, typing.during], [['你'], false])
  send('onInput', '你a')
  assert.deepEqual(seen, ['你', '你a'], 'what is typed after it is reported')
  // WebKit and Firefox: the end comes first, then one more input with the same text.
  ;({ seen, send, typing } = field())
  typing.onCompositionStart()
  send('onInput', 'に', {}); send('onInput', 'にほ', {})
  assert.deepEqual(seen, [], 'an input without the mark is held too, between the start and the end')
  send('onCompositionEnd', '日本'); send('onInput', '日本')
  assert.deepEqual(seen, ['日本'], 'once')
  send('onInput', '日本語')
  assert.deepEqual(seen, ['日本', '日本語'])
  // An accent: the dead key, then the letter.
  ;({ seen, send, typing } = field())
  typing.onCompositionStart()
  send('onInput', '´', { isComposing: true })
  send('onCompositionEnd', 'é')
  assert.deepEqual(seen, ['é'])
  // A React event carries the mark on its native event.
  ;({ seen, send } = field())
  send('onInput', 'x', { nativeEvent: { isComposing: true } })
  assert.deepEqual(seen, [])
})

test('a blur without an end, and a text the host replaced, do not leave the field stuck', () => {
  // The focus is lost and no end comes: the next ordinary text is reported.
  let { seen, send, typing } = field()
  typing.onCompositionStart()
  send('onInput', 'n', { isComposing: true })
  typing.onBlur()
  assert.equal(typing.during, false)
  send('onInput', 'next')
  assert.deepEqual(seen, ['next'])
  // The host replaces the text during a composition: the late end of that composition reports nothing.
  ;({ seen, send, typing } = field())
  typing.onCompositionStart()
  send('onInput', 'dra', { isComposing: true })
  typing.drop()
  assert.equal(typing.during, false)
  send('onCompositionEnd', 'replacement')
  assert.deepEqual(seen, [])
  send('onInput', 'replacement!')
  assert.deepEqual(seen, ['replacement!'], 'and the text after it is reported')
  // A drop outside a composition changes nothing.
  ;({ seen, send, typing } = field())
  typing.drop()
  typing.onCompositionStart()
  send('onCompositionEnd', '語')
  assert.deepEqual(seen, ['語'])
})

test('the Enter that ends a composition is not a submission', () => {
  assert.equal(composing({ key: 'Enter', isComposing: true }), true)
  assert.equal(composing({ key: 'Enter', keyCode: 229 }), true)
  assert.equal(composing({ key: 'Enter', nativeEvent: { isComposing: true } }), true)
  assert.equal(composing({ key: 'Enter', keyCode: 13, isComposing: false }), false)
})

test('every field that searches uses it', () => {
  assert.match(source('react.js'), /onInput: typing\.onInput, onCompositionStart: typing\.onCompositionStart, onCompositionEnd: typing\.onCompositionEnd/, 'Search of the React entry')
  assert.match(source('react.js'), /if \(composing\(event\) \|\| event\.defaultPrevented\)\s+return;/, 'its Enter and Escape')
  assert.match(source('react.js'), /if \(held\?\.during && !replaced\)\s+return;\s+if \(held\?\.during\)\s+held\.drop\(\);/, 'the same value is not written into a text that is being composed, and a value the host changed wins over it')
  assert.match(source('react.js'), /typing\.drop\(\);\s+if \(input\.current\)\s+input\.current\.value = "";/, 'Clear empties the field at once, also during a composition')
  assert.match(source('react.js'), /onBlur: typing\.onBlur/)
  assert.match(source('index.js'), /const typing = search \? composed\(\(\) => onInput\?\.\(input\.value\)\) : null/, 'the plain search field')
  assert.match(source('menu.js'), /onChange: e\.typed, onCompositionStart: e\.typedStart, onCompositionEnd: e\.typedEnd/, 'the field of a menu')
  assert.match(source('menu.js'), /if \(event\.defaultPrevented \|\| \(event\.nativeEvent \|\| event\)\.isComposing/, 'the keys of a menu')
  assert.match(source('search-picker.js'), /onChange: e\.type, onCompositionStart: e\.typeStart, onCompositionEnd: e\.typeEnd/, 'searchPicker')
  assert.match(source('search-picker.js'), /if \(event\.isComposing \|\| event\.nativeEvent\?\.isComposing/, 'its keys')
  assert.match(source('inputs.js'), /const typing = composed\(\(\) => show\(input\.value\)\)/, 'combobox')
  assert.match(source('inputs.js'), /input\.onkeydown = event => \{\n    if \(event\.isComposing\) return/, 'its keys')
})
