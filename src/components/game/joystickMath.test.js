import assert from 'node:assert/strict'
import test from 'node:test'
import { getJoystickVector } from './joystickMath.ts'

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10)

test('preserves directions around the full circle', () => {
  for (let sector = 0; sector < 8; sector += 1) {
    const angle = sector * Math.PI / 4
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const vector = getJoystickVector(cos * 20, sin * 20, 20, 0)
    close(vector.x, cos)
    close(vector.y, sin)
  }
})

test('limits diagonal output and lever travel to a circle', () => {
  const { x, y, offsetX, offsetY } = getJoystickVector(100, -100, 25, .15)
  close(x, Math.SQRT1_2)
  close(y, -Math.SQRT1_2)
  close(Math.hypot(offsetX, offsetY), 1)
})

test('dead zone filters movement without stopping visible travel', () => {
  const vector = getJoystickVector(5, 0, 25, .2)
  assert.equal(vector.x, 0)
  assert.equal(vector.y, 0)
  close(vector.offsetX, .2)
  close(getJoystickVector(15, 0, 25, .2).x, .5)
})

test('center, zero radius and a fully disabled dead zone stay neutral', () => {
  const center = { x: 0, y: 0, offsetX: 0, offsetY: 0 }
  assert.deepEqual(getJoystickVector(0, 0, 25, .15), center)
  assert.deepEqual(getJoystickVector(10, 0, 0, .15), center)
  assert.equal(getJoystickVector(40, 0, 25, 1).x, 0)
})
