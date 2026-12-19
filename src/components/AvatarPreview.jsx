import { useEffect, useRef } from 'react'
import { AVATAR_STAGE } from '../data/wardrobe'
import { paintOutfit } from '../utils/avatarRender'

export function AvatarPreview({ outfit }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let cancelled = false

    paintOutfit(ctx, outfit).then(() => {
      if (cancelled) return undefined
      return undefined
    })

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