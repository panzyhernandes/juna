export const GROUND = 418

export function ground(x, w) {
  return { x, y: GROUND, w, h: 160 }
}

export function platform(x, y, w = 160) {
  return { x, y, w, h: 22, oneWay: true }
}

function obstacle(x, w, h) {
  const y = GROUND - h
  // The pointed tips and outline are more forgiving than the solid core.
  return { x, y, w, h, hitbox: { x: x + 5, y: y + 8, w: w - 10, h: h - 8 } }
}

export const CHALLENGE_LEVELS = [
  {
    name: 'O deserto',
    theme: 'desert',
    blurb: 'Fase 7. Pule os cactos e atravesse os vãos na areia.',
    sky: ['#ffb56d', '#fff1be'],
    hill: '#dfa15e',
    cloud: 'rgba(255, 247, 215, .72)',
    dirt: '#b86440',
    grass: '#ffd076',
    brick: '#bb7050',
    brickTop: '#ffe5a0',
    flag: '#bd356b',
    pit: '#703a44',
    hazardMessage: 'Espinhos do cacto! Pule por cima.',
    coyoteFrames: 5,
    checkpoints: [2475, 4050],
    platforms: [
      ground(0, 620), ground(755, 605), ground(1505, 720),
      ground(2375, 645), ground(3175, 605), ground(3940, 670),
      ground(4760, 780), platform(1720, 322, 106), platform(3450, 312, 96)
    ],
    hazards: [
      obstacle(330, 54, 53), obstacle(1020, 62, 56), obstacle(1740, 64, 59),
      obstacle(2020, 54, 52), obstacle(2670, 70, 61), obstacle(3410, 72, 60),
      obstacle(4200, 62, 60), obstacle(4415, 64, 56), obstacle(5030, 74, 64)
    ],
    coins: [
      [356, 300], [690, 307], [1050, 295], [1434, 301], [1775, 272],
      [2045, 302], [2297, 302], [2705, 293], [3095, 300], [3485, 265],
      [3858, 297], [4230, 293], [4448, 299], [4685, 305], [5065, 291]
    ],
    flagX: 5330,
    end: 5760
  },
  {
    name: 'A floresta',
    theme: 'forest',
    blurb: 'Fase 8. Pule troncos e use as plataformas sobre os vãos.',
    sky: ['#82cdb4', '#edf5bc'],
    hill: '#74ad86',
    cloud: 'rgba(235, 254, 226, .67)',
    dirt: '#544631',
    grass: '#acd75d',
    brick: '#6a513e',
    brickTop: '#bee57a',
    flag: '#b72f69',
    pit: '#234d51',
    hazardMessage: 'Tronco com espinhos! Segure Pular para saltar mais alto.',
    coyoteFrames: 4,
    checkpoints: [2460, 4215],
    platforms: [
      ground(0, 575), ground(731, 610), ground(1595, 640),
      ground(2395, 680), ground(3335, 610), ground(4110, 670),
      ground(4950, 860),
      platform(1420, 345, 96), platform(3155, 337, 105),
      platform(2534, 321, 110), platform(4515, 326, 115)
    ],
    hazards: [
      obstacle(310, 73, 63), obstacle(975, 77, 66), obstacle(1190, 64, 61),
      obstacle(1805, 84, 69), obstacle(2040, 75, 64), obstacle(2550, 81, 69),
      obstacle(2820, 79, 65), obstacle(3590, 84, 72), obstacle(4355, 71, 66),
      obstacle(4570, 74, 69), obstacle(5180, 84, 71), obstacle(5405, 76, 65)
    ],
    coins: [
      [345, 296], [653, 295], [1015, 284], [1220, 291], [1464, 271],
      [1846, 286], [2078, 291], [2315, 294], [2590, 263], [2859, 291],
      [3207, 266], [3631, 283], [4027, 291], [4390, 285], [4560, 269],
      [4865, 292], [5222, 285], [5443, 291]
    ],
    flagX: 5590,
    end: 6020
  },
  {
    name: 'O gelo',
    theme: 'ice',
    blurb: 'Fase 9. Gelo escorregadio! Controle o embalo e pule os cristais.',
    sky: ['#aebff8', '#edfaff'],
    hill: '#93bee7',
    cloud: 'rgba(255, 255, 255, .87)',
    dirt: '#5487bb',
    grass: '#f0faff',
    brick: '#70b4d6',
    brickTop: '#e5ffff',
    flag: '#6a3bab',
    pit: '#345881',
    hazardMessage: 'Cristais de gelo! Acerte o salto sem perder o embalo.',
    groundFriction: 0.94,
    coyoteFrames: 3,
    checkpoints: [2385, 4050],
    platforms: [
      ground(0, 555), ground(715, 590), ground(1475, 650),
      ground(2295, 630), ground(3200, 590), ground(3960, 710),
      ground(4935, 660), ground(5770, 950),
      platform(3010, 339, 110), platform(4750, 335, 106),
      platform(1680, 322, 104), platform(5970, 319, 102)
    ],
    hazards: [
      obstacle(305, 76, 66), obstacle(931, 82, 71), obstacle(1150, 75, 62),
      obstacle(1720, 78, 70), obstacle(1935, 81, 70), obstacle(2490, 87, 72),
      obstacle(2740, 81, 70), obstacle(3450, 88, 74), obstacle(3650, 72, 61),
      obstacle(4160, 81, 70), obstacle(4433, 84, 73), obstacle(5165, 86, 74),
      obstacle(5380, 80, 68), obstacle(6000, 88, 74), obstacle(6235, 85, 72)
    ],
    coins: [
      [343, 287], [635, 300], [972, 283], [1187, 293], [1390, 292],
      [1732, 265], [1974, 287], [2209, 290], [2532, 284], [2780, 285],
      [3065, 259], [3493, 281], [3685, 292], [3876, 291], [4200, 285],
      [4475, 283], [4803, 260], [5208, 281], [5418, 287], [5682, 287],
      [6020, 256], [6278, 281]
    ],
    flagX: 6490,
    end: 6920
  }
]
