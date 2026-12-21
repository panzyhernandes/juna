import { cityAssets } from '../config/assets'
import { rooms } from '../config/interiors'
import { plazaNpc } from '../config/npcs'
import { buildings, crosswalks, plazaGround, props, SPAWN, TILE, WORLD_HEIGHT, WORLD_WIDTH } from '../config/plaza'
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
    this.load.spritesheet('city-player', cityAssets.walk, { frameWidth: 32, frameHeight: 48 })
    for (const [key, url] of Object.entries(cityAssets.scenery)) this.load.image(key, url)
    this.loadNpc(plazaNpc)
  }

  create() {
    this.initWorld()
    const map = this.make.tilemap({ data: plazaGround(), tileWidth: TILE, tileHeight: TILE })
    const tiles = map.addTilesetImage('city-tiles', 'city-tiles', TILE, TILE, 0, 0, 0)
    const layer = tiles && map.createLayer(0, tiles, 0, 0)
    if (!layer) {
      this.options.fail('Não foi possível montar o mapa da praça.')
      return
    }
    layer.setDepth(-2)
    for (const { column, row, tile } of crosswalks) {
      layer.putTileAt(tile, column, row)
    }

    for (const building of buildings) {
      const { left, top, key, width, footprint, shop } = building
      const foot = top + footprint.y + footprint.height
      this.add.image(left, top, key).setOrigin(0).setDepth(foot)
      this.solid(left + footprint.x, foot - footprint.height, footprint.width, footprint.height)
      const center = left + width / 2
      const entrance = top + building.height
      this.add.text(center, foot + 5, building.label, {
        fontFamily: 'sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#493b60',
        backgroundColor: '#fff7ed',
        padding: { x: 4, y: 2 },
      }).setOrigin(0.5, 0).setDepth(-1)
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
        }, center, entrance - 12, '↗')
      }
    }

    for (const prop of props) {
      const x = Math.round(prop.column * TILE)
      const y = Math.round(prop.row * TILE)
      this.add.image(x, y, prop.key).setOrigin(0.5, 1).setDepth(y)
      this.solid(x - prop.solidWidth / 2, y - prop.solidDepth, prop.solidWidth, prop.solidDepth)
    }

    this.placeNpc(plazaNpc)
    this.startWorld('Praça Central', SPAWN, WORLD_WIDTH, WORLD_HEIGHT, '#cde7bc')
    this.options.ready()
  }
}
