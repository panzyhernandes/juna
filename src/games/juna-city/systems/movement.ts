const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
} as const

type Direction = keyof typeof directions
const keyDirections = new Map<string, Direction>([
  ['KeyW', 'up'], ['ArrowUp', 'up'],
  ['KeyS', 'down'], ['ArrowDown', 'down'],
  ['KeyA', 'left'], ['ArrowLeft', 'left'],
  ['KeyD', 'right'], ['ArrowRight', 'right'],
])

export function createMovement() {
  const keys = new Map<string, Direction>()
  let stick: Direction | null = null
  let strength = 0

  return {
    key(code: string, down: boolean) {
      const direction = keyDirections.get(code)
      if (!direction) return false
      if (!down) keys.delete(code)
      else if (!keys.has(code)) keys.set(code, direction)
      return true
    },
    joystick(x: number, y: number) {
      const horizontal = Math.abs(x) > Math.abs(y)
      strength = Math.min(1, Math.max(Math.abs(x), Math.abs(y)))
      stick = !strength ? null : horizontal ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down')
    },
    reset() {
      keys.clear()
      stick = null
      strength = 0
    },
    sample() {
      let direction: Direction | null = null
      for (const pressed of keys.values()) direction = pressed
      direction ??= stick
      const power = keys.size ? 1 : strength
      return direction ? { direction, x: directions[direction].x * power, y: directions[direction].y * power } : null
    },
  }
}

export type Movement = ReturnType<typeof createMovement>
