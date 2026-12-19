import { useEffect, useRef } from 'react'
import { AVATAR_LAYER_LAYOUT, AVATAR_STAGE, wardrobeById } from '../data/wardrobe'

const LAYER_ORDER = ['doll', 'bottom', 'top', 'hair']
const cache = new Map()

function loadImage(url) {
  const hit = cache.get(url)
  if (hit) return hit
  const pending = new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Falha ao carregar ${url}`))
    img.src = url
  })
  cache.set(url, pending)
  return pending
}

function drawLayer(ctx, slot, img) {
  const layout = AVATAR_LAYER_LAYOUT[slot]
  const { width: W, height: H } = AVATAR_STAGE

  if (layout?.fill) {
    ctx.drawImage(img, 0, 0, W, H)
    return
  }

  const tw = W * layout.w
  const scale = tw / img.width
  const th = img.height * scale
  const x = W * layout.cx - tw / 2
  const y = H * layout.cy - th / 2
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
          layers.push({ slot, img })
        } catch {
          /* ignora peca quebrada */
        }
      }

      if (cancelled) return
      ctx.clearRect(0, 0, W, H)
      layers.forEach(({ slot, img }) => drawLayer(ctx, slot, img))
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