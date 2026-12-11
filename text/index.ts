import * as math from '..'
export { makeNounPlural } from './makeNounPlural'
export { makeVerbProgressive } from './makeVerbProgressive'

export function id(prefix = ``, length = 16) {
  let result = ''
  while (result.length < length)
    result = result + `${Math.random()}`.split(`.`)[1]
  return `${prefix}${result.slice(0, length)}`
}

export function stripHTMLLike(text?: string) {
  return text?.replace(/<[^>]+>/g, '')
}

export function percentToTextBar(
  percent: number,
  {
    length = 20,
    reverse = false,
  }: { length?: number; reverse?: boolean } = {},
) {
  const percentToUse = Math.min(1, Math.max(0, percent))
  return (
    `[` +
    (reverse
      ? ` `.repeat(
          length - Math.floor(percentToUse * length),
        )
      : ``) +
    `=`.repeat(Math.floor(percentToUse * length)) +
    (reverse
      ? ``
      : ` `.repeat(
          length - Math.floor(percentToUse * length),
        )) +
    `]`
  )
}

export function numberWithCommas(x: number) {
  let negative = false
  if (x < 0) {
    negative = true
    x = -x
  }
  if (x < 1000) return x
  const decimal = x % 1
  const total =
    Math.floor(x)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, `,`) +
    (decimal ? `${math.r2(decimal, 6)}`.substring(1) : ``)
  return (negative ? `-` : ``) + total
}

export function abbreviateNumber(
  number: number = 0,
  maxDecimalPlaces = 2,
) {
  const isNegative = number < 0
  if (isNegative) number = -number
  let output = ``
  if (number < 1000) output = `${math.r2(number, 0)}`
  else if (number < 1000000)
    output = `${math.r2(number / 1000, 0)}k`
  else if (number < 1000000000)
    output = `${math.r2(
      number / 1000000,
      Math.min(
        Math.max(
          maxDecimalPlaces,
          number / 1000000 / 10 < 1
            ? maxDecimalPlaces + 1
            : maxDecimalPlaces,
        ),
        2,
      ),
    )}M`
  else
    output = `${math.r2(
      number / 1000000000,
      Math.min(
        Math.max(
          maxDecimalPlaces,
          number / 1000000000 / 10 < 1
            ? maxDecimalPlaces + 1
            : maxDecimalPlaces,
        ),
        2,
      ),
    )}B`
  return (isNegative ? `-` : ``) + output
}

export function printList(
  list: string[],
  separator = `and`,
): string {
  if (!list || !Array.isArray(list) || !list.length)
    return ``
  if (list.length === 1) return list[0]!
  if (list.length === 2)
    return `${list[0]} ${separator} ${list[1]}`.trim()
  return (
    list.slice(0, list.length - 1).join(`, `) +
    `, ${separator} ` +
    list[list.length - 1]
  ).trim()
}

const skipWords = [
  `a`,
  `an`,
  `and`,
  `the`,
  `of`,
  `in`,
  `to`,
  `per`,
]
export function capitalize(
  string: string = ``,
  firstOnly = false,
): string {
  return (string || ``)
    .toLowerCase()
    .split(/[ -]/)
    .map((s, index) => {
      if (skipWords.includes(s) && index > 0) return s
      if (firstOnly && index > 0) return s
      return (
        s.substring(0, 1).toUpperCase() +
        s.substring(1).toLowerCase()
      )
    })
    .join(` `)
}

export function camelCaseToWords(
  string: string = ``,
  capitalizeFirst?: boolean,
): string {
  if (typeof string !== `string`) string = `${string}`
  let s = string.replace(/([A-Z])/g, ` $1`)
  if (capitalizeFirst)
    s = s.replace(/^./, (str) => str.toUpperCase())
  return s
}

/** camelCase */
export function toCamelCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) =>
      char.toUpperCase(),
    )
}

/** PascalCase */
export function toPascalCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) =>
      char.toUpperCase(),
    )
    .replace(/^(.)/, (_, char) => char.toUpperCase())
}

/** snake_case */
export function toSnakeCase(str: string): string {
  return str
    .replace(/([A-Z])/g, '_$1')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .toLowerCase()
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_')
}

/** kebab-case */
export function toKebabCase(str: string): string {
  return str
    .replace(/([A-Z])/g, '-$1')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .toLowerCase()
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-')
}

export function acronym(string: string = ``): string {
  return string
    .replace(/[^a-z A-Z]/g, ``)
    .split(` `)
    .map((s) => {
      if (skipWords.includes(s.toLowerCase())) return ``
      return s.substring(0, 1)
    })
    .filter((w) => w)
    .join(``)
    .toUpperCase()
}

export function msToTimeString(
  ms: number = 0,
  {
    short = false,
    verbose = false,
    secondsWithColon = false,
    allowMs = false,
  } = {},
): string {
  const negativePrefix = ms < 0 ? `-` : ``
  if (negativePrefix) ms *= -1
  let remainingSeconds = Math.floor(ms / 1000)

  let years: any = Math.floor(
    remainingSeconds / (60 * 60 * 24 * 365),
  )
  remainingSeconds -= years * 60 * 60 * 24 * 365

  let months: any = Math.floor(
    remainingSeconds / (60 * 60 * 24 * 31),
  )
  remainingSeconds -= months * 60 * 60 * 24 * 31

  let weeks: any = Math.floor(
    remainingSeconds / (60 * 60 * 24 * 7),
  )
  remainingSeconds -= weeks * 60 * 60 * 24 * 7

  let days: any = Math.floor(
    remainingSeconds / (60 * 60 * 24),
  )
  remainingSeconds -= days * 60 * 60 * 24

  let hours: any = Math.floor(remainingSeconds / (60 * 60))
  remainingSeconds -= hours * 60 * 60

  let minutes: any = Math.floor(remainingSeconds / 60)
  remainingSeconds -= minutes * 60

  let seconds: any = remainingSeconds
  if (seconds < 10 && (minutes > 0 || secondsWithColon))
    seconds = `0${seconds}`

  if (
    !years &&
    !months &&
    !weeks &&
    !days &&
    !hours &&
    !minutes
  )
    if (!seconds && allowMs)
      return `${negativePrefix}${ms}ms`
    else if (secondsWithColon)
      return `${negativePrefix}0:${seconds}`
    else
      return `${negativePrefix}${seconds}${verbose ? ` second${seconds === 1 ? '' : 's'}` : `s`}`

  if (!years && !months && !weeks && !days && !hours)
    return `${negativePrefix}${minutes}${verbose ? ` minute${minutes === 1 ? '' : 's'}` : `m`}`

  if (!years && !months && !weeks && !days)
    return `${negativePrefix}${hours}${verbose ? ` hour${hours === 1 ? '' : 's'}` : `h`}${
      !short && minutes
        ? ` ${minutes}${verbose ? ` minute${minutes === 1 ? '' : 's'}` : `m`}`
        : ``
    }`

  if (!years && !months && !weeks)
    return `${negativePrefix}${days}${verbose ? ` day${days === 1 ? '' : 's'}` : `d`}${
      !short && hours
        ? ` ${hours}${verbose ? ` hour${hours === 1 ? '' : 's'}` : `h`}`
        : ``
    }`

  if (!years && !months)
    return `${negativePrefix}${weeks}${verbose ? ` week${weeks === 1 ? '' : 's'}` : `w`}${
      !short && days
        ? ` ${days}${verbose ? ` day${days === 1 ? '' : 's'}` : `d`}`
        : ``
    }`

  if (!years)
    return `${negativePrefix}${months}${verbose ? ` month${months === 1 ? '' : 's'}` : `mo`}${
      !short && weeks
        ? ` ${weeks}${verbose ? ` week${weeks === 1 ? '' : 's'}` : `w`}`
        : ``
    }`

  return `${negativePrefix}${years}${verbose ? ` year${years === 1 ? '' : 's'}` : `y`}${
    !short && months
      ? ` ${months}${verbose ? ` month${months === 1 ? '' : 's'}` : `mo`}`
      : ``
  }`
}

export function bytesToSizeString(
  bytes: number,
  { short = false }: { short?: boolean } = {},
): string {
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const size = sizes[i] || 'B'
  return (
    Math.round(bytes / Math.pow(1024, i)) +
    (short ? size : ' ' + size)
  )
}

export function metersToDistanceString(
  meters: number,
  { short = false }: { short?: boolean } = {},
): string {
  if (meters < 1000) return `${meters}m`
  const km = abbreviateNumber(meters / 1000)
  return `${km} km`
}

export const currencyLabels = { usd: `$`, eur: `€` }

/** basename is the main part of a url, e.g. https://example.com/foo/bar/baz.html -> example.com */
export function urlToBasename(
  url: string | URL,
  { includeHttp = false }: { includeHttp?: boolean } = {},
): string {
  if (typeof url !== `string`) url = url.toString()
  if (includeHttp)
    return url.split(`/`).slice(0, 3).join(`/`)
  return (
    url.replace(/^https?:\/\/w*\.?/, ``).split(`/`)[0] || ''
  )
}

export function slugify(s: string = ``) {
  try {
    return encodeURIComponent(
      `${s || ``}`
        .replace(/_/g, `~`)
        .replace(/ /g, `_`)
        .replace(/\//g, `／`)
        .replace(/%/g, `%25`),
    )
  } catch (e) {
    return `${s || ``}`
      .replace(/_/g, `~`)
      .replace(/ /g, `_`)
      .replace(/\//g, `／`)
      .replace(/%/g, `%25`)
  }
}
export function unSlugify(s: string = ``) {
  try {
    return decodeURIComponent(`${s || ``}`)
      .replace(/_/g, ` `)
      .replace(/~/g, `_`)
      .replace(/／/, `/`)
      .replace(/%25/g, `%`)
  } catch (e) {
    return `${s || ``}`
      .replace(/_/g, ` `)
      .replace(/~/g, `_`)
      .replace(/／/, `/`)
      .replace(/%25/g, `%`)
  }
}

export function toHtml(text: string = ``) {
  return text.replace(/\n/g, `<br />`)
}

export function truncate(
  text: any,
  maxLength: number = 30,
  ellipsis = true,
) {
  if (typeof text !== `string`)
    text =
      typeof text === `object`
        ? JSON.stringify(text)
        : `${text}`
  if (text.length <= maxLength) return text
  // break on prev word
  const words = text.split(` `)
  let truncated = ``
  for (let i = 0; i < words.length; i++) {
    if (truncated.length + words[i].length > maxLength)
      break
    truncated += words[i] + ` `
  }
  if (truncated.length === 0)
    truncated = text.substring(0, maxLength)
  // Remove trailing punctuation
  truncated = truncated.replace(/[.,;:!?]+$/, ``)
  return truncated.trim() + (ellipsis ? `...` : ``)
}

/** Kevin => Kevin's, worlds => worlds' */
export function makeNounPossessive(noun: string): string {
  return `${noun}'s`.replace(/s's$/, `s'`)
}
