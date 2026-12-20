export function createGameInput() {
  const held = new Map()
  const pending = new Set()

  return {
    press(source, action) {
      if (held.has(source)) return
      held.set(source, action)
      pending.add(action)
    },
    release(source) {
      held.delete(source)
    },
    clear() {
      held.clear()
      pending.clear()
    },
    sample(state) {
      // Keep a tap even if the pointer was released before the next physics step.
      state.left = state.right = state.down = state.jump = false
      state.jumpPressed = pending.has('jump')
      for (const action of pending) state[action] = true
      pending.clear()
      for (const action of held.values()) state[action] = true
    }
  }
}

export function touchAction(x, y, { direct, fly }) {
  if (!direct || fly || x >= 0.5) return 'jump'
  if (y >= 0.65) return 'down'
  return x < 0.25 ? 'left' : 'right'
}
