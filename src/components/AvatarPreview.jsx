import { useEffect, useRef } from 'react'
import { AVATAR_STAGE, avatarLayoutForPiece, wardrobeById } from '../data/wardrobe'

const GARMENT_SLOTS = new Set(['bottom', 'top'])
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

function layerRect(slot, pieceId, img, bounds) {
  const layout = avatarLayoutForPiece(slot, pieceId)
  const { width: W, height: H } = AVATAR_STAGE

  if (layout?.scale != null && layout.anchor === 'bottom') {
    const w = W * layout.scale
    const h = img.naturalHeight * (w / img.naturalWidth)
    return { x: (W - w) / 2, y: H - h, w, h, maskGrow: 1 }
  }

  if (layout?.fill) {
    return { x: 0, y: 0, w: W, h: H, maskGrow: 1 }
  }

  const w = W * layout.w
  const scale = w / img.naturalWidth
  const h = img.naturalHeight * scale
  const x = W * layout.cx - w / 2
  let y

  if (layout.hemY != null) {
    y = H * layout.hemY - bounds.bottom * h
  } else if (layout.waistY != null) {
    const band = layout.waistBand ?? 0
    const bandY = bounds.top + (bounds.bottom - bounds.top) * band
    y = H * layout.waistY - bandY * h
  } else {
    y = H * layout.cy - h / 2
  }

  return { x, y, w, h, maskGrow: layout.maskGrow ?? 1 }
}

function drawImageRect(ctx, img, rect) {
  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h)
}

/** Apaga o corpo da boneca onde a roupa cobre (alpha da peca). */
function maskBodyUnderGarment(ctx, img, rect) {
  const grow = rect.maskGrow ?? 1.04
  const w = rect.w * grow
  const h = rect.h * grow
  const x = rect.x - (w - rect.w) / 2
  const y = rect.y - (h - rect.h) / 2

  ctx.globalCompositeOperation = 'destination-out'
  ctx.drawImage(img, x, y, w, h)
  ctx.globalCompositeOperation = 'source-over'
}

export function AvatarPreview({ outfit }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { width: W, height: H } = AVATAR_STAGE
    let cancelled = false

    async function paint() {
      const prepared = []
      for (const slot of ['doll', 'bottom', 'top', 'hair']) {
        const piece = wardrobeById(outfit?.[slot])
        if (!piece?.image) continue
        try {
          const img = await loadImage(piece.image)
          if (cancelled) return
          const bounds = boundsCache.get(piece.image)
          prepared.push({ slot, pieceId: outfit[slot], img, bounds })
        } catch {
          /* ignora peca quebrada */
        }
      }

      if (cancelled) return
      ctx.clearRect(0, 0, W, H)

      const doll = prepared.find((layer) => layer.slot === 'doll')
      if (doll) {
        const rect = layerRect(doll.slot, doll.pieceId, doll.img, doll.bounds)
        drawImageRect(ctx, doll.img, rect)
      }

      const garments = prepared.filter((layer) => GARMENT_SLOTS.has(layer.slot))
      const garmentDraws = garments.map((layer) => ({
        ...layer,
        rect: layerRect(layer.slot, layer.pieceId, layer.img, layer.bounds)
      }))

      garmentDraws.forEach(({ img, rect }) => maskBodyUnderGarment(ctx, img, rect))
      garmentDraws.forEach(({ img, rect }) => drawImageRect(ctx, img, rect))

      const hair = prepared.find((layer) => layer.slot === 'hair')
      if (hair) {
        const rect = layerRect(hair.slot, hair.pieceId, hair.img, hair.bounds)
        drawImageRect(ctx, hair.img, rect)
      }
    }

    paint()
    return () => {
      cancelled = true
    }
  }, [outfit])

  return (
    <canvas
      ref={canvasRef}
      className="avatar-canvas"
      width={AVATAR_STAGE.width}
      height={AVATAR_STAGE.height}
      aria-hidden
    />
  )
}