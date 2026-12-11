import type {
  LogFunctionMetadata,
  LogLevel,
  Logger,
} from '../..'

const MAX_TARGET_CHARACTERS = 40
let targetCharacters = 0

const browserLogger: Logger = {
  active: true,
  level: 0,
  logFunction: logWithBrowserConsole,
}
export default browserLogger

const consoleLevelPrefixes: { [key in LogLevel]: string } =
  {
    0: `🐛`,
    1: `ℹ️`,
    2: `⚠️`,
    3: `🚨`,
  }

const consoleLevelStyles: { [key in LogLevel]: string } = {
  0: `color: #ccc; font-weight: normal;`,
  1: `color: blue; font-weight: bold;`,
  2: `color: orange; font-weight: bold;`,
  3: `color: red; font-weight: bold; background: yellow;`,
}

function logWithBrowserConsole(
  { level, timestampMs, stackTrace }: LogFunctionMetadata,
  ...content: any[]
) {
  let trace = getTraceAsTruncatedString(stackTrace)

  const prefix = consoleLevelPrefixes[level]
  let intro = `${prefix} ${msToTimestamp(
    timestampMs,
  )} ${trace}`

  const characters = intro.length
  if (characters > targetCharacters) {
    targetCharacters = Math.min(
      characters,
      MAX_TARGET_CHARACTERS,
    )
  }

  if (characters < targetCharacters) {
    intro = intro.padEnd(targetCharacters, `.`)
  }

  console.log(
    `%c${intro}`,
    consoleLevelStyles[level],
    ...content,
  )
}

function msToTimestamp(ms: number) {
  const date = new Date(ms)
  return date.toTimeString().split(` `)[0]
}

function getTraceAsTruncatedString(trace: string) {
  const stack = trace || new Error().stack
  if (!stack) return ``
  const lines = stack.split(`\n`)
  const relevantLine = lines.find(
    (line) =>
      !line.includes(`common/log`) &&
      !line.includes(`node_modules`),
  )
  if (!relevantLine) return ``

  const functionName = relevantLine
    .split(`<`)[0]
    .split(`@`)[0]
    .replace(/\//g, ``)
  const fileName = relevantLine
    .split(`.`)[0]
    .split(`/`)
    .pop()

  return `/` + fileName + ` ` + functionName
}
