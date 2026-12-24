import { GROUND } from './challengeLevels.js'

// Keep one image instance per URL across frames, phases and remounts of the game.
const images = new Map()

function getImage(src) {
  if (!images.has(src)) {
    const image = new Image()
    images.set(src, image)
    image.src = src
  }
  return images.get(src)
}

function isReady(image) {
  return image.complete && image.naturalWidth > 0
}

export function preloadChristmasScenery(level) {
  if (!level) return
  if (level.background) getImage(level.background)
  level.platforms?.forEach(({ sprite }) => {
    if (sprite) getImage(sprite.src)
  })
  level.hazards?.forEach(({ sprite }) => {
    if (sprite) getImage(sprite.src)
  })
}

export function drawChristmasBackground(context, src, width, height) {
  const image = getImage(src)
  if (!isReady(image)) return false
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const w = image.naturalWidth * scale
  const h = image.naturalHeight * scale
  // The scene stays fixed to the camera and keeps its snowy lower edge.
  context.drawImage(image, (width - w) / 2, height - h, w, h)
  return true
}

export function drawChristmasPits(context, gaps, camera, width, height) {
  for (const [left, right] of gaps) {
    const x = left - camera
    const edge = right - camera
    if (edge < 0 || x > width) continue

    // Cover the backdrop's uninterrupted snow only where the physical floor ends.
    const depth = context.createLinearGradient(0, GROUND, 0, height)
    depth.addColorStop(0, '#293a5d')
    depth.addColorStop(0.55, '#18253e')
    depth.addColorStop(1, '#091225')
    context.fillStyle = depth
    context.fillRect(x, GROUND, edge - x, height - GROUND)

    const wall = context.createLinearGradient(0, GROUND, 0, height)
    wall.addColorStop(0, '#94a6c2')
    wall.addColorStop(0.24, '#526686')
    wall.addColorStop(1, '#101b30')
    context.fillStyle = wall
    context.beginPath()
    context.moveTo(x, GROUND)
    context.lineTo(x + 10, GROUND + 13)
    context.lineTo(x + 6, GROUND + 30)
    context.lineTo(x + 18, GROUND + 60)
    context.lineTo(x + 22, height)
    context.lineTo(x, height)
    context.moveTo(edge, GROUND)
    context.lineTo(edge - 10, GROUND + 12)
    context.lineTo(edge - 5, GROUND + 28)
    context.lineTo(edge - 15, GROUND + 57)
    context.lineTo(edge - 20, height)
    context.lineTo(edge, height)
    context.fill()
  }
}

export function drawChristmasObstacle(context, { sprite, hitbox }, camera, width) {
  const x = sprite.x - camera
  if (x + sprite.w < 0 || x > width) return
  const image = getImage(sprite.src)
  if (isReady(image)) {
    context.drawImage(image, ...sprite.crop, x, sprite.y, sprite.w, sprite.h)
    return
  }
  context.fillStyle = hitbox ? '#276d99' : '#775750'
  context.fillRect(x, sprite.y, sprite.w, sprite.h)
}
