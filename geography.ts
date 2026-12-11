export const EARTH_CIRCUMFERENCE_M = 40075 * 1000

export const zeroedKmToLatLng = (
  /** positive x is east */
  xInZeroedKm: number,
  /** positive y is north */
  yInZeroedKm: number,
) => {
  const lng = xInZeroedKm * (360 / EARTH_CIRCUMFERENCE_M)
  const lat = yInZeroedKm * (360 / EARTH_CIRCUMFERENCE_M)
  return { lat, lng }
}

export const latLngToZeroedKm = (
  /** positive lat is north */
  lat: number,
  /** positive lng is east */
  lng: number,
) => {
  const xInZeroedKm = lng * (EARTH_CIRCUMFERENCE_M / 360)
  const yInZeroedKm = lat * (EARTH_CIRCUMFERENCE_M / 360)
  return { xInZeroedKm, yInZeroedKm }
}

export const coordsToDirection = (
  x: number,
  y: number,
): string => {
  const direction = Math.atan2(y, x)
  const directions = [
    'N',
    'NE',
    'E',
    'SE',
    'S',
    'SW',
    'W',
    'NW',
  ]
  return directions[
    Math.round(direction / (Math.PI / 4)) % 8
  ]
}

/**
 * @param angle - in degrees, 0 is east, positive is counterclockwise
 */
export const angleToDirection = (angle: number): string => {
  const effectiveAngle = (angle + 360) % 360
  const directions = [
    'E',
    'NE',
    'N',
    'NW',
    'W',
    'SW',
    'S',
    'SE',
  ]
  return directions[Math.round(effectiveAngle / 45) % 8]
}

export const metersPerSecondToKmPerHour = (
  metersPerSecond: number,
): number => {
  return metersPerSecond * 3.6
}

export const kmPerHourToMetersPerSecond = (
  kmPerHour: number,
): number => {
  return kmPerHour / 3.6
}
