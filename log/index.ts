import consoleLog from './loggers/console'

const logLevels = {
  0: `debug`,
  1: `info`,
  2: `warn`,
  3: `error`,
} as const
/**
 * 0: 'debug',
 * 1: 'info',
 * 2: 'warn',
 * 3: 'error',
 * */
type LogLevel = keyof typeof logLevels

type Logger = {
  active: boolean
  level: LogLevel
  logFunction: (
    metadata: LogFunctionMetadata,
    ...args: any[]
  ) => void
}
type LogFunctionMetadata = {
  level: LogLevel
  timestampMs: number
  stackTrace: string
}
const loggers = {
  console: consoleLog,
} as const
type LoggerKey = keyof typeof loggers

export function getAvailableLoggers(): LoggerKey[] {
  return Object.keys(loggers) as LoggerKey[]
}
export function activateLogger(loggerName: LoggerKey) {
  loggers[loggerName].active = true
}
export function deactivateLogger(loggerName: LoggerKey) {
  loggers[loggerName].active = false
}

export function setLogLevel(
  loggerName: LoggerKey,
  level: LogLevel,
) {
  loggers[loggerName].level = level
}

export const log = debug
export function debug(...args: any[]) {
  executeLog(0, ...args)
}

export function info(...args: any[]) {
  executeLog(1, ...args)
}

export function warn(...args: any[]) {
  executeLog(2, ...args)
}

export function error(...args: any[]) {
  executeLog(3, ...args)
}

function executeLog(level: LogLevel, ...content: any[]) {
  const stackTrace = new Error().stack || ``
  const timestampMs = Date.now()

  for (const logger of Object.values(loggers)) {
    if (logger.level > level) continue
    if (!logger.active) continue
    logger.logFunction(
      {
        level,
        timestampMs,
        stackTrace,
      },
      ...content,
    )
  }
}
