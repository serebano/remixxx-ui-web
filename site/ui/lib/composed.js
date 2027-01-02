// A text that is being composed (Chinese, Japanese, Korean, a letter with its accent) is not a text yet: a field that
// searches reports nothing until the composition ends, and then once.

/** True for a key or an input that belongs to a composition, such as the Enter that ends it. */
export const composing = event => (event.nativeEvent ?? event).isComposing === true || event.keyCode === 229

/**
 * The handlers of a field that reports what is typed. `report` gets the event of an input outside a composition, and the
 * event that ends a composition; never both for the same text, whichever of the two the browser sends last.
 */
export function composed(report) {
  let sent, during = false
  const text = event => (event.currentTarget ?? event.target).value
  return {
    /** True from the start of a composition to its end. */
    get during() { return during },
    onCompositionStart() { during = true },
    onInput(event) {
      if (during || (event.nativeEvent ?? event).isComposing === true) return
      const now = text(event)
      // The input some browsers send right after the end of a composition, with the text that was just reported.
      if (sent === now) { sent = undefined; return }
      sent = undefined
      report(event)
    },
    onCompositionEnd(event) {
      during = false
      sent = text(event)
      report(event)
    },
  }
}
