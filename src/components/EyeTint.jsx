import { useEffect, useRef, useState } from 'react'

const EYES = [
  { cx: 440, cy: 296, rx: 34, ry: 32 },
  { cx: 564, cy: 272, rx: 40, ry: 34 }
]

const SPRITE = 180

const PALETTES = {
  uzumaki: ['#d7f3ff', '#5eb6ff', '#1d74e0', '#0c4eab', '#082a66'],
  kurama: ['#ffd0a0', '#ff5a32', '#d41414', '#7a0c0c', '#3a0606'],
  sabio: ['#fff4c4', '#ffd15a', '#f0a318', '#d97706', '#8a3e04'],
  circuit: ['#d9fffb', '#00e6d0', '#0a3d44', '#06303a', '#031018'],
  glitch: ['#ffd6f6', '#ff2bd6', '#9a1878', '#2a0830', '#100414'],
  volt: ['#f4ffc4', '#d6ff3a', '#7aa000', '#3a4e00', '#10160a'],
  geass: ['#ff8a84', '#e10600', '#8d0008', '#4a0008', '#2a0004'],
  cc: ['#fff6cf', '#ffd35a', '#e2a31a', '#a86a08', '#5c3204'],
  zero: ['#6a5c4c', '#2a241c', '#0c0c0e', '#0c0c0e', '#050506'],
  anya: ['#f3ffe8', '#8ed56a', '#3c9a48', '#1d6b32', '#0e3d1c'],
  yor: ['#ffe4e4', '#f07070', '#c4303a', '#8a1822', '#4a0c12'],
  loid: ['#eef6ff', '#7eb6f0', '#2f74c8', '#1a4e96', '#0c2c58']
}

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

function mix(a, b, t) {
  return a.map((channel, index) => Math.round(channel + (b[index] - channel) * t))
}

function colorAt(stops, t) {
  const last = stops.length - 1
  const scaled = Math.min(1, Math.max(0, t)) * last
  const index = Math.min(last - 1, Math.floor(scaled))
  return mix(stops[index], stops[index + 1], scaled - index)
}

function roundPupil(ctx, size) {
  const c = size / 2
  ctx.fillStyle = '#07060c'
  ctx.beginPath()
  ctx.arc(c, c, size * 0.17, 0, Math.PI * 2)
  ctx.fill()
}

function slitPupil(ctx, size) {
  const c = size / 2
  ctx.fillStyle = '#120206'
  ctx.beginPath()
  ctx.ellipse(c, c, size * 0.08, size * 0.36, 0, 0, Math.PI * 2)
  ctx.fill()
}

function barPupil(ctx, size) {
  const c = size / 2
  ctx.fillStyle = '#140a04'
  ctx.beginPath()
  ctx.ellipse(c, c, size * 0.35, size * 0.08, 0, 0, Math.PI * 2)
  ctx.fill()
}

function diamondPupil(ctx, size) {
  const c = size / 2
  const arm = size * 0.13
  ctx.fillStyle = '#10160a'
  ctx.beginPath()
  ctx.moveTo(c, c - arm)
  ctx.lineTo(c + arm, c)
  ctx.lineTo(c, c + arm)
  ctx.lineTo(c - arm, c)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#e8ff6a'
  ctx.lineWidth = Math.max(1, size * 0.015)
  ctx.stroke()
}

function sparks(ctx, size, second = true) {
  const c = size / 2
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(size * 0.27, size * 0.23, size * 0.085, 0, Math.PI * 2)
  ctx.fill()
  if (!second) return
  ctx.beginPath()
  ctx.arc(size * 0.36, size * 0.4, size * 0.035, 0, Math.PI * 2)
  ctx.fill()
  void c
}

function star(ctx, size) {
  const box = size * 0.16
  const x = size * 0.3
  const y = size * 0.32
  const points = [
    [0.5, 0], [0.61, 0.35], [0.98, 0.35], [0.68, 0.57], [0.79, 0.91],
    [0.5, 0.7], [0.21, 0.91], [0.32, 0.57], [0.02, 0.35], [0.39, 0.35]
  ]
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  points.forEach(([px, py], index) => {
    const sx = x + px * box
    const sy = y + py * box
    if (index === 0) ctx.moveTo(sx, sy)
    else ctx.lineTo(sx, sy)
  })
  ctx.closePath()
  ctx.fill()
}

function geassSigil(ctx, size) {
  ctx.save()
  ctx.translate(size * 0.11, size * 0.11)
  ctx.scale(size / 128, size / 128)
  ctx.strokeStyle = '#2b070c'
  ctx.lineWidth = 2.6
  ctx.beginPath()
  ctx.arc(50, 50, 31, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#2b070c'
  ctx.fill(new Path2D('M50 16 C47 34 38 38 16 34 C34 42 42 48 47 70 L50 56 L53 70 C58 48 66 42 84 34 C62 38 53 34 50 16 Z'))
  ctx.fillStyle = '#ffd0c8'
  ctx.beginPath()
  ctx.arc(50, 42, 3.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawLensSprite(lens) {
  const size = SPRITE
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const stops = (PALETTES[lens.id] || PALETTES.uzumaki).map(hexToRgb)
  const center = size / 2

  const image = ctx.createImageData(size, size)
  const pixels = image.data
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (x + 0.5 - center) / center
      const dy = (y + 0.5 - center) / center
      const dist = Math.hypot(dx, dy)
      if (dist > 1) continue
      const angle = Math.atan2(dy, dx)
      const spoke = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(angle * 16))
      const [r, g, b] = colorAt(stops, dist)
      const index = (y * size + x) * 4
      pixels[index] = clamp(r * spoke)
      pixels[index + 1] = clamp(g * spoke)
      pixels[index + 2] = clamp(b * spoke)
      pixels[index + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)

  const wash = ctx.createLinearGradient(0, size * 0.08, 0, size * 0.55)
  wash.addColorStop(0, 'rgba(255,255,255,0.38)')
  wash.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = wash
  ctx.beginPath()
  ctx.arc(center, center, center * 0.92, 0, Math.PI * 2)
  ctx.fill()

  if (lens.tone === 'lelouch') {
    geassSigil(ctx, size)
  } else if (lens.pupil === 'slit') {
    slitPupil(ctx, size)
  } else if (lens.pupil === 'bar') {
    barPupil(ctx, size)
  } else if (lens.tone === 'volt') {
    diamondPupil(ctx, size)
  } else if (lens.pupil !== 'visor') {
    roundPupil(ctx, size)
  }

  if (lens.tone === 'cyan') {
    ctx.strokeStyle = '#bffff8'
    ctx.lineWidth = Math.max(1.5, size * 0.018)
    ctx.beginPath()
    ctx.moveTo(center, size * 0.08)
    ctx.lineTo(center, size * 0.3)
    ctx.moveTo(center, size * 0.7)
    ctx.lineTo(center, size * 0.92)
    ctx.moveTo(size * 0.08, center)
    ctx.lineTo(size * 0.3, center)
    ctx.moveTo(size * 0.7, center)
    ctx.lineTo(size * 0.92, center)
    ctx.stroke()
    ctx.fillStyle = '#041018'
    ctx.beginPath()
    ctx.arc(center, center, size * 0.14, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#00f0d0'
    ctx.lineWidth = size * 0.02
    ctx.stroke()
  }

  if (lens.tone === 'magenta') {
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = Math.max(1.5, size * 0.02)
    ctx.beginPath()
    ctx.moveTo(size * 0.18, center)
    ctx.lineTo(size * 0.82, center)
    ctx.stroke()
  }

  if (lens.pupil === 'visor') {
    ctx.strokeStyle = '#e10600'
    ctx.lineWidth = Math.max(2, size * 0.045)
    ctx.beginPath()
    ctx.moveTo(size * 0.18, center)
    ctx.lineTo(size * 0.82, center)
    ctx.stroke()
  }

  if (lens.tone === 'anya') {
    sparks(ctx, size, false)
    star(ctx, size)
  } else if (lens.tone !== 'lelouch') {
    sparks(ctx, size, true)
  } else {
    sparks(ctx, size, false)
  }

  return ctx.getImageData(0, 0, size, size)
}

const sprites = new Map()

function lensSprite(lens) {
  if (!sprites.has(lens.id)) sprites.set(lens.id, drawLensSprite(lens))
  return sprites.get(lens.id)
}

function isSkin(r, g, b) {
  return r > 185 && g > 120 && b > 90
}

function paintLens(data, width, height, source, lens, eyes) {
  const sprite = lensSprite(lens)
  const spriteData = sprite.data

  eyes.forEach((eye) => {
    const y0 = Math.max(0, Math.floor(eye.cy - eye.ry))
    const y1 = Math.min(height - 1, Math.ceil(eye.cy + eye.ry))
    const x0 = Math.max(0, Math.floor(eye.cx - eye.rx))
    const x1 = Math.min(width - 1, Math.ceil(eye.cx + eye.rx))

    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const nx = (x - eye.cx) / eye.rx
        const ny = (y - eye.cy) / eye.ry
        const dist = Math.hypot(nx, ny)
        if (dist > 1) continue

        const index = (y * width + x) * 4
        const r = source[index]
        const g = source[index + 1]
        const b = source[index + 2]
        const a = source[index + 3]
        const level = luma(r, g, b)
        if (a < 200 || isSkin(r, g, b)) continue
        if (level > 188 && ny > 0.2) continue

        const sx = Math.min(SPRITE - 1, Math.max(0, Math.floor(((nx + 1) / 2) * SPRITE)))
        const sy = Math.min(SPRITE - 1, Math.max(0, Math.floor(((ny + 1) / 2) * SPRITE)))
        const sample = (sy * SPRITE + sx) * 4
        if (spriteData[sample + 3] < 10) continue

        const shade = 0.62 + 0.38 * Math.min(1, level / 170)
        const lensLuma = luma(spriteData[sample], spriteData[sample + 1], spriteData[sample + 2])
        const gain = lensLuma < 45 ? 1 : shade
        const edge = dist > 0.9 ? (1 - dist) / 0.1 : 1
        data[index] = clamp(spriteData[sample] * gain)
        data[index + 1] = clamp(spriteData[sample + 1] * gain)
        data[index + 2] = clamp(spriteData[sample + 2] * gain)
        data[index + 3] = Math.round(a * edge)
      }
    }
  })
}

function hairBlocks(eyes) {
  return eyes.map((eye) => ({
    cx: eye.cx,
    cy: eye.cy,
    rx: eye.rx + 18,
    ry: eye.ry + 16
  }))
}

function isHairPixel(r, g, b, a) {
  if (a < 180) return false
  const level = luma(r, g, b)
  if (!(level > 18 && level < 125 && r > g + 8 && r > b + 18 && g > b && r < 175)) return false
  if (b > 80 && level > 90) return false
  return true
}

function buildHairMask(source, width, height, eyes) {
  const blocks = hairBlocks(eyes)
  const seam = Math.round(height * 0.56)
  const shoes = Math.round(height * 0.83)
  const rough = new Uint8Array(width * height)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (y > seam && x > width * 0.39 && x < width * 0.64) continue
      if (y > shoes) continue
      const covered = blocks.some((eye) => {
        const nx = (x - eye.cx) / eye.rx
        const ny = (y - eye.cy) / eye.ry
        return nx * nx + ny * ny <= 1
      })
      if (covered) continue
      const index = (y * width + x) * 4
      if (isHairPixel(source[index], source[index + 1], source[index + 2], source[index + 3])) {
        rough[y * width + x] = 1
      }
    }
  }

  const mask = []
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const cell = y * width + x
      if (!rough[cell]) continue
      let near = 0
      for (let dy = -3; dy <= 3; dy += 3) {
        const yy = y + dy
        if (yy < 0 || yy >= height) continue
        for (let dx = -3; dx <= 3; dx += 3) {
          const xx = x + dx
          if (xx < 0 || xx >= width) continue
          if (rough[yy * width + xx]) near += 1
        }
      }
      if (near >= 5) mask.push(cell)
    }
  }
  return mask
}

function paintHair(data, source, mask, hair) {
  const dye = hexToRgb(hair.tint)
  const shine = hexToRgb(hair.shine)
  mask.forEach((cell) => {
    const index = cell * 4
    const level = luma(source[index], source[index + 1], source[index + 2])
    const lift = level / 255
    const gloss = Math.min(1, Math.max(0, (level - 35) / 80))
    const gain = 0.5 + lift * 1.2
    data[index] = clamp((dye[0] + (shine[0] - dye[0]) * gloss) * gain)
    data[index + 1] = clamp((dye[1] + (shine[1] - dye[1]) * gloss) * gain)
    data[index + 2] = clamp((dye[2] + (shine[2] - dye[2]) * gloss) * gain)
    data[index + 3] = source[index + 3]
  })
}

export function EyeTint({ lens, hair, portrait }) {
  const imageRef = useRef(null)
  const canvasRef = useRef(null)
  const sourceRef = useRef(null)
  const [pop, setPop] = useState(false)
  const lensId = lens?.id ?? ''
  const hairId = hair?.id ?? ''
  const src = portrait?.src ?? '/juna.png'
  const eyes = portrait?.eyes ?? EYES

  useEffect(() => {
    const image = imageRef.current
    const canvas = canvasRef.current
    if (!image || !canvas) return undefined

    let cancelled = false

    function render() {
      if (cancelled || !image.naturalWidth) return
      const width = image.naturalWidth
      const height = image.naturalHeight
      if (!sourceRef.current || sourceRef.current.src !== src || sourceRef.current.width !== width) {
        const scratch = document.createElement('canvas')
        scratch.width = width
        scratch.height = height
        const scratchContext = scratch.getContext('2d', { willReadFrequently: true })
        scratchContext.drawImage(image, 0, 0)
        const imageData = scratchContext.getImageData(0, 0, width, height)
        sourceRef.current = {
          src,
          width,
          data: imageData.data,
          mask: buildHairMask(imageData.data, width, height, eyes)
        }
      }

      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      context.clearRect(0, 0, width, height)
      if (!lens && !hair) return

      const frame = context.createImageData(width, height)
      if (hair) paintHair(frame.data, sourceRef.current.data, sourceRef.current.mask, hair)
      if (lens) paintLens(frame.data, width, height, sourceRef.current.data, lens, eyes)
      context.putImageData(frame, 0, 0)
    }

    if (image.complete) render()
    image.addEventListener('load', render)
    setPop(false)
    const frame = window.requestAnimationFrame(() => {
      if (lens || hair) setPop(true)
    })
    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
      image.removeEventListener('load', render)
    }
  }, [lens, lensId, hair, hairId, src, eyes])

  return (
    <>
      <img ref={imageRef} src={src} alt="Avatar da JUNA, pronto para provar as lentes e os cortes" />
      <canvas ref={canvasRef} className={pop ? 'eye-canvas is-on' : 'eye-canvas'} aria-hidden="true" />
    </>
  )
}
