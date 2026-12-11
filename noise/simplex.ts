import { getGradient, gradHash } from './utils'

export function simplexNoise(x: number, y: number): number {
  const F2 = 0.5 * (Math.sqrt(3.0) - 1.0)
  const s = (x + y) * F2
  const i = Math.floor(x + s)
  const j = Math.floor(y + s)

  const G2 = (3.0 - Math.sqrt(3.0)) / 6.0
  const t = (i + j) * G2
  const X0 = i - t
  const Y0 = j - t

  const x0 = x - X0
  const y0 = y - Y0

  let i1, j1
  if (x0 > y0) {
    i1 = 1
    j1 = 0
  } else {
    i1 = 0
    j1 = 1
  }

  const x1 = x0 - i1 + G2
  const y1 = y0 - j1 + G2
  const x2 = x0 - 1.0 + 2.0 * G2
  const y2 = y0 - 1.0 + 2.0 * G2

  const ii = i & 255
  const jj = j & 255

  const t0 = 0.5 - x0 * x0 - y0 * y0
  const t1 = 0.5 - x1 * x1 - y1 * y1
  const t2 = 0.5 - x2 * x2 - y2 * y2

  let n0, n1, n2

  if (t0 < 0) n0 = 0.0
  else {
    const t0_2 = t0 * t0
    const g0 = getGradient(gradHash(ii, jj))
    n0 = t0_2 * t0_2 * (g0.x * x0 + g0.y * y0) * 70.0
  }

  if (t1 < 0) n1 = 0.0
  else {
    const t1_2 = t1 * t1
    const g1 = getGradient(gradHash(ii + i1, jj + j1))
    n1 = t1_2 * t1_2 * (g1.x * x1 + g1.y * y1) * 70.0
  }

  if (t2 < 0) n2 = 0.0
  else {
    const t2_2 = t2 * t2
    const g2 = getGradient(gradHash(ii + 1, jj + 1))
    n2 = t2_2 * t2_2 * (g2.x * x2 + g2.y * y2) * 70.0
  }

  return (n0 + n1 + n2 + 1) / 2
}
