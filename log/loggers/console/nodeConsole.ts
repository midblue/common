import type {
  LogFunctionMetadata,
  LogLevel,
  Logger,
} from '../..'

let targetCharacters = 0
const MAX_TARGET_CHARACTERS = 40

const nodeConsoleLogger: Logger = {
  active: true,
  level: 0,
  logFunction: logWithNodeConsole,
}
export default nodeConsoleLogger

const reset = `\x1b[0m`,
  dim = `\x1b[2m`,
  bright = `\x1b[1m`

const colors = {
  gray: `\x1b[2m`,
  red: `\x1b[31m`,
  green: `\x1b[32m`,
  yellow: `\x1b[33m`,
  blue: `\x1b[34m`,
  pink: `\x1b[35m`,
  cyan: `\x1b[36m`,
  white: `\x1b[37m`,
}

const consoleLevelPrefixes: { [key in LogLevel]: string } =
  {
    0: `🐛`,
    1: `ℹ️`,
    2: `⚠️`,
    3: `🚨`,
  }
const consoleLevelColors: { [key in LogLevel]: string } = {
  0: colors.gray,
  1: colors.blue,
  2: colors.yellow,
  3: colors.red,
}
function logWithNodeConsole(
  { level, timestampMs, stackTrace }: LogFunctionMetadata,
  ...content: any[]
) {
  let trace = getTraceAsTruncatedString(stackTrace)

  const prefix = consoleLevelPrefixes[level]
  let intro =
    prefix + msToTimestamp(timestampMs) + ` ` + trace

  const characters = intro.length
  if (characters > targetCharacters)
    targetCharacters = Math.min(
      characters,
      MAX_TARGET_CHARACTERS,
    )

  if (characters < targetCharacters)
    intro = intro.padEnd(targetCharacters, `.`)

  console.log(
    wrapInColor(intro, colors.gray) +
      consoleLevelColors[level],
    ...content,
    reset,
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
  const index = lines.findIndex(
    (line) =>
      !line.includes(`common/log`) &&
      !line.includes(`executeLog`) &&
      !line.includes(`debug`) &&
      !line.includes(`info`) &&
      !line.includes(`warn`) &&
      !line.includes(`error`) &&
      line.includes(`at`),
  )
  const line = lines[index]
  if (!line) return ``
  return (
    `/` +
    /\((.*?)\)/
      .exec(line.trim() || ``)?.[1]
      ?.split(`/`)
      .slice(-2)
      .join(`/`)
      .split(`:`)[0]
      .replace(/\.[jt]s$/, ``)
      .replace(/dist\//g, ``) +
    // .slice(0, 2)
    // .join(':') || '')
    ` ` +
    (line.trim().split(` `)?.[1]?.split(`.`).slice(-1) ||
      ``)
  )
}

function wrapInColor(
  text: string,
  color: string,
): string[] {
  return [`${reset}${color || ``}${text}${reset}`]
}
