import { error } from './log'

export function deepClone<T>(obj: T): T {
  try {
    return JSON.parse(JSON.stringify(obj))
  } catch (e) {
    error(`Error in deepClone: ${e}`)
    throw e
  }
}
/** alias for deepClone */
export const deepCopy = deepClone

export function withSetProperty<T, K extends keyof T>(
  obj: T,
  key: K,
  value: T[K],
): T {
  const newObj = deepClone(obj)
  newObj[key] = value
  return newObj
}
