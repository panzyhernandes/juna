import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { test } from 'node:test'
import { cityAssets } from './config/assets.ts'
import { ROOM_EXIT, ROOM_HEIGHT, ROOM_SPAWN, ROOM_WIDTH, rooms } from './config/interiors.ts'
import { plazaNpc, shopNpcs } from './config/npcs.ts'
import { buildings } from './config/plaza.ts'
import { createInteraction, nearestTarget } from './systems/interaction.ts'

const target = (id, x, y, radius, use = () => {}) => ({ id, kind: 'talk', label: id, x, y, radius, use })

test('only the nearest reachable point is offered and stable ties do not flicker', () => {
  const first = target('first', 10, 0, 10)
  const tie = target('tie', 0, 10, 10)
  const near = target('near', 0, 3, 5)
  const tooFarForItsRadius = target('unreachable', 0, 2, 1)
  assert.equal(nearestTarget({ x: 0, y: 0 }, [tooFarForItsRadius, first, near, tie]), near)
  assert.equal(nearestTarget({ x: 0, y: 0 }, [first, tie]), first)
  assert.equal(nearestTarget({ x: 12, y: 12 }, [first, tie, near]), null)
  const door = { ...target('door', 0, 20, 40), kind: 'enter', minY: 6 }
  assert.equal(nearestTarget({ x: 0, y: 0 }, [door]), null)
  assert.equal(nearestTarget({ x: 0, y: 6 }, [door]), door)
})

test('dialogue branches, blocks other actions and closes without losing the nearby NPC', () => {
  const actions = createInteraction()
  const guide = target('guide', 10, 0, 20, () => actions.talk(plazaNpc))
  assert.equal(actions.use(), false)
  let notifications = 0
  const stop = actions.subscribe(() => notifications++)
  actions.nearby(guide)
  actions.nearby(guide)
  assert.equal(notifications, 1)
  assert.equal(actions.use(), true)
  assert.equal(actions.use(), false)
  actions.respond(99)
  assert.equal(actions.read().dialogue.line, 'start')
  actions.respond(1)
  assert.equal(actions.read().dialogue.line, 'cafe')
  actions.respond(0)
  assert.equal(actions.read().dialogue, null)
  assert.equal(actions.read().nearby, guide)
  stop()
  const before = notifications
  actions.enter('Cafeteria', true)
  assert.equal(notifications, before)
  assert.deepEqual(actions.read(), { location: 'Cafeteria', nearby: null, dialogue: null, pending: true })
  assert.equal(actions.use(), false)
})

test('every public shop has a room, dedicated NPC, safe spawn and existing furniture assets', async () => {
  const doors = buildings.flatMap((building) => building.shop ? [building.shop] : [])
  assert.deepEqual(doors.slice().sort(), Object.keys(rooms).sort())
  assert.deepEqual(doors.slice().sort(), Object.keys(shopNpcs).sort())
  assert.ok(Math.hypot(ROOM_EXIT.x - ROOM_SPAWN.x, ROOM_EXIT.y - ROOM_SPAWN.y) > ROOM_EXIT.radius)
  for (const [id, room] of Object.entries(rooms)) {
    assert.ok(room.furniture.length >= 4)
    for (const { key, x, y, width, depth } of room.furniture) {
      assert.ok(x - width / 2 >= 8 && x + width / 2 <= ROOM_WIDTH - 8 && y - depth >= 64 && y <= ROOM_HEIGHT)
      assert.ok(Math.abs(x - ROOM_SPAWN.x) > width / 2 + 7)
      assert.ok(Math.abs(x - shopNpcs[id].x) > width / 2 + 8)
      await access(new URL(`../../../public${cityAssets.furniture[key]}`, import.meta.url))
    }
  }
})

test('NPC sprites, identities and dialogue choices stay consistent', async () => {
  const npcs = [plazaNpc, ...Object.values(shopNpcs)]
  assert.equal(new Set(npcs.map((npc) => npc.id)).size, npcs.length)
  assert.equal(new Set(npcs.filter((npc) => npc.sprite).map((npc) => npc.sprite)).size, 6)
  for (const npc of npcs) {
    if (npc.sprite) await access(new URL(`../../../public${cityAssets.npcs[npc.sprite]}`, import.meta.url))
    for (const entry of Object.values(npc.dialogue)) {
      assert.ok(entry.choices.length && entry.text.length)
      for (const { next } of entry.choices) assert.ok(!next || npc.dialogue[next])
    }
  }
})
