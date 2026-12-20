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
  if (!level?.background) return
  getImage(level.background)
  level.platforms.forEach(({ sprite }) => {
    if (sprite) getImage(sprite.src)
  })
  level.hazards?.forEach(({ sprite }) => getImage(sprite.src))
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
