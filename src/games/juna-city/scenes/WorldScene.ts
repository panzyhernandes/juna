import Phaser from 'phaser'
import { cityAssets } from '../config/assets'
import type { Npc } from '../config/npcs'
import { npcArt } from '../entities/npcArt'
import { ensureNpcWalkAnims, NPC_FRAME, npcTexture } from '../entities/npcSprites'
import { nearestTarget } from '../systems/interaction'
import type { Interaction, Point, Target } from '../systems/interaction'
import type { ArchitectMode } from '../systems/architect'
import type { Movement } from '../systems/movement'
import type { LayoutStore } from '../systems/plazaLayout'
import { PLAZA_KEY } from '../config/sceneKeys'

type PlacedNpc = {
  actor: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image
  zone: Phaser.GameObjects.Zone
  target: Target
  marker?: Phaser.GameObjects.Text
}

const facings = ['down', 'up', 'left', 'right'] as const
const speed = 136

export type WorldOptions = {
  movement: Movement
  interaction: Interaction
  architect?: ArchitectMode
  layoutStore?: LayoutStore
  onLayoutSelect?: (label: string) => void
  ready: () => void
  fail: (message: string) => void
}

export abstract class WorldScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Sprite
  private walls?: Phaser.Physics.Arcade.StaticGroup
  private facing: (typeof facings)[number] = 'down'
  private changing = false
  private readonly targets: Target[] = []
  private readonly markers = new Map<string, Phaser.GameObjects.Text>()
  private highlighted: Target | null = null
  private autoEnterArmed = true

  constructor(key: string, protected readonly options: WorldOptions) {
    super(key)
  }

  protected initWorld() {
    this.targets.length = 0
    this.markers.clear()
    this.highlighted = null
    this.autoEnterArmed = true
    this.facing = 'down'
    this.changing = false
    this.walls = this.physics.add.staticGroup()
  }

  protected watchAssetErrors(location: string) {
    const fail = ({ key }: { key: string }) => this.options.fail(`Não foi possível carregar ${location} (${key}).`)
    this.load.once(Phaser.Loader.Events.FILE_LOAD_ERROR, fail)
    const clear = () => this.load.off(Phaser.Loader.Events.FILE_LOAD_ERROR, fail)
    this.load.once(Phaser.Loader.Events.COMPLETE, clear)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      clear()
      this.load.off(Phaser.Loader.Events.COMPLETE, clear)
    })
  }

  protected loadNpc(npc: Npc) {
    const key = npcTexture(npc)
    if (this.textures.exists(key)) return
    if (npc.sprite) {
      this.load.spritesheet(key, cityAssets.npcs[npc.sprite], NPC_FRAME)
      return
    }
    this.load.svg(key, npcArt(npc), { width: 32, height: 48 })
  }

  protected placeNpc(npc: Npc): PlacedNpc {
    ensureNpcWalkAnims(this, npc)
    const texture = npcTexture(npc)
    const actor = npc.sprite
      ? this.add.sprite(npc.x, npc.y, texture, 0).setOrigin(0.5, 1)
      : this.add.image(npc.x, npc.y, texture).setOrigin(0.5, 1)
    actor.setDepth(npc.y)
    const zone = this.solid(npc.x - 8, npc.y - 12, 16, 12)
    const target: Target = {
      id: npc.id, kind: 'talk', label: npc.name, x: npc.x, y: npc.y, radius: 46,
      use: () => {
        this.halt()
        this.options.interaction.talk(npc)
      },
    }
    this.addTarget(target, npc.x, npc.y - 47, '…')
    return { actor, zone, target, marker: this.markers.get(npc.id) }
  }

  disarmAutoEnter() {
    this.autoEnterArmed = false
  }

  protected addTarget(target: Target): void
  protected addTarget(target: Target, markerX: number, markerY: number, symbol: string): void
  protected addTarget(target: Target, markerX?: number, markerY?: number, symbol?: string) {
    this.targets.push(target)
    if (target.kind !== 'talk' || markerX === undefined || markerY === undefined || !symbol) return
    const marker = this.add.text(markerX, markerY, symbol, {
      fontFamily: 'sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#493b60',
      backgroundColor: '#f8ead9',
      padding: { x: 5, y: 1 },
    }).setOrigin(0.5, 1).setDepth(10_000).setAlpha(0.85)
    this.markers.set(target.id, marker)
  }

  protected startWorld(location: string, spawn: Point, width: number, height: number, background: string) {
    this.physics.world.setBounds(0, 0, width, height)
    facings.forEach((facing, row) => {
      const key = `walk-${facing}`
      if (this.anims.exists(key)) return
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers('city-player', { start: row * 4, end: row * 4 + 3 }),
        frameRate: 9,
        repeat: -1,
      })
    })

    const camera = this.cameras.main
    camera.setBackgroundColor(background)

    const player = this.physics.add.sprite(spawn.x, spawn.y, 'city-player', 0)
    this.player = player
    player.setOrigin(0.5, 1).setDepth(spawn.y)
    player.setBodySize(14, 12, false).setOffset(9, 35).setCollideWorldBounds(true)
    if (this.walls) this.physics.add.collider(player, this.walls)
    if (this.isArchitectPlaza()) this.setArchitectPlazaView(true)
    else camera.startFollow(player, true)
    this.updateZoom(this.scale.gameSize)
    this.scale.on(Phaser.Scale.Events.RESIZE, this.updateZoom, this)
    const wake = () => {
      this.changing = false
      this.halt()
      this.options.interaction.enter(location)
    }
    this.events.on(Phaser.Scenes.Events.WAKE, wake)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.updateZoom, this)
      this.events.off(Phaser.Scenes.Events.WAKE, wake)
      this.player = undefined
      this.walls = undefined
    })
    this.options.interaction.enter(location)
  }

  protected transfer(location: string) {
    this.changing = true
    this.halt()
    this.options.interaction.enter(location, true)
  }

  protected solid(left: number, top: number, width: number, height: number) {
    const zone = this.add.zone(left + width / 2, top + height / 2, width, height)
    this.walls?.add(zone)
    return zone
  }

  protected isArchitectPlaza() {
    return this.scene.key === PLAZA_KEY && (this.options.architect?.read() ?? false)
  }

  setArchitectPlazaView(on: boolean) {
    const player = this.player
    const camera = this.cameras.main
    if (!player) return
    this.halt()
    if (on) {
      camera.stopFollow()
      player.setVisible(false)
      player.setActive(false)
      if (player.body) player.body.enable = false
      for (const marker of this.markers.values()) marker.setVisible(false)
    } else {
      player.setVisible(true)
      player.setActive(true)
      if (player.body) player.body.enable = true
      camera.startFollow(player, true)
      for (const marker of this.markers.values()) marker.setVisible(true)
    }
  }

  update() {
    if (this.isArchitectPlaza()) {
      this.updateLayoutCamera()
      return
    }

    const player = this.player
    if (!player || this.changing) return

    const motion = this.options.interaction.read().dialogue ? null : this.options.movement.sample()
    player.setVelocity((motion?.x ?? 0) * speed, (motion?.y ?? 0) * speed)
    if (motion) {
      this.facing = motion.direction
      player.play(`walk-${this.facing}`, true)
    } else {
      player.anims.stop()
      player.setFrame(facings.indexOf(this.facing) * 4)
    }
    player.setDepth(player.y)

    const nearest = nearestTarget(player, this.targets)
    if (nearest !== this.highlighted) {
      if (this.highlighted) this.markers.get(this.highlighted.id)?.setAlpha(0.85).setBackgroundColor('#f8ead9')
      if (nearest) this.markers.get(nearest.id)?.setAlpha(1).setBackgroundColor('#f6d477')
      this.highlighted = nearest
    }

    const blocking = this.options.interaction.read().dialogue
    const autoDoor = nearest?.kind === 'enter' || nearest?.kind === 'exit'
    if (!autoDoor) this.autoEnterArmed = true
    else if (this.autoEnterArmed && !blocking) {
      this.autoEnterArmed = false
      nearest.use()
      return
    }

    this.options.interaction.nearby(autoDoor ? null : nearest)
  }

  private updateZoom({ width, height }: { width: number; height: number }) {
    const zoom = Math.max(1, Math.floor(Math.min(width / 380, height / 270)))
    const camera = this.cameras.main.setZoom(zoom).setRoundPixels(true)
    const world = this.physics.world.bounds
    // Keep small rooms centered when the viewport is taller or wider than the room.
    const dx = Math.max(0, Math.round((camera.displayWidth - world.width) / 2))
    const dy = Math.max(0, Math.round((camera.displayHeight - world.height) / 2))
    camera.setBounds(-dx, -dy, world.width + 2 * dx, world.height + 2 * dy)
  }

  private halt() {
    this.options.movement.reset()
    this.player?.setVelocity(0, 0)
  }

  private updateLayoutCamera() {
    const motion = this.options.movement.sample()
    if (!motion) return
    const camera = this.cameras.main
    const step = 240 / camera.zoom
    camera.scrollX += motion.x * step
    camera.scrollY += motion.y * step
  }
}
