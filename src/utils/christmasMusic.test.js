import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { CHRISTMAS_MUSIC_OPUS_URL, CHRISTMAS_MUSIC_URL, loadChristmasMusic } from './christmasMusic.js'

test('Snowglobe Lane is a stereo 44-bar lossless loop at 115 BPM', () => {
  const asset = readFileSync(new URL(`../../public${CHRISTMAS_MUSIC_URL}`, import.meta.url))
  assert.equal(asset.toString('ascii', 0, 4), 'fLaC')
  assert.equal(asset[4] & 0x7f, 0) // The first FLAC block is STREAMINFO.
  const streamInfo = asset.readBigUInt64BE(18)
  const sampleRate = Number(streamInfo >> 44n)
  const channels = Number((streamInfo >> 41n) & 7n) + 1
  const frames = Number(streamInfo & ((1n << 36n) - 1n))
  assert.equal(channels, 2)
  assert.equal(frames, Math.round(44 * 4 * (60 / 115) * sampleRate))

  const opus = readFileSync(new URL(`../../public${CHRISTMAS_MUSIC_OPUS_URL}`, import.meta.url))
  assert.equal(opus.toString('ascii', 0, 4), 'OggS')
  assert.ok(opus.length < asset.length / 2)
})

test('the music loader decodes the asset and forwards cancellation', async (t) => {
  const audio = new ArrayBuffer(16)
  const { signal } = new AbortController()
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, CHRISTMAS_MUSIC_URL)
    assert.equal(options.signal, signal)
    return { ok: true, arrayBuffer: async () => audio }
  })
  const decoded = { duration: 91.826 }
  assert.equal(await loadChristmasMusic({
    async decodeAudioData(bytes) {
      assert.equal(bytes, audio)
      return decoded
    }
  }, signal), decoded)
})
