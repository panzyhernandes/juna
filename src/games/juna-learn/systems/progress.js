const KEY = 'juna-learn-progress'
const memory = new Map()

function storage() {
  if (typeof localStorage !== 'undefined') return localStorage
  return {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => {
      memory.set(key, value)
    },
  }
}

const defaults = () => ({
  xp: 0,
  streak: 0,
  hearts: 5,
  lastDay: '',
  completedLessonIds: [],
})

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function readProgress() {
  try {
    const raw = storage().getItem(KEY)
    if (!raw) return defaults()
    return { ...defaults(), ...JSON.parse(raw) }
  } catch {
    return defaults()
  }
}

export function writeProgress(patch) {
  const next = { ...readProgress(), ...patch }
  storage().setItem(KEY, serializeProgress(next))
  return next
}

function serializeProgress(data) {
  return JSON.stringify(data)
}

export function registerPracticeDay() {
  const progress = readProgress()
  const day = today()
  if (progress.lastDay === day) return progress
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const y = yesterday.toISOString().slice(0, 10)
  const streak = progress.lastDay === y ? progress.streak + 1 : 1
  return writeProgress({ streak, lastDay: day })
}

export function completeLesson(lessonId, xpGain = 10) {
  const progress = registerPracticeDay()
  const completedLessonIds = progress.completedLessonIds.includes(lessonId)
    ? progress.completedLessonIds
    : [...progress.completedLessonIds, lessonId]
  return writeProgress({
    completedLessonIds,
    xp: progress.xp + xpGain,
    hearts: Math.min(5, progress.hearts + 1),
  })
}

export function loseHeart() {
  const progress = readProgress()
  return writeProgress({ hearts: Math.max(0, progress.hearts - 1) })
}

export function refillHearts() {
  return writeProgress({ hearts: 5 })
}

export function lessonStatus(lessonId, completedIds, nextId) {
  if (completedIds.includes(lessonId)) return 'done'
  if (lessonId === nextId) return 'current'
  return 'locked'
}