let batchDepth = 0
const pendingWatchers = new Set<() => void>()

function runBatch(fn: () => void) {
  batchDepth++
  try {
    fn()
  } finally {
    batchDepth--
    if (batchDepth === 0) {
      // Execute all pending watchers
      const watchersToRun = Array.from(pendingWatchers)
      pendingWatchers.clear()
      watchersToRun.forEach((watcher) => watcher())
    }
  }
}

export function ref<T>(
  initialValue: T,
): [get: () => T, set: (value: T) => void] {
  const observers = new Set<
    (currentValue: T, previousValue?: T) => any
  >()
  let currentValue = initialValue
  function get(): T {
    if (currentObserverStack.length)
      observers.add(
        currentObserverStack[
          currentObserverStack.length - 1
        ],
      )
    return currentValue
  }
  function set(newValue: T): void {
    if (currentValue === newValue) return
    let previousValue = currentValue
    currentValue = newValue

    runBatch(() => {
      observers.forEach((fn) => {
        fn(currentValue, previousValue)
      })
    })
  }
  return [get, set]
}

const currentObserverStack: Array<
  (newValue: any, oldValue?: any) => void
> = []

export function computed<T>(compute: () => T): () => T {
  const observers = new Set<
    (currentValue: T, previousValue?: T) => any
  >()
  let currentValue: T
  let isInitialized = false

  function get(): T {
    if (currentObserverStack.length)
      observers.add(
        currentObserverStack[
          currentObserverStack.length - 1
        ],
      )
    return currentValue
  }

  function recompute(newValue?: T, oldValue?: T) {
    const previousValue = currentValue

    // Push observer to track dependencies during computation
    currentObserverStack.push(recompute)
    const computedValue = compute()
    currentObserverStack.pop()

    if (isInitialized && computedValue === currentValue)
      return

    currentValue = computedValue

    if (isInitialized) {
      // Notify this computed's observers
      observers.forEach((fn) => {
        fn(currentValue, previousValue)
      })
    }

    isInitialized = true
  }

  // Initial computation
  recompute()

  return get
}

export function watch<T>(
  watchForChange: () => T,
  actOnChange: (newValue: T, oldValue?: T) => void,
  options?: { immediate?: boolean },
) {
  let lastValue: T
  let isFirstRun = true

  const watchForChangeWrapper = () => {
    if (batchDepth > 0) {
      // During batch update, queue this watcher to run after batch completes
      pendingWatchers.add(executeWatch)
      return
    }
    executeWatch()
  }

  const executeWatch = () => {
    currentObserverStack.push(watchForChangeWrapper)
    const newValue = watchForChange()
    currentObserverStack.pop()

    if (
      !isFirstRun &&
      JSON.stringify(newValue) === JSON.stringify(lastValue)
    )
      return

    if (!isFirstRun || options?.immediate) {
      actOnChange(newValue, lastValue)
    }

    lastValue = newValue
    isFirstRun = false
  }

  watchForChangeWrapper()
}
