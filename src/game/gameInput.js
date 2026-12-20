export function createGameInput() {
  const held = new Map()
  const pending = new Set()
  let joystickX = 0
  let joystickDown = false

  return {
    press(source, action) {
      if (held.has(source)) return
      held.set(source, action)
      pending.add(action)
    },
    release(source) {
      held.delete(source)
    },
    setJoystick(x, y) {
      joystickX = x
      joystickDown = y >= 0.55
    },
    clear() {
      held.clear()
      pending.clear()
      joystickX = 0
      joystickDown = false
    },
    sample(state) {
      // Keep a tap even if the pointer was released before the next physics step.
      state.left = state.right = state.down = state.jump = false
      state.jumpPressed = pending.has('jump')
      for (const action of pending) state[action] = true
      pending.clear()
      for (const action of held.values()) state[action] = true
      state.analogX = joystickX
      state.down ||= joystickDown
    }
  }
}

export function groundVelocity(vx, press, max, friction) {
  const acceleration = 0.55
  if (press.left || press.right) {
    vx += (Number(Boolean(press.right)) - Number(Boolean(press.left))) * acceleration
  } else if (press.analogX) {
    const target = press.analogX * max
    vx += Math.max(-acceleration, Math.min(acceleration, target - vx))
  } else {
    vx *= friction
  }
  return Math.max(-max, Math.min(max, vx))
}

export function touchAction(x, y, { direct, fly }) {
  if (!direct || fly || x >= 0.5) return 'jump'
  if (y >= 0.65) return 'down'
  return x < 0.25 ? 'left' : 'right'
}
