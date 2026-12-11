export class TypedEventEmitter<
  T extends Record<string, any>,
> {
  private listeners: {
    [K in keyof T]?: ((event: T[K]) => void)[]
  } = {}

  addEventListener = this.on
  removeEventListener = this.off

  on<K extends keyof T>(
    event: K,
    listener: (event: T[K]) => void,
  ) {
    this.listeners[event] = this.listeners[event] || []
    this.listeners[event]!.push(listener)
  }

  emit<K extends keyof T>(event: K, data: T[K]) {
    this.listeners[event]?.forEach((listener) =>
      listener(data),
    )
  }

  off<K extends keyof T>(
    event: K,
    listener: (event: T[K]) => void,
  ) {
    this.listeners[event] = this.listeners[event]?.filter(
      (l) => l !== listener,
    )
  }
  offAll<K extends keyof T>(event: K) {
    this.listeners[event] = []
  }

  once<K extends keyof T>(
    event: K,
    listener: (event: T[K]) => void,
  ) {
    const wrappedListener = (event: T[K]) => {
      this.off(event, wrappedListener)
      listener(event)
    }
    this.on(event, wrappedListener)
  }

  clear<K extends keyof T>(event: K) {
    this.listeners[event] = []
  }
}
