import { hash } from './utils'

export function cellularNoise(
  x: number,
  y: number,
): number {
  let minDist = Infinity
  let secondMinDist = Infinity

  // Use a larger search radius but with distance-based culling
  const searchRadius = 3
  const baseX = Math.floor(x)
  const baseY = Math.floor(y)

  // Prime numbers for better distribution
  const PRIME1 = 15731
  const PRIME2 = 789221
  const PRIME3 = 1376312589

  // Better pseudo-random position for feature points
  function getCellPosition(cellX: number, cellY: number) {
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

  // Search in a larger area but cull distant cells
  for (let i = -searchRadius; i <= searchRadius; i++) {
    for (let j = -searchRadius; j <= searchRadius; j++) {
      const cellX = baseX + i
      const cellY = baseY + j

      // Quick distance check to cell center before detailed calculation
      const cellCenterDx = Math.abs(x - cellX)
      const cellCenterDy = Math.abs(y - cellY)
      if (
        cellCenterDx > searchRadius + 1 ||
        cellCenterDy > searchRadius + 1
      ) {
        continue // Skip cells that are too far away
      }

      const featurePoint = getCellPosition(cellX, cellY)
      const dx = x - featurePoint.x
      const dy = y - featurePoint.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < minDist) {
        secondMinDist = minDist
        minDist = dist
      } else if (dist < secondMinDist) {
        secondMinDist = dist
      }
    }
  }

  // Use F2-F1 difference with better scaling
  const diff = secondMinDist - minDist
  return Math.pow(Math.min(diff * 1.5, 1), 1.2)
}
