import type {
  LogFunctionMetadata,
  LogLevel,
  LogFn,
  Logger,
} from '../..'
import { parseStack, shortFilePath } from '../../callSite'

// * In the browser we hand back the native console methods with a prefix pre-bound
// * (see `bind`). That means:
// * - devtools' location link on the right is the REAL caller (Foo.vue:42), clickable + source-mapped,
// *   in chrome, firefox and safari alike
// * - warn/error get native yellow/red rows with expandable stack traces
// * - devtools' level filter (verbose/info/warnings/errors) just works
// * - timestamps: turn on devtools' own "show timestamps" setting
// * Plain logs get no prefix at all, so they look exactly like console.log.

const browserLogger: Logger = {
  active: true,
  level: 0,
  bind: bindBrowserConsole,
  logFunction: logWithBrowserConsole,
}
export default browserLogger

// * note: level 0 deliberately uses console.log, not console.debug:
// * chrome hides console.debug unless "verbose" is switched on.
const levelMethods: { [key in LogLevel]: LogMethod } = {
  0: `log`,
  1: `info`,
  2: `warn`,
  3: `error`,
}
type LogMethod = `log` | `info` | `warn` | `error`

// * a small colored tag for info (which browsers otherwise render identically to log)
const levelPrefixes: { [key in LogLevel]: string[] } = {
  0: [],
  1: [`%cinfo`, `color: #2a6fdb; font-weight: bold;`],
  2: [],
  3: [],
}

function bindBrowserConsole(level: LogLevel): LogFn {
  return console[levelMethods[level]].bind(
    console,
    ...levelPrefixes[level],
  )
}

// * fallback, only used if more than one logger is active at once:
// * we're inside a wrapper then, so we write the caller's location into the message ourselves.
function logWithBrowserConsole(
  { level, stackTrace }: LogFunctionMetadata,
  ...content: any[]
) {
  const site = parseStack(stackTrace)[0]
  const location = site
    ? `${shortFilePath(site.file)}:${site.line}${
        site.functionName ? ` ` + site.functionName : ``
      }`
    : ``
  const [format = ``, ...formatArgs] = levelPrefixes[level]
  console[levelMethods[level]](
    `${format}%c ${location}`,
    ...formatArgs,
    `color: gray; font-weight: normal;`,
    ...content,
  )
}
