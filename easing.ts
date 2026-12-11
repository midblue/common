import { clamp } from '.'

export function lerp(
  v0: number = 0,
  v1: number = 1,
  t: number = 0.5,
  clampToRange: boolean = false,
) {
  if (clampToRange) t = clamp(0, t, 1)
  return v0 * (1 - t) + v1 * t
}
export function qLerp(
  a: number = 0,
  b: number = 1,
  t: number = 0.5,
): number {
  // "quadratic interpolation"
  return lerp(a, b, t * t)
}
// sin wave lerp
export function sinLerp(
  a: number = 0,
  b: number = 1,
  t: number = 0.5,
): number {
  return lerp(Math.sin(a), Math.sin(b), t)
}
