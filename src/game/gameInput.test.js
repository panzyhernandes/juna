import assert from 'node:assert/strict'
import test from 'node:test'
import { createGameInput, touchAction } from './gameInput.js'

test('a quick jump is delivered once without releasing another finger', () => {
  const input = createGameInput()
  const state = {}
  input.press('pointer:1', 'right')
  input.press('pointer:2', 'jump')
  input.release('pointer:2')
  input.sample(state)
  assert.equal(state.right, true)
  assert.equal(state.jump, true)
  assert.equal(state.jumpPressed, true)

  input.sample(state)
  assert.equal(state.right, true)
  assert.equal(state.jump, false)
  assert.equal(state.jumpPressed, false)
})

test('keyboard and pointer can hold the same action independently', () => {
  const input = createGameInput()
  const state = {}
  input.press('key:Space', 'jump')
  input.press('pointer:1', 'jump')
  input.sample(state)
  input.release('key:Space')
  input.sample(state)
  assert.equal(state.jump, true)
  assert.equal(state.jumpPressed, false)
  input.release('pointer:1')
  input.sample(state)
  assert.equal(state.jump, false)
})

test('clearing input discards held directions and pending taps', () => {
  const input = createGameInput()
  const state = {}
  input.press('pointer:1', 'right')
  input.press('pointer:2', 'jump')
  input.release('pointer:2')
  input.clear()
  input.sample(state)
  assert.equal(state.right, false)
  assert.equal(state.jump, false)
  assert.equal(state.jumpPressed, false)
})

test('direct touches move or crouch on the left and jump on the right', () => {
  const direct = { direct: true, fly: false }
  assert.equal(touchAction(0.1, 0.4, direct), 'left')
  assert.equal(touchAction(0.35, 0.4, direct), 'right')
  assert.equal(touchAction(0.1, 0.8, direct), 'down')
  assert.equal(touchAction(0.35, 0.8, direct), 'down')
  assert.equal(touchAction(0.8, 0.4, direct), 'jump')
  assert.equal(touchAction(0.8, 0.8, direct), 'jump')
  assert.equal(touchAction(0.1, 0.8, { ...direct, fly: true }), 'jump')
  assert.equal(touchAction(0.1, 0.8, { ...direct, direct: false }), 'jump')
})
