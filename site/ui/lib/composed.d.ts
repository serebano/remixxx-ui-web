/** True for a key or an input that belongs to a composition, such as the Enter that ends it. Takes a DOM or a React event. */
export function composing(event: { isComposing?: boolean, keyCode?: number, nativeEvent?: { isComposing?: boolean } }): boolean

export interface Composed<E> {
  /** True from the start of a composition to its end. */
  readonly during: boolean
  onCompositionStart(): void
  onInput(event: E): void
  onCompositionEnd(event: E): void
  /** The field lost the focus without an end of the composition: the next text is an ordinary one. */
  onBlur(): void
  /** The host replaced or cleared the text during a composition: the late end of that composition reports nothing. */
  drop(): void
}

/**
 * The handlers of a field that reports what is typed, for a text that is composed (Chinese, Japanese, Korean, a letter with
 * its accent): nothing is reported during a composition, and its end is reported once, whichever event the browser sends
 * last. Search, the field of a menu, searchPicker and combobox use it. Keep one for each field.
 */
export function composed<E extends { currentTarget?: unknown, target?: unknown }>(report: (event: E) => void): Composed<E>
