import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { VirtualJoystick } from '../../../components/game/VirtualJoystick'
import { createInteraction } from '../systems/interaction'
import { createMovement } from '../systems/movement'
import { NpcDialogue } from './NpcDialogue'

type Status = { kind: 'loading' | 'ready' } | { kind: 'error'; message: string }
const actionLabel = { talk: 'Conversar', enter: 'Entrar', exit: 'Sair' }

export function GameCanvas() {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [movement] = useState(createMovement)
  const [status, setStatus] = useState<Status>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const interaction = useMemo(createInteraction, [attempt])
  const view = useSyncExternalStore(interaction.subscribe, interaction.read)

  useEffect(() => {
    const parent = host.current
    if (!parent) return
    const controller = new AbortController()
    const { signal } = controller
    const reset = () => movement.reset()
    const orientation = window.matchMedia('(orientation: landscape)')
    window.addEventListener('blur', reset, { signal })
    document.addEventListener('visibilitychange', reset, { signal })
    orientation.addEventListener('change', reset, { signal })

    import('../engine/mount')
      .then(({ mountCity }) => mountCity({
        host: parent,
        movement,
        interaction,
        signal,
        ready: () => { if (!signal.aborted) setStatus({ kind: 'ready' }) },
        fail: (message) => {
          if (!signal.aborted) setStatus({ kind: 'error', message })
          controller.abort()
        },
      }))
      .catch(() => {
        if (!signal.aborted) setStatus({ kind: 'error', message: 'Não foi possível iniciar o Juna City.' })
        controller.abort()
      })

    return () => {
      controller.abort()
      movement.reset()
    }
  }, [interaction, movement])

  const controlsReady = status.kind === 'ready' && !view.pending && !view.dialogue
  const focusStage = () => stage.current?.focus({ preventScroll: true })
  return (
    <>
      <div
        className="jc-stage"
        ref={stage}
        tabIndex={0}
        role="group"
        aria-label={`Área de jogo: ${view.location}`}
        aria-describedby={status.kind === 'ready' ? 'jc-controls' : undefined}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget || host.current?.contains(event.target as Node)) focusStage()
        }}
        onBlur={() => movement.reset()}
        onKeyDown={(event) => {
          if (!controlsReady || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
          if (event.code === 'KeyE' || event.code === 'Space') {
            event.preventDefault()
            if (!event.repeat) interaction.use()
          } else if (movement.key(event.code, true)) event.preventDefault()
        }}
        onKeyUp={(event) => {
          if (event.target === event.currentTarget && movement.key(event.code, false)) event.preventDefault()
        }}
      >
        <div className="jc-canvas-host" ref={host} aria-hidden="true" />
        {status.kind === 'ready' && (
          <div className="jc-touch">
            <VirtualJoystick key={view.location} onMove={movement.joystick} size={110} disabled={!controlsReady} />
          </div>
        )}
        {controlsReady && view.nearby && view.nearby.kind === 'talk' && (
          <button className="jc-action" type="button" onClick={() => {
            focusStage()
            interaction.use()
          }}>
            <strong>{actionLabel[view.nearby.kind]}</strong>
            <span>{view.nearby.label}</span>
          </button>
        )}
        {status.kind === 'loading' && <p className="jc-overlay" role="status">Carregando a praça…</p>}
        {status.kind === 'ready' && view.pending && <p className="jc-overlay" role="status">Carregando {view.location}…</p>}
        {status.kind === 'error' && (
          <div className="jc-overlay">
            <p role="alert">{status.message}</p>
            <button type="button" className="jc-pill" onClick={() => {
              setStatus({ kind: 'loading' })
              setAttempt((value) => value + 1)
            }}>Tentar novamente</button>
          </div>
        )}
      </div>
      {status.kind === 'ready' && (
        <p className="jc-instructions" id="jc-controls">
          <strong aria-live="polite">{view.location}</strong>
          <span className="jc-keys">WASD ou setas para andar · E ou Espaço para interagir</span>
          <span className="jc-touch-hint">Joystick para andar · botão para interagir</span>
        </p>
      )}
      {status.kind === 'ready' && view.dialogue && (
        <NpcDialogue conversation={view.dialogue} onChoose={interaction.respond} onDismiss={interaction.close} />
      )}
    </>
  )
}
