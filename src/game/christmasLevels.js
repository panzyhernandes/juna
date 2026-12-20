import { GROUND, ground } from './challengeLevels.js'

const ASSET_DIR = '/assets/sprites/natal'

const BACKGROUNDS = {
  village: `${ASSET_DIR}/${encodeURIComponent('Aldeia alpina natalina ao entardecer.png')}`,
  train: `${ASSET_DIR}/${encodeURIComponent('Vale nevado do trem de brinquedo.png')}`,
  lighthouse: `${ASSET_DIR}/${encodeURIComponent('Farol natalino sob a aurora.png')}`
}

function sprite(name, crop, width) {
  return {
    src: `${ASSET_DIR}/obstaculos-individuais/${name}.png`,
    crop,
    w: width,
    h: width * crop[3] / crop[2]
  }
}

// Crop the transparent padding from each 512 × 512 source, then scale uniformly.
const LOG = sprite('tronco', [44, 150, 440, 273], 78)
const CRATE = sprite('caixa', [72, 63, 370, 380], 56)
const BARRIER = sprite('barreira', [27, 144, 455, 260], 84)
const ICE = sprite('espinhos-de-gelo', [49, 61, 405, 377], 80)

function onSnow(art, x) {
  return { ...art, x, y: GROUND - art.h }
}

function solid(art, x, sideInset, topInset) {
  const sprite = onSnow(art, x)
  return { x: x + sideInset, y: sprite.y + topInset, w: art.w - 2 * sideInset, h: art.h - topInset, sprite }
}

const log = (x) => solid(LOG, x, 5, 5)
const crate = (x) => solid(CRATE, x, 4, 5)
const barrier = (x) => solid(BARRIER, x, 5, 4)

function ice(x) {
  const sprite = onSnow(ICE, x)
  // Only the broad body hurts; the thin point and snowy outline are forgiving.
  const y = sprite.y + 35
  return { sprite, hitbox: { x: x + 12, y, w: ICE.w - 23, h: GROUND - y - 3 } }
}

const SNOW = {
  dirt: 'rgba(24, 45, 80, .24)',
  grass: 'rgba(240, 251, 255, .74)',
  surfaceDepth: 4,
  hill: '#8faac8',
  cloud: 'rgba(250, 253, 255, .78)',
  hazardMessage: 'Espinhos de gelo! Pule por cima.',
  music: 'christmas'
}

// A normal run covers 276 units/s. Flags sit roughly 48 seconds from spawn
// at full speed, leaving time on the existing clock for lining up jumps.
export const CHRISTMAS_LEVELS = [
  {
    ...SNOW,
    name: 'Vila Natalina',
    blurb: 'Experimente os controles e pule o tronco nevado e a barreira.',
    background: BACKGROUNDS.village,
    sky: ['#392741', '#ffd6aa'],
    flag: '#bb2252',
    platforms: [
      ground(0, 13600), log(426), barrier(790),
      log(1720), barrier(2300), log(3040),
      barrier(4030), log(4530), barrier(5330),
      log(6320), barrier(6680), log(7560),
      barrier(8440), log(9080), barrier(9480),
      log(10480), barrier(11060), log(11920), barrier(12520)
    ],
    coins: [
      [300, 372], [464, 305], [831, 305], [1760, 305],
      [3080, 305], [4570, 305], [5370, 305], [6360, 305], [7600, 305],
      [8480, 305], [9520, 305], [10520, 305], [11960, 305], [12560, 305]
    ],
    checkpoints: [1530, 3740, 6120, 8130, 10200, 11660],
    flagX: 13260,
    end: 13600
  },
  {
    ...SNOW,
    name: 'Vale do Trem de Natal',
    blurb: 'Pule as caixas e as barreiras. Fique de olho nos espinhos de gelo.',
    background: BACKGROUNDS.train,
    sky: ['#1b3857', '#d2e0ee'],
    flag: '#b52842',
    platforms: [
      ground(0, 13720), crate(405), barrier(605), barrier(1490), crate(1695),
      crate(2810), barrier(3050), crate(3300), barrier(4230), crate(4480),
      barrier(5550), crate(5750), barrier(6700), crate(6940),
      crate(8170), barrier(8400), crate(8660), barrier(9710), crate(9920),
      crate(11280), barrier(11520), barrier(12500), crate(12720)
    ],
    hazards: [ice(1030), ice(2330), ice(5000), ice(7470), ice(9180), ice(10510), ice(12070)],
    coins: [
      [260, 368], [433, 300], [647, 305], [1070, 293], [1723, 300],
      [2370, 293], [3090, 305], [4508, 300], [5040, 293], [5590, 305],
      [6968, 300], [7510, 293], [8440, 305], [9220, 293], [9948, 300],
      [10550, 293], [11560, 305], [12110, 293], [12748, 300]
    ],
    checkpoints: [1330, 3910, 6380, 7990, 9550, 11040],
    flagX: 13370,
    end: 13720
  },
  {
    ...SNOW,
    name: 'Farol da Aurora',
    blurb: 'Acerte o ritmo dos saltos na última sequência até o farol.',
    background: BACKGROUNDS.lighthouse,
    sky: ['#091933', '#b9c9ee'],
    flag: '#853dbd',
    platforms: [
      ground(0, 13760), log(380), crate(565), barrier(1150),
      crate(1500), barrier(1680), log(2115),
      crate(2800), barrier(3010), log(3490),
      crate(4220), barrier(4440), log(4890), crate(5100),
      barrier(6000), log(6480), crate(6690),
      log(7720), barrier(7940), crate(8390),
      barrier(9300), crate(9520), log(9980),
      crate(10930), barrier(11150), log(11620),
      crate(12450), barrier(12670), log(13130)
    ],
    hazards: [
      ice(900), ice(1895), ice(3260), ice(4680), ice(5780),
      ice(6260), ice(7220), ice(8160), ice(9070), ice(9750),
      ice(10680), ice(11380), ice(12220), ice(12900)
    ],
    coins: [
      [245, 372], [420, 304], [593, 300], [940, 293], [1192, 302],
      [1722, 302], [1935, 293], [3050, 302], [3300, 293], [3529, 304],
      [4480, 302], [4720, 293], [5128, 300], [5820, 293], [6300, 293],
      [6718, 300], [7260, 293], [7980, 302], [8200, 293], [8418, 300],
      [9110, 293], [9790, 293], [10019, 304], [10720, 293], [11190, 302],
      [11420, 293], [12260, 293], [12710, 302], [12940, 293], [13169, 304]
    ],
    checkpoints: [755, 2600, 3950, 5500, 7530, 8840, 10380, 11950],
    flagX: 13430,
    end: 13760
  }
]
