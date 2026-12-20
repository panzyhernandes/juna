import { useEffect, useRef, useState } from 'react'
import { useCart } from '../cart/CartContext'
import { VirtualJoystick } from '../components/game/VirtualJoystick'
import { GameResults } from '../components/game/GameResults'
import { CHALLENGE_LEVELS, GROUND, ground, platform as step } from '../game/challengeLevels'
import { drawChallengeObstacle, drawChallengeScenery } from '../game/challengeScenery'
import { CHRISTMAS_LEVELS } from '../game/christmasLevels'
import { drawChristmasBackground, drawChristmasObstacle, drawChristmasPits, preloadChristmasScenery } from '../game/christmasScenery'
import { createGameInput, groundVelocity, touchAction } from '../game/gameInput'
import { useGameFullscreen } from '../game/useGameFullscreen'
import { createGameAudio, readSoundPreference, saveSoundPreference } from '../utils/gameAudio'

const SHEET = '/assets/sprites/sprite%20doze%20poses.png'
const CHRISTMAS_SHEET = `/assets/sprites/natal/${encodeURIComponent('Folha de sprites natalina em movimento.png')}`
const COLS = [0, 384, 768, 1152, 1536]
const ROWS = [0, 341, 682, 1024]
const SCALE = 0.4

const RUN = [0, 1, 2, 3].map((col) => ({ col, row: 0, anchor: 316 }))
const SLIDE = [0, 1, 2, 3].map((col) => ({ col, row: 2, anchor: 234 }))
const FLY = [0, 1, 2, 3].map((col) => ({ col, row: 2, anchor: 600 }))
const CROUCH = { col: 0, row: 1, anchor: 322 }
const JUMP = { col: 1, row: 1, anchor: 318 }
const AIR = { col: 2, row: 1, anchor: 248 }
const LAND = { col: 3, row: 1, anchor: 322 }

const VIEW_W = 960
const VIEW_H = 540
const STEP_MS = 1000 / 60
const CONTROL_MODES = ['Joystick', 'Botões', 'Toques']

function flightCoins(count, start, gap, base, amp, freq) {
  return Array.from({ length: count }, (_, index) => {
    const x = start + index * gap
    const y = base + Math.round(Math.sin(index * freq) * amp)
    return [x, y]
  })
}

const LEVELS = [
  ...CHRISTMAS_LEVELS,
  {
    name: 'O dia',
    blurb: 'Corre até a bandeira.',
    sky: ['#d9ecff', '#f7e7ff'],
    hill: '#f3b3d8',
    cloud: 'rgba(255, 255, 255, .85)',
    dirt: '#5b463c',
    grass: '#7dba6a',
    brick: '#ff4d8d',
    brickTop: '#ffd0e2',
    flag: '#ff4d8d',
    platforms: [
      ground(0, 720),
      ground(840, 420),
      step(1100, 330),
      step(1320, 250),
      ground(1560, 700),
      step(2380, 350),
      step(2580, 270),
      step(2780, 340, 180),
      ground(3000, 520),
      ground(3640, 260),
      step(3980, 330),
      step(4180, 240),
      step(4380, 320),
      ground(4580, 820),
      step(5520, 360, 180),
      step(5740, 290, 180),
      step(5960, 220, 180),
      ground(6180, 900)
    ],
    coins: [
      [290, 300],
      [780, 280],
      [1140, 270],
      [1840, 290],
      [2420, 290],
      [2820, 280],
      [3260, 290],
      [3700, 270],
      [4220, 180],
      [5000, 290],
      [5560, 300],
      [6000, 160],
      [6600, 290],
      [6700, 340]
    ],
    checkpoints: [2020, 4720],
    flagX: 6880,
    end: 7280
  },
  {
    name: 'A noite',
    blurb: 'Outro céu, outra bandeira.',
    sky: ['#071426', '#24143a'],
    hill: '#12304a',
    cloud: 'rgba(170, 230, 255, .35)',
    dirt: '#101820',
    grass: '#00c8b8',
    brick: '#ff2bd6',
    brickTop: '#ffd6f6',
    flag: '#7af3ff',
    platforms: [
      ground(0, 560),
      ground(680, 340),
      step(1100, 340),
      step(1300, 260),
      step(1500, 190),
      step(1720, 260),
      step(1920, 340),
      ground(2140, 520),
      ground(2780, 240),
      step(3100, 330),
      step(3300, 250),
      step(3500, 330),
      ground(3720, 640),
      ground(4480, 200),
      ground(4800, 200),
      step(5080, 320),
      step(5280, 240),
      step(5480, 320),
      ground(5680, 980)
    ],
    coins: [
      [250, 290],
      [620, 270],
      [1340, 200],
      [1760, 200],
      [1960, 280],
      [2400, 290],
      [2840, 270],
      [3340, 190],
      [4020, 290],
      [4540, 270],
      [5120, 260],
      [5520, 260],
      [6100, 290],
      [6400, 300]
    ],
    checkpoints: [2310, 4000],
    flagX: 6460,
    end: 6860
  },
  {
    name: 'O pôr do sol',
    blurb: 'Cruze o pôr do sol até a bandeira.',
    sky: ['#4a1d3a', '#ff9a6a'],
    hill: '#8a3058',
    cloud: 'rgba(255, 214, 160, .45)',
    dirt: '#3a241c',
    grass: '#e7b15a',
    brick: '#ff4d8d',
    brickTop: '#ffe14a',
    flag: '#ffe14a',
    platforms: [
      ground(0, 980),
      ground(1100, 360),
      step(1540, 340),
      step(1740, 260),
      step(1940, 180),
      step(2140, 260),
      step(2340, 340),
      ground(2540, 400),
      ground(3060, 280),
      step(3420, 300, 200),
      step(3680, 220, 200),
      step(3940, 300, 200),
      ground(4200, 500),
      step(4820, 350, 200),
      step(5060, 270, 200),
      step(5300, 190, 200),
      ground(5560, 1100)
    ],
    coins: [
      [320, 290],
      [1040, 280],
      [1580, 280],
      [1980, 120],
      [2380, 280],
      [2800, 290],
      [3120, 270],
      [3740, 160],
      [4500, 290],
      [5120, 210],
      [5900, 340],
      [6140, 340],
      [6400, 300]
    ],
    checkpoints: [2670, 4330],
    flagX: 6400,
    end: 6860
  },
  {
    name: 'O céu',
    fly: true,
    blurb: 'Toque para bater a asa. A JUNA avança sozinha.',
    speed: 2.8,
    gravity: 0.34,
    flap: -6.6,
    sky: ['#9fd4ff', '#ffe7f6'],
    hill: '#f3b3d8',
    cloud: 'rgba(255, 255, 255, .8)',
    dirt: '#5b463c',
    grass: '#7dba6a',
    brick: '#ff4d8d',
    brickTop: '#ffd0e2',
    flag: '#ff4d8d',
    platforms: [],
    coins: flightCoins(13, 400, 480, 210, 90, 0.7),
    checkpoints: [2200, 4300],
    flagX: 6400,
    flagY: 180,
    end: 6900
  },
  {
    name: 'As nuvens',
    fly: true,
    blurb: 'Bata a asa no ritmo das moedas.',
    speed: 3.3,
    gravity: 0.4,
    flap: -7,
    sky: ['#071426', '#24143a'],
    hill: '#12304a',
    cloud: 'rgba(170, 230, 255, .4)',
    dirt: '#101820',
    grass: '#00c8b8',
    brick: '#ff2bd6',
    brickTop: '#ffd6f6',
    flag: '#7af3ff',
    platforms: [],
    coins: flightCoins(12, 480, 520, 230, 130, 0.85),
    checkpoints: [2200, 4300],
    flagX: 6500,
    flagY: 150,
    end: 7000
  },
  {
    name: 'O vento',
    fly: true,
    blurb: 'Último voo antes dos desafios em terra.',
    speed: 3.8,
    gravity: 0.46,
    flap: -7.4,
    sky: ['#4a1d3a', '#ff9a6a'],
    hill: '#8a3058',
    cloud: 'rgba(255, 214, 160, .5)',
    dirt: '#3a241c',
    grass: '#e7b15a',
    brick: '#ff4d8d',
    brickTop: '#ffe14a',
    flag: '#ffe14a',
    platforms: [],
    coins: flightCoins(14, 360, 440, 200, 150, 0.55),
    checkpoints: [2100, 4200],
    flagX: 6300,
    flagY: 200,
    end: 6800
  },
  ...CHALLENGE_LEVELS
]

export const runRewards = {
  phases: LEVELS.length,
  coins: LEVELS.reduce((total, level) => total + level.coins.length, 0)
}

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

function makeCoins(level) {
  return level.coins.map(([x, y]) => ({ x, y, got: false }))
}

let flyBodyTop = 0
let flyBodyBottom = ROWS[3] - ROWS[2]
const poseBounds = Array.from({ length: 3 }, (_, row) => (
  Array.from({ length: 4 }, (_, col) => ({
    left: 0,
    right: COLS[col + 1] - COLS[col],
    top: 0,
    bottom: ROWS[row + 1] - ROWS[row]
  }))
))

function flyHalfBelow(y) {
  const frame = FLY[0]
  const dy = y + 28 - frame.anchor * SCALE
  const top = dy + flyBodyTop * SCALE
  const height = (flyBodyBottom - flyBodyTop) * SCALE
  return top + height - VIEW_H > height / 2
}

export function Jogo() {
  const canvasRef = useRef(null)
  const playfieldRef = useRef(null)
  const audioRef = useRef(null)
  const [input] = useState(createGameInput)
  const [control, setControl] = useState(0)
  const [expanded, toggleFullscreen] = useGameFullscreen(playfieldRef)
  const reset = useRef(false)
  const retry = useRef(false)
  const { saldo, earn } = useCart()
  const earnRef = useRef(earn)
  earnRef.current = earn
  const [soundEnabled, setSoundEnabled] = useState(readSoundPreference)
  const [hud, setHud] = useState({
    phase: 1,
    phases: LEVELS.length,
    name: LEVELS[0].name,
    coins: 0,
    total: LEVELS[0].coins.length,
    checkpoint: 0,
    checkpoints: LEVELS[0].checkpoints.length,
    lives: 3,
    status: LEVELS[0].blurb,
    waiting: false,
    fly: false,
    won: false,
    runCoins: 0
  })
  const direct = CONTROL_MODES[control] === 'Toques'
  const joystick = CONTROL_MODES[control] === 'Joystick' && !hud.fly

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const audio = createGameAudio(readSoundPreference())
    audioRef.current = audio
    const press = {}
    let clock = 0
    let raf = 0
    let lastFrame = null
    let accumulator = 0
    const sheet = { ready: false, image: null }
    const christmasSheet = { ready: false, image: null }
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
    let levelIndex = 0
    let level = LEVELS[0]
    let coins = makeCoins(level)
    let checkpointIndex = -1
    let lives = 3
    let won = false
    let runCoins = 0
    let status = level.blurb
    let banner = 70
    let waiting = false
    let timeLeft = 60
    let secondTicks = 0

    function resetTimer() {
      timeLeft = 60
      secondTicks = 0
    }

    function publish() {
      const coinsGot = coins.filter((coin) => coin.got).length
      setHud({
        phase: levelIndex + 1,
        phases: LEVELS.length,
        name: level.name,
        coins: coinsGot,
        total: coins.length,
        checkpoint: checkpointIndex + 1,
        checkpoints: level.checkpoints.length,
        lives,
        status,
        waiting,
        fly: Boolean(level.fly),
        won,
        runCoins
      })
    }

    preloadChristmasScenery(level)
    preloadChristmasScenery(LEVELS[1])
    audio.setMusicPaused(document.hidden)
    audio.setChristmasMusic(level.music === 'christmas')
    publish()
    resetTimer()

    function spawn() {
      player.x = level.checkpoints[checkpointIndex] ?? 120
      player.y = level.fly ? 200 : GROUND - player.h
      player.vx = 0
      player.vy = 0
      player.facing = 1
      player.grounded = !level.fly
      player.coyote = 0
      player.land = 0
      player.run = 0
      player.slide = 0
      resetTimer()
    }

    function startLevel(index) {
      levelIndex = index
      if (Boolean(level.fly) !== Boolean(LEVELS[index].fly)) input.clear()
      level = LEVELS[index]
      preloadChristmasScenery(LEVELS[index + 1])
      audio.setChristmasMusic(level.music === 'christmas')
      coins = makeCoins(level)
      checkpointIndex = -1
      status = level.blurb
      banner = index === 0 ? 70 : 80
      waiting = false
      retry.current = false
      spawn()
      publish()
    }

    function loseLife(message) {
      lives -= 1
      audio.play('loseLife')
      const renewed = lives === 0
      if (renewed) lives = 3

      const destination = checkpointIndex >= 0 ? 'ao checkpoint' : 'ao início da fase'
      status = renewed ? `3 vidas recuperadas. De volta ${destination}.` : `${message} De volta ${destination}.`
      waiting = Boolean(level.fly)
      retry.current = false
      if (renewed && !waiting) banner = 70
      spawn()
      publish()
    }

    function body() {
      if (level.fly) {
        return { x: player.x - 46, y: player.y, w: 92, h: 36, feet: player.y + 28 }
      }
      const down = press.down && player.grounded
      const height = down ? 46 : 78
      const y = player.y + player.h - height
      return { x: player.x - player.w / 2, y, w: player.w, h: height, feet: y + height }
    }

    function reachesCoin(coin, bob) {
      const current = pose()
      const rect = frameRect(current)
      const bounds = poseBounds[current.row][current.col]
      const dw = rect.sw * SCALE
      const spriteLeft = player.x - dw / 2
      const spriteTop = body().feet - current.anchor * SCALE
      let left = spriteLeft + bounds.left * SCALE - 10
      let right = spriteLeft + bounds.right * SCALE + 10
      if (player.facing < 0) {
        left = spriteLeft + (rect.sw - bounds.right) * SCALE - 10
        right = spriteLeft + (rect.sw - bounds.left) * SCALE + 10
      }
      const top = spriteTop + bounds.top * SCALE - 10
      const bottom = spriteTop + bounds.bottom * SCALE + 10
      const nearestX = Math.max(left, Math.min(coin.x, right))
      const nearestY = Math.max(top, Math.min(coin.y + bob, bottom))
      const dx = coin.x - nearestX
      const dy = coin.y + bob - nearestY
      return dx * dx + dy * dy <= 14 * 14
    }

    function pose() {
      if (level.fly) return FLY[Math.floor(player.slide / 7) % FLY.length]
      const down = press.down && player.grounded
      const speed = Math.abs(player.vx)
      if (down && speed > 1.2) return SLIDE[Math.floor(player.slide / 8) % SLIDE.length]
      if (down) return CROUCH
      if (!player.grounded) return player.vy < 0 ? JUMP : AIR
      if (player.land > 0) return LAND
      if (speed > 0.4) return RUN[Math.floor(player.run / 9) % RUN.length]
      return LAND
    }

    function step() {
      input.sample(press)
      if (!press.jump || press.jumpPressed) press.jumpUsed = false

      if (reset.current) {
        reset.current = false
        won = false
        runCoins = 0
        lives = 3
        startLevel(0)
      }
      if (waiting) {
        if (!retry.current && !press.jumpPressed) return
        retry.current = false
        waiting = false
        press.jumpUsed = press.jump
        player.vy = level.flap
        status = level.blurb
        resetTimer()
        audio.play('flap')
        publish()
      }
      if (won) return
      if (banner > 0) {
        banner -= 1
        player.vx = 0
        player.vy = 0
        return
      }
      if (++secondTicks === 60) {
        secondTicks = 0
        timeLeft -= 1
        if (timeLeft <= 0) {
          loseLife('O tempo acabou.')
          return
        }
      }

      const before = body()
      let box = before
      if (level.fly) {
        player.vx = level.speed
        player.facing = 1
        player.x += player.vx
        if (press.jump && !press.jumpUsed) {
          player.vy = level.flap
          press.jumpUsed = true
          audio.play('flap')
        }
        player.vy = Math.min(player.vy + level.gravity, 9)
        player.y += player.vy
        if (player.y < 16) {
          player.y = 16
          player.vy = 1.4
        }
        player.slide += player.vy < 0 ? 2 : 1
        box = body()
      } else {
        const max = press.down && player.grounded ? 6.4 : 4.6
        const friction = player.grounded ? (level.groundFriction ?? 0.78) : 0.992
        player.vx = groundVelocity(player.vx, press, max, friction)
        if (player.vx > 0.2) player.facing = 1
        if (player.vx < -0.2) player.facing = -1

        player.x += player.vx
        box = body()
      }
      level.platforms.forEach((platform) => {
        if (platform.oneWay || !overlaps(box, platform)) return
        if (player.vx > 0) player.x = platform.x - box.w / 2
        if (player.vx < 0) player.x = platform.x + platform.w + box.w / 2
        player.vx = 0
        box = body()
      })

      if (!level.fly) {
        const jump = press.jump
        if (jump && !press.jumpUsed && (player.grounded || player.coyote > 0)) {
          player.vy = press.down ? -8.2 : -11.4
          player.grounded = false
          player.coyote = 0
          press.jumpUsed = true
          audio.play('jump')
        }
        if (!press.jump && player.vy < -4.2) player.vy = -4.2
        const supported = level.platforms.some((platform) => {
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
          level.platforms.forEach((platform) => {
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
      }

      if (player.grounded) player.coyote = level.coyoteFrames ?? 8
      else player.coyote = Math.max(0, player.coyote - 1)
      if (player.land > 0 && Math.abs(player.vx) < 0.5) player.land -= 1
      else if (Math.abs(player.vx) > 0.5) player.land = 0
      player.run += Math.abs(player.vx)
      player.slide += Math.abs(player.vx)

      if (level.hazards) {
        const playerBox = body()
        if (level.hazards.some(({ hitbox }) => overlaps(playerBox, hitbox))) {
          loseLife(level.hazardMessage)
          return
        }
      }

      const fresh = []
      coins.forEach((coin) => {
        if (coin.got) return
        if (reachesCoin(coin, Math.sin((coin.x + clock) / 12) * 4)) fresh.push(coin)
      })
      let picked = 0
      let saved = false
      if (fresh.length) {
        fresh.forEach((coin) => { coin.got = true })
        picked = fresh.length
        runCoins += picked
        saved = earnRef.current(fresh.length)
      }

      if (level.fly ? flyHalfBelow(player.y) : player.y > VIEW_H + 80) {
        loseLife(level.fly ? 'Saiu do céu.' : 'Caiu no vão.')
        return
      }

      const nextCheckpoint = level.checkpoints[checkpointIndex + 1]
      const reachedCheckpoint = nextCheckpoint != null && player.x >= nextCheckpoint
        && (level.fly || body().feet <= GROUND + 8)
      if (reachedCheckpoint) {
        checkpointIndex += 1
        status = `Checkpoint ${checkpointIndex + 1}/${level.checkpoints.length} ativado.`
        audio.play('checkpoint')
      }

      if (player.x > level.flagX && (player.grounded || level.fly)) {
        if (levelIndex < LEVELS.length - 1) {
          startLevel(levelIndex + 1)
          audio.play('nextLevel')
        } else {
          won = true
          status = 'A JUNA chegou.'
          audio.play('victory')
          publish()
        }
        return
      }

      if (picked > 0 && !reachedCheckpoint) {
        const left = coins.some((coin) => !coin.got)
        if (saved) status = left ? 'Moeda no saldo.' : 'Todas as moedas. Agora a bandeira.'
        else status = 'Entre para guardar as moedas.'
        audio.play('coin')
      }
      if (picked > 0 || reachedCheckpoint) publish()
    }

    function darkSky() {
      return level.sky[0] === '#071426' || level.sky[0] === '#4a1d3a'
    }

    function drawHeart(x, y, filled) {
      context.save()
      context.translate(x, y)
      context.beginPath()
      context.moveTo(0, 6)
      context.bezierCurveTo(-12, -4, -8, -16, 0, -8)
      context.bezierCurveTo(8, -16, 12, -4, 0, 6)
      context.closePath()
      context.fillStyle = filled ? '#ff4d8d' : 'rgba(255, 255, 255, .35)'
      context.strokeStyle = darkSky() ? '#fff' : '#17151f'
      context.lineWidth = 2
      context.fill()
      context.stroke()
      context.restore()
    }

    function drawHudText(text, x, y, align, size, color) {
      context.font = `700 ${size}px Outfit, sans-serif`
      context.textAlign = align
      context.lineWidth = 4
      context.strokeStyle = darkSky() ? '#17151f' : '#fff'
      context.strokeText(text, x, y)
      context.fillStyle = color
      context.fillText(text, x, y)
    }

    function drawRoundHud() {
      const ink = darkSky() ? '#fff' : '#17151f'
      for (let index = 0; index < 3; index += 1) drawHeart(28 + index * 26, 34, index < lives)
      drawHudText(String(timeLeft), VIEW_W / 2, 40, 'center', 28, timeLeft <= 10 ? '#ff4d8d' : ink)
    }

    function drawCheckpoint(x, active) {
      if (x < -65 || x > VIEW_W + 65) return
      const y = level.fly ? 158 : GROUND - 128
      const rim = '#253146'
      const accent = active ? '#66edb7' : '#ffe14a'
      context.save()
      if (level.fly) {
        context.strokeStyle = accent
        context.globalAlpha = 0.6
        context.lineWidth = 3
        context.setLineDash([6, 12])
        context.beginPath()
        context.moveTo(x, 68)
        context.lineTo(x, VIEW_H - 25)
        context.stroke()
        context.setLineDash([])
        context.globalAlpha = 1
      } else {
        context.fillStyle = rim
        context.fillRect(x - 3, y, 6, GROUND - y)
      }
      context.beginPath()
      context.arc(x, y, 16, 0, Math.PI * 2)
      context.fillStyle = accent
      context.strokeStyle = rim
      context.lineWidth = 3
      context.fill()
      context.stroke()
      context.beginPath()
      if (active) {
        context.moveTo(x - 7, y)
        context.lineTo(x - 2, y + 5)
        context.lineTo(x + 7, y - 5)
      } else {
        context.moveTo(x, y - 6)
        context.lineTo(x, y + 2)
        context.moveTo(x, y + 6)
        context.lineTo(x, y + 7)
      }
      context.lineCap = 'round'
      context.stroke()
      drawHudText('CHECKPOINT', x, y - 22, 'center', 13, darkSky() ? '#fff' : rim)
      context.restore()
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
      context.fillStyle = level.sky[0]
      context.fillRect(0, 0, width, height)
      context.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * offsetX, ratio * offsetY)
      context.save()
      context.beginPath()
      context.rect(0, 0, VIEW_W, VIEW_H)
      context.clip()
      const camera = Math.max(0, Math.min(player.x - 280, level.end - VIEW_W))

      if (!level.background || !drawChristmasBackground(context, level.background, VIEW_W, VIEW_H)) {
        const sky = context.createLinearGradient(0, 0, 0, VIEW_H)
        sky.addColorStop(0, level.sky[0])
        sky.addColorStop(1, level.sky[1])
        context.fillStyle = sky
        context.fillRect(0, 0, VIEW_W, VIEW_H)

        context.fillStyle = level.cloud
        for (let x = 40; x < level.end; x += 520) {
          const drift = (x / 520) % 3
          context.beginPath()
          context.ellipse(x - camera * 0.35, 62 + drift * 26, 78 + (x % 40), 28, 0, 0, Math.PI * 2)
          context.fill()
        }

        context.fillStyle = level.hill
        for (let x = 0; x < level.end; x += 640) {
          context.beginPath()
          context.ellipse(x - camera * 0.55 + 280, level.fly ? 520 : 450, 300, 150, 0, Math.PI, 0)
          context.fill()
        }

        if (level.fly) {
          context.fillStyle = level.cloud
          for (let x = 120; x < level.end; x += 360) {
            const band = (x / 360) % 4
            context.beginPath()
            context.ellipse(x - camera * 0.8, 70 + band * 95, 100, 24, 0, 0, Math.PI * 2)
            context.fill()
          }
        }
        if (level.theme) drawChallengeScenery(context, level, camera, VIEW_W, VIEW_H, clock)
      }

      if (level.gaps) drawChristmasPits(context, level.gaps, camera, VIEW_W, VIEW_H)
      level.platforms.forEach((platform) => {
        if (platform.collisionOnly) return
        if (platform.sprite) {
          drawChristmasObstacle(context, platform, camera, VIEW_W)
          return
        }
        const x = platform.x - camera
        context.fillStyle = platform.oneWay ? level.brick : level.dirt
        context.fillRect(x, platform.y, platform.w, platform.h)
        context.fillStyle = platform.oneWay ? level.brickTop : level.grass
        context.fillRect(x, platform.y, platform.w, platform.oneWay ? 8 : (level.surfaceDepth ?? 16))
      })

      level.hazards?.forEach((hazard) => {
        if (hazard.sprite) drawChristmasObstacle(context, hazard, camera, VIEW_W)
        else drawChallengeObstacle(context, level.theme, hazard, camera, VIEW_W)
      })
      level.checkpoints.forEach((x, index) => drawCheckpoint(x - camera, index <= checkpointIndex))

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

      const poleTop = level.fly ? level.flagY : GROUND - 150
      context.fillStyle = '#17151f'
      context.fillRect(level.flagX - camera, poleTop, 8, level.fly ? 110 : 150)
      context.fillStyle = level.flag
      context.beginPath()
      context.moveTo(level.flagX - camera + 8, poleTop + 4)
      context.lineTo(level.flagX - camera + 58, poleTop + 26)
      context.lineTo(level.flagX - camera + 8, poleTop + 48)
      context.fill()

      const current = pose()
      const rect = frameRect(current)
      const box = body()
      const dw = rect.sw * SCALE
      const dh = rect.sh * SCALE
      const dx = player.x - camera - dw / 2
      const dy = box.feet - rect.anchor * SCALE
      const art = level.characterSkin === 'christmas' && christmasSheet.ready ? christmasSheet : sheet
      if (art.ready) {
        context.save()
        context.imageSmoothingEnabled = true
        if (player.facing < 0) {
          context.translate(dx + dw, dy)
          context.scale(-1, 1)
          context.drawImage(art.image, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, dw, dh)
        } else {
          context.drawImage(art.image, rect.sx, rect.sy, rect.sw, rect.sh, dx, dy, dw, dh)
        }
        context.restore()
      }

      drawRoundHud()

      if (banner > 0 || waiting) {
        context.fillStyle = 'rgba(23, 21, 31, .45)'
        context.fillRect(0, 0, VIEW_W, VIEW_H)
        context.fillStyle = '#fff'
        context.font = '700 42px Outfit, sans-serif'
        context.textAlign = 'center'
        if (waiting) {
          const resumeLabel = checkpointIndex >= 0 ? 'Voe do checkpoint' : 'Recomece o voo'
          context.fillText(resumeLabel, VIEW_W / 2, VIEW_H / 2)
          context.font = '700 22px Outfit, sans-serif'
          context.fillText('Espaço ou toque para bater a asa', VIEW_W / 2, VIEW_H / 2 + 42)
        } else {
          context.fillText(level.name, VIEW_W / 2, VIEW_H / 2)
        }
      }
      context.restore()
    }

    function tick(now) {
      if (!document.hidden) {
        if (lastFrame === null) {
          draw()
        } else {
          accumulator += Math.min(now - lastFrame, 100)
          if (accumulator >= STEP_MS) {
            while (accumulator >= STEP_MS) {
              step()
              clock += 1
              accumulator -= STEP_MS
            }
            draw()
          }
        }
        lastFrame = now
      }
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
      const source = `key:${event.code}`
      if (!down) input.release(source)
      const target = event.target
      if (target instanceof Element && (
        target.closest('input, textarea, select, [contenteditable="true"]')
        || (event.code === 'Space' && target.closest('button, a, summary'))
      )) return
      event.preventDefault()
      if (down && !event.repeat && !document.hidden) {
        audio.unlock()
        input.press(source, name)
      }
    }

    function clearInput() {
      input.clear()
      lastFrame = null
      accumulator = 0
    }

    function onVisibilityChange() {
      clearInput()
      audio.setMusicPaused(document.hidden)
    }

    const down = (event) => onKey(event, true)
    const up = (event) => onKey(event, false)
    const orientation = window.matchMedia('(orientation: landscape)')
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clearInput)
    document.addEventListener('visibilitychange', onVisibilityChange)
    orientation.addEventListener('change', clearInput)

    function loadSheet(src, target, onPixels) {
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
        onPixels?.(pixels)
        scratchContext.putImageData(pixels, 0, 0)
        target.image = scratch
        target.ready = true
      }
      image.src = src
      return image
    }

    // Keep coin pickup and flight bounds independent of the selected costume.
    const image = loadSheet(SHEET, sheet, ({ data, width }) => {
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 4; col += 1) {
          const x0 = COLS[col]
          const x1 = COLS[col + 1]
          const y0 = ROWS[row]
          const y1 = ROWS[row + 1]
          let minX = x1
          let maxX = x0
          let minY = y1
          let maxY = y0
          for (let y = y0; y < y1; y += 1) {
            for (let x = x0; x < x1; x += 1) {
            if (data[(y * width + x) * 4 + 3] > 24) {
                if (x < minX) minX = x
                if (x > maxX) maxX = x
                if (y < minY) minY = y
                if (y > maxY) maxY = y
              }
            }
          }
          if (maxX > minX && maxY > minY) {
            poseBounds[row][col] = {
              left: minX - x0,
              right: maxX - x0,
              top: minY - y0,
              bottom: maxY - y0
            }
          }
        }
      }
      flyBodyTop = Math.min(...poseBounds[2].map((bounds) => bounds.top))
      flyBodyBottom = Math.max(...poseBounds[2].map((bounds) => bounds.bottom))
    })
    const christmasImage = loadSheet(CHRISTMAS_SHEET, christmasSheet)

    raf = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clearInput)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      orientation.removeEventListener('change', clearInput)
      image.onload = null
      christmasImage.onload = null
      input.clear()
      audio.dispose()
      audioRef.current = null
    }
  }, [input])

  function unlockAudio() {
    audioRef.current?.unlock()
  }

  function toggleSound() {
    const enabled = !soundEnabled
    setSoundEnabled(enabled)
    saveSoundPreference(enabled)
    audioRef.current?.setEnabled(enabled)
    if (enabled) unlockAudio()
  }

  function startPointer(event, action) {
    if (event.button !== 0) return
    event.preventDefault()
    unlockAudio()
    input.press(`pointer:${event.pointerId}`, action)
    if (event.isTrusted) event.currentTarget.setPointerCapture(event.pointerId)
  }

  function endPointer(event) {
    input.release(`pointer:${event.pointerId}`)
    if (event.type === 'pointerup') unlockAudio()
  }

  function releaseOutside(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) endPointer(event)
  }

  const releaseEvents = {
    onPointerUp: endPointer,
    onPointerCancel: endPointer,
    onLostPointerCapture: endPointer,
    onPointerLeave: releaseOutside
  }

  function startCanvasPointer(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    if (joystick && x < 0.5) return
    startPointer(event, touchAction(x, y, { direct, fly: hud.fly }))
  }

  function padButton(action, label, text) {
    return (
      <button
        type="button"
        className={`jogo-pad-${action}`}
        aria-label={label}
        onPointerDown={(event) => startPointer(event, action)}
        onClick={(event) => {
          if (event.detail !== 0) return
          unlockAudio()
          input.press('button', action)
          input.release('button')
        }}
        {...releaseEvents}
      >
        {text}
      </button>
    )
  }

  function changeLayout(event, change) {
    input.clear()
    const options = event.currentTarget.closest('details')
    if (options) options.open = false
    change()
    if (options || event.detail !== 0) {
      canvasRef.current?.focus({ preventScroll: true })
    }
  }

  return (
    <main className="jogo">
      <h1 className="jogo-title">JUNA Run</h1>
      <div
        ref={playfieldRef}
        className={`jogo-playfield${expanded ? ' is-expanded' : ''}${hud.fly ? ' is-flight' : ''}`}
      >
        <div className="jogo-toolbar">
          <span>Fase {hud.phase}/{hud.phases} · {hud.name}</span>
          {hud.waiting && (
            <button type="button" onClick={(event) => changeLayout(event, () => { unlockAudio(); retry.current = true })}>Continuar</button>
          )}
          <details className="jogo-options">
            <summary>Opções</summary>
            <div className="jogo-menu">
              <button type="button" onClick={(event) => changeLayout(event, () => setControl((current) => (current + 1) % CONTROL_MODES.length))}>
                Controle: {CONTROL_MODES[control]}
              </button>
              <button type="button" onClick={(event) => changeLayout(event, () => { reset.current = true })}>Voltar à fase 1</button>
              <p>Moedas na fase: {hud.coins}/{hud.total}{hud.checkpoint > 0 ? ` · Checkpoint ${hud.checkpoint}/${hud.checkpoints}` : ''}</p>
              <p>Joystick ou setas para mover. Segure Pular ou Espaço para saltar mais alto. No voo, toque para bater a asa.</p>
            </div>
          </details>
        </div>
        <div className="jogo-board">
          <div className="jogo-stage">
            <canvas
              ref={canvasRef}
              className="jogo-screen"
              tabIndex={0}
              aria-label={hud.fly ? 'Toque ou pressione Espaço para bater a asa.' : 'Use as setas para mover e Espaço para pular.'}
              aria-describedby={direct && !hud.fly && !hud.won ? 'jogo-touch-help' : undefined}
              onPointerDown={startCanvasPointer}
              {...releaseEvents}
            />
            {direct && !hud.won && <>
              {!hud.fly && (
                <p id="jogo-touch-help" hidden>
                  Na metade esquerda, segure em ← ou → para mover ou toque embaixo para agachar. Na metade direita, toque para pular.
                </p>
              )}
              <div className="jogo-touch-hints" aria-hidden="true">
                {hud.fly ? <span>Toque para bater a asa</span> : <>
                  <span className="jogo-touch-left">←</span>
                  <span className="jogo-touch-right">→</span>
                  <span className="jogo-touch-jump">Pular</span>
                  <span className="jogo-touch-down">Agachar</span>
                </>}
              </div>
            </>}
            <div className="jogo-corner">
              <span className="jogo-coins">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" fill="#ffe14a" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 8v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="jogo-sr-only">Saldo de </span>{saldo}<span className="jogo-sr-only"> moedas</span>
              </span>
              <button
                type="button"
                className="jogo-icon"
                aria-label="Som do jogo"
                aria-pressed={soundEnabled}
                title={soundEnabled ? 'Desligar som' : 'Ligar som'}
                onClick={toggleSound}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11 5 6 9H3v6h3l5 4z" />
                  {soundEnabled ? <path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /> : <path d="m16 9 6 6m0-6-6 6" />}
                </svg>
              </button>
            </div>
            <button
              type="button"
              className="jogo-icon jogo-expand"
              aria-label={expanded ? 'Sair da tela inteira' : 'Tela inteira'}
              title={expanded ? 'Sair da tela inteira' : 'Tela inteira'}
              onClick={(event) => changeLayout(event, toggleFullscreen)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {expanded ? <path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6" /> : <path d="M9 3H3v6m12-6h6v6m0 6v6h-6m-6 0H3v-6" />}
              </svg>
            </button>
            {hud.won && <GameResults coins={hud.runCoins} onReplay={(event) => changeLayout(event, () => { reset.current = true })} />}
          </div>
          {!direct && !hud.won && (
            <div
              className={`jogo-pad${joystick ? ' has-joystick' : ''}`}
              role="group"
              aria-label="Controles do jogo"
              onPointerDown={joystick ? unlockAudio : undefined}
              onPointerUp={joystick ? unlockAudio : undefined}
            >
              {joystick ? (
                <VirtualJoystick key={expanded ? 'fullscreen' : 'inline'} size={100} onMove={input.setJoystick} />
              ) : !hud.fly && (
                <div className="jogo-pad-movement">
                  {padButton('left', 'Esquerda', '←')}
                  {padButton('right', 'Direita', '→')}
                  {padButton('down', 'Agachar', '↓')}
                </div>
              )}
              {padButton('jump', hud.fly ? 'Bater asa' : 'Pular', hud.fly ? 'Bater asa' : 'Pular')}
            </div>
          )}
        </div>
        <p className="jogo-sr-only" role="status">{hud.status}</p>
      </div>
    </main>
  )
}
