export type Vector3 = [number, number, number]

export const zero: Vector3 = [0, 0, 0]
export const up: Vector3 = [0, 0, 1]
export const down: Vector3 = [0, 0, -1]
export const left: Vector3 = [-1, 0, 0]
export const right: Vector3 = [1, 0, 0]
export const forward: Vector3 = [0, 1, 0]
export const backward: Vector3 = [0, -1, 0]

export function toUnitVector(
  x: number = 0,
  y: number = 0,
  z: number = 0,
): [number, number, number] {
  const mag = magnitude(x, y, z)
  if (mag === 0) return [0, 0, 0]
  return [(x || 0) / mag, (y || 0) / mag, (z || 0) / mag]
}

export function angle01Between(
  a: Vector3,
  b: Vector3,
): number {
  const dot = dotProduct(a, b)
  const magA = Math.sqrt(
    a[0] * a[0] + a[1] * a[1] + a[2] * a[2],
  )
  const magB = Math.sqrt(
    b[0] * b[0] + b[1] * b[1] + b[2] * b[2],
  )

  const cosine = dot / (magA * magB)
  return (
    Math.acos(Math.min(Math.max(cosine, -1), 1)) /
    (Math.PI * 2)
  )
}

export function dotProduct(a: Vector3, b: Vector3): number {
  return (
    (a[0] || 0) * (b[0] || 0) +
    (a[1] || 0) * (b[1] || 0) +
    (a[2] || 0) * (b[2] || 0)
  )
}
export function crossProduct(
  a: Vector3,
  b: Vector3,
): Vector3 {
  return [
    (a[1] || 0) * (b[2] || 0) - (a[2] || 0) * (b[1] || 0),
    (a[2] || 0) * (b[0] || 0) - (a[0] || 0) * (b[2] || 0),
    (a[0] || 0) * (b[1] || 0) - (a[1] || 0) * (b[0] || 0),
  ]
}

export function magnitude(
  x: number = 0,
  y: number = 0,
  z: number = 0,
): number {
  return (x ** 2 + y ** 2 + z ** 2) ** 0.5
}

export function rotateAroundPoint(
  v3: Vector3,
  angle01: number,
  axis: 'x' | 'y' | 'z' = 'z',
  point: Vector3 = [0, 0, 0],
): Vector3 {
  const angleRad = angle01 * Math.PI * 2 // Convert to radians
  const cos = Math.cos(angleRad)
  const sin = Math.sin(angleRad)

  // Translate vector to origin
  const translatedX = v3[0] - point[0]
  const translatedY = v3[1] - point[1]
  const translatedZ = v3[2] - point[2]

  let rotatedX, rotatedY, rotatedZ
  if (axis === 'x') {
    // Rotate around X axis
    rotatedX = translatedX
    rotatedY = translatedY * cos - translatedZ * sin
    rotatedZ = translatedY * sin + translatedZ * cos
  } else if (axis === 'y') {
    // Rotate around Y axis
    rotatedX = translatedX * cos + translatedZ * sin
    rotatedY = translatedY
    rotatedZ = -translatedX * sin + translatedZ * cos
  } else {
    // Rotate around Z axis
    rotatedX = translatedX * cos - translatedY * sin
    rotatedY = translatedX * sin + translatedY * cos
    rotatedZ = translatedZ
  }
  // Translate back to original position
  return [
    rotatedX + point[0],
    rotatedY + point[1],
    rotatedZ + point[2],
  ]
}

export function reverse(v3: Vector3): Vector3 {
  return [-v3[0], -v3[1], -v3[2]]
}

export function add(a: Vector3, b: Vector3): Vector3 {
  return [
    (a[0] || 0) + (b[0] || 0),
    (a[1] || 0) + (b[1] || 0),
    (a[2] || 0) + (b[2] || 0),
  ]
}
export function subtract(a: Vector3, b: Vector3): Vector3 {
  return [
    (a[0] || 0) - (b[0] || 0),
    (a[1] || 0) - (b[1] || 0),
    (a[2] || 0) - (b[2] || 0),
  ]
}
export function multiply(a: Vector3, b: Vector3): Vector3 {
  return [
    (a[0] || 0) * (b[0] || 0),
    (a[1] || 0) * (b[1] || 0),
    (a[2] || 0) * (b[2] || 0),
  ]
}
export function divide(a: Vector3, b: Vector3): Vector3 {
  return [
    (a[0] || 0) / (b[0] || 1),
    (a[1] || 0) / (b[1] || 1),
    (a[2] || 0) / (b[2] || 1),
  ]
}

export function scale(
  v3: Vector3,
  scalar: number,
): Vector3 {
  return [
    (v3[0] || 0) * scalar,
    (v3[1] || 0) * scalar,
    (v3[2] || 0) * scalar,
  ]
}

export function toString(v3: Vector3): string {
  const magn = magnitude(v3[0], v3[1], v3[2])
  const downNess01 = v3[2] / magn
  const leftNess01 = v3[0] / magn
  const forwardNess01 = v3[1] / magn
  let string = `(${v3[0]}, ${v3[1]}, ${v3[2]})`
  if (magn === 0) return string
  string += ` | magnitude: ${magn.toFixed(2)}`

  if (downNess01 > 0.5) string += ` | down`
  else if (downNess01 < -0.5) string += ` | up`

  if (leftNess01 > 0.5) string += ` | left`
  else if (leftNess01 < -0.5) string += ` | right`

  if (forwardNess01 > 0.5) string += ` | forward`
  else if (forwardNess01 < -0.5) string += ` | backward`

  return string
}
