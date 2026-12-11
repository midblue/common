import { text, debug } from '..'

let id = 0

export function start(enabled = true) {
  const startTime = Date.now()
  let lastTime = startTime
  const thisId = id
  id++

  return {
    profilerMark: (name: string) => {
      if (!enabled) return
      const now = Date.now()
      debug(
        `⏱[${thisId}] ${name} in ${text.msToTimeString(
          now - lastTime,
          {
            allowMs: true,
          },
        )} (${text.msToTimeString(now - startTime, {
          allowMs: true,
        })} since start)`,
      )
      lastTime = now
    },
    profilerDone: () => {
      if (!enabled) return
      debug(
        `⏱[${thisId}] done in ${text.msToTimeString(
          Date.now() - startTime,
          {
            allowMs: true,
          },
        )}`,
      )
    },
  }
}
