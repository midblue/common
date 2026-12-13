import { error } from './log'

export function arrayMove(
  arr: any[],
  oldIndex: number,
  newIndex: number,
): void {
  if (!Array.isArray(arr) || !arr.length) return
  if (newIndex >= arr.length) {
    let k = newIndex - arr.length + 1
    while (k--) {
      arr.push(undefined)
    }
  }
  arr.splice(newIndex, 0, arr.splice(oldIndex, 1)[0])
}

// * copy of arr with the items at a and b swapped (the original is untouched, so Vue etc. see a new array).
// * same array back if either index is out of range.
export function arrayWithSwap<T>(
  arr: T[],
  a: number,
  b: number,
): T[] {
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

// * copy of arr with the item at `from` moved to `to` (the items between shift over to fill). original untouched.
// * same array back if either index is out of range.
export function arrayWithMove<T>(
  arr: T[],
  from: number,
  to: number,
): T[] {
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

export const numberTracker = ({
  initialValue,
  trackCount = 3,
}: {
  initialValue?: number
  trackCount?: number
} = {}) => {
  let lastValues: number[] = []
  if (initialValue !== undefined) {
    lastValues.push(initialValue)
  }
  return {
    update(value: number) {
      if (lastValues.length === trackCount)
        lastValues.shift()
      lastValues.push(value)
    },
    average() {
      return (
        lastValues.reduce((acc, curr) => acc + curr, 0) /
        lastValues.length
      )
    },
    sum() {
      return lastValues.reduce((acc, curr) => acc + curr, 0)
    },
    min() {
      return Math.min(...lastValues)
    },
    max() {
      return Math.max(...lastValues)
    },
    averageDifference() {
      const initial = lastValues[0]
      if (!initial) return 0
      const last = lastValues[lastValues.length - 1]
      return (last - initial) / (lastValues.length - 1)
    },
  }
}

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
