import { loadChristmasMusic } from './christmasMusic.js'

const STORAGE_KEY = 'juna-game-sound'
const VOLUME = 0.32

// Each note is [frequency, end frequency, duration, delay, waveform, gain].
const SOUNDS = {
  jump: [[330, 640, 0.13, 0, 'triangle', 0.26]],
  flap: [[250, 420, 0.075, 0, 'sine', 0.28], [470, 330, 0.065, 0.025, 'triangle', 0.11]],
  coin: [[988, 988, 0.09, 0, 'sine', 0.27], [1319, 1319, 0.13, 0.055, 'triangle', 0.19]],
  checkpoint: [[587, 587, 0.11, 0, 'sine', 0.25], [880, 880, 0.18, 0.075, 'sine', 0.21]],
  loseLife: [[380, 240, 0.16, 0, 'triangle', 0.24], [220, 110, 0.23, 0.13, 'triangle', 0.24]],
  nextLevel: [[392, 392, 0.11, 0, 'triangle', 0.21], [523, 523, 0.12, 0.09, 'triangle', 0.22], [659, 659, 0.22, 0.18, 'triangle', 0.22]],
  victory: [[523, 523, 0.14, 0, 'triangle', 0.22], [659, 659, 0.14, 0.12, 'triangle', 0.22], [784, 784, 0.17, 0.24, 'triangle', 0.23], [1047, 1047, 0.32, 0.38, 'triangle', 0.22]]
}

export function readSoundPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

export function saveSoundPreference(enabled) {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // Audio still works for the current visit without storage.
  }
}

export function createGameAudio(initiallyEnabled) {
  let enabled = initiallyEnabled
  let context
  let output
  let pending
  let christmasMusic = false
  let musicPaused = false
  let musicBuffer
  let musicRequest
  let musicPlayback
  let musicOffset = 0

  function stopMusic() {
    if (!musicPlayback) return
    const { source, gain, started } = musicPlayback
    const now = context.currentTime
    musicOffset = (musicOffset + now - started) % source.buffer.duration
    gain.gain.cancelScheduledValues(now)
    if (context.state === 'running') {
      gain.gain.setTargetAtTime(0, now, 0.008)
      source.stop(now + 0.04)
    } else {
      source.stop()
    }
    musicPlayback = null
  }

  function syncMusic() {
    if (!enabled || !christmasMusic || musicPaused) {
      stopMusic()
      return
    }
    if (context?.state !== 'running' || musicPlayback || musicRequest) return
    if (musicBuffer === undefined) {
      const request = new AbortController()
      musicRequest = request
      loadChristmasMusic(context, request.signal)
        .catch(() => null)
        .then((buffer) => {
          if (request.signal.aborted) return
          musicBuffer = buffer
          musicRequest = null
          syncMusic()
        })
      return
    }
    if (!musicBuffer) return

    const source = context.createBufferSource()
    const gain = context.createGain()
    const started = context.currentTime
    source.buffer = musicBuffer
    source.loop = true
    gain.gain.setValueAtTime(0, started)
    gain.gain.linearRampToValueAtTime(0.75, started + 0.04)
    source.connect(gain)
    gain.connect(output)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
    }
    source.start(started, musicOffset)
    musicPlayback = { source, gain, started }
  }

  function setChristmasMusic(value) {
    christmasMusic = value
    syncMusic()
    if (!value) musicOffset = 0
  }

  function setMusicPaused(value) {
    musicPaused = value
    syncMusic()
  }

  function unlock() {
    if (!enabled) return
    try {
      if (!context) {
        const AudioContext = window.AudioContext || window.webkitAudioContext
        if (!AudioContext) return
        context = new AudioContext()
        output = context.createGain()
        output.gain.value = VOLUME
        output.connect(context.destination)
        context.onstatechange = syncMusic
      }
      if (context.state !== 'running') {
        const resuming = context
        resuming.resume().then(() => {
          if (context !== resuming || context.state !== 'running') return
          syncMusic()
          if (!pending) return
          const cue = pending
          pending = null
          if (performance.now() - cue.at <= 250) play(cue.name)
        }).catch(() => {})
      } else {
        syncMusic()
      }
    } catch {
      // Unsupported or blocked audio must not interrupt the game.
    }
  }

  function play(name) {
    const notes = SOUNDS[name]
    if (!enabled || !output || !notes) return
    if (context.state !== 'running') {
      // On touchscreens audio may only unlock when the finger is released.
      pending = { name, at: performance.now() }
      return
    }
    const now = context.currentTime
    for (const [frequency, endFrequency, duration, delay, type, volume] of notes) {
      const tone = context.createOscillator()
      const gain = context.createGain()
      const start = now + delay
      const end = start + duration
      tone.type = type
      tone.frequency.setValueAtTime(frequency, start)
      tone.frequency.exponentialRampToValueAtTime(endFrequency, end)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(volume, start + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.001, end)
      tone.connect(gain)
      gain.connect(output)
      tone.onended = () => {
        tone.disconnect()
        gain.disconnect()
      }
      tone.start(start)
      tone.stop(end)
    }
  }

  function setEnabled(value) {
    enabled = value
    if (!enabled) pending = null
    if (output) output.gain.setTargetAtTime(enabled ? VOLUME : 0, context.currentTime, 0.008)
    syncMusic()
  }

  function dispose() {
    stopMusic()
    musicRequest?.abort()
    musicRequest = null
    musicBuffer = null
    if (context) {
      context.onstatechange = null
      context.close().catch(() => {})
    }
    context = null
    output = null
    pending = null
  }

  return { unlock, play, setEnabled, setChristmasMusic, setMusicPaused, dispose }
}
