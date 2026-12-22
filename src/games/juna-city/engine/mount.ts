import Phaser from 'phaser'
import { InteriorScene } from '../scenes/InteriorScene'
import { PlazaScene } from '../scenes/PlazaScene'
import type { Interaction } from '../systems/interaction'
import type { Movement } from '../systems/movement'
import type { ArchitectMode } from '../systems/architect'
import type { LayoutStore } from '../systems/plazaLayout'

// Phaser 3.90's VisibilityHandler installs permanent document/window handlers.
// Scope that synchronous registration to this instance without changing Phaser
// or replacing any of the platform's existing focus handlers.
class CityGame extends Phaser.Game {
  private stopping = false

  protected override start() {
    const lifetime = new AbortController()
    const add = document.addEventListener
    const descriptor = Object.getOwnPropertyDescriptor(document, 'addEventListener')
    const { onblur, onfocus } = window

    document.addEventListener = (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ) => {
      if (type !== 'visibilitychange') {
        add.call(document, type, listener, options)
        return
      }
      const settings = typeof options === 'boolean' ? { capture: options } : options
      add.call(document, type, listener, { ...settings, signal: lifetime.signal })
    }

    try {
      super.start()
    } finally {
      if (descriptor) Object.defineProperty(document, 'addEventListener', descriptor)
      else Reflect.deleteProperty(document, 'addEventListener')
      if (window.onblur !== onblur) {
        if (window.onblur) window.addEventListener('blur', window.onblur, { signal: lifetime.signal })
        window.onblur = onblur
      }
      if (window.onfocus !== onfocus) {
        if (window.onfocus) window.addEventListener('focus', window.onfocus, { signal: lifetime.signal })
        window.onfocus = onfocus
      }
    }

    this.events.once(Phaser.Core.Events.DESTROY, () => lifetime.abort())
    if (this.stopping) this.finishStop()
  }

  stop() {
    if (this.stopping) return
    this.stopping = true
    this.destroy(true)
    if (this.isRunning) this.finishStop()
  }

  private finishStop() {
    // Let Phaser handle pendingDestroy outside the current callback, including
    // when the tab is hidden and requestAnimationFrame is suspended.
    queueMicrotask(() => this.step(0, 0))
  }
}

type Options = {
  host: HTMLDivElement
  movement: Movement
  interaction: Interaction
  architect?: ArchitectMode
  layoutStore?: LayoutStore
  onLayoutSelect?: (label: string) => void
  signal: AbortSignal
  ready: () => void
  fail: (message: string) => void
}

let idle = Promise.resolve()

export async function mountCity({
  host,
  movement,
  interaction,
  architect,
  layoutStore,
  onLayoutSelect,
  signal,
  ready,
  fail,
}: Options) {
  // Serialize instances across route changes, even during asset loading.
  const previous = idle
  let release!: () => void
  idle = new Promise<void>((resolve) => { release = resolve })
  await previous
  if (signal.aborted) {
    release()
    return
  }

  const world = { movement, interaction, architect, layoutStore, onLayoutSelect, ready, fail }
  let game: CityGame
  try {
    game = new CityGame({
      type: Phaser.AUTO,
      parent: host,
      pixelArt: true,
      roundPixels: true,
      autoFocus: false,
      disableContextMenu: true,
      banner: false,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: true, touch: true, gamepad: false },
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: Math.max(1, host.clientWidth),
        height: Math.max(1, host.clientHeight),
        autoRound: true,
      },
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
      scene: [new PlazaScene(world), new InteriorScene(world)],
    })
  } catch (error) {
    release()
    throw error
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = host
    if (!game.isBooted || signal.aborted || !width || !height) return
    if (game.scale.width !== width || game.scale.height !== height) game.scale.refresh()
  })
  resize.observe(host)

  const stop = () => {
    resize.disconnect()
    movement.reset()
    game.stop()
  }
  game.events.once(Phaser.Core.Events.DESTROY, () => {
    resize.disconnect()
    signal.removeEventListener('abort', stop)
    queueMicrotask(release)
  })
  signal.addEventListener('abort', stop, { once: true })
}
