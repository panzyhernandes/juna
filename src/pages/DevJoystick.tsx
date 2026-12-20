import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { VirtualJoystick } from '../components/game/VirtualJoystick'
import './DevJoystick.css'

const SPEED = 185
const MARKER_RADIUS = 21

export default function DevJoystick() {
  const [size, setSize] = useState(112)
  const [deadZone, setDeadZone] = useState(15)
  const [enabled, setEnabled] = useState(true)
  const axis = useRef({ x: 0, y: 0 })
  const arena = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLDivElement>(null)
  const output = useRef<HTMLOutputElement>(null)

  useEffect(() => {
    const floor = arena.current
    const target = marker.current
    if (!floor || !target) return

    let x = .5
    let y = .5
    let last: number | undefined
    let frame: number
    const advance = (now: number) => {
      // Seconds since the previous frame. Cap the first step after a long pause.
      const dt = last === undefined ? 0 : Math.min((now - last) / 1000, .05)
      last = now
      const motion = axis.current
      if (motion.x || motion.y) {
        const width = floor.clientWidth
        const height = floor.clientHeight
        const padX = Math.min(.5, MARKER_RADIUS / Math.max(1, width))
        const padY = Math.min(.5, MARKER_RADIUS / Math.max(1, height))
        x = Math.max(padX, Math.min(1 - padX, x + motion.x * SPEED * dt / Math.max(1, width)))
        y = Math.max(padY, Math.min(1 - padY, y + motion.y * SPEED * dt / Math.max(1, height)))
        target.style.left = `${x * 100}%`
        target.style.top = `${y * 100}%`
      }
      frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [])

  function move(x: number, y: number) {
    axis.current.x = x
    axis.current.y = y
    const label = (value: number) => (Math.abs(value) < .005 ? 0 : value).toFixed(2)
    const text = `X ${label(x)}   Y ${label(y)}`
    if (output.current && output.current.textContent !== text) output.current.textContent = text
  }

  return (
    <main className="joy-demo">
      <header className="joy-demo-intro">
        <p>JUNA · LAB DE JOGOS</p>
        <h1>Joystick analógico</h1>
        <p>Arraste a alavanca para guiar a estrela em qualquer direção. Afaste do centro para acelerar.</p>
      </header>
      <div className="joy-demo-board" style={{ '--joy-demo-size': `${size}px` } as CSSProperties}>
        <div className="joy-demo-arena" ref={arena} aria-hidden="true">
          <div className="joy-demo-marker" ref={marker}>✦</div>
        </div>
        <div className="joy-demo-deck">
          <div>
            <p>Vetor de movimento</p>
            <output ref={output} aria-label="Valores dos eixos" aria-live="off">X 0.00   Y 0.00</output>
          </div>
        </div>
        <VirtualJoystick size={size} deadZone={deadZone / 100} disabled={!enabled} onMove={move} />
      </div>
      <div className="joy-demo-settings" aria-label="Configuração da demonstração" role="group">
        <label>Tamanho <span>{size} px</span>
          <input type="range" min="72" max="132" step="4" value={size} onChange={(event) => setSize(event.target.valueAsNumber)} />
        </label>
        <label>Zona morta <span>{deadZone}%</span>
          <input type="range" min="0" max="40" step="5" value={deadZone} onChange={(event) => setDeadZone(event.target.valueAsNumber)} />
        </label>
        <label className="joy-demo-enable">
          <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
          Controle ativo
        </label>
      </div>
    </main>
  )
}
