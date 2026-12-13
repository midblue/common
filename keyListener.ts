function id() {
  return Math.random().toString(36).slice(2)
}

type KeyEventType = 'keydown' | 'keyup'

interface KeyListener {
  id: string
  key: string
  modifiers?: {
    ctrl?: boolean
    shift?: boolean
    alt?: boolean
  }
  caseInsensitive?: boolean
  /** default: 'keydown' */
  eventType?: KeyEventType
  handler: (
    event: KeyboardEvent,
    next: () => void | Promise<void>,
  ) => void | Promise<void>
}

const listenerStack: KeyListener[] = []

export const currentlyHeldKeys = new Set<string>()

export function listen(listener: Omit<KeyListener, 'id'>) {
  // c.log('listen', listener)
  const newListener: KeyListener = {
    ...listener,
    eventType: listener.eventType || 'keydown',
    id: id(),
  }
  listenerStack.push(newListener)
  return newListener.id
}
export function unlisten(id: string) {
  const index = listenerStack.findIndex((l) => l.id === id)
  if (index === -1) return
  listenerStack.splice(index, 1)
}

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (event) =>
    handleEvent(event, 'keydown'),
  )
  window.addEventListener('keyup', (event) =>
    handleEvent(event, 'keyup'),
  )
}

async function handleEvent(
  event: KeyboardEvent,
  type: KeyEventType,
) {
  const key = event.key

  if (type === 'keydown') {
    currentlyHeldKeys.add(key)
  } else if (type === 'keyup') {
    currentlyHeldKeys.delete(key)
  }

  // console.log('handleEvent', { key })

  const handlers = listenerStack
    .filter((l) => {
      const matchesEventType = l.eventType === type

      const matchesKey =
        l.key === key ||
        (l.caseInsensitive &&
          l.key.toLowerCase() === key.toLowerCase())

      const matchesModifiers =
        !l.modifiers ||
        ((!!l.modifiers.ctrl === event.ctrlKey ||
          !!l.modifiers.ctrl === event.metaKey) &&
          !!l.modifiers.shift === event.shiftKey &&
          !!l.modifiers.alt === event.altKey)

      return (
        matchesEventType && matchesKey && matchesModifiers
      )
    })
    .map((l) => l.handler)
    .toReversed()

  let i = 0
  const runNext = async (): Promise<void> => {
    const handler = handlers[i++]
    if (!handler) return

    let nextCalled = false
    const next = async () => {
      nextCalled = true
      await runNext()
    }

    await handler(event, next)

    // only continue automatically if next was called
    if (!nextCalled) return
  }

  await runNext()
}
