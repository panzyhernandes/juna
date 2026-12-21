import type { SceneryKey } from './assets'
import type { ShopId } from './interiors'

export const TILE = 32
export const GRASS_TILE_WIDTH = 64
export const GRASS_TILE_HEIGHT = 64
export const COLUMNS = 48
export const ROWS = 36
export const WORLD_WIDTH = COLUMNS * TILE
export const WORLD_HEIGHT = ROWS * TILE
export const SPAWN = { x: 24 * TILE, y: 20 * TILE + 4 }

// Atlas indices (zero-based), not the one-based GIDs exported by Tiled.
const atlas = {
  eastWest: 11,
  northSouth: 12,
  northEast: 13,
  eastSouth: 14,
  southWest: 15,
  northWest: 16,
  paving: 36,
  crosswalk: 43,
}

export function plazaGrass() {
  const ground = plazaGround()
  const columns = COLUMNS / 2
  const rows = ROWS / 2
  return Array.from({ length: rows }, (_, cy) =>
    Array.from({ length: columns }, (_, cx) => {
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          if (ground[cy * 2 + dy][cx * 2 + dx] !== -1) return -1
        }
      }
      return 0
    }),
  )
}

export function plazaGround() {
  const ground: number[][] = []
  for (let y = 0; y < ROWS; y++) {
    const row: number[] = []
    for (let x = 0; x < COLUMNS; x++) {
      const north = y === 5
      const south = y === 30
      const west = x === 5
      const east = x === 42
      if (north && west) row.push(atlas.eastSouth)
      else if (north && east) row.push(atlas.southWest)
      else if (south && west) row.push(atlas.northEast)
      else if (south && east) row.push(atlas.northWest)
      else if ((north || south) && x > 5 && x < 42) row.push(atlas.eastWest)
      else if ((west || east) && y > 5 && y < 30) row.push(atlas.northSouth)
      else if (
        (x >= 13 && x <= 34 && y >= 12 && y <= 24) ||
        (x >= 23 && x <= 25) ||
        (x >= 6 && x <= 41 && (y === 10 || y === 11 || y === 19 || y === 20 || y === 26 || y === 27))
      ) row.push(atlas.paving)
      else row.push(-1)
    }
    ground.push(row)
  }
  return ground
}

export const crosswalks = [
  { column: 24, row: 5, tile: atlas.crosswalk },
  { column: 24, row: 30, tile: atlas.crosswalk },
] as const

// Zebra tiles are decals; render them on a layer above the road surface.
export function plazaMarkings() {
  const markings = Array.from({ length: ROWS }, () => Array.from({ length: COLUMNS }, () => -1))
  for (const { column, row, tile } of crosswalks) markings[row][column] = tile
  return markings
}

type Footprint = { x: number; y: number; width: number; height: number }
type Building = {
  key: SceneryKey
  label: string
  left: number
  top: number
  width: number
  height: number
  footprint: Footprint
  shop?: ShopId
}

// Local rectangles are the south-facing footprints from buildings.json.
export const buildings: readonly Building[] = [
  { key: 'fashion', shop: 'fashion', label: 'Juna Fashion', left: 9 * TILE, top: 6 * TILE, width: 128, height: 128, footprint: { x: 6, y: 93, width: 115, height: 31 } },
  { key: 'beauty', shop: 'beauty', label: 'Juna Beauty', left: 17 * TILE, top: 6 * TILE, width: 128, height: 128, footprint: { x: 6, y: 93, width: 116, height: 31 } },
  { key: 'accessories', shop: 'accessories', label: 'Juna Accessories', left: 27 * TILE, top: 6 * TILE, width: 128, height: 128, footprint: { x: 4, y: 96, width: 120, height: 28 } },
  { key: 'atelier', shop: 'atelier', label: 'Juna Atelier', left: 35 * TILE, top: 6 * TILE, width: 128, height: 128, footprint: { x: 10, y: 93, width: 107, height: 31 } },
  { key: 'cafe', shop: 'cafe', label: 'Cafeteria', left: 16 * TILE, top: 23 * TILE, width: 96, height: 96, footprint: { x: 4, y: 71, width: 88, height: 21 } },
  { key: 'home', label: 'Residencial', left: 30 * TILE, top: 23 * TILE, width: 96, height: 96, footprint: { x: 12, y: 70, width: 72, height: 22 } },
]

type Prop = {
  key: SceneryKey
  column: number
  row: number
  solidWidth: number
  solidDepth: number
}

// Object positions use the foot of the sprite, not the top of its visual bounds.
export const props: readonly Prop[] = [
  { key: 'fountain', column: 24, row: 17.5, solidWidth: 76, solidDepth: 30 },
  { key: 'tree', column: 9, row: 11.6, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 15, row: 11.7, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 21.3, row: 11.7, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 27, row: 11.7, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 33.5, row: 11.7, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 40, row: 11.6, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 11.5, row: 22, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 36.5, row: 22, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 20.5, row: 27.8, solidWidth: 22, solidDepth: 15 },
  { key: 'tree', column: 28.5, row: 27.8, solidWidth: 22, solidDepth: 15 },
  { key: 'bench', column: 21, row: 18.5, solidWidth: 42, solidDepth: 15 },
  { key: 'bench', column: 27, row: 18.5, solidWidth: 42, solidDepth: 15 },
  { key: 'bench', column: 17, row: 15.5, solidWidth: 42, solidDepth: 15 },
  { key: 'bench', column: 31, row: 15.5, solidWidth: 42, solidDepth: 15 },
  { key: 'garden', column: 20, row: 20.6, solidWidth: 48, solidDepth: 17 },
  { key: 'garden', column: 28, row: 20.6, solidWidth: 48, solidDepth: 17 },
  { key: 'garden', column: 17, row: 19, solidWidth: 48, solidDepth: 17 },
  { key: 'garden', column: 31, row: 19, solidWidth: 48, solidDepth: 17 },
  { key: 'lamp', column: 22, row: 21.2, solidWidth: 12, solidDepth: 9 },
  { key: 'lamp', column: 26, row: 21.2, solidWidth: 12, solidDepth: 9 },
  { key: 'lamp', column: 20, row: 14.6, solidWidth: 12, solidDepth: 9 },
  { key: 'lamp', column: 28, row: 14.6, solidWidth: 12, solidDepth: 9 },
]
