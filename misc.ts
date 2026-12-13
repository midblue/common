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

