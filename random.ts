import { pointIsInsideCircle } from './math/math'

export function fromArray<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function sign() {
  return Math.random() > 0.5 ? 1 : -1
}

export function lottery(
  odds: number = 1,
  outOf: number = 10,
): boolean {
  return Math.random() < odds / outOf
}

export function between(
  start: number = 1,
  end: number = 10,
) {
  const lesser = Math.min(start, end)
  const greater = Math.max(start, end)
  const diff = greater - lesser
  return Math.random() * diff + lesser
}

export function intBetweenInclusive(
  start: number = 1,
  end: number = 10,
) {
  return Math.floor(between(start, end + 1))
}

export function insideCircle(
  radius: number,
): [number, number] {
  const newCoords = (): [number, number] => {
    return [
      Math.random() * (radius || 0) * 2 - (radius || 0),
      Math.random() * (radius || 0) * 2 - (radius || 0),
    ]
  }
  let coords = newCoords()
  while (
    !pointIsInsideCircle(
      0,
      0,
      coords[0],
      coords[1],
      radius || 0,
    )
  )
    coords = newCoords()
  return coords
}
