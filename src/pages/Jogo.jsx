import { useEffect, useRef, useState } from 'react'

const SHEET = '/assets/sprites/sprite%20doze%20poses.png'
const COLS = [0, 384, 768, 1152, 1536]
const ROWS = [0, 341, 682, 1024]
const SCALE = 0.4

const RUN = [0, 1, 2, 3].map((col) => ({ col, row: 0, anchor: 316 }))
const SLIDE = [0, 1, 2, 3].map((col) => ({ col, row: 2, anchor: 234 }))
const CROUCH = { col: 0, row: 1, anchor: 322 }
const JUMP = { col: 1, row: 1, anchor: 318 }
const AIR = { col: 2, row: 1, anchor: 248 }
const LAND = { col: 3, row: 1, anchor: 322 }

const VIEW_W = 960
const VIEW_H = 540
const GROUND = 418

const PLATFORMS = [
  { x: 0, y: GROUND, w: 680, h: 160 },
  { x: 790, y: GROUND, w: 390, h: 160 },
  { x: 1080, y: 330, w: 150, h: 22, oneWay: true },
  { x: 1280, y: 250, w: 150, h: 22, oneWay: true },
  { x: 1500, y: GROUND, w: 560, h: 160 },
  { x: 2180, y: 340, w: 170, h: 22, oneWay: true },
  { x: 2420, y: 260, w: 170, h: 22, oneWay: true },
  { x: 2660, y: GROUND, w: 820, h: 160 }
]

const COIN_SPOTS = [
  [200, 340], [270, 300], [340, 340],
  [740, 280],
  [1120, 270], [1320, 190],
  [1680, 340], [1760, 290], [1840, 340],
  [2220, 280], [2460, 200],
  [2860, 340], [2940, 290], [3020, 340]
]

const FLAG = 3280
const LEVEL_END = 3480

function frameRect(frame) {
  return {
    sx: COLS[frame.col],
    sy: ROWS[frame.row],
    sw: COLS[frame.col + 1] - COLS[frame.col],
    sh: ROWS[frame.row + 1] - ROWS[frame.row],
    anchor: frame.anchor
  }
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

function makeCoins() {
  return COIN_SPOTS.map(([x, y]) => ({ x, y, got: false }))
}

export function Jogo() {
  const canvasRef = useRef(null)
  const keys = useRef({})
  const reset = useRef(false)
  const [hud, setHud] = useState({ coins: 0, total: COIN_SPOTS.length, lives: 3, status: 'Corre até a bandeira.' })

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    let clock = 0
    let raf = 0
    let stopped = false
    const sheet = { ready: false, image: null }
    const player = {
      x: 120,
      y: GROUND - 78,
      w: 40,
      h: 78,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      coyote: 0,
      land: 0,
      run: 0,
      slide: 0
    }
    const coins = makeCoins()
    let lives = 3
    let won = false
    let status = 'Corre até a bandeira.'

    function publish() {
      const coinsGot = coins.filter((coin) => coin.got).length
      setHud({ coins: coinsGot, total: coins.length, lives, status })
    }

    function spawn() {
      player.x = 120
      player.y = GROUND - player.h
      player.vx = 0
      player.vy = 0
      player.grounded = true
      player.coyote = 0
    }

    function body() {
      const down = keys.current.down && player.grounded
      const height = down ? 46 : 78
      const y = player.y + player.h - height
      return { x: player.x - player.w / 2, y, w: player.w, h: height, feet: y + height }
    }

    function pose() {
      const down = keys.current.down && player.grounded
      const speed = Math.abs(player.vx)
      if (down && speed > 1.2) return SLIDE[Math.floor(player.slide / 8) % SLIDE.length]
      if (down) return CROUCH
      if (!player.grounded) return player.vy < 0 ? JUMP : AIR
      if (player.land > 0) return LAND
      if (speed > 0.4) return RUN[Math.floor(player.run / 9) % RUN.length]
      return LAND
    }

    function step() {
      if (reset.current) {
        reset.current = false
        won = false
        lives = 3
        coins.forEach((coin) => { coin.got = false })
        status = 'Corre até a bandeira.'
        spawn()
        publish()
      }
      if (won) return

      const press = keys.current
      const before = body()
      if (press.right) player.vx += 0.55
      if (press.left) player.vx -= 0.55
      const max = press.down && player.grounded ? 6.4 : 4.6
      if (!press.left && !press.right) player.vx *= player.grounded ? 0.78 : 0.992
      player.vx = Math.max(-max, Math.min(max, player.vx))
      if (player.vx > 0.2) player.facing = 1
      if (player.vx < -0.2) player.facing = -1

      player.x += player.vx
      let box = body()
      PLATFORMS.forEach((platform) => {
        if (platform.oneWay || !overlaps(box, platform)) return
        if (player.vx > 0) player.x = platform.x - box.w / 2
        if (player.vx < 0) player.x = platform.x + platform.w + box.w / 2
        player.vx = 0
        box = body()
      })

      const jump = press.jump
      if (jump && !press.jumpUsed && (player.grounded || player.coyote > 0)) {
        player.vy = press.down ? -8.2 : -11.4
        player.grounded = false
        player.coyote = 0
        press.jumpUsed = true
      }
      if (!jump) press.jumpUsed = false
      if (!jump && player.vy < -4.2) player.vy = -4.2
      const supported = PLATFORMS.some((platform) => {
        const feet = body()
        const across = feet.x < platform.x + platform.w - 4 && feet.x + feet.w > platform.x + 4
        return across && feet.feet >= platform.y - 1 && feet.feet <= platform.y + 2
      })
      if (supported && player.vy >= 0 && !(press.jump && !press.jumpUsed)) {
        player.grounded = true
        player.vy = 0
      } else {
        player.vy = Math.min(player.vy + 0.48, 14)
        player.y += player.vy
        box = body()
        player.grounded = false
        PLATFORMS.forEach((platform) => {
          if (!overlaps(box, platform)) return
          const landing = player.vy >= 0 && before.feet <= platform.y + 8
          if (landing) {
            player.y += platform.y - box.feet
            player.vy = 0
            player.grounded = true
            player.land = 8
          } else if (!platform.oneWay && player.vy < 0 && before.y >= platform.y + platform.h - 4) {
            player.y = platform.y + platform.h - (player.h - box.h)
            player.vy = 0
          }
          box = body()
        })
      }

      if (player.grounded) player.coyote = 8
      else player.coyote = Math.max(0, player.coyote - 1)
      if (player.land > 0 && Math.abs(player.vx) < 0.5) player.land -= 1
      else if (Math.abs(player.vx) > 0.5) player.land = 0
      player.run += Math.abs(player.vx)
      player.slide += Math.abs(player.vx)

      let picked = false
      coins.forEach((coin) => {
        if (coin.got) return
        const dx = coin.x - player.x
        const dy = coin.y - (box.y + box.h / 2)
        if (dx * dx + dy * dy < 32 * 32) {
          coin.got = true
          picked = true
        }
      })

      if (player.y > VIEW_H + 80) {
        lives -= 1
        if (lives <= 0) {
          lives = 3
          coins.forEach((coin) => { coin.got = false })
          status = 'As lentes voltaram. Tenta de novo.'
        } else {
          status = 'Caiu no vão.'
        }
        spawn()
        publish()
        return
      }

      if (player.x > FLAG && player.grounded) {
        won = true
        status = 'Bandeira! A JUNA chegou.'
        publish()
        return
      }

      if (picked) {
        const left = coins.some((coin) => !coin.got)
        status = left ? 'Lente guardada.' : 'Todas as lentes. Agora a bandeira.'
        publish()
      }
    }

    function draw() {
      const width = canvas.clientWidth || VIEW_W
      const height = canvas.clientHeight || VIEW_H
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const pixelW = Math.round(width * ratio)
      const pixelH = Math.round(height * ratio)
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW
        canvas.height = pixelH
      }
      const scale = Math.min(width / VIEW_W, height / VIEW_H)
      const offsetX = (width - VIEW_W * scale) / 2
      const offsetY = (height - VIEW_H * scale) / 2
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.fillStyle = '#d9ecff'
      context.fillRect(0, 0, width, height)
      context.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * offsetX, ratio * offsetY)
      const camera = Math.max(0, Math.min(player.x - 280, LEVEL_END - VIEW_W))

      const sky = context.createLinearGradient(0, 0, 0, VIEW_H)
      sky.addColorStop(0, '#d9ecff')
      sky.addColorStop(1, '#f7e7ff')
      context.fillStyle = sky
      context.fillRect(0, 0, VIEW_W, VIEW_H)

      context.fillStyle = 'rgba(255, 255, 255, .85)'
      ;[[80, 70, 90], [420, 110, 70], [760, 60, 110], [1400, 90, 80], [2100, 70, 100], [2900, 100, 90]].forEach(([x, y, w]) => {
        context.beginPath()
        context.ellipse(x - camera * 0.35, y, w, 28, 0, 0, Math.PI * 2)
        context.fill()
      })

      context.fillStyle = '#f3b3d8'
      ;[[0, 300, 520, 150], [900, 280, 640, 170], [1900, 310, 500, 140], [2700, 270, 700, 180]].forEach(([x, y, w, h]) => {
        context.beginPath()
        context.ellipse(x - camera * 0.55 + w / 2, y + h, w / 2, h / 2, 0, Math.PI, 0)
        context.fill()
      })

      PLATFORMS.forEach((platform) => {
        const x = platform.x - camera
        context.fillStyle = platform.oneWay ? '#ff4d8d' : '#5b463c'
        context.fillRect(x, platform.y, platform.w, platform.h)
        context.fillStyle = platform.oneWay ? '#ffd0e2' : '#7dba6a'
        context.fillRect(x, platform.y, platform.w, platform.oneWay ? 8 : 16)
      })

      coins.forEach((coin) => {
        if (coin.got) return
        const bob = Math.sin((coin.x + clock) / 12) * 4
        context.fillStyle = '#ffe14a'
        context.beginPath()
        context.arc(coin.x - camera, coin.y + bob, 12, 0, Math.PI * 2)
        context.fill()
        context.fillStyle = '#fff6b0'
        context.beginPath()
        context.arc(coin.x - camera - 3, coin.y + bob - 3, 4, 0, Math.PI * 2)
        context.fill()
      })

      context.fillStyle = '#17151f'
      context.fillRect(FLAG - camera, GROUND - 150, 8, 150)
      context.fillStyle = '#ff4d8d'
      context.beginPath()
      context.moveTo(FLAG - camera + 8, GROUND - 146)
      context.lineTo(FLAG - camera + 58, GROUND - 124)
      context.lineTo(FLAG - camera + 8, GROUND - 102)
      context.fill()

      const current = pose()
      const rect = frameRect(current)
      const box = body()
      const dw = rect.sw * SCALE
      const dh = rect.sh * SCALE
      const dx = player.x - camera - dw / 2
      const dy = box.feet - rect.anchor * SCALE
      if (sheet.ready) {
        context.save()
        context.imageSmoothingEnabled = true
        if (player.facing < 0) {
          context.translate(dx + dw, dy)
          context.scale(-1, 1)
          context.drawImage(sheet.image, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, dw, dh)
        } else {
          context.drawImage(sheet.image, rect.sx, rect.sy, rect.sw, rect.sh, dx, dy, dw, dh)
        }
        context.restore()
      }

      if (won) {
        context.fillStyle = 'rgba(23, 21, 31, .45)'
        context.fillRect(0, 0, VIEW_W, VIEW_H)
        context.fillStyle = '#fff'
        context.font = '700 42px Outfit, sans-serif'
        context.textAlign = 'center'
        context.fillText('Bandeira!', VIEW_W / 2, VIEW_H / 2)
      }
    }

    function tick() {
      if (stopped) return
      step()
      draw()
      clock += 1
      raf = window.requestAnimationFrame(tick)
    }

    function onKey(event, down) {
      const map = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowDown: 'down',
        ArrowUp: 'jump',
        KeyA: 'left',
        KeyD: 'right',
        KeyS: 'down',
        KeyW: 'jump',
        Space: 'jump'
      }
      const name = map[event.code]
      if (!name) return
      event.preventDefault()
      keys.current[name] = down
    }
    const down = (event) => onKey(event, true)
    const up = (event) => onKey(event, false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)

    const image = new Image()
    image.onload = () => {
      const scratch = document.createElement('canvas')
      scratch.width = image.naturalWidth
      scratch.height = image.naturalHeight
      const scratchContext = scratch.getContext('2d')
      scratchContext.drawImage(image, 0, 0)
      const pixels = scratchContext.getImageData(0, 0, scratch.width, scratch.height)
      const data = pixels.data
      for (let index = 0; index < data.length; index += 4) {
        const red = data[index]
        const green = data[index + 1]
        const blue = data[index + 2]
        const rest = Math.max(red, blue)
        if (green > 90 && green > rest + 18) {
          data[index + 3] = 0
        } else if (green > rest + 8) {
          data[index + 1] = rest
          data[index + 3] = Math.max(0, 255 - (green - rest) * 10)
        }
      }
      scratchContext.putImageData(pixels, 0, 0)
      sheet.image = scratch
      sheet.ready = true
    }
    image.src = SHEET

    raf = window.requestAnimationFrame(tick)
    return () => {
      stopped = true
      window.cancelAnimationFrame(raf)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  function hold(name, pressed) {
    keys.current[name] = pressed
    if (!pressed && name === 'jump') keys.current.jumpUsed = false
  }

  return (
    <main className="jogo">
      <p className="eyebrow">JOGO</p>
      <h1>JUNA Run</h1>
      <p className="jogo-lead">Corre, pula e rasteira até a bandeira. As moedas são as lentes.</p>
      <div className="jogo-hud">
        <span>Lentes {hud.coins}/{hud.total}</span>
        <span>Vidas {hud.lives}</span>
        <span>{hud.status}</span>
        <button type="button" onClick={() => { reset.current = true }}>De novo</button>
      </div>
      <canvas ref={canvasRef} className="jogo-screen" aria-label="Fase da JUNA. Corre até a bandeira e junta as lentes." />
      <div className="jogo-pad">
        <button type="button" aria-label="Esquerda" onPointerDown={() => hold('left', true)} onPointerUp={() => hold('left', false)} onPointerLeave={() => hold('left', false)}>←</button>
        <button type="button" aria-label="Direita" onPointerDown={() => hold('right', true)} onPointerUp={() => hold('right', false)} onPointerLeave={() => hold('right', false)}>→</button>
        <button type="button" aria-label="Rasteira" onPointerDown={() => hold('down', true)} onPointerUp={() => hold('down', false)} onPointerLeave={() => hold('down', false)}>↓</button>
        <button type="button" className="is-jump" aria-label="Pular" onPointerDown={() => hold('jump', true)} onPointerUp={() => hold('jump', false)} onPointerLeave={() => hold('jump', false)}>Pular</button>
      </div>
      <p className="jogo-help">Setas ou WASD. Espaço pula. Para baixo, a JUNA rasteira.</p>
    </main>
  )
}
