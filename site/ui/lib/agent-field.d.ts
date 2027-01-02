import type { Control, IconName, RootOptions } from './shell-types.js'

/** English defaults. Numbered slots may be reordered. */
export interface AgentFieldLabels {
  /** Source: {0} */
  sourceValue?: string
  /** {0}. Show usage */
  showUsage?: string
  /** resets {0} */
  resets?: string
  /** Plan {0} */
  planValue?: string
  /** {0} tokens/s */
  tokensPerSecond?: string
  /** {0} GB */
  memoryValue?: string
  /** {0} waiting */
  waiting?: string
  /** {0} this chat */
  thisChat?: string
  /** Model: {0} */
  modelValue?: string
  /** Effort: {0} */
  effortValue?: string
  /** Permissions: {0} */
  permissionsValue?: string
  /** Remove {0} */
  remove?: string
  /** not read by {0} */
  notReadBy?: string
  /** Message {0} */
  messageValue?: string
  /** {0} of {1} busy */
  busyPlaces?: string
  /** Choose source */
  chooseSource?: string
  /** Not loaded */
  notLoaded?: string
  /** About the model */
  aboutTheModel?: string
  /** Auto chooses when you send */
  autoChoosesWhenYouSend?: string
  /** Model */
  model?: string
  /** Not reported */
  notReported?: string
  /** Effort */
  effort?: string
  /** Permissions */
  permissions?: string
  /** Abilities */
  abilities?: string
  /** Sending is unavailable */
  sendingIsUnavailable?: string
  /** Enter a message or add an attachment */
  emptyDraft?: string
  /** reading not reported */
  readingNotReported?: string
  /** Message */
  message?: string
  /** Message your model */
  messageYourModel?: string
  /** Add files or pictures */
  addFilesOrPictures?: string
  /** Stop */
  stop?: string
  /** Send */
  send?: string
  /** Signed out */
  signedOut?: string
  /** Not installed */
  notInstalled?: string
  /** Update needed */
  updateNeeded?: string
  /** Limit reached */
  limitState?: string
  /** limit reached */
  limitReached?: string
  /** Offline */
  offline?: string
  /** Turned off */
  turnedOff?: string
  /** Unknown */
  unknown?: string
  /** Asks first */
  asksFirst?: string
  /** Ask before every change and command */
  askDetail?: string
  /** Asks before commands */
  asksBeforeCommands?: string
  /** Edit its copy, ask before commands */
  editDetail?: string
  /** Project access */
  projectAccess?: string
  /** Edit and run project commands without asking */
  projectDetail?: string
  /** Counts from the next message */
  countsFromTheNextMessage?: string
  /** Context {0} */
  contextValue?: string
  /** chose {0} */
  chose?: string
  /** would choose {0} */
  wouldChoose?: string
  /** Model and effort of {0} */
  modelAndEffortOf?: string
  /** Not reported by {0} */
  notReportedBy?: string
  /** An answer is being written. A change counts from the next message. */
  answering?: string
  /** Settings › Agents */
  settingsAgents?: string
  /** Sign in */
  signIn?: string
  /** Set up */
  setUp?: string
  /** This Mac */
  thisMac?: string
  /** stays on this Mac */
  staysOnThisMac?: string
  /** Hub */
  hub?: string
  /** stays on your Macs */
  staysOnYourMacs?: string
  /** API connections */
  apiConnections?: string
  /** goes to the service you connected */
  goesToTheServiceYouConnected?: string
  /** Agents on this Mac */
  agentsOnThisMac?: string
  /** with your account in the program */
  withYourAccountInTheProgram?: string
  /** Source */
  source?: string
  /** Without asking */
  withoutAsking?: string
  /** Add a file… */
  addAFile?: string
  /** Add a picture… */
  addAPicture?: string
  /** default */
  default?: string
  /** Writing outside the copy and using the network always ask. */
  permissionsNote?: string
  /** Usage */
  usage?: string
  /** Default */
  contextDefault?: string
  /** The line of a context that cannot be chosen, when the source has no `context_note`. {0} is the name of the source. */
  contextFixed?: string
  /** Above the row that opens the models, when another model of the source has a larger context. */
  contextByModel?: string
  chooseModel?: string
  /** Maximum */
  maximum?: string
  /** Tokens used not reported */
  unknownUsed?: string
  /** Context size not reported */
  unknownSize?: string
  /** — */
  unknownPercent?: string
  /** Context */
  context?: string
  /** Plan and limits */
  planAndLimits?: string
  /** Speed */
  speed?: string
  /** Memory */
  memory?: string
  /** Load */
  load?: string
  /** Queue */
  queue?: string
  /** Cost */
  cost?: string
  /** Model and effort */
  modelAndEffort?: string
  /** Use {0} */
  use?: string
  /** M */
  million?: string
  /** k */
  thousand?: string
  /** {0} % */
  percent?: string
  /** Pictures */
  pictures?: string
  /** Files */
  files?: string
  /** Tools */
  tools?: string
  /** Thinking */
  thinking?: string
  /** Web */
  web?: string
  /** almost used */
  almostUsed?: string
  /** near limit */
  nearLimit?: string
  /** Context {0} of {1} */
  contextOf?: string
  /** {0} used */
  used?: string
  /** {0} of {1} {2} */
  quantity?: string
  /** {0} tokens */
  tokens?: string
  /** Your limit */
  yourLimit?: string
  /** estimated */
  estimated?: string
  /** Account limits */
  accountLimits?: string
  /** Plan */
  plan?: string
  /** Credits */
  credits?: string
  /** Tokens in */
  tokensIn?: string
  /** Tokens out */
  tokensOut?: string
  /** This conversation */
  thisConversation?: string
  /** Account limit */
  accountLimit?: string
  /** Answers from */
  answersFrom?: string
  /** Load of that Mac */
  loadOfThatMac?: string
  /** places busy */
  placesBusy?: string
  /** Nobody waiting */
  nobodyWaiting?: string
  /** Memory of this Mac */
  memoryOfThisMac?: string
  /** GB */
  gigabytes?: string
  /** State */
  state?: string
  /** Loaded */
  loaded?: string
  /** Quantization */
  quantization?: string
  /** Context of this conversation */
  contextOfThisConversation?: string
  /** tokens */
  tokenUnit?: string
  /** Size */
  size?: string
  /** Yes */
  yes?: string
  /** No */
  no?: string
  /** Context size */
  contextSize?: string
  /** Last reported */
  lastReported?: string
}

/** The four built-in routes or an agent program ID from the host. */
export type SourceId = 'auto' | 'mac' | 'hub' | 'api' | (string & {})
export type SourceState = 'ready' | 'signed_out' | 'missing' | 'too_old' | 'limit' | 'offline' | 'off' | 'unknown'
export type Permission = 'ask' | 'edit' | 'project'
export interface Model {
  id: string
  name: string
  version?: string | null
  detail?: string | null
  context?: number | null
  efforts?: readonly { id: string, name: string }[] | null
  default_effort?: string | null
  abilities?: Partial<Record<'pictures' | 'files' | 'tools' | 'thinking' | 'web', boolean | null>> | null
}
export interface UsageLimit {
  id: string
  name: string
  minutes?: number | null
  used_percent?: number | null
  /** Display time supplied by the host. */
  resets_at?: string | null
}
export interface SourceAction {
  label: string
  run: (source: SourceId) => void
}
export interface Source {
  /** Overrides legacy route detection by id, including for the four built-in ids. */
  kind?: 'auto' | 'mac' | 'hub' | 'api' | 'agent'
  /** Omit for legacy onAction behavior, null to suppress. */
  recovery?: SourceAction | null
  settings?: SourceAction | null
  id: SourceId
  name: string
  glyph?: IconName
  provider?: string | null
  program?: { version?: string | null } | null
  state: SourceState
  message?: string | null
  models?: readonly Model[] | null
  model?: string | null
  effort?: string | null
  /** Distinct host options. A null token count denotes an automatic setting. */
  contexts?: readonly { id: string, name: string, tokens: number | null, note?: string | null }[] | null
  default_context?: string | null
  context_choice?: string | null
  /**
   * One line for the menu of the context. With sizes to choose it stands under them, as 'From the next conversation'.
   * With none it says why, in place of the default line that the source sets the size itself.
   */
  context_note?: string | null
  /** The reading of the conversation. Without it the button shows a dash in the same room, and still opens its menu. */
  context?: { used?: number | null, size?: number | null } | null
  limits?: readonly UsageLimit[] | null
  plan?: string | null
  credits?: string | null
  permissions?: { value?: Permission | null, options?: readonly (Permission | { value: Permission })[] | null } | null
  /** Tokens per second and memory in GB. */
  run?: {
    speed?: number | null
    memory_used?: number | null
    memory_total?: number | null
    loaded?: boolean | null
    quantization?: string | null
    mac?: string | null
    busy?: number | null
    places?: number | null
    waiting?: number | null
  } | null
  spend?: {
    tokens_in?: number | null
    tokens_out?: number | null
    cost?: number | null
    currency?: string | null
    estimate?: boolean | null
  } | null
  read_at?: string | null
}
export interface SourceChoice {
  source: SourceId
  model?: string | null
  effort?: string | null
}
export interface AutoPresets {
  /** In display order. null follows the project or global default. */
  items: readonly { id: string, label: string, description?: string }[]
  selected: string | null
  inherited?: string
  /** Omit when there is no open project. Right arrow reaches the row action. */
  project?: { preset: string | null, use: (id: string) => void }
  open: () => void
  labels?: Partial<Record<'group' | 'search' | 'empty' | 'use' | 'open', string>>
}
export interface SourceChange {
  /** Conversation only. null clears a named Auto override. */
  preset?: string | null
  /** Chosen option id. The host reports the effective context separately. */
  context_choice?: string
  source?: SourceId
  model?: string
  effort?: string
  permissions?: Permission
}
export interface SourceOptions extends RootOptions {
  labels?: AgentFieldLabels
  sources: readonly Source[]
  chosen: SourceId
  autoPresets?: AutoPresets
  answering?: SourceChoice | null
  next?: SourceChoice | null
  /** Optional decision supplied by the host while Auto is chosen. */
  auto?: SourceChoice & { mode: 'would' | 'chose' } | null
  /** Changed fields only. The host supplies the chat id, applies defaults and returns the new snapshot. */
  onChange: (change: SourceChange) => void
  onAction?: (action: 'sign_in' | 'setup', source: SourceId) => void
}
export interface UsageOptions extends RootOptions {
  labels?: AgentFieldLabels
  source: Source
  note?: string
  /** The ring as the facts line shows it: the name of the limit and the percentage stay, the warning words leave first. */
  inline?: boolean
}
export interface FactRowOptions extends RootOptions {
  labels?: AgentFieldLabels
  label: string
  value?: string | number | null
  /** Who did not report a missing value. */
  by?: string
}
export interface MeterRowOptions extends FactRowOptions {
  /** Percent used. Only the painted length is capped at 100. */
  value?: number | null
  detail?: string
  /** Occupancy such as memory or busy slots, without account limit warnings. */
  capacity?: boolean
  reset?: string | null
}
export interface Attachment {
  id: string
  name: string
  kind: 'file' | 'image'
  warning?: string | null
}
export interface AttachmentChipOptions extends RootOptions, Omit<Attachment, 'id'> {
  labels?: AgentFieldLabels
  onRemove: () => void
}
export interface AgentComposerOptions extends SourceOptions {
  label?: string
  placeholder?: string
  value: string
  onInput: (text: string) => void
  onSend: (text: string) => void
  canSend?: boolean
  /** Reason shown on focus and hover while Send is unavailable. */
  sendDisabledReason?: string
  /** Replaces Send. Enter keeps the draft while an answer runs. */
  onStop?: (() => void) | null
  onAdd?: (kind: Attachment['kind']) => void
  attachments?: readonly Attachment[]
  onRemove?: (id: string) => void
}

/** Source menu. Enter, Space or vertical arrows open. Right reaches a row action, Left returns.
 * Arrow keys move through effort levels. Use commits a draft. Escape cancels and returns focus. */
export function sourceButton(options: SourceOptions): Control<SourceOptions>
/** Tab visits visible facts. Context announces the live reading on focus.
 * With multiple sizes, Enter or a vertical arrow opens the menu and Escape restores focus.
 * Usage also reaches folded facts when a usage ring is present. */
export function factsLine(options: SourceOptions): Control<SourceOptions>
/** Show usage. Hover or keyboard focus gives a summary. Enter opens details, Escape returns focus. */
export function usageRing(options: UsageOptions): Control<UsageOptions>
export function usagePanel(options: UsageOptions): Control<UsageOptions>
export function factRow(options: FactRowOptions): Control<FactRowOptions>
export function meterRow(options: MeterRowOptions): Control<MeterRowOptions>
/** Remove followed by the attachment name. Delete and Backspace also request removal. */
export function attachmentChip(options: AttachmentChipOptions): Control<AttachmentChipOptions>
/** Message. Enter sends, Shift+Enter adds a line. Backspace on an empty draft focuses the last chip.
 * Tab reaches unavailable Send. Its description explains why activation does nothing.
 * The host owns the draft and attachments, including after a send. */
export function agentComposer(options: AgentComposerOptions): Control<AgentComposerOptions>
