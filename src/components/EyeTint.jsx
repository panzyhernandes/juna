import { useEffect, useRef, useState } from 'react'

const EYES = [
  { cx: 440, cy: 296, rx: 34, ry: 32 },
  { cx: 556, cy: 272, rx: 34, ry: 32 }
]

function luma(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function clamp(value) {
  return Math.max(0, Math.min(255, Math.round(value)))
}

function hexToRgb(hex) {
  const value = hex.replace('#', '')
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16)
  ]
}

function paintIris(data, width, height, source, tint, pupil) {
  const [lr, lg, lb] = hexToRgb(tint)
  const amount = 0.82

  EYES.forEach((eye) => {
    const y0 = Math.max(0, Math.floor(eye.cy - eye.ry))
    const y1 = Math.min(height - 1, Math.ceil(eye.cy + eye.ry))
    const x0 = Math.max(0, Math.floor(eye.cx - eye.rx))
    const x1 = Math.min(width - 1, Math.ceil(eye.cx + eye.rx))

    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const nx = (x - eye.cx) / eye.rx
        const ny = (y - eye.cy) / eye.ry
        if (nx * nx + ny * ny > 1) continue

        const index = (y * width + x) * 4
        const r = source[index]
        const g = source[index + 1]
        const b = source[index + 2]
        const a = source[index + 3]
        const level = luma(r, g, b)
        if (a < 200 || level > 160 || level < 16) continue
        if (r > 185 && g > 120 && b > 90) continue

        data[index] = clamp(r * (1 - amount) + lr * (level / 255) * amount * 1.35)
        data[index + 1] = clamp(g * (1 - amount) + lg * (level / 255) * amount * 1.35)
        data[index + 2] = clamp(b * (1 - amount) + lb * (level / 255) * amount * 1.35)
        data[index + 3] = a

        if (pupil === 'slit' && Math.abs(x - eye.cx) < 3.2 && Math.abs(y - eye.cy) < eye.ry * 0.72) {
          data[index] = 12
          data[index + 1] = 4
          data[index + 2] = 6
        }
        if (pupil === 'bar' && Math.abs(y - eye.cy) < 3.2 && Math.abs(x - eye.cx) < eye.rx * 0.62) {
          data[index] = 18
          data[index + 1] = 8
          data[index + 2] = 4
        }
        if (pupil === 'visor' && Math.abs(y - eye.cy) < 2.4 && Math.abs(x - eye.cx) < eye.rx * 0.7) {
          data[index] = 225
          data[index + 1] = 16
          data[index + 2] = 16
        }
      }
    }
  })
}

export function EyeTint({ tint, pupil }) {
  const imageRef = useRef(null)
  const canvasRef = useRef(null)
  const sourceRef = useRef(null)
  const [pop, setPop] = useState(false)

  useEffect(() => {
    const image = imageRef.current
    const canvas = canvasRef.current
    if (!image || !canvas) return undefined

    let cancelled = false

    function render() {
      if (cancelled || !image.naturalWidth) return
      const width = image.naturalWidth
      const height = image.naturalHeight
      if (!sourceRef.current || sourceRef.current.width !== width) {
        const scratch = document.createElement('canvas')
        scratch.width = width
        scratch.height = height
        const scratchContext = scratch.getContext('2d', { willReadFrequently: true })
        scratchContext.drawImage(image, 0, 0)
        sourceRef.current = scratchContext.getImageData(0, 0, width, height)
      }

      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      context.clearRect(0, 0, width, height)
      if (!tint) return

      const frame = context.createImageData(width, height)
      paintIris(frame.data, width, height, sourceRef.current.data, tint, pupil)
      context.putImageData(frame, 0, 0)
    }

    if (image.complete) render()
    image.addEventListener('load', render)
    setPop(false)
    const frame = window.requestAnimationFrame(() => {
      if (tint) setPop(true)
    })
    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
      image.removeEventListener('load', render)
    }
  }, [tint, pupil])

  return (
    <>
      <img ref={imageRef} src="/juna.png" alt="Avatar da JUNA, pronto para provar as lentes" />
      <canvas ref={canvasRef} className={pop ? 'eye-canvas is-on' : 'eye-canvas'} aria-hidden="true" />
    </>
  )
}
