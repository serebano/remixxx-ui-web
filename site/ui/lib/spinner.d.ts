import type { Control, RootOptions } from './shell-types.js'

export interface SpinnerOptions extends RootOptions {
  /** What is going on: 'Checking'. The accessible name, read as a status when the spinner appears. Not needed with `decorative`. */
  label?: string
  /**
   * Beside words that already say what goes on: hidden from assistive technology, with no role and no name, so nothing is
   * announced twice. @default false
   */
  decorative?: boolean
  /**
   * 'status' is announced when it appears. 'img' is named by the label and not announced. 'none' gives no role: the label
   * is plain words for a live region around it. @default 'status'
   */
  role?: 'status' | 'img' | 'none'
  /** Shows the label beside the mark. @default false */
  showLabel?: boolean
  /** Edge of the mark in CSS pixels. @default 16, and 32 with `area` */
  size?: number
  /** The one loading sign of a page or an area: the mark stands in the middle of the space it is given. @default false */
  area?: boolean
  /** `done` gathers the rays into the one x with its dot, for a spinner that stays when the work ends. @default 'working' */
  state?: 'working' | 'done'
}

/**
 * The busy mark alone: Mark at work, twelve thin rays with a light that walks around them, with an accessible
 * name and, unless asked for, no visible text. Every part of the library that waits draws this same mark.
 * Without script it is the still x.
 */
export function spinner(options: SpinnerOptions): Control<SpinnerOptions>
