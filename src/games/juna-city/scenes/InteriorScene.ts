import { cityAssets } from '../config/assets'
import { ROOM_EXIT, ROOM_HEIGHT, ROOM_SPAWN, ROOM_WIDTH, rooms } from '../config/interiors'
import type { ShopId } from '../config/interiors'
import { shopNpcs } from '../config/npcs'
import { INTERIOR_KEY, PLAZA_KEY } from '../config/sceneKeys'
import { WorldScene } from './WorldScene'
import type { WorldOptions } from './WorldScene'

export class InteriorScene extends WorldScene {
  private shop: ShopId = 'fashion'

  constructor(options: WorldOptions) {
    super(INTERIOR_KEY, options)
  }

  init({ shop }: { shop: ShopId }) {
    this.shop = shop
  }

  preload() {
    const room = rooms[this.shop]
    this.watchAssetErrors(`o interior de ${room.name}`)
    for (const key of new Set(room.furniture.map((item) => item.key))) {
      const texture = `furniture-${key}`
      if (!this.textures.exists(texture)) {
        this.load.image(texture, cityAssets.furniture[key])
      }
    }
    this.loadNpc(shopNpcs[this.shop])
  }

  create() {
    this.initWorld()
    const { name, colors, furniture } = rooms[this.shop]
    const floor = this.add.graphics().setDepth(-10)
    floor.fillStyle(colors.floor).fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT)
    floor.lineStyle(1, colors.trim, 0.26)
    for (let x = 0; x < ROOM_WIDTH; x += 32) floor.lineBetween(x, 64, x, ROOM_HEIGHT)
    for (let y = 64; y < ROOM_HEIGHT; y += 32) floor.lineBetween(0, y, ROOM_WIDTH, y)
    floor.fillStyle(colors.wall).fillRect(0, 0, ROOM_WIDTH, 62)
    floor.fillStyle(colors.trim).fillRect(0, 57, ROOM_WIDTH, 7)
      .fillRect(0, 64, 8, 320).fillRect(504, 64, 8, 320)
      .fillRect(0, 370, 220, 14).fillRect(292, 370, 220, 14)

    floor.fillStyle(colors.rug).fillRoundedRect(174, 166, 164, 120, 10)
    floor.lineStyle(2, 0xfffcf4, 0.7).strokeRoundedRect(181, 173, 150, 106, 8)
    floor.fillStyle(colors.trim).fillRoundedRect(221, 342, 70, 38, 6)
    floor.fillStyle(0xfffcf4).fillRoundedRect(226, 346, 60, 26, 4)
    this.add.text(256, 28, name, {
      fontFamily: 'sans-serif', fontSize: '15px', fontStyle: 'bold', color: '#493b60',
      backgroundColor: '#fff3e4', padding: { x: 10, y: 4 },
    }).setOrigin(0.5).setDepth(-5)

    this.solid(0, 0, ROOM_WIDTH, 64)
    this.solid(0, 64, 8, 320)
    this.solid(504, 64, 8, 320)
    this.solid(0, 370, 220, 14)
    this.solid(292, 370, 220, 14)
    for (const { key, x, y, width, depth } of furniture) {
      this.add.image(x, y, `furniture-${key}`).setOrigin(0.5, 1).setDepth(y)
      this.solid(x - width / 2, y - depth, width, depth)
    }
    this.placeNpc(shopNpcs[this.shop])
    this.addTarget({
      ...ROOM_EXIT, id: 'exit-to-plaza', kind: 'exit', label: 'Praça Central',
      use: () => {
        this.transfer('Praça Central')
        this.scene.stop()
        const plaza = this.scene.get(PLAZA_KEY)
        if (plaza instanceof WorldScene) plaza.disarmAutoEnter()
        this.scene.wake(PLAZA_KEY)
      },
    })
    this.startWorld(name, ROOM_SPAWN, ROOM_WIDTH, ROOM_HEIGHT, '#41364e')
  }
}
