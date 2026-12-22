import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { VirtualJoystick } from '../../../components/game/VirtualJoystick'
import { createArchitectMode } from '../systems/architect'
import { createInteraction } from '../systems/interaction'
import { createLayoutStore, isPlazaLayoutMode } from '../systems/plazaLayout'
import { createMovement } from '../systems/movement'
import { NpcDialogue } from './NpcDialogue'
import { PlazaLayoutPanel } from './PlazaLayoutPanel'

type Status = { kind: 'loading' | 'ready' } | { kind: 'error'; message: string }
const actionLabel = { talk: 'Conversar', enter: 'Entrar', exit: 'Sair' }
const PLAZA = 'Praça Central'

export function GameCanvas() {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [movement] = useState(createMovement)
  const [layoutStore] = useState(createLayoutStore)
  const [architect] = useState(() => createArchitectMode(isPlazaLayoutMode()))
  const architectOn = useSyncExternalStore(architect.subscribe, architect.read)
  const [layoutSelection, setLayoutSelection] = useState('Toque ou clique e arraste um item')
  const [fullscreen, setFullscreen] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const interaction = useMemo(createInteraction, [attempt])
  const view = useSyncExternalStore(interaction.subscribe, interaction.read)

  const onPlaza = view.location === PLAZA
  const architectEditing = architectOn && onPlaza

  const toggleFullscreen = useCallback(async () => {
    const el = stage.current
    if (!el) return
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await el.requestFullscreen()
    } catch {
      // Ignore when the browser blocks fullscreen.
    }
  }, [])

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === stage.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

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
        architect,
        layoutStore,
        onLayoutSelect: setLayoutSelection,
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
  }, [architect, interaction, layoutStore, movement, attempt])

  useEffect(() => {
    if (!architectOn || onPlaza) return
    architect.setActive(false)
  }, [architect, architectOn, onPlaza])

  const controlsReady = status.kind === 'ready' && !view.pending && !view.dialogue
  const playMode = !architectEditing
  const focusStage = () => stage.current?.focus({ preventScroll: true })

  return (
    <>
      <div
        className={`jc-stage${fullscreen ? ' jc-stage--fullscreen' : ''}`}
        ref={stage}
        tabIndex={0}
        role="group"
        aria-label={`Área de jogo: ${view.location}`}
        aria-describedby={status.kind === 'ready' ? 'jc-controls' : undefined}
        onPointerDown={(event) => {
          if (architectEditing) return
          if (event.target === event.currentTarget || host.current?.contains(event.target as Node)) focusStage()
        }}
        onBlur={() => movement.reset()}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
          if (event.code === 'KeyF' && status.kind === 'ready') {
            event.preventDefault()
            if (!event.repeat) void toggleFullscreen()
            return
          }
          if (!controlsReady || architectEditing) {
            if (controlsReady && architectEditing && movement.key(event.code, true)) event.preventDefault()
            return
          }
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
          <div className="jc-toolbar">
            <button
              type="button"
              className={architectOn ? 'jc-pill jc-pill--active' : 'jc-pill'}
              disabled={!onPlaza}
              aria-pressed={architectOn}
              title={onPlaza ? 'Arrastar prédios e itens na praça' : 'Volte à praça para usar o modo arquiteto'}
              onClick={() => architect.toggle()}
            >
              Arquiteto
            </button>
            <button type="button" className="jc-pill" onClick={() => void toggleFullscreen()}>
              {fullscreen ? 'Sair da tela cheia' : 'Tela cheia (F)'}
            </button>
          </div>
        )}
        {status.kind === 'ready' && playMode && (
          <div className="jc-touch">
            <VirtualJoystick key={view.location} onMove={movement.joystick} size={110} disabled={!controlsReady} />
          </div>
        )}
        {controlsReady && playMode && view.nearby && view.nearby.kind === 'talk' && (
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
      {status.kind === 'ready' && architectEditing && (
        <PlazaLayoutPanel store={layoutStore} selection={layoutSelection} />
      )}
      {status.kind === 'ready' && playMode && (
        <p className="jc-instructions" id="jc-controls">
          <strong aria-live="polite">{view.location}</strong>
          <span className="jc-keys">WASD ou setas para andar · E ou Espaço para interagir · F tela cheia</span>
          <span className="jc-touch-hint">Joystick para andar · botão para interagir · Arquiteto para montar a praça</span>
        </p>
      )}
      {status.kind === 'ready' && architectEditing && (
        <p className="jc-instructions" id="jc-controls">
          <strong>Modo arquiteto</strong>
          <span className="jc-keys">Arraste com mouse ou toque · WASD ou setas movem o mapa · F tela cheia</span>
        </p>
      )}
      {status.kind === 'ready' && view.dialogue && (
        <NpcDialogue conversation={view.dialogue} onChoose={interaction.respond} onDismiss={interaction.close} />
      )}
    </>
  )
}