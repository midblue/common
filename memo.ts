import { log, error } from './log'
import { sleep } from './everyDay'

export function createMemoizer<T, A extends any[]>(
  getter: (...args: A) => Promise<T>,
  timeoutMs: number = 1000 * 10,
) {
  const cache = new Map<
    string,
    { value?: T; timestamp: number; loading: boolean }
  >()

  return {
    get: async (...args: A): Promise<T> => {
      const key = JSON.stringify(args)
      let cacheEntry = cache.get(key)
      while (cacheEntry?.loading) {
        // log(`Waiting for ${key}...`)
        await sleep(100)
        cacheEntry = cache.get(key)
      }
      if (cacheEntry && cacheEntry.value) {
        if (Date.now() - cacheEntry.timestamp < timeoutMs) {
          // log(`Cache hit for ${key}`)
          return cacheEntry.value
        }
        // log(`Cache expired for ${key}`)
        cache.delete(key)
      }
      // log(`Memoizing ${key}`)
      cache.set(key, {
        value: undefined,
        timestamp: Date.now(),
        loading: true,
      })
      const value = await getter(...args).catch((e) => {
        cache.delete(key)
        error(`Error in memoized function ${key}: ${e}`)
        throw e
      })

      // log(`Memoized ${key}`)
      cache.set(key, {
        value,
        timestamp: Date.now(),
        loading: false,
      })
      return value
    },
  }
}
