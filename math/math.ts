// roundTo:
// @param number (number) Initial number
// @param decimalPlaces (number) Number of decimal places to round to
// @param floor? (boolean) If true, uses floor instead of round.
//
export function r2( // "round to"
  number: number = 0,
  decimalPlaces: number = 2,
  floor?: boolean | `ceil`,
): number {
  if (floor === true)
    return (
      Math.floor(number * 10 ** decimalPlaces) /
      10 ** decimalPlaces
    )
  if (floor === `ceil`)
    return (
      Math.ceil(number * 10 ** decimalPlaces) /
      10 ** decimalPlaces
    )
  return (
    Math.round(number * 10 ** decimalPlaces) /
    10 ** decimalPlaces
  )
}

export function average(...args: number[]): number {
  args = args.filter((a) => typeof a === `number`)
  return args.reduce((a, b) => a + b, 0) / args.length
}

export function clamp(
  lowerBound: number = 0,
  n: number = 0,
  upperBound: number = 1,
) {
  return Math.min(Math.max(lowerBound, n), upperBound)
}

export function pointIsInsideCircle(
  centerX: number = 0,
  centerY: number = 0,
  pointX: number = 1,
  pointY: number = 1,
  radius: number = 0,
): boolean {
  return (
    ((pointX || 0) - (centerX || 0)) *
      ((pointX || 0) - (centerX || 0)) +
      ((pointY || 0) - (centerY || 0)) *
        ((pointY || 0) - (centerY || 0)) <=
    radius * radius
  )
}
