import { useEffect, useRef } from 'react'
import { AVATAR_STAGE, avatarLayoutForPiece, wardrobeById } from '../data/wardrobe'

const LAYER_ORDER = ['doll', 'bottom', 'top', 'hair']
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

function drawLayer(ctx, slot, pieceId, img, bounds) {
  const layout = avatarLayoutForPiece(slot, pieceId)
  const { width: W, height: H } = AVATAR_STAGE

  if (layout?.scale != null && layout.anchor === 'bottom') {
    const tw = W * layout.scale
    const th = img.naturalHeight * (tw / img.naturalWidth)
    const x = (W - tw) / 2
    const y = H - th
    ctx.drawImage(img, x, y, tw, th)
    return
  }

  if (layout?.fill) {
    ctx.drawImage(img, 0, 0, W, H)
    return
  }

  const tw = W * layout.w
  const scale = tw / img.naturalWidth
  const th = img.naturalHeight * scale
  const x = W * layout.cx - tw / 2
  let y

  if (layout.shoulderY != null) {
    const band = layout.shoulderBand ?? 0
    const bandY = bounds.top + (bounds.bottom - bounds.top) * band
    y = H * layout.shoulderY - bandY * th
  } else if (layout.hemY != null) {
    y = H * layout.hemY - bounds.bottom * th
  } else if (layout.waistY != null) {
    const band = layout.waistBand ?? 0
    const bandY = bounds.top + (bounds.bottom - bounds.top) * band
    y = H * layout.waistY - bandY * th
  } else {
    y = H * layout.cy - th / 2
  }

  ctx.drawImage(img, x, y, tw, th)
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
      const layers = []
      for (const slot of LAYER_ORDER) {
        const piece = wardrobeById(outfit?.[slot])
        if (!piece?.image) continue
        try {
          const img = await loadImage(piece.image)
          if (cancelled) return
          const bounds = boundsCache.get(piece.image)
          layers.push({ slot, pieceId: outfit[slot], img, bounds })
        } catch {
          /* ignora peca quebrada */
        }
      }

      if (cancelled) return
      ctx.clearRect(0, 0, W, H)
      layers.forEach(({ slot, pieceId, img, bounds }) =>
        drawLayer(ctx, slot, pieceId, img, bounds)
      )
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