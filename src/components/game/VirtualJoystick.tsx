import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { getJoystickVector } from './joystickMath'
import './VirtualJoystick.css'

export interface JoystickProps {
  /** X > 0 points right; Y > 0 points down (back). */
  onMove: (x: number, y: number) => void
  onRelease?: () => void
  /** Base diameter, in CSS pixels. */
  size?: number
  /** Fraction of the travel radius to ignore, between 0 and 1. */
  deadZone?: number
  disabled?: boolean
}

const TRAVEL_RATIO = 0.25
const NEUTRAL = { x: 0, y: 0 }

export function VirtualJoystick({
  onMove,
  onRelease,
  size = 116,
  deadZone = 0.15,
  disabled = false
}: JoystickProps) {
  const pointer = useRef<{ id: number; target: HTMLDivElement } | null>(null)
  const position = useRef(NEUTRAL)
  const frame = useRef(0)
  const callbacks = useRef({ onMove, onRelease })

  useLayoutEffect(() => {
    callbacks.current = { onMove, onRelease }
  }, [onMove, onRelease])

  const release = useCallback((pointerId?: number) => {
    const active = pointer.current
    if (!active || (pointerId !== undefined && active.id !== pointerId)) return

    pointer.current = null
    position.current = NEUTRAL
    cancelAnimationFrame(frame.current)
    active.target.removeAttribute('data-active')
    active.target.style.removeProperty('--juna-stick-x')
    active.target.style.removeProperty('--juna-stick-y')
    if (active.target.hasPointerCapture(active.id)) active.target.releasePointerCapture(active.id)
    callbacks.current.onMove(0, 0)
    callbacks.current.onRelease?.()
  }, [])

  useLayoutEffect(() => {
    if (disabled) release()
  }, [disabled, release])

  useEffect(() => {
    const blur = () => release()
    const visibilityChange = () => {
      if (document.hidden) release()
    }
    const orientation = window.matchMedia('(orientation: landscape)')
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', visibilityChange)
    orientation.addEventListener('change', blur)
    return () => {
      window.removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', visibilityChange)
      orientation.removeEventListener('change', blur)
      release()
    }
  }, [release])

  function update(event: PointerEvent<HTMLDivElement>) {
    const base = event.currentTarget
    const { left, top, width, height } = base.getBoundingClientRect()
    const vector = getJoystickVector(
      event.clientX - left - width / 2,
      event.clientY - top - height / 2,
      Math.min(width, height) * TRAVEL_RATIO,
      deadZone
    )
    position.current = vector
    base.style.setProperty('--juna-stick-x', `${vector.offsetX * TRAVEL_RATIO * 100}%`)
    base.style.setProperty('--juna-stick-y', `${vector.offsetY * TRAVEL_RATIO * 100}%`)
  }

  function emitFrame() {
    if (!pointer.current) return
    frame.current = requestAnimationFrame(emitFrame)
    callbacks.current.onMove(position.current.x, position.current.y)
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (disabled || pointer.current || event.button !== 0) return
    const base = event.currentTarget
    event.preventDefault()
    base.setPointerCapture(event.pointerId)
    pointer.current = { id: event.pointerId, target: base }
    base.setAttribute('data-active', '')
    update(event)
    emitFrame()
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id === event.pointerId) update(event)
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    release(event.pointerId)
  }

  const style = {
    '--juna-stick-size': `${Number.isFinite(size) && size > 0 ? size : 116}px`
  } as CSSProperties

  return (
    <div
      className="juna-stick"
      style={style}
      role="group"
      aria-label="Joystick de movimento"
      aria-disabled={disabled}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="juna-stick__carrier" aria-hidden="true">
        <div className="juna-stick__knob" />
      </div>
    </div>
  )
}
