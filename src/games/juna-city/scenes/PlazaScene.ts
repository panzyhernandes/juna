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
import { WorldScene } from './WorldScene'
import type { WorldOptions } from './WorldScene'

export const PLAZA_KEY = 'juna-city-plaza'
export const INTERIOR_KEY = 'juna-city-interior'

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

    for (const building of buildings) {
      const { left, top, key, width, footprint, shop } = building
      const foot = top + footprint.y + footprint.height
      this.add.image(left, top, key).setOrigin(0).setDepth(foot)
      this.solid(left + footprint.x, foot - footprint.height, footprint.width, footprint.height)
      const center = left + width / 2
      const entrance = top + building.height
      if (shop) {
        this.addTarget({
          id: `door-${shop}`, kind: 'enter', label: building.label,
          x: center, y: entrance + 14, radius: 40, minY: entrance - 2,
          use: () => {
            this.transfer(rooms[shop].name)
            // Keep the outside world and exact door position alive.
            this.scene.sleep()
            this.scene.launch(INTERIOR_KEY, { shop })
          },
        })
      }
    }

    for (const prop of props) {
      const x = Math.round(prop.column * TILE)
      const y = Math.round(prop.row * TILE)
      this.add.image(x, y, prop.key).setOrigin(0.5, 1).setDepth(y)
      this.solid(x - prop.solidWidth / 2, y - prop.solidDepth, prop.solidWidth, prop.solidDepth)
    }

    this.placeNpc(plazaNpc)
    this.startWorld('Praça Central', SPAWN, WORLD_WIDTH, WORLD_HEIGHT, '#2a6b3c')
    this.options.ready()
  }
}
