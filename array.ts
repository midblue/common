import { error } from './log'

/** Moves the item at `from` to `to`, in place (mutates arr). Does nothing if either index is out of range. */
export function move(arr: any[], from: number, to: number): void {
  if (
    !Array.isArray(arr) ||
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= arr.length ||
    to >= arr.length
  )
    return
  arr.splice(to, 0, arr.splice(from, 1)[0])
}

/**
 * Copy of arr with the item at `from` moved to `to` (the items between shift over to fill). Original untouched.
 * Same array back if either index is out of range.
 */
export function withMove<T>(arr: T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= arr.length ||
    to >= arr.length
  )
    return arr
  const copy = [...arr]
  copy.splice(to, 0, copy.splice(from, 1)[0]!)
  return copy
}

/**
 * Copy of arr with the items at a and b swapped (the original is untouched, so Vue etc. see a new array).
 * Same array back if either index is out of range.
 */
export function withSwap<T>(arr: T[], a: number, b: number): T[] {
  if (
    a === b ||
    a < 0 ||
    b < 0 ||
    a >= arr.length ||
    b >= arr.length
  )
    return arr
  const copy = [...arr]
  copy[a] = arr[b]!
  copy[b] = arr[a]!
  return copy
}

/**
 * Groups elements by the string value of `keyProperty`. If that property is an array of strings,
 * the element lands in every matching group.
 */
export function groupBy<
  T extends { [key in keyof T]?: any },
>(
  elements: T[],
  keyProperty: keyof T,
): Record<string, T[]> {
  const allKeys = Array.from(
    new Set(
      elements.reduce((acc: string[], curr: T) => {
        const keyOrArrayOfKeys = curr[keyProperty]
        const keys: any[] = Array.isArray(keyOrArrayOfKeys)
          ? keyOrArrayOfKeys
          : [keyOrArrayOfKeys]
        if (!keys.length) return acc
        if (typeof keys[0] !== `string`) {
          error(`groupBy: keyProperty must be a string`)
          return acc
        }
        keys.forEach((key) => {
          if (!key) return
          acc.push(key)
        })
        return acc
      }, []),
    ),
  )
  return allKeys.reduce(
    (acc: Record<string, T[]>, currentKey: string) => {
      acc[currentKey] = elements.filter((el) => {
        const val = el[keyProperty]
        if (!val) return false
        if (Array.isArray(val))
          return val.includes(currentKey)
        return val === currentKey
      })
      return acc
    },
    {},
  )
}
