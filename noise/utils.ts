// Common hash functions for noise generation
export function hash(x: number, y: number): number {
  x = x & 255
  y = y & 255
  let h = x + y * 374761393 // Different prime to avoid vertical repetition
  h = h ^ (h >> 4)
  h = (h << 13) ^ h
  return (h * (h * h * 15731 + 789221) + 1376312589) & 255
}

export function gradHash(x: number, y: number): number {
  x = x & 255
  y = y & 255
  let h = x + y * 2166136261
  h = h ^ (h >>> 16)
  h = h * 2246822519
  h = h ^ (h >>> 13)
  h = h * 3266489917
  h = h ^ (h >>> 16)
  return h & 255
}

// Common gradient vectors
export const cubeGradients = [
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: 1, y: -1 },
  { x: -1, y: -1 },
  { x: Math.SQRT2, y: 0 },
  { x: -Math.SQRT2, y: 0 },
  { x: 0, y: Math.SQRT2 },
  { x: 0, y: -Math.SQRT2 },
]

export function getGradient(h: number) {
  return cubeGradients[h & 7]
}

// Magnitude for spherical gradients - tuned for good noise range
const SPHERICAL_GRADIENT_MAGNITUDE = 1.95

export const sphericalGradients = [
  // Points distributed on a sphere with varying magnitudes
  { x: SPHERICAL_GRADIENT_MAGNITUDE, y: 0 },
  {
    x: SPHERICAL_GRADIENT_MAGNITUDE / Math.SQRT2,
    y: SPHERICAL_GRADIENT_MAGNITUDE / Math.SQRT2,
  },
  { x: 0, y: SPHERICAL_GRADIENT_MAGNITUDE },
  {
    x: -SPHERICAL_GRADIENT_MAGNITUDE / Math.SQRT2,
    y: SPHERICAL_GRADIENT_MAGNITUDE / Math.SQRT2,
  },
  { x: -SPHERICAL_GRADIENT_MAGNITUDE, y: 0 },
  {
    x: -SPHERICAL_GRADIENT_MAGNITUDE / Math.SQRT2,
    y: -SPHERICAL_GRADIENT_MAGNITUDE / Math.SQRT2,
  },
  { x: 0, y: -SPHERICAL_GRADIENT_MAGNITUDE },
  {
    x: SPHERICAL_GRADIENT_MAGNITUDE / Math.SQRT2,
    y: -SPHERICAL_GRADIENT_MAGNITUDE / Math.SQRT2,
  },
]

export function getSphericalGradient(h: number) {
  return sphericalGradients[h & 7]
}

// Common fade function
export function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

// Common clamp function
export function clamp(
  min: number,
  value: number,
  max: number,
): number {
  return Math.min(Math.max(min, value), max)
}
