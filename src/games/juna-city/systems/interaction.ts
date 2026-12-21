import type { Npc } from '../config/npcs'

export type Point = { x: number; y: number }
export type Target = Point & {
  id: string
  kind: 'talk' | 'enter' | 'exit'
  label: string
  radius: number
  minY?: number
  use: () => void
}

export function nearestTarget(origin: Point, targets: readonly Target[]) {
  let nearest: Target | null = null
  let best = Infinity
  for (const target of targets) {
    if (target.minY !== undefined && origin.y < target.minY) continue
    const squared = (origin.x - target.x) ** 2 + (origin.y - target.y) ** 2
    if (squared <= target.radius ** 2 && squared < best) {
      nearest = target
      best = squared
    }
  }
  return nearest
}

export type Conversation = { npc: Npc; line: string }
type View = { location: string; nearby: Target | null; dialogue: Conversation | null; pending: boolean }

export function createInteraction() {
  let view: View = { location: 'Praça Central', nearby: null, dialogue: null, pending: false }
  const listeners = new Set<() => void>()

  function publish(next: View) {
    view = next
    for (const listener of listeners) listener()
  }

  return {
    read: () => view,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    enter(location: string, pending = false) {
      publish({ location, nearby: null, dialogue: null, pending })
    },
    nearby(next: Target | null) {
      if (next !== view.nearby) publish({ ...view, nearby: next })
    },
    use() {
      if (view.dialogue || !view.nearby) return false
      view.nearby.use()
      return true
    },
    talk(npc: Npc) {
      if (!view.dialogue) publish({ ...view, dialogue: { npc, line: 'start' } })
    },
    respond(index: number) {
      const current = view.dialogue
      if (!current) return
      const choice = current.npc.dialogue[current.line]?.choices[index]
      if (!choice) return
      const line = choice.next
      publish({ ...view, dialogue: line && current.npc.dialogue[line] ? { npc: current.npc, line } : null })
    },
    close() {
      if (view.dialogue) publish({ ...view, dialogue: null })
    },
  }
}

export type Interaction = ReturnType<typeof createInteraction>
