export function pruneUndefinedOrNull<T extends object>(
  o: T,
): {
  [K in keyof T as T[K] extends undefined | null
    ? never
    : K]: Exclude<T[K], null>
} {
  return Object.fromEntries(
    Object.entries(o).filter(
      ([_, v]) => v !== undefined && v !== null,
    ),
  ) as any
}
export function prune<T extends object>(
  o: T,
  values: any[],
): Partial<T> {
  return Object.fromEntries(
    Object.entries(o).filter(
      ([_, v]) => !values.includes(v),
    ),
  ) as any
}

export function filter<T extends object>(
  o: T,
  values: any[] | ((val: any, key: keyof T) => any),
): Partial<T> {
  return Object.fromEntries(
    entries(o).filter(([k, v]) =>
      typeof values === 'function'
        ? !!values(v, k)
        : values.includes(v),
    ),
  ) as Partial<T>
}
export function pick<T extends object, K extends keyof T>(
  o: T,
  keys: K | K[],
): Pick<T, K> {
  const keysArray = Array.isArray(keys) ? keys : [keys]
  return Object.fromEntries(
    keysArray.map((key) => [key, o[key]]),
  ) as Pick<T, K>
}

export function omit<T extends object>(
  o: T,
  keys: keyof T | (keyof T)[],
): Partial<T> {
  const keysArray = Array.isArray(keys) ? keys : [keys]
  return Object.fromEntries(
    Object.entries(o).filter(
      ([key]) => !keysArray.includes(key as keyof T),
    ),
  ) as Partial<T>
}

export function keys<T extends object>(o: T): (keyof T)[] {
  return Object.keys(o) as (keyof T)[]
}
export function values<T extends object>(
  o: T,
): T[keyof T][] {
  return Object.values(o) as T[keyof T][]
}

export function entries<T extends object>(
  o: T,
): [keyof T, T[keyof T & string]][] {
  return Object.entries(o) as [
    keyof T,
    T[keyof T & string],
  ][]
}

export function fromEntries<T extends object>(
  entries: [keyof T, any][],
): T {
  return Object.fromEntries(entries) as T
}

export function map<
  T extends object,
  F extends (val: T[keyof T], key: keyof T, o: T) => any,
>(o: T, fn: F): Record<keyof T, ReturnType<F>> {
  return fromEntries(
    entries(o).map(([key, val]) => [key, fn(val, key, o)]),
  ) as Record<keyof T, ReturnType<F>>
}
