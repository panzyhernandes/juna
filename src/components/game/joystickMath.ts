export function getJoystickVector(dx: number, dy: number, radius: number, deadZone: number) {
  const distance = Math.hypot(dx, dy)
  if (radius <= 0 || distance === 0) return { x: 0, y: 0, offsetX: 0, offsetY: 0 }

  const strength = Math.min(distance / radius, 1)
  const directionX = dx / distance
  const directionY = dy / distance
  const zone = Number.isFinite(deadZone) ? Math.min(1, Math.max(0, deadZone)) : 0
  const magnitude = strength > zone ? (strength - zone) / (1 - zone) : 0

  return {
    x: magnitude ? directionX * magnitude : 0,
    y: magnitude ? directionY * magnitude : 0,
    offsetX: directionX * strength,
    offsetY: directionY * strength
  }
}
