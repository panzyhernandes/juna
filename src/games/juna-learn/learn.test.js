import assert from 'node:assert/strict'
import test from 'node:test'
import { allLessons, learnRewards, lessonById, nextLessonId, units } from './config/curriculum.js'
import { lessonStatus, readProgress, writeProgress } from './systems/progress.js'

test('curriculum has unique lesson ids and valid exercise answers', () => {
  const ids = new Set()
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      assert.ok(!ids.has(lesson.id), lesson.id)
      ids.add(lesson.id)
      assert.ok(lesson.exercises.length >= 3)
      for (const exercise of lesson.exercises) {
        if (exercise.type === 'choice') {
          assert.ok(exercise.answer >= 0 && exercise.answer < exercise.options.length)
        } else if (exercise.type === 'order') {
          const pool = [...exercise.words].sort().join('|')
          const answer = [...exercise.answer].sort().join('|')
          assert.equal(pool, answer)
        } else if (exercise.type === 'type') {
          assert.ok(exercise.answer.trim().length > 0)
        } else {
          assert.fail(`tipo desconhecido em ${lesson.id}`)
        }
      }
    }
  }
  assert.equal(learnRewards.phases, allLessons().length)
})

test('unit 1 has ten introduction steps', () => {
  const unit = units.find((item) => item.id === 'unit-hello')
  assert.ok(unit)
  assert.equal(unit.lessons.length, 10)
})

test('progress unlocks lessons in order', () => {
  writeProgress({ completedLessonIds: [], xp: 0, streak: 0, hearts: 5, lastDay: '' })
  const first = nextLessonId([])
  const second = nextLessonId([first])
  assert.ok(lessonById(first))
  assert.notEqual(first, second)
  assert.equal(lessonStatus(first, [], first), 'current')
  assert.equal(lessonStatus(second, [], first), 'locked')
  assert.equal(lessonStatus(first, [first], second), 'done')
})

test('readProgress survives roundtrip', () => {
  writeProgress({ xp: 20, completedLessonIds: ['intro-1'] })
  const saved = readProgress()
  assert.equal(saved.xp, 20)
  assert.deepEqual(saved.completedLessonIds, ['intro-1'])
})