import assert from 'node:assert/strict'
import { accessSync } from 'node:fs'
import test from 'node:test'
import { GROUND } from './challengeLevels.js'
import { CHRISTMAS_LEVELS } from './christmasLevels.js'

test('Christmas maps introduce the village, train valley and lighthouse in order', () => {
  assert.deepEqual(CHRISTMAS_LEVELS.map(({ name }) => name), [
    'Vila Natalina', 'Vale do Trem de Natal', 'Farol da Aurora'
  ])
})

for (const level of CHRISTMAS_LEVELS) {
  test(`${level.name} is paced for about 50 seconds of normal running`, () => {
    const spawn = 120
    // The existing engine caps standing movement at 4.6 units per 60 Hz step.
    const seconds = (level.flagX - spawn) / (4.6 * 60)
    assert.ok(seconds >= 47 && seconds <= 50)
    assert.equal(level.music, 'christmas')
    const respawns = [spawn, ...level.checkpoints, level.flagX]
    respawns.slice(1).forEach((x, index) => {
      assert.ok(x > respawns[index] && (x - respawns[index]) / (4.6 * 60) <= 10)
    })
  })

  test(`${level.name} has a physical break for every visible gap and safe respawns`, () => {
    const floor = level.platforms.filter(({ y, oneWay }) => y === GROUND && !oneWay)
    const solids = level.platforms.filter(({ sprite, oneWay }) => sprite && !oneWay)
    const hazards = level.hazards ?? []
    const obstacles = [...solids, ...hazards]
    assert.equal(floor[0].x, 0)
    assert.equal(floor.at(-1).x + floor.at(-1).w, level.end)
    assert.equal(floor.length, level.gaps.length + 1)
    level.gaps.forEach(([left, right], index) => {
      assert.equal(floor[index].x + floor[index].w, left)
      assert.equal(floor[index + 1].x, right)
      assert.ok(right > left)
    })

    for (const x of [120, ...level.checkpoints, level.flagX]) {
      assert.ok(floor.some((bank) => x - 20 > bank.x && x + 20 < bank.x + bank.w))
      assert.ok(obstacles.every(({ sprite }) => x + 20 < sprite.x || x - 20 > sprite.x + sprite.w))
    }

    for (const obstacle of obstacles) {
      const { sprite } = obstacle
      const collision = obstacle.hitbox ?? obstacle
      assert.ok(Math.abs(sprite.y + sprite.h - GROUND) < 0.001)
      assert.ok(collision.x >= sprite.x && collision.x + collision.w <= sprite.x + sprite.w)
      assert.ok(collision.y >= sprite.y && collision.y + collision.h <= GROUND)
    }
  })

  test(`${level.name} keeps ledge collisions within their visible sprites`, () => {
    for (const ledge of level.platforms.filter(({ oneWay }) => oneWay)) {
      const { x, y, w, h } = ledge
      const art = ledge.sprite ?? level.platforms.find(({ sprite }) => sprite?.src.endsWith('/escada.png')).sprite
      assert.ok(x >= art.x && x + w <= art.x + art.w)
      assert.ok(y >= art.y && y + h <= art.y + art.h)
      if (!art.src.endsWith('/escada.png')) {
        assert.ok(y - art.y <= 2)
        assert.ok(level.gaps.some(([left, right]) => x >= left && x + w <= right))
      }
    }
  })

  test(`${level.name} references existing backgrounds and individual sprites`, () => {
    const obstacles = [...level.platforms.filter(({ sprite }) => sprite), ...(level.hazards ?? [])]
    for (const src of [level.background, ...obstacles.map(({ sprite }) => sprite.src)]) {
      accessSync(new URL(`../../public${src}`, import.meta.url))
    }
  })
}

test('Farol uses separate one-way surfaces for both visible stair treads', () => {
  const { platforms } = CHRISTMAS_LEVELS.at(-1)
  const lower = platforms.find(({ sprite }) => sprite?.src.endsWith('/escada.png'))
  const upper = platforms.find(({ collisionOnly }) => collisionOnly)
  assert.ok(lower.oneWay && upper.oneWay)
  assert.ok(lower.x + lower.w < upper.x && upper.y < lower.y)
})
