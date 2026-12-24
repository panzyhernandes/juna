import { GROUND, ground, platform } from './challengeLevels.js'
import { RUN_BACKGROUNDS } from './runBackgrounds.js'

const ASSET_DIR = '/assets/game/juna run/juna-run-o-dia'

function asset(folder, file) {
  return `${ASSET_DIR}/${folder}/${encodeURIComponent(file)}`
}

function sprite(folder, file, crop, width) {
  return {
    src: asset(folder, file),
    crop,
    w: width,
    h: width * crop[3] / crop[2],
  }
}

const ROSE = sprite('obstaculos', '01-rosa-espinhosa.png', [48, 118, 416, 340], 78)
const BAG = sprite('obstaculos', '02-sacola-caida.png', [72, 200, 368, 250], 58)
const BOUTIQUE = sprite('obstaculos', '03-barreira-de-boutique.png', [24, 132, 464, 300], 86)
const MANNEQUIN = sprite('obstaculos', '04-manequim-inclinado.png', [60, 72, 392, 396], 72)

const GIFT = sprite('plataformas', '05-caixa-presente.png', [86, 196, 270, 260], 66)
const SHOES = sprite('plataformas', '06-caixas-de-sapatos.png', [84, 52, 248, 404], 54)
const SHOP_STEPS = sprite('plataformas', '07-degraus-de-loja.png', [28, 108, 368, 258], 145)
const PASTEL_BEAM = sprite('plataformas', '08-viga-pastel.png', [4, 102, 343, 118], 130)
const STRIPED_BOARD = sprite('plataformas', '09-prancha-listrada.png', [4, 216, 444, 84], 134)
const GRASS_LEDGE = sprite('plataformas', '10-plataforma-de-grama.png', [6, 148, 472, 148], 118)

function onGround(art, x) {
  return { ...art, x, y: GROUND - art.h }
}

function stand(art, x, sideInset, topInset) {
  const sprite = onGround(art, x)
  return { x: x + sideInset, y: sprite.y + topInset, w: art.w - 2 * sideInset, h: art.h - topInset, sprite }
}

function jumpHazard(art, x, topInset = 32, sideInset = 10) {
  const sprite = onGround(art, x)
  const y = sprite.y + topInset
  return { sprite, hitbox: { x: x + sideInset, y, w: art.w - 2 * sideInset, h: GROUND - y - 3 } }
}

function ledge(art, x, y, inset = 5) {
  return { ...platform(x + inset, y, art.w - 2 * inset), sprite: { ...art, x, y: y - 1 } }
}

function shopStairs(x) {
  const sprite = onGround(SHOP_STEPS, x)
  const scale = SHOP_STEPS.w / SHOP_STEPS.crop[2]
  return [
    { ...platform(x + 10 * scale, sprite.y + 114 * scale, 160 * scale), sprite },
    { ...platform(x + 176 * scale, sprite.y + 2 * scale, 180 * scale), collisionOnly: true },
  ]
}

const rose = (x) => jumpHazard(ROSE, x)
const bag = (x) => jumpHazard(BAG, x, 18, 8)
const boutique = (x) => jumpHazard(BOUTIQUE, x, 26, 6)
const mannequin = (x) => jumpHazard(MANNEQUIN, x, 20, 8)
const gift = (x) => stand(GIFT, x, 4, 1)
const shoes = (x) => stand(SHOES, x, 4, 1)

export const DAY_LEVEL = {
  name: 'O dia',
  blurb: 'Pule as rosas e use as caixas para cruzar os vãos.',
  background: RUN_BACKGROUNDS.colinas,
  sky: ['#d9ecff', '#f7e7ff'],
  hill: '#f3b3d8',
  cloud: 'rgba(255, 255, 255, .85)',
  dirt: '#5b463c',
  grass: '#7dba6a',
  brick: '#ff4d8d',
  brickTop: '#ffd0e2',
  flag: '#ff4d8d',
  hazardMessage: 'Rosas espinhosas! Pule por cima.',
  platforms: [
    ground(0, 720),
    ground(840, 420),
    ledge(GIFT, 1100, 330, 4),
    ledge(SHOES, 1320, 250, 4),
    ground(1560, 700),
    ledge(PASTEL_BEAM, 2380, 350, 5),
    ledge(STRIPED_BOARD, 2580, 270, 5),
    ledge(GRASS_LEDGE, 2780, 340, 7),
    ground(3000, 520),
    gift(3480),
    ground(3640, 260),
    ledge(GIFT, 3980, 330, 4),
    ledge(SHOES, 4180, 240, 4),
    ledge(GRASS_LEDGE, 4380, 320, 7),
    ground(4580, 820),
    ...shopStairs(5520),
    ledge(STRIPED_BOARD, 5740, 290, 5),
    ledge(PASTEL_BEAM, 5960, 220, 5),
    ground(6180, 900),
  ],
  hazards: [
    rose(520),
    bag(980),
    boutique(1980),
    mannequin(2420),
    rose(3340),
    bag(5050),
    boutique(5400),
    mannequin(6520),
    rose(6780),
  ],
  coins: [
    [290, 300], [780, 280], [1140, 270], [1840, 290], [2420, 290],
    [2820, 280], [3260, 290], [3700, 270], [4220, 180], [5000, 290],
    [5560, 300], [6000, 160], [6600, 290], [6700, 340],
  ],
  checkpoints: [2020, 4720],
  flagX: 6880,
  end: 7280,
}