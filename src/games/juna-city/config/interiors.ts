import type { FurnitureKey } from './assets'
import type { shopNpcs } from './npcs'

export type ShopId = keyof typeof shopNpcs
export const ROOM_WIDTH = 512
export const ROOM_HEIGHT = 384
export const ROOM_SPAWN = { x: 256, y: 272 }
export const ROOM_EXIT = { x: 256, y: 357, radius: 39 }

type Furniture = {
  key: FurnitureKey
  x: number
  y: number
  width: number
  depth: number
}

type Room = {
  name: string
  colors: { floor: number; trim: number; wall: number; rug: number }
  furniture: readonly Furniture[]
}

const place = (key: FurnitureKey, x: number, y: number, width: number, depth = 22): Furniture =>
  ({ key, x, y, width, depth })

export const rooms: Record<ShopId, Room> = {
  fashion: {
    name: 'Juna Fashion',
    colors: { floor: 0xffe6ee, trim: 0xc07d9c, wall: 0xf0b6d2, rug: 0xe7a1bb },
    furniture: [
      place('dresses', 88, 123, 51), place('shirts', 424, 123, 51),
      place('mannequin', 105, 229, 22, 16), place('boutiqueCounter', 391, 224, 51),
    ],
  },
  beauty: {
    name: 'Juna Beauty',
    colors: { floor: 0xf4e8ff, trim: 0x9d81bd, wall: 0xd5b9eb, rug: 0xcbb1e8 },
    furniture: [
      place('perfume', 88, 126, 53), place('vanity', 423, 133, 52),
      place('palette', 98, 229, 34, 18), place('cosmeticCounter', 402, 214, 59),
    ],
  },
  accessories: {
    name: 'Juna Accessories',
    colors: { floor: 0xe3f6f0, trim: 0x80afa5, wall: 0xaae1d3, rug: 0x9bd5c8 },
    furniture: [
      place('jewelry', 98, 126, 53), place('handbags', 416, 123, 50),
      place('showcase', 105, 234, 56), place('sunglasses', 407, 230, 34, 18),
    ],
  },
  atelier: {
    name: 'Juna Atelier',
    colors: { floor: 0xffefda, trim: 0xbe987d, wall: 0xf0cbb0, rug: 0xe8c5a2 },
    furniture: [
      place('threads', 89, 128, 52), place('fabric', 422, 124, 32, 18),
      place('sewing', 108, 233, 48), place('atelierTable', 401, 234, 65, 29),
    ],
  },
  cafe: {
    name: 'Cafeteria',
    colors: { floor: 0xffecd4, trim: 0xba9477, wall: 0xe7c7a6, rug: 0xc5d5ad },
    furniture: [
      place('cabinets', 98, 129, 64), place('cafeCounter', 406, 132, 71),
      place('cafeTable', 108, 226, 59, 30), place('cafeTable', 406, 225, 59, 30),
      place('sofa', 111, 323, 79), place('plant', 433, 325, 22, 15),
    ],
  },
}
