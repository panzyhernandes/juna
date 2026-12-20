// Jingle Bells (J. L. Pierpont, 1857), with an original bell arrangement.
// Each pair gives a MIDI pitch and its length in quarter-note beats.
const OPENING = [
  [[64, 1], [64, 1], [64, 2]],
  [[64, 1], [64, 1], [64, 2]],
  [[64, 1], [67, 1], [60, 1.5], [62, 0.5]],
  [[64, 3]],
  [[65, 1], [65, 1], [65, 1.5], [65, 0.5]],
  [[65, 1], [64, 1], [64, 0.5], [64, 0.5], [64, 1]]
]
const MELODY = [
  ...OPENING, [[64, 1], [62, 1], [62, 1], [64, 1]], [[62, 2], [67, 2]],
  ...OPENING, [[67, 1], [67, 1], [65, 1], [62, 1]], [[60, 3]]
]
const HARMONY = ['C', 'C', 'C', 'C', 'F', 'C', 'G', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'C']
const CHORDS = { C: [48, 55, 60, 64], F: [41, 48, 57, 60], G: [43, 50, 59, 62] }
const BEAT = 60 / 128
const SAMPLE_RATE = 22050

function tone(context, pitch, start, duration, volume, type = 'sine', ratio = 1) {
  const osc = context.createOscillator()
  const envelope = context.createGain()
  const end = start + duration
  osc.type = type
  osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12) * ratio
  envelope.gain.setValueAtTime(0.0001, start)
  envelope.gain.linearRampToValueAtTime(volume, start + 0.008)
  envelope.gain.exponentialRampToValueAtTime(0.0001, end)
  osc.connect(envelope)
  envelope.connect(context.destination)
  osc.start(start)
  osc.stop(end)
}

export async function renderChristmasMusic() {
  const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext
  if (!OfflineContext) return null
  const frames = Math.round(MELODY.length * 4 * BEAT * SAMPLE_RATE)
  const context = new OfflineContext(1, frames, SAMPLE_RATE)

  MELODY.forEach((notes, bar) => {
    const start = bar * 4 * BEAT
    let at = start
    for (const [pitch, beats] of notes) {
      const duration = beats * BEAT
      tone(context, pitch, at, duration * 0.94, 0.16)
      tone(context, pitch, at, Math.min(0.18, duration * 0.8), 0.032, 'sine', 2.76)
      at += duration
    }

    const [root, fifth, ...upper] = CHORDS[HARMONY[bar]]
    tone(context, root, start, BEAT * 1.5, 0.07, 'triangle')
    tone(context, fifth, start + BEAT * 2, BEAT * 1.5, 0.055, 'triangle')
    for (const pitch of upper) {
      tone(context, pitch, start + BEAT, BEAT * 0.72, 0.028)
      tone(context, pitch, start + BEAT * 3, BEAT * 0.72, 0.023)
    }
  })

  return context.startRendering()
}
