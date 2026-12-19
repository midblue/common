function id() {
  return Math.random().toString(36).slice(2)
}

type KeyEventType = 'keydown' | 'keyup'

/** The bits of a KeyboardEvent we use, for projects without DOM types (server-side tsconfigs). */
interface KeyEventStub {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  altKey: boolean
  preventDefault: () => void
  stopPropagation: () => void
}

/** The real KeyboardEvent when DOM types exist, otherwise the stub above. */
type KeyEvent = typeof globalThis extends {
  KeyboardEvent: { prototype: infer E }
}
  ? E
  : KeyEventStub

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
    event: KeyEvent,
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

// * typed loosely so this file compiles without DOM types
const win = (globalThis as any).window
if (win) {
  win.addEventListener('keydown', (event: KeyEvent) =>
    handleEvent(event, 'keydown'),
  )
  win.addEventListener('keyup', (event: KeyEvent) =>
    handleEvent(event, 'keyup'),
  )
}

async function handleEvent(
  event: KeyEvent,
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
