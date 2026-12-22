import Phaser from 'phaser'
import { cityAssets } from '../config/assets'
import { rooms } from '../config/interiors'
import { plazaNpc } from '../config/npcs'
import {
  buildings,
  GRASS_TILE_HEIGHT,
  GRASS_TILE_WIDTH,
  plazaGrass,
  plazaGround,
  plazaMarkings,
  props,
  SPAWN,
  TILE,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../config/plaza'
import type { Target } from '../systems/interaction'
import { bindPlazaLayout } from './plazaLayout'
import { WorldScene } from './WorldScene'
import type { WorldOptions } from './WorldScene'

import { INTERIOR_KEY, PLAZA_KEY } from '../config/sceneKeys'

export { INTERIOR_KEY, PLAZA_KEY }

export class PlazaScene extends WorldScene {
  constructor(options: WorldOptions) {
    super(PLAZA_KEY, options)
  }

  preload() {
    this.watchAssetErrors('a praça')
    this.load.image('city-tiles', cityAssets.tiles)
    this.load.image('city-grass', cityAssets.grass)
    this.load.spritesheet('city-player', cityAssets.walk, { frameWidth: 32, frameHeight: 48 })
    for (const [key, url] of Object.entries(cityAssets.scenery)) this.load.image(key, url)
    this.loadNpc(plazaNpc)
  }

  create() {
    this.initWorld()
    const grassMap = this.make.tilemap({
      data: plazaGrass(),
      tileWidth: GRASS_TILE_WIDTH,
      tileHeight: GRASS_TILE_HEIGHT,
    })
    const grassTiles = grassMap.addTilesetImage(
      'city-grass',
      'city-grass',
      GRASS_TILE_WIDTH,
      GRASS_TILE_HEIGHT,
      0,
      0,
      0,
    )
    const grassLayer = grassTiles && grassMap.createLayer(0, grassTiles, 0, 0)
    if (!grassLayer) {
      this.options.fail('Não foi possível montar a vegetação da praça.')
      return
    }
    grassLayer.setDepth(-3)

    const map = this.make.tilemap({ data: plazaGround(), tileWidth: TILE, tileHeight: TILE })
    const tiles = map.addTilesetImage('city-tiles', 'city-tiles', TILE, TILE, 0, 0, 0)
    const layer = tiles && map.createLayer(0, tiles, 0, 0)
    if (!layer) {
      this.options.fail('Não foi possível montar o mapa da praça.')
      return
    }
    layer.setDepth(-2)

    const markingsMap = this.make.tilemap({ data: plazaMarkings(), tileWidth: TILE, tileHeight: TILE })
    const markingsTiles = markingsMap.addTilesetImage('city-tiles', 'city-tiles', TILE, TILE, 0, 0, 0)
    const markingsLayer = markingsTiles && markingsMap.createLayer(0, markingsTiles, 0, 0)
    if (!markingsLayer) {
      this.options.fail('Não foi possível montar as marcações da praça.')
      return
    }
    markingsLayer.setDepth(-1)

    const layoutBuildings: Parameters<typeof bindPlazaLayout>[3]['buildings'] = []
    const layoutProps: Parameters<typeof bindPlazaLayout>[3]['props'] = []

    for (const building of buildings) {
      const { left, top, key, width, footprint, shop } = building
      const foot = top + footprint.y + footprint.height
      const image = this.add.image(left, top, key).setOrigin(0).setDepth(foot)
      const zone = this.solid(left + footprint.x, foot - footprint.height, footprint.width, footprint.height)
      const center = left + width / 2
      const entrance = top + building.height
      let door: Target | undefined
      if (shop) {
        door = {
          id: `door-${shop}`, kind: 'enter', label: building.label,
          x: center, y: entrance + 14, radius: 40, minY: entrance - 2,
          use: () => {
            this.transfer(rooms[shop].name)
            this.scene.sleep()
            this.scene.launch(INTERIOR_KEY, { shop })
          },
        }
        this.addTarget(door)
      }
      layoutBuildings.push({
        key, shop, label: building.label, left, top, width, height: building.height, footprint, image, zone, door,
      })
    }

    props.forEach((prop, index) => {
      const x = Math.round(prop.column * TILE)
      const y = Math.round(prop.row * TILE)
      const image = this.add.image(x, y, prop.key).setOrigin(0.5, 1).setDepth(y)
      const zone = this.solid(x - prop.solidWidth / 2, y - prop.solidDepth, prop.solidWidth, prop.solidDepth)
      layoutProps.push({
        index, key: prop.key, solidWidth: prop.solidWidth, solidDepth: prop.solidDepth, image, zone,
      })
    })

    const npcPlacement = this.placeNpc(plazaNpc)

    if (this.options.layoutStore && this.options.architect) {
      const layout = bindPlazaLayout(
        this,
        this.options.layoutStore,
        plazaNpc,
        {
          buildings: layoutBuildings,
          props: layoutProps,
          npc: {
            image: npcPlacement.actor,
            zone: npcPlacement.zone,
            target: npcPlacement.target,
            marker: npcPlacement.marker,
          },
        },
        (label) => this.options.onLayoutSelect?.(label),
      )
      this.options.architect.registerPlaza({
        enable: () => {
          layout.enable()
          this.setArchitectPlazaView(true)
        },
        disable: () => {
          layout.disable()
          this.setArchitectPlazaView(false)
        },
      })
    }

    this.events.on(Phaser.Scenes.Events.WAKE, () => {
      if (this.options.architect?.read()) this.setArchitectPlazaView(true)
    })

    this.startWorld('Praça Central', SPAWN, WORLD_WIDTH, WORLD_HEIGHT, '#2a6b3c')
    this.options.ready()
  }
}