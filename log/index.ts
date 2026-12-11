import consoleLog from './loggers/console'

/**
 * 0: 'debug',
 * 1: 'info',
 * 2: 'warn',
 * 3: 'error',
 * */
export type LogLevel = 0 | 1 | 2 | 3
export type LogFn = (...args: any[]) => void

export type LogFunctionMetadata = {
  level: LogLevel
  timestampMs: number
  // * stack trace that STARTS at the line that called log/info/etc. (our own frames are already cut off)
  stackTrace: string
}

export type Logger = {
  active: boolean
  level: LogLevel
  // * the general path: called through our wrapper, gets a stack trace to work out the call site
  logFunction: (
    metadata: LogFunctionMetadata,
    ...args: any[]
  ) => void
  // * optional fast path: return a native console fn with any prefix pre-bound.
  // * because no wrapper of ours sits in between, browser devtools shows the REAL caller
  // * (file:line, clickable, source-mapped) instead of this log folder.
  bind?: (level: LogLevel) => LogFn
}

const loggers = {
  console: consoleLog,
} as const
type LoggerKey = keyof typeof loggers

const levels: LogLevel[] = [0, 1, 2, 3]

// * these are `let` on purpose: they're rebuilt whenever loggers/levels change,
// * and ES module live bindings mean `c.log` always picks up the current version.
export let debug: LogFn = () => {}
export let log: LogFn = debug
export let info: LogFn = () => {}
export let warn: LogFn = () => {}
export let error: LogFn = () => {}

export function getAvailableLoggers(): LoggerKey[] {
  return Object.keys(loggers) as LoggerKey[]
}
export function activateLogger(loggerName: LoggerKey) {
  loggers[loggerName].active = true
  rebuildLogFunctions()
}
export function deactivateLogger(loggerName: LoggerKey) {
  loggers[loggerName].active = false
  rebuildLogFunctions()
}
export function setLogLevel(
  loggerName: LoggerKey,
  level: LogLevel,
) {
  loggers[loggerName].level = level
  rebuildLogFunctions()
}

function rebuildLogFunctions() {
  const [d, i, w, e] = levels.map(buildLogFunction)
  debug = d
  log = d
  info = i
  warn = w
  error = e
}

function buildLogFunction(level: LogLevel): LogFn {
  const listening = Object.values(loggers).filter(
    (logger) => logger.active && logger.level <= level,
  )
  if (!listening.length) return () => {}

  // * only one logger and it can bind natively? skip the wrapper entirely.
  if (listening.length === 1 && listening[0].bind)
    return listening[0].bind(level)

  const logFn: LogFn = (...content) => {
    const metadata: LogFunctionMetadata = {
      level,
      timestampMs: Date.now(),
      stackTrace: captureStackAbove(logFn),
    }
    for (const logger of listening)
      logger.logFunction(metadata, ...content)
  }
  return logFn
}

// * V8 (node/chrome/bun) can cut a stack trace off above a given function,
// * which is way more reliable than guessing which lines are "ours" by name.
// * elsewhere (firefox/safari, which have no header line) we drop our own 2 frames by hand:
// * this function, and the logFn wrapper.
function captureStackAbove(fn: Function): string {
  const captureStackTrace = (Error as any).captureStackTrace
  if (typeof captureStackTrace !== `function`)
    return (new Error().stack || ``)
      .split(`\n`)
      .slice(2)
      .join(`\n`)
  const holder: { stack?: string } = {}
  captureStackTrace(holder, fn)
  return holder.stack || ``
}

rebuildLogFunctions()
