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
        } else {
          const pool = [...exercise.words].sort().join('|')
          const answer = [...exercise.answer].sort().join('|')
          assert.equal(pool, answer)
        }
      }
    }
  }
  assert.equal(learnRewards.phases, allLessons().length)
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
  writeProgress({ xp: 20, completedLessonIds: ['hello-1'] })
  const saved = readProgress()
  assert.equal(saved.xp, 20)
  assert.deepEqual(saved.completedLessonIds, ['hello-1'])
})