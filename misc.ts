import { msToTimeString } from './text'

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

/** How long ago a date was, e.g. "3d ago". Takes a Date, ISO string or ms timestamp, and msToTimeString's options. */
export function dateToTimeAgoString(
  date: Date | string | number,
  options?: Parameters<typeof msToTimeString>[1],
): string {
  const ms = Date.now() - new Date(date).getTime()
  return `${msToTimeString(ms, options)} ago`
}
