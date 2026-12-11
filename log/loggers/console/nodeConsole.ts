import type {
  LogFunctionMetadata,
  LogLevel,
  Logger,
} from '../..'
import { parseStack, shortFilePath } from '../../callSite'

// * Output looks like:
// *   14:02:11 log   server/api/feed.ts:12 subscribe ....  Fetching feed { url: '...' }
// *   14:02:12 warn  components/Machine.vue:190 save .....  Something odd
// * - the path is relative to cwd, so `file:line` is ctrl/cmd-clickable in the vscode terminal
// * - warn/error go to stderr, so pm2 puts them in its error log too
// * - set NO_COLOR=1 to strip colors (e.g. for plain log files)

const MAX_TARGET_CHARACTERS = 50
let targetCharacters = 0

const nodeConsoleLogger: Logger = {
  active: true,
  level: 0,
  logFunction: logWithNodeConsole,
}
export default nodeConsoleLogger

const useColor = !(globalThis as any).process?.env?.NO_COLOR
const ansi = (code: string) => (useColor ? code : ``)
const reset = ansi(`\x1b[0m`),
  dim = ansi(`\x1b[2m`),
  red = ansi(`\x1b[31m`),
  yellow = ansi(`\x1b[33m`),
  blue = ansi(`\x1b[34m`)

const levelLabels: { [key in LogLevel]: string } = {
  0: `log  `,
  1: `info `,
  2: `warn `,
  3: `error`,
}
// * color for the level label, and for any plain-string message content
const levelColors: { [key in LogLevel]: string } = {
  0: ``,
  1: blue,
  2: yellow,
  3: red,
}
const levelMethods: { [key in LogLevel]: LogMethod } = {
  0: `log`,
  1: `info`,
  2: `warn`,
  3: `error`,
}
type LogMethod = `log` | `info` | `warn` | `error`

function logWithNodeConsole(
  { level, timestampMs, stackTrace }: LogFunctionMetadata,
  ...content: any[]
) {
  let location = getLocation(stackTrace)
  if (location.length > targetCharacters)
    targetCharacters = Math.min(
      location.length,
      MAX_TARGET_CHARACTERS,
    )
  if (location.length < targetCharacters)
    location = (location + ` `).padEnd(targetCharacters, `.`)

  const color = levelColors[level]
  const intro =
    `${dim}${msToTimestamp(timestampMs)}${reset} ` +
    `${color}${levelLabels[level]}${reset} ` +
    `${dim}${location}${reset}`

  // * only color plain strings: objects keep node's own inspect coloring
  const coloredContent = color
    ? content.map((part) =>
        typeof part === `string`
          ? `${color}${part}${reset}`
          : part,
      )
    : content

  console[levelMethods[level]](intro, ...coloredContent)
}

function msToTimestamp(ms: number) {
  return new Date(ms).toTimeString().split(` `)[0]
}

// * "server/api/feed.ts:12 subscribe"
function getLocation(stackTrace: string) {
  const site = parseStack(stackTrace)[0]
  if (!site) return `?`
  const cwd = (globalThis as any).process?.cwd?.()
  const file = `${shortFilePath(site.file, cwd)}:${site.line}`
  return site.functionName
    ? `${file} ${site.functionName}`
    : file
}
