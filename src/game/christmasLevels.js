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
  hazardMessage: 'Espinhos de gelo! Pule por cima.'
}

export const CHRISTMAS_LEVELS = [
  {
    ...SNOW,
    name: 'Vila Natalina',
    blurb: 'Experimente os controles e pule o tronco nevado e a barreira.',
    background: BACKGROUNDS.village,
    sky: ['#392741', '#ffd6aa'],
    flag: '#bb2252',
    platforms: [ground(0, 1770), log(426), barrier(790)],
    coins: [[300, 372], [464, 305], [650, 368], [831, 305], [1070, 366], [1320, 362]],
    checkpoints: [625, 1120],
    flagX: 1430,
    end: 1770
  },
  {
    ...SNOW,
    name: 'Vale do Trem de Natal',
    blurb: 'Pule as caixas e as barreiras. Fique de olho nos espinhos de gelo.',
    background: BACKGROUNDS.train,
    sky: ['#1b3857', '#d2e0ee'],
    flag: '#b52842',
    platforms: [ground(0, 2460), crate(405), barrier(605), barrier(1490), crate(1695)],
    hazards: [ice(1030)],
    coins: [
      [260, 368], [433, 300], [647, 305], [875, 364], [1069, 293],
      [1335, 366], [1532, 304], [1723, 300], [1950, 366]
    ],
    checkpoints: [820, 1330],
    flagX: 2110,
    end: 2460
  },
  {
    ...SNOW,
    name: 'Farol da Aurora',
    blurb: 'Acerte o ritmo dos saltos na última sequência até o farol.',
    background: BACKGROUNDS.lighthouse,
    sky: ['#091933', '#b9c9ee'],
    flag: '#853dbd',
    platforms: [
      ground(0, 2750), log(380), crate(565), barrier(1150),
      crate(1500), barrier(1680), log(2115)
    ],
    hazards: [ice(900), ice(1895)],
    coins: [
      [245, 372], [420, 304], [593, 300], [765, 365], [940, 293], [1192, 302],
      [1360, 370], [1528, 297], [1722, 302], [1935, 293], [2154, 304], [2320, 367]
    ],
    checkpoints: [755, 1340],
    flagX: 2420,
    end: 2750
  }
]
