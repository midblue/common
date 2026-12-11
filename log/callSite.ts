// * Turns a stack trace string into "which line of user code called the logger".
// * Handles both stack formats:
// *   V8 (Node, Chrome, Edge, Bun):  "    at fnName (file:///path/to/file.ts:12:5)"  or  "    at /path/file.ts:12:5"
// *   Firefox / Safari:              "fnName@http://localhost:3000/_nuxt/file.ts?t=123:12:5"

export type CallSite = {
  file: string // * full path/url, cleaned of file:// and ?query
  line: number
  column: number
  functionName: string // * '' if anonymous / top level
}

const v8Frame = /^\s*at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?\s*$/
const geckoFrame = /^\s*(.*?)@(.+?):(\d+):(\d+)\s*$/

export function parseFrame(
  frameLine: string,
): CallSite | undefined {
  const match =
    v8Frame.exec(frameLine) || geckoFrame.exec(frameLine)
  if (!match) return
  const [, rawFunctionName = ``, rawFile, line, column] =
    match
  return {
    file: cleanFile(rawFile),
    line: Number(line),
    column: Number(column),
    functionName: cleanFunctionName(rawFunctionName),
  }
}

// * returns every parseable frame in the stack, top (most recent) first
export function parseStack(stack: string): CallSite[] {
  const frames: CallSite[] = []
  for (const line of stack.split(`\n`)) {
    const frame = parseFrame(line)
    if (frame) frames.push(frame)
  }
  return frames
}

function cleanFile(file: string) {
  return file
    .replace(/^async /, ``)
    .replace(/^file:\/\//, ``)
    .replace(/\?.*$/, ``) // * vite cache-busters like ?t=1234 or ?v=abcd
}

function cleanFunctionName(name: string) {
  const cleaned = name
    .replace(/^async /, ``)
    .replace(/^new /, ``)
    .replace(/ \[as .*?\]$/, ``) // * "foo [as bar]"
    .replace(/^Object\./, ``)
    .replace(/<\/?$/, ``) // * firefox nested-fn markers "outer/inner<"
  if (
    !cleaned ||
    cleaned.includes(`<anonymous>`) ||
    cleaned.endsWith(` code`) // * safari's "global code" / "module code"
  )
    return ``
  // * keep it short: "Class.method" -> "method", "outer/inner" -> "inner"
  return cleaned.split(/[./]/).filter(Boolean).pop() || ``
}

// * a short, human (and terminal-clickable) path for a file.
// *   inside cwd      -> "server/api/feed.ts"  (relative, so vscode's terminal can open it)
// *   in node_modules -> "some-package/dist/index.js"
// *   anything else   -> last two path segments
export function shortFilePath(file: string, cwd?: string) {
  if (cwd && file.startsWith(cwd + `/`))
    return file.slice(cwd.length + 1)
  const nodeModulesIndex = file.lastIndexOf(`/node_modules/`)
  if (nodeModulesIndex !== -1)
    return file.slice(
      nodeModulesIndex + `/node_modules/`.length,
    )
  return file.split(`/`).slice(-2).join(`/`)
}
