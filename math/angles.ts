export function radiansToDegrees(radians: number = 0) {
  return (180 * radians) / Math.PI
}

export function degreesToRadians(degrees: number = 0) {
  return (degrees * Math.PI) / 180
}

export function radiansTo01(radians: number = 0) {
  return radians / (2 * Math.PI)
}

export function degreesTo01(degrees: number = 0) {
  return (degrees % 360) / 360
}

export function mirrorAngleVerticallyDegrees(
  angle: number = 0,
) {
  return (180 - angle + 360) % 360
}
