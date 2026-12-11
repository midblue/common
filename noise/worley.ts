import { hash } from './utils'

// Constants for better distribution
const PRIME1 = 15731
const PRIME2 = 789221
const PRIME3 = 1376312589

function getFeaturePoint(cellX: number, cellY: number) {
  // Use large primes for better distribution
  let h = cellX * PRIME1 + cellY * PRIME2
  h = ((h << 13) ^ h) * PRIME3

  // Generate two independent values for x and y
  const rand1 = (h & 0x7fffffff) / 0x7fffffff
  h = ((h << 13) ^ h) * PRIME1
  const rand2 = (h & 0x7fffffff) / 0x7fffffff

  return {
    x: cellX + rand1,
    y: cellY + rand2,
  }
}

export function worleyNoise(x: number, y: number): number {
  const X = Math.floor(x)
  const Y = Math.floor(y)
  let minDist = Infinity
  let secondMinDist = Infinity

  // Search in a larger area for better distribution
  const searchRadius = 2
  for (let i = -searchRadius; i <= searchRadius; i++) {
    for (let j = -searchRadius; j <= searchRadius; j++) {
      const cellX = X + i
      const cellY = Y + j

      // Get feature point with better distribution
      const feature = getFeaturePoint(cellX, cellY)

      const dx = x - feature.x
      const dy = y - feature.y
      const dist = dx * dx + dy * dy

      if (dist < minDist) {
        secondMinDist = minDist
        minDist = dist
      } else if (dist < secondMinDist) {
        secondMinDist = dist
      }
    }
  }

  // Use F2-F1 difference for better contrast
  const diff = Math.sqrt(secondMinDist) - Math.sqrt(minDist)
  // Normalize to [0,1] range with better scaling
  return Math.min(Math.max(diff * 1.5, 0), 1)
}
