import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { test } from 'node:test'
import { cityAssets } from './config/assets.ts'
import { buildings, COLUMNS, crosswalks, plazaGround, props, ROWS, SPAWN, TILE, WORLD_HEIGHT, WORLD_WIDTH } from './config/plaza.ts'
import { createMovement } from './systems/movement.ts'

test('keyboard uses the most recent held direction without moving diagonally', () => {
  const movement = createMovement()
  assert.equal(movement.key('Enter', true), false)
  movement.key('KeyD', true)
  movement.key('ArrowUp', true)
  movement.key('KeyD', true) // keyboard repeat must not change direction priority
  assert.deepEqual(movement.sample(), { direction: 'up', x: 0, y: -1 })
  movement.key('ArrowUp', false)
  assert.deepEqual(movement.sample(), { direction: 'right', x: 1, y: 0 })
  movement.reset()
  assert.equal(movement.sample(), null)
})

test('joystick is cardinal, retains analog speed and clears on release', () => {
  const movement = createMovement()
  movement.joystick(-0.2, 0.6)
  assert.deepEqual(movement.sample(), { direction: 'down', x: 0, y: 0.6 })
  movement.key('KeyA', true)
  movement.joystick(0.9, 0.1)
  assert.deepEqual(movement.sample(), { direction: 'left', x: -1, y: 0 })
  movement.key('KeyA', false)
  assert.deepEqual(movement.sample(), { direction: 'right', x: 0.9, y: 0 })
  movement.joystick(0, 0)
  assert.equal(movement.sample(), null)
})

test('plaza has valid tile indices, walkable spawn and footprints inside the world', () => {
  const ground = plazaGround()
  assert.equal(ground.length, ROWS)
  assert.ok(ground.every((row) => row.length === COLUMNS && row.every((id) => id >= -1 && id < 80)))
  assert.ok(ground[Math.floor(SPAWN.y / TILE)][Math.floor(SPAWN.x / TILE)] >= 0)
  for (const { column, row, tile } of crosswalks) {
    assert.ok(ground[row][column] >= 0 && tile >= 0 && tile < 80)
  }
  const footprints = [
    ...buildings.map(({ left, top, footprint: { x, y, width, height } }) => ({
      left: left + x, top: top + y, width, height,
    })),
    ...props.map(({ column, row, solidWidth, solidDepth }) => ({
      left: Math.round(column * TILE) - solidWidth / 2,
      top: Math.round(row * TILE) - solidDepth,
      width: solidWidth,
      height: solidDepth,
    })),
  ]
  for (const { left, top, width, height } of footprints) {
    assert.ok(left >= 0 && left + width <= WORLD_WIDTH && top >= 0 && top + height <= WORLD_HEIGHT)
    assert.ok(SPAWN.x + 7 <= left || SPAWN.x - 7 >= left + width ||
              SPAWN.y - 1 <= top || SPAWN.y - 13 >= top + height)
  }
})

test('every configured asset resolves directly from Vite public assets', async () => {
  const { tiles, walk, grass, preview, scenery, npcs } = cityAssets
  await Promise.all([tiles, walk, grass, preview, ...Object.values(scenery), ...Object.values(npcs)].map((url) =>
    access(new URL(`../../../public${url}`, import.meta.url))))
})
