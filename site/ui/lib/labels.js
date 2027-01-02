// The built-in words of the library and the language of its dates and numbers. See labels.d.ts.
const english = {
  close: 'Close',
  cancel: 'Cancel',
  working: 'Working…',
  failed: 'That didn’t work.',
  typePhrase: phrase => 'Type “' + phrase + '” to confirm.',
  dismiss: 'Dismiss',
  notifications: 'Notifications',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  pageOf: (page, total) => 'Page ' + page + ' of ' + total,
  page: page => 'Page ' + page,
  stop: 'Stop',
  stopping: 'Stopping…',
  progressOf: (done, total, unit) => done + ' of ' + total + (unit ? ' ' + unit : ''),
  progressSoFar: (done, unit) => done + (unit ? ' ' + unit : ''),
  timeUnknown: 'working out the time left',
  timeLeft: duration => 'about ' + duration + ' left',
  live: 'Live',
  paused: 'Paused',
  pause: 'Pause',
  resume: 'Continue',
  newLines: count => count.toLocaleString(locale()) + (count === 1 ? ' new line' : ' new lines'),
  logError: 'Error',
  logWarning: 'Warning',
  logNotice: 'Notice',
  logFault: 'Fault',
  logErrors: count => count.toLocaleString(locale()) + (count === 1 ? ' error' : ' errors'),
  logTimes: count => count.toLocaleString(locale()) + ' times',
  logLines: count => 'Log · ' + count.toLocaleString(locale()) + (count === 1 ? ' line' : ' lines'),
  copyLog: 'Copy log',
  copyText: 'Copy',
  copied: 'Copied',
  searchLog: 'Search the log',
  shownAt: (text, percent) => (text ? text + ', shown at ' : 'Shown at ') + percent + '%',
  chipRemove: name => 'Remove ' + name,
  chipRemoved: name => name + ' removed',
  back: 'Back',
  breadcrumb: 'Breadcrumb',
  pathSteps: 'More of the path',
  previousColumns: 'Previous columns',
  nextColumns: 'Next columns',
  pickerResults: 'Results',
  pickerNone: text => 'No match for “' + text + '”',
  pickerFound: count => count.toLocaleString(locale()) + (count === 1 ? ' result' : ' results'),
  pickerMore: count => count.toLocaleString(locale()) + ' more. Type more to narrow the list.',
  pickerCommands: 'Actions',
  loading: 'Loading…',
  chooseDates: 'Choose dates',
  apply: 'Apply',
  datePresets: 'Presets',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  dayCount: count => count.toLocaleString(locale()) + (count === 1 ? ' day' : ' days'),
  chooseFirstDay: 'Choose the first day.',
  chooseLastDay: 'Choose the last day.',
  firstDay: 'first day',
  lastDay: 'last day',
  firstDayField: 'First day',
  lastDayField: 'Last day',
  dateInvalid: example => 'This is not a day. Type it like ' + example + '.',
  lastBeforeFirst: 'Not available: the last day is before the first.',
  beforeFirstDate: date => 'Not available: the first day that can be chosen is ' + date + '.',
  afterLastDate: date => 'Not available: the last day that can be chosen is ' + date + '.',
  periodTooLong: count => 'Not available: a period can have ' + count.toLocaleString(locale()) + ' days at most.',
  timeInvalid: example => 'This time cannot be used. Type it like ' + example + '.',
  rowActions: 'Actions',
  rowDetails: name => 'Details of ' + name,
  selectRow: name => 'Select ' + name,
  selectAll: 'Select all rows',
  selectEvery: count => 'Select all ' + count.toLocaleString(locale()),
  selectedRows: count => count.toLocaleString(locale()) + ' selected',
  clearSelection: 'Clear',
  sortedBy: (name, order) => name + ', ' + order,
  moreRows: count => count.toLocaleString(locale()) + ' more. Search to find them.',
  fileKind: 'This kind of file is not taken here.',
  fileSize: 'The file is too large.',
  fileCount: 'Only one file is taken here.',
  stepStates: Object.freeze({ done: 'Done', ok: 'OK', running: 'In progress', waiting: 'Waiting', failed: 'Failed', missing: 'Missing', skipped: 'Not run', stopped: 'Stopped', planned: 'Planned' }),
}
// `early`: words that were set for a part that is not loaded yet.
let words = Object.freeze({ ...english }), early = {}, tag

/** The words of one part, which that part brings along, so that no other entry carries them. */
export function addLabels(more) {
  Object.assign(english, more)
  words = Object.freeze({ ...words, ...more })
  const set = early
  early = {}
  setLabels(set)
}

export function setLabels(next) {
  const all = { ...words }
  for (const key in next) key in english ? all[key] = next[key] ?? english[key] : early[key] = next[key]
  words = Object.freeze(all)
}
export const labels = () => words
/** The words for one component: its own `labels` option wins. */
export const labelsFor = own => own ? { ...words, ...own } : words

/** Text as it is compared in a search: without accents, in small letters. */
export const searchable = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase()

export function setLocale(locale) { tag = locale || undefined }
export function locale() {
  return tag || (typeof document !== 'undefined' && document.documentElement?.lang) || new Intl.DateTimeFormat().resolvedOptions().locale
}
