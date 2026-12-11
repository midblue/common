import nodeConsoleLogger from './nodeConsole'
import browserConsoleLogger from './browserConsole'

// * "node" = a server-side runtime (node, bun, nuxt SSR) with no DOM.
// * everything else (pages, web workers, electron renderers) gets the browser logger,
// * since those all have devtools rather than a terminal.
const globals = globalThis as any
const isNode =
  !!globals.process?.versions?.node &&
  typeof globals.window === `undefined`

const consoleLogger = isNode
  ? nodeConsoleLogger
  : browserConsoleLogger
export default consoleLogger
