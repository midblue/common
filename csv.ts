import { object } from '.'

export function parseCsvString<T extends Object>(
  csvString: string,
): T[] {
  const lines = csvString.split('\n')
  const headers = splitCsvLine(lines[0]!).map((el) =>
    el.replace(/^["\r\t\n\s]+|["\r\t\n\s]+$/g, ''),
  ) as unknown as (keyof T)[]

  const data = lines
    .slice(1)
    .map((line) => {
      const values = splitCsvLine(line)

      return values.reduce((obj, value, index) => {
        const key = headers[index] || null
        if (!key) return obj
        const cleaned = value.trim()

        const isNumeric =
          key !== 'id' &&
          cleaned !== '' &&
          cleaned
            .split('')
            .every(
              (c) =>
                ['.', '-'].includes(c) ||
                (c >= '0' && c <= '9'),
            )

        obj[key] = (
          isNumeric ? +cleaned : cleaned
        ) as (typeof obj)[keyof T]
        return obj
      }, {} as T)
    })
    .filter((l) => Object.keys(l).length)
  return data
}
function splitCsvLine(line: string): string[] {
  const regex = /("([^"]|"")*"|[^,]+)/g
  return (
    line
      .match(regex)
      ?.map((v) =>
        v.replace(/^"(.*)"$/, '$1').replace(/""/g, '"'),
      ) ?? []
  )
}

export function toCSV<T extends Object>(
  data: T[],
  sortKeys?: (a: keyof T, b: keyof T) => number,
): string {
  const keys = Array.from(
    new Set(data.map((d) => object.keys(d)).flat()),
  )
  if (sortKeys) keys.sort(sortKeys)
  let csv = keys.join(',') + '\n'
  for (let entry of data) {
    csv +=
      keys.map((key) => entry[key] ?? '').join(',') + '\n'
  }
  return csv.trim()
}
