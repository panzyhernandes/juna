import { AVATAR_STAGE, avatarLayoutForPiece, wardrobeById } from '../data/wardrobe'

const LAYER_ORDER = ['doll', 'bottom', 'top', 'eyes', 'hair']
const imageCache = new Map()
const boundsCache = new Map()

function alphaBounds(img) {
  const w = img.naturalWidth
  const h = img.naturalHeight
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { top: 0, left: 0, bottom: 1, right: 1 }

  ctx.drawImage(img, 0, 0)
  const { data } = ctx.getImageData(0, 0, w, h)
  let top = h
  let bottom = 0
  let left = w
  let right = 0
  let found = false

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        found = true
        if (y < top) top = y
        if (y > bottom) bottom = y
        if (x < left) left = x
        if (x > right) right = x
      }
    }
  }

  if (!found) return { top: 0, left: 0, bottom: 1, right: 1 }
  return { top: top / h, left: left / w, bottom: bottom / h, right: right / w }
}

function loadImage(url) {
  const hit = imageCache.get(url)
  if (hit) return hit

  const pending = new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      if (!boundsCache.has(url)) boundsCache.set(url, alphaBounds(img))
      resolve(img)
    }
    img.onerror = () => reject(new Error(`Falha ao carregar ${url}`))
    img.src = url
  })

  imageCache.set(url, pending)
  return pending
}

export function layerPlacement(layout, img, bounds) {
  const { width: W, height: H } = AVATAR_STAGE

  if (layout?.scale != null && layout.anchor === 'bottom') {
    const w = W * layout.scale
    const h = img.naturalHeight * (w / img.naturalWidth)
    return { x: (W - w) / 2, y: H - h, w, h }
  }

  if (layout?.fill) {
    return { x: 0, y: 0, w: W, h: H }
  }

  const visibleWidth = bounds.right - bounds.left
  const useVisibleWidth = layout.visibleW != null && visibleWidth > 0
  const w = W * (useVisibleWidth ? layout.visibleW / visibleWidth : (layout.w ?? layout.visibleW))
  const scale = w / img.naturalWidth
  const h = img.naturalHeight * scale
  const centerX = useVisibleWidth ? (bounds.left + bounds.right) / 2 : 0.5
  const x = W * layout.cx - w * centerX
  let y

  if (layout.shoulderY != null) {
    const band = layout.shoulderBand ?? 0
    const bandY = bounds.top + (bounds.bottom - bounds.top) * band
    y = H * layout.shoulderY - bandY * h
    if (layout.hemY != null) {
      const hemBottom = y + bounds.bottom * h
      y += H * layout.hemY - hemBottom
    }
  } else if (layout.hemY != null) {
    y = H * layout.hemY - bounds.bottom * h
  } else if (layout.waistY != null) {
    const band = layout.waistBand ?? 0
    const bandY = bounds.top + (bounds.bottom - bounds.top) * band
    y = H * layout.waistY - bandY * h
  } else if (layout.eyeLineY != null) {
    const band = layout.eyeBand ?? 0.5
    const bandY = bounds.top + (bounds.bottom - bounds.top) * band
    y = H * layout.eyeLineY - bandY * h
  } else {
    y = H * layout.cy - h / 2
  }

  if (layout.nudgeY) y += H * layout.nudgeY

  return { x, y, w, h }
}

function drawLayer(ctx, slot, pieceId, img, bounds) {
  const layout = avatarLayoutForPiece(slot, pieceId)
  const { x, y, w, h } = layerPlacement(layout, img, bounds)
  ctx.drawImage(img, x, y, w, h)
}

export async function paintOutfit(ctx, outfit) {
  const { width: W, height: H } = AVATAR_STAGE
  const layers = []

  for (const slot of LAYER_ORDER) {
    const piece = wardrobeById(outfit?.[slot])
    if (!piece?.image) continue
    try {
      const img = await loadImage(piece.image)
      const bounds = boundsCache.get(piece.image)
      layers.push({ slot, pieceId: outfit[slot], img, bounds })
    } catch {
      /* ignora peca quebrada */
    }
  }

  ctx.clearRect(0, 0, W, H)
  layers.forEach(({ slot, pieceId, img, bounds }) => drawLayer(ctx, slot, pieceId, img, bounds))
}

export async function renderOutfitToDataUrl(outfit, type = 'image/jpeg', quality = 0.88) {
  const canvas = document.createElement('canvas')
  canvas.width = AVATAR_STAGE.width
  canvas.height = AVATAR_STAGE.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Não deu para montar o avatar.')

  await paintOutfit(ctx, outfit)
  return canvas.toDataURL(type, quality)
}

export function outfitReady(outfit) {
  return Boolean(outfit?.doll && wardrobeById(outfit.doll))
}