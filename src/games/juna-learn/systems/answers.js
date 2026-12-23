export function normalizeAnswer(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/\u2019/g, "'")
    .replace(/[.,!?]/g, '')
    .replace(/\s+/g, ' ')
}

/** @param {string} input @param {{ answer: string, alts?: string[] }} exercise */
export function matchesTypedAnswer(input, exercise) {
  const typed = normalizeAnswer(input)
  const accepted = [exercise.answer, ...(exercise.alts ?? [])].map(normalizeAnswer)
  return accepted.includes(typed)
}