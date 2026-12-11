export type Vector2 = [number, number]

export const zero: Vector2 = [0, 0]
export const up: Vector2 = [0, 1]
export const down: Vector2 = [0, -1]
export const left: Vector2 = [-1, 0]
export const right: Vector2 = [1, 0]

export function toUnitVector(
  v: Vector2 = [0, 0],
): [number, number] {
  const mag = magnitude(v)
  if (mag === 0) return [0, 0]
  return [(v[0] || 0) / mag, (v[1] || 0) / mag]
}

export function angle01Between(
  a: Vector2,
  b: Vector2,
): number {
  const dot = dotProduct(a, b)
  const magA = Math.sqrt(a[0] * a[0] + a[1] * a[1])
  const magB = Math.sqrt(b[0] * b[0] + b[1] * b[1])

  const cosine = dot / (magA * magB)
  return (
    Math.acos(Math.min(Math.max(cosine, -1), 1)) /
    (Math.PI * 2)
  )
}

/** returns angle in radians with possible output range of [0, 2pi]? */
export function toRadians(v: Vector2 = [0, 0]): number {
  const angle = Math.atan2(v[1], v[0])
  return angle
}

/** not sure if this has negatives */
export function toDegrees(v: Vector2 = [0, 0]): number {
  const angle = toRadians(v)
  const degrees = (180 * angle) / Math.PI
  return (360 + degrees) % 360
}

/** not sure if correct */
export function toAngle01(v: Vector2 = [0, 0]) {
  return toDegrees(v) / 360
}

export function dotProduct(a: Vector2, b: Vector2): number {
  return (
    (a[0] || 0) * (b[0] || 0) + (a[1] || 0) * (b[1] || 0)
  )
}

export function crossProduct(
  a: Vector2,
  b: Vector2,
): number {
  return (
    (a[0] || 0) * (b[1] || 0) - (a[1] || 0) * (b[0] || 0)
  )
}

export function magnitude(v: Vector2 = [0, 0]): number {
  return (v[0] ** 2 + v[1] ** 2) ** 0.5
}

export function rotate(
  v: Vector2,
  angle01: number,
  point: Vector2 = [0, 0],
): Vector2 {
  const angleRad = angle01 * Math.PI * 2 // Convert to radians
  const cos = Math.cos(angleRad)
  const sin = Math.sin(angleRad)

  // Translate vector to origin
  const translatedX = v[0] - point[0]
  const translatedY = v[1] - point[1]

  // Rotate around origin
  const rotatedX = translatedX * cos - translatedY * sin
  const rotatedY = translatedX * sin + translatedY * cos

  // Translate back to original position
  return [rotatedX + point[0], rotatedY + point[1]]
}

export function reverse(v: Vector2 = [0, 0]): Vector2 {
  return [-v[0], -v[1]]
}

export function add(
  a: Vector2 = [0, 0],
  b: Vector2 = [0, 0],
): Vector2 {
  return [
    (a[0] || 0) + (b[0] || 0),
    (a[1] || 0) + (b[1] || 0),
  ]
}

export function subtract(
  a: Vector2 = [0, 0],
  b: Vector2 = [0, 0],
): Vector2 {
  return [
    (a[0] || 0) - (b[0] || 0),
    (a[1] || 0) - (b[1] || 0),
  ]
}

export function multiply(
  a: Vector2 = [0, 0],
  b: Vector2 = [0, 0],
): Vector2 {
  return [
    (a[0] || 0) * (b[0] || 0),
    (a[1] || 0) * (b[1] || 0),
  ]
}

export function divide(
  a: Vector2 = [0, 0],
  b: Vector2 = [0, 0],
): Vector2 {
  return [
    (a[0] || 0) / (b[0] || 1),
    (a[1] || 0) / (b[1] || 1),
  ]
}

export function scale(v: Vector2, scalar: number): Vector2 {
  return [(v[0] || 0) * scalar, (v[1] || 0) * scalar]
}

export function distanceBetween(
  a: Vector2 = [0, 0],
  b: Vector2 = [0, 0],
) {
  const c = (a[0] || 0) - (b[0] || 0)
  const d = (a[1] || 0) - (b[1] || 0)
  return Math.sqrt(c * c + d * d)
}

/**
 * shortest distance (in degrees) between two angles.
 * It will be in range [0, 180] if not signed.
 */
export function angleDifference(
  v: Vector2 = [0, 0],
  signed = false,
): number {
  if (signed) {
    const d = Math.abs(v[0] - v[1]) % 360
    let r = d > 180 ? 360 - d : d
    // calculate sign
    const sign =
      (v[0] - v[1] >= 0 && v[0] - v[1] <= 180) ||
      (v[0] - v[1] <= -180 && v[0] - v[1] >= -360)
        ? 1
        : -1
    r *= sign
    return r
  }
  const c = Math.abs(v[1] - v[0]) % 360
  const d = c > 180 ? 360 - c : c
  return d
}

export function degreesToUnitVector(
  degrees: number = 0,
): [number, number] {
  let rad = (Math.PI * degrees) / 180
  let r = 1
  return [r * Math.cos(rad), r * Math.sin(rad)]
}

export function vector2FromDegreesAndMagnitude(
  angle: number = 0,
  magnitude: number = 1,
): [number, number] {
  const rad = (Math.PI * angle) / 180
  return [
    magnitude * Math.cos(rad),
    magnitude * Math.sin(rad),
  ]
}

export function unitVectorFromThisPointToThatPoint(
  a: Vector2 = [0, 0],
  b: Vector2 = [0, 0],
): Vector2 {
  if (a[0] === b[0] && a[1] === b[1]) return [0, 0]
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  return toUnitVector([dx, dy])
}

export function v2ToString(v: Vector2): string {
  const magn = magnitude(v)
  const upNess01 = v[1] / magn
  const leftNess01 = v[0] / magn
  let string = `(${v[0]}, ${v[1]})`
  if (magn === 0) return string
  string += ` | magnitude: ${magn.toFixed(2)}`

  if (upNess01 > 0.5) string += ` | up`
  else if (upNess01 < -0.5) string += ` | down`

  if (leftNess01 > 0.5) string += ` | left`
  else if (leftNess01 < -0.5) string += ` | right`

  return string
}
