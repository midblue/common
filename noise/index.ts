export type NoiseType =
  | 'perlin'
  | 'simplex'
  | 'cellular'
  | 'worley'

export interface GradientPoint {
  name: string
  position: number // 0-1
  color: `#${string}`
}

export interface NoiseLayer {
  id: string
  name: string
  type: NoiseType
  scale: number
  points: GradientPoint[]
  enabled: boolean
  octaves: number
}

export interface Point {
  x: number
  y: number
}

export interface NoiseValue {
  value: number
  points: GradientPoint[]
}

import { perlinNoise } from './perlin'
import { simplexNoise } from './simplex'
import { worleyNoise } from './worley'
import { cellularNoise } from './cellular'

export function generateNoise(
  x: number,
  y: number,
  type: NoiseType,
  scale: number = 1,
  octaves: number = 3,
): number {
  // Apply frequency scaling - smaller scale = higher frequency
  const baseFrequency = 1 / scale
  const scaledX = x * baseFrequency
  const scaledY = y * baseFrequency

  // Add some variation to avoid grid alignment
  const offsetX = scaledX * 1.733
  const offsetY = scaledY * 2.317

  let value = 0
  let amplitude = 1
  let currentFrequency = 1
  let maxValue = 0

  // Apply octaves for all noise types
  for (let i = 0; i < octaves; i++) {
    let noiseValue = 0
    switch (type) {
      case 'perlin':
        noiseValue = perlinNoise(
          offsetX * currentFrequency,
          offsetY * currentFrequency,
        )
        break
      case 'simplex':
        noiseValue = simplexNoise(
          scaledX * currentFrequency,
          scaledY * currentFrequency,
        )
        break
      case 'worley':
        noiseValue = worleyNoise(
          scaledX * currentFrequency,
          scaledY * currentFrequency,
        )
        break
      case 'cellular':
        noiseValue = cellularNoise(
          offsetX * currentFrequency,
          offsetY * currentFrequency,
        )
        break
      default:
        noiseValue = 0
    }

    value += noiseValue * amplitude
    maxValue += amplitude
    amplitude *= 0.5
    currentFrequency *= 2
  }

  // Normalize the result
  const normalizedValue = value / maxValue

  return normalizedValue
}

export function getNoiseValueAtPoint(
  x: number,
  y: number,
  type: NoiseType,
  scale: number,
  points: GradientPoint[],
  octaves: number = 2,
): NoiseValue {
  const value = generateNoise(x, y, type, scale, octaves)

  return {
    value,
    points,
  }
}

// Helper function to blend colors based on noise value
export function blendColors(
  value: number,
  points: GradientPoint[],
): string {
  // Validate input
  if (!Array.isArray(points) || points.length === 0) {
    return '#000000'
  }

  // Sort points by position to ensure correct interpolation
  const sortedPoints = [...points].sort(
    (a, b) => a.position - b.position,
  )

  // Handle single point case
  if (sortedPoints.length === 1) {
    const point = sortedPoints[0]
    if (!point || !isValidHexColor(point.color)) {
      return '#000000'
    }
    return point.color
  }

  // Clamp value to [0, 1] range
  value = Math.max(0, Math.min(1, value))

  // Find the two points that surround our value
  for (let i = 0; i < sortedPoints.length - 1; i++) {
    const p1 = sortedPoints[i]
    const p2 = sortedPoints[i + 1]

    // Skip if either point has invalid color
    if (
      !isValidHexColor(p1.color) ||
      !isValidHexColor(p2.color)
    ) {
      continue
    }

    // Clamp positions to [0, 1] range
    const pos1 = Math.max(0, Math.min(1, p1.position))
    const pos2 = Math.max(0, Math.min(1, p2.position))

    if (value >= pos1 && value <= pos2) {
      // Calculate the interpolation factor
      const t = (value - pos1) / (pos2 - pos1)

      // Convert hex colors to RGB
      const c1 = hexToRgb(p1.color)
      const c2 = hexToRgb(p2.color)

      if (!c1 || !c2) continue

      // Interpolate between the colors
      const r = Math.round(c1.r + (c2.r - c1.r) * t)
      const g = Math.round(c1.g + (c2.g - c1.g) * t)
      const b = Math.round(c1.b + (c2.b - c1.b) * t)

      return rgbToHex(r, g, b)
    }
  }

  // If we get here, we're outside all points
  // Return the first valid color if value is below the range
  const firstValidPoint = sortedPoints.find((p) =>
    isValidHexColor(p.color),
  )
  if (
    !firstValidPoint ||
    value <= firstValidPoint.position
  ) {
    return firstValidPoint?.color || '#000000'
  }

  // Return the last valid color if value is above the range
  const lastValidPoint = [...sortedPoints]
    .reverse()
    .find((p) => isValidHexColor(p.color))
  return lastValidPoint?.color || '#000000'
}

// Helper function to validate hex color
function isValidHexColor(color: string): boolean {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)
}

// Helper function to convert hex color to RGB
function hexToRgb(
  hex: string,
): { r: number; g: number; b: number } | null {
  const result =
    /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

// Helper function to convert RGB to hex color
function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const hex = x.toString(16)
        return hex.length === 1 ? '0' + hex : hex
      })
      .join('')
  )
}
