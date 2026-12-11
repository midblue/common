import {
  fade,
  getSphericalGradient,
  gradHash,
} from './utils'

export function perlinNoise(x: number, y: number): number {
  // Get grid cell coordinates
  const X = Math.floor(x)
  const Y = Math.floor(y)

  // Get fractional part
  x -= X
  y -= Y

  // Get interpolation values
  const u = fade(x)
  const v = fade(y)

  // Calculate grid point hashes
  const g00 = getSphericalGradient(gradHash(X, Y))
  const g10 = getSphericalGradient(gradHash(X + 1, Y))
  const g01 = getSphericalGradient(gradHash(X, Y + 1))
  const g11 = getSphericalGradient(gradHash(X + 1, Y + 1))

  // Calculate dot products with normalized vectors
  const n00 = g00.x * x + g00.y * y
  const n10 = g10.x * (x - 1) + g10.y * y
  const n01 = g01.x * x + g01.y * (y - 1)
  const n11 = g11.x * (x - 1) + g11.y * (y - 1)

  // Interpolate
  const nx0 = n00 + u * (n10 - n00)
  const nx1 = n01 + u * (n11 - n01)
  const nxy = nx0 + v * (nx1 - nx0)

  return (nxy + 1) / 2
}
