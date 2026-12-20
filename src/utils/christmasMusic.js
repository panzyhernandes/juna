export const CHRISTMAS_MUSIC_URL = '/assets/audio/snowglobe-lane.flac'
export const CHRISTMAS_MUSIC_OPUS_URL = '/assets/audio/snowglobe-lane.ogg'

async function decodeTrack(url, context, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Christmas music unavailable (${response.status})`)
  return context.decodeAudioData(await response.arrayBuffer())
}

export async function loadChristmasMusic(context, signal) {
  if (globalThis.document?.createElement('audio').canPlayType('audio/ogg; codecs="opus"')) {
    try {
      return await decodeTrack(CHRISTMAS_MUSIC_OPUS_URL, context, signal)
    } catch (error) {
      if (signal.aborted) throw error
      // Some browsers can play Opus media but cannot decode it with Web Audio.
    }
  }
  return decodeTrack(CHRISTMAS_MUSIC_URL, context, signal)
}
