import type { Changes } from './shell-types.js'

/**
 * The built-in words of the library, and the language of its dates and numbers. One setting, kept in
 * this module, for the DOM factories and the React components alike. A component reads it when it is
 * created and on every update or render, so call setLabels and setLocale before the first component
 * is made, and render again after a change of language.
 *
 * Each key is listed with the English that is built in today. A component that uses a word also takes
 * it in its own `labels` option, which wins. A server that renders several languages in one process
 * uses that option, because this setting is shared by all requests.
 * Other modules (prompt, search, tables) add their words here when they move over. Until
 * then they keep their fixed English.
 */
export interface Labels {
  /** Canvas view controls. @default 'Full screen' */
  fullScreen: string
  /** @default 'Exit full screen' */
  exitFullScreen: string
  /** Close button of a dialog. @default 'Close' */
  close: string
  /** The button that leaves a confirmation. @default 'Cancel' */
  cancel: string
  /** Spoken while the action of a confirmation runs. @default 'Working…' */
  working: string
  /** Shown when an action failed and gave no message. @default 'That didn’t work.' */
  failed: string
  /** Above the field for a typed phrase. @default phrase => 'Type “' + phrase + '” to confirm.' */
  typePhrase(phrase: string): string
  /** Close button of a toast. @default 'Dismiss' */
  dismiss: string
  /** Name of the region that holds the toasts. @default 'Notifications' */
  notifications: string
  /** The arrows beside page numbers. @default 'Previous page' */
  previousPage: string
  /** @default 'Next page' */
  nextPage: string
  /** A page number for a screen reader, and the text between the arrows of the compact form. @default (page, total) => 'Page 3 of 20' */
  pageOf(page: number, total: number): string
  /** The page in words where the number of pages is not known. */
  page(page: number): string
  /** The button that stops a running job. @default 'Stop' */
  stop: string
  /** The same button while the job is being stopped. @default 'Stopping…' */
  stopping: string
  /** Amounts of a progress, already formatted: ('58', '99', 'MB'). @default (done, total, unit) => '58 of 99 MB' */
  progressOf(done: string, total: string, unit: string): string
  /** The amounts while the total is not known: '212 pages'. */
  progressSoFar(done: string, unit: string): string
  /** Stands where the time left will be, once the host says that it is not known yet. */
  timeUnknown: string
  /** Time left of a progress, from a formatted duration: '40 seconds'. @default duration => 'about 40 seconds left' */
  timeLeft(duration: string): string
  /** The foot of a log list that follows. @default 'Live' */
  live: string
  /** The same while it does not follow. @default 'Paused' */
  paused: string
  /** @default 'Pause' */
  pause: string
  /** Follow again. @default 'Continue' */
  resume: string
  /** The button over a log list that stopped following. @default count => '214 new lines' */
  newLines(count: number): string
  /** The levels of a line, in the name of its row. @default 'Error' */
  logError: string
  /** @default 'Warning' */
  logWarning: string
  logNotice: string
  logFault: string
  /** The title of the errors in front of a log list. @default count => '2 errors' */
  logErrors(count: number): string
  /** How often an error of that block came. @default count => '14 times' */
  logTimes(count: number): string
  /** The closed line of a log, from its number of lines. @default count => 'Log · 42 lines' */
  logLines(count: number): string
  /** The button that copies what a command returned. @default 'Copy' */
  copyText: string
  /** @default 'Copy log' */
  copyLog: string
  /** Said, and shown on the button for a moment, after a copy. @default 'Copied' */
  copied: string
  /** Name and placeholder of the search field of a log. @default 'Search the log' */
  searchLog: string
  /** The caption of a preview whose page is drawn smaller. @default (text, percent) => 'Desktop · 1280 px wide, shown at 39%' */
  shownAt(text: string | undefined, percent: number): string
  /** The cross of a chip in the message field. @default name => 'Remove Note 1' */
  chipRemove(name: string): string
  /** Said after a chip left the message field by its cross or by Backspace. @default name => 'Note 1 removed' */
  chipRemoved(name: string): string
  /** The button that leaves a page opened from another one. @default 'Back' */
  back: string
  /** Name of the way to such a page. @default 'Breadcrumb' */
  breadcrumb: string
  /** The button for the steps that have no room in a path of a narrow bar. @default 'More of the path' */
  pathSteps: string
  /** The arrows over a settings table that is wider than its frame. */
  previousColumns: string
  nextColumns: string
  /** Caption over the rows a search picker found. @default 'Results' */
  pickerResults: string
  /** Shown and said when a search picker found nothing for the typed text. @default text => 'No match for “text”' */
  pickerNone(text: string): string
  /** Said after typing in a search picker. @default count => '12 results' */
  pickerFound(count: number): string
  /** Under the rows of a search picker, when more were found than it draws. @default count => '1,234 more. Type more to narrow the list.' */
  pickerMore(count: number): string
  /** Name of the group of commands under the rows of a search picker. @default 'Actions' */
  pickerCommands: string
  /** Said while the rows of a column list load. @default 'Loading…' */
  loading: string
  /** Spoken name of the column with the buttons of the rows. @default 'Actions' */
  rowActions: string
  /** The button that folds a row open, where the name of the row does something else. @default name => 'Details of ' + name */
  rowDetails(name: string): string
  /** The box that chooses a row. @default name => 'Select ' + name */
  selectRow(name: string): string
  /** The box over a column list that chooses all rows. @default 'Select all rows' */
  selectAll: string
  /** The button that chooses more than the rows that are shown. @default count => 'Select all 589' */
  selectEvery(count: number): string
  /** How many rows are chosen. @default count => '3 selected' */
  selectedRows(count: number): string
  /** The button that chooses none. @default 'Clear' */
  clearSelection: string
  /** The button of a date range with no period yet. @default 'Choose dates' */
  chooseDates: string
  /** The button that takes the chosen period. @default 'Apply' */
  apply: string
  /** Name of the group of preset periods. @default 'Presets' */
  datePresets: string
  /** @default 'Previous month' */
  previousMonth: string
  /** @default 'Next month' */
  nextMonth: string
  /** The length of a period. @default count => count + ' days' */
  dayCount(count: number): string
  /** @default 'Choose the first day.' */
  chooseFirstDay: string
  /** @default 'Choose the last day.' */
  chooseLastDay: string
  /** Read after the name of the first day of the period. @default 'first day' */
  /** The names of the two fields of a date range. */
  firstDayField: string
  lastDayField: string
  /** A date range: what was typed is no day; `example` is today in the figures of the language. */
  dateInvalid(example: string): string
  lastBeforeFirst: string
  firstDay: string
  /** @default 'last day' */
  lastDay: string
  /** Why a day before `min` cannot be chosen. `date` is that first day, written out. */
  beforeFirstDate(date: string): string
  /** Why a day after `max` cannot be chosen. */
  afterLastDate(date: string): string
  /** Why a day cannot end a period that would be longer than `maxDays`. */
  periodTooLong(count: number): string
  /** Read when a typed text is no time, or a time outside `min` and `max`. `example` is a time in the form of the language. */
  timeInvalid(example: string): string
  /** Name of the button of the column an item list is sorted by. @default (name, order) => 'Name, ascending' */
  sortedBy(name: string, order: 'ascending' | 'descending'): string
  /** Under the items of a menu with a search field that holds more than it draws. */
  moreRows(count: number): string
  /**
   * The state word of a step. @default { done: 'Done', ok: 'OK', running: 'In progress', waiting: 'Waiting',
   * failed: 'Failed', missing: 'Missing', skipped: 'Not run', stopped: 'Stopped', planned: 'Planned' }
   */
  stepStates: Readonly<Record<'done' | 'ok' | 'running' | 'waiting' | 'failed' | 'missing' | 'skipped' | 'stopped', string> & { planned?: string }>
  /** Said by a file drop for a file of a kind it does not take. @default 'This kind of file is not taken here.' */
  fileKind: string
  /** Said for a file over the largest size. @default 'The file is too large.' */
  fileSize: string
  /** Said when several files are given where one is taken. @default 'Only one file is taken here.' */
  fileCount: string
  /** Name of the region of a review desk. @default 'Review' */
  review: string
  /** Name of its filters. @default 'Review queue' */
  reviewFilter: string
  /** Name of the two buttons that change its layout, and of each. @default 'Review layout', 'Show as list', 'Show as cards' */
  reviewLayout: string
  reviewAsList: string
  reviewAsCards: string
  /** The button that reads the queue again. @default 'Refresh' */
  reviewRefresh: string
  /** Name of the list of items. @default 'Items to review' */
  reviewItems: string
  /** How many items are marked. @default count => '3 marked' */
  reviewMarked(count: number): string
  /** A button that acts on the marked items: what it does, and for how many. @default (label, count) => 'Reject · 3 marked' */
  reviewForMarked(label: string, count: number): string
  /** Beside the locked buttons of an item that was decided and is still in the list. @default 'Already decided. The queue has not answered yet.' */
  reviewTaken: string
  /**
   * On an item whose decision the queue did not answer in time. It can be decided again, and the first decision may have arrived.
   * @default decision => 'The queue has not answered. “Approve” may have arrived all the same. Check that before you decide again.'
   */
  reviewLate(decision: string): string
  /** The button that sends the same decision a second time after that. @default decision => 'Approve again' */
  reviewAgain(decision: string): string
  /** A button for marked items whose decisions have different names. @default labels => 'Approve and publish' */
  reviewBoth(labels: readonly string[]): string
  /** The same where all have one name and only some are published by it. @default decision => 'Approve and publish' */
  reviewPublishToo(decision: string): string
  /** Marked items of one kind: the badge for one, the label of the filter for several. @default (count, one, many) => '2 posts' */
  reviewCounted(count: number, one: string, many: string): string
  /** The kinds together. @default parts => '1 low score, 1 render, 1 post.' */
  reviewSum(parts: readonly string[]): string
  /** What a press publishes among other marked items. Without `name` they are of several kinds. @default (decision, count, name) => 'Approve publishes the render at once.' */
  reviewPublishes(decision: string, count: number, name?: string): string
  /** Read with the resting buttons of a marked card. @default 'Marked. The bar at the lower edge decides about all marked ones.' */
  reviewInBar: string
  /** The item that stops a decision of several marked ones, as a link that shows it. @default name => '“Spring menu”' */
  reviewNamed(name: string): string
  /** After `reviewNamed`, for an item that does not have the decision at all. @default decision => ' has no “Approve”.' */
  reviewWithout(decision: string): string
  /** How many other marked items stop it too. @default count => '2 more' */
  reviewMore(count: number): string
  /** Name of the box of an item. @default name => 'Mark Spring menu' */
  reviewMark(name: string): string
  /** The box that marks every item of the filter. With some of them marked it is mixed, and a press marks all. @default 'Select all' */
  reviewSelectAll: string
  /** Why an item waits. @default text => 'Why it is here: ' + text */
  reviewWhy(text: string): string
  /** The line that opens the checks of an item, with how many of those that ran passed. @default (2, 3) => 'Gate results · 2 of 3 passed', and 'Gate results · Not checked' when none ran */
  reviewChecks(passed: number, ran: number): string
  /** The state word of a check. @default { passed: 'Passed', failed: 'Failed', skipped: 'Skipped' } */
  reviewCheckStates: Readonly<Record<'passed' | 'failed' | 'skipped', string>>
  /** After the two arrow keys, beside the buttons of the current item. @default 'move' */
  reviewMove: string
  /** Before the keys of the decisions, over the cards. @default 'Choose a card, then press' */
  reviewKeys: string
  /** The button that takes the last decision back. @default 'Undo' */
  reviewUndo: string
  /** On an item whose decision failed and gave no message. @default 'Decision was not confirmed.' */
  reviewFailed: string
  /** The toast when Undo failed and gave no message. @default 'Undo was not confirmed.' */
  reviewUndoFailed: string
  /** Over a text that was being written when its item left. @default name => name + ' is no longer in the queue.' */
  reviewGone: (name: string) => string
  /** The same for an item that has another revision. @default name => name + ' was changed.' */
  reviewChanged: (name: string) => string
  /** After either of them, and after the sentence of `gone`. @default 'Your text is kept here.' */
  reviewKept: string
  /** Alone, while there is nothing to say about the item: it is there as it was, or the list is empty or loading. @default name => 'Your text for ' + name + ' is kept here.' */
  reviewKeptFor: (name: string) => string
  /** In the place of a picture that did not load. @default 'Preview unavailable.' */
  reviewPictureFailed: string
}

/** Replaces the given words. undefined restores the English default of that key. */
export function setLabels(next: Changes<Labels>): void
/** The words in use now. Canvas and review words load with their components and can be set beforehand. */
export function labels(): Readonly<Labels>

/**
 * The language for dates, numbers, plural forms and comparing text, as a BCP 47 tag such as 'de-CH'.
 * undefined restores the default: the `lang` of the document element, read at each use, and the
 * language of the runtime where that is empty or there is no document. Nothing in the library names
 * a locale itself.
 */
export function setLocale(locale: string | undefined): void
/** Text as the library compares it in a search: without accents, in small letters. */
export function searchable(text: string): string
/** The tag in use now, for Intl formatters and toLocaleString. */
export function locale(): string
