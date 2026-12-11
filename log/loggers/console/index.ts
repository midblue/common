import nodeConsoleLogger from './nodeConsole'
import browserConsoleLogger from './browserConsole'

const isBrowser = typeof window !== `undefined`
const consoleLogger = isBrowser
  ? browserConsoleLogger
  : nodeConsoleLogger
export default consoleLogger
