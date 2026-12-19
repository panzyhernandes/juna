import { GROUND } from './challengeLevels'

function polygon(ctx, color, points) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fill()
}

function ellipse(ctx, color, x, y, w, h) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  ctx.fill()
}

function desert(ctx, camera, width) {
  ellipse(ctx, '#fff0b0', width * 0.77 - camera * 0.045, 126, 54, 54)

  for (let x = -(camera * 0.23 % 390) - 190; x < width; x += 390) {
    polygon(ctx, '#d58a70', [[x, 432], [x + 48, 320], [x + 104, 306], [x + 128, 244], [x + 210, 244], [x + 238, 302], [x + 290, 330], [x + 342, 432]])
    polygon(ctx, '#e9a47e', [[x + 50, 320], [x + 104, 306], [x + 235, 308], [x + 270, 325], [x + 44, 335]])
  }
  for (let x = -(camera * 0.43 % 435); x < width + 435; x += 435) {
    ellipse(ctx, '#edb777', x, GROUND + 42, 285, 112)
    ellipse(ctx, '#f8cd8b', x - 120, GROUND + 58, 240, 96)
  }
}

function forest(ctx, camera, width) {
  for (let x = -(camera * 0.2 % 140); x < width + 85; x += 140) {
    ctx.fillStyle = '#7eb39b'
    ctx.fillRect(x - 9, 155, 18, 290)
    ellipse(ctx, '#95c5a5', x, 159, 93, 122)
  }
  for (let x = -(camera * 0.4 % 255) - 36; x < width + 110; x += 255) {
    polygon(ctx, '#608d71', [[x - 26, 435], [x - 16, 141], [x + 5, 137], [x + 22, 435]])
    ellipse(ctx, '#6aa782', x, 130, 102, 80)
    ellipse(ctx, '#87b984', x + 47, 100, 67, 55)
    ellipse(ctx, '#8ebc81', x + 80, 399, 58, 31)
    ellipse(ctx, '#a2c789', x + 124, 416, 75, 35)
  }
}

function ice(ctx, camera, width, clock) {
  for (let x = -(camera * 0.23 % 410) - 130; x < width; x += 410) {
    polygon(ctx, '#829ed2', [[x, 430], [x + 95, 234], [x + 142, 270], [x + 219, 145], [x + 388, 430]])
    polygon(ctx, '#eff7ff', [[x + 165, 231], [x + 219, 145], [x + 284, 254], [x + 239, 218], [x + 212, 238], [x + 198, 208]])
  }
  for (let x = -(camera * 0.42 % 238); x < width + 238; x += 238) {
    ellipse(ctx, '#c7e9f4', x, GROUND + 12, 161, 67)
  }
  for (let i = 0; i < 27; i += 1) {
    const x = ((i * 193 - camera * 0.17) % width + width) % width
    const y = (i * 87 + clock * (0.32 + (i % 4) * 0.12)) % GROUND
    const r = 1.4 + (i % 3) * 0.55
    ellipse(ctx, 'rgba(255, 255, 255, .76)', x, y, r, r)
  }
}

export function drawChallengeScenery(ctx, level, camera, width, height, clock) {
  if (level.theme === 'desert') desert(ctx, camera, width)
  else if (level.theme === 'forest') forest(ctx, camera, width)
  else if (level.theme === 'ice') ice(ctx, camera, width, clock)
  else return

  const shadow = ctx.createLinearGradient(0, GROUND, 0, height)
  shadow.addColorStop(0, 'rgba(30, 28, 54, 0.08)')
  shadow.addColorStop(0.7, level.pit)
  shadow.addColorStop(1, level.pit)
  ctx.fillStyle = shadow
  ctx.fillRect(0, GROUND, width, height - GROUND)
}

export function drawChallengeObstacle(ctx, theme, obstacle, camera, width) {
  const x = obstacle.x - camera
  if (x + obstacle.w < 0 || x > width) return

  ctx.save()
  ctx.translate(x, obstacle.y)
  ctx.scale(obstacle.w / 100, obstacle.h / 100)
  if (theme === 'desert') {
    polygon(ctx, '#285a53', [[10, 100], [10, 60], [3, 54], [3, 29], [16, 24], [24, 31], [24, 48], [35, 54], [35, 9], [46, 1], [60, 1], [69, 10], [69, 49], [77, 41], [77, 23], [89, 18], [98, 25], [98, 53], [90, 67], [76, 72], [76, 100]])
    polygon(ctx, '#63ab71', [[18, 98], [18, 61], [10, 52], [10, 32], [17, 33], [17, 53], [42, 65], [42, 13], [50, 7], [58, 9], [62, 16], [62, 60], [83, 46], [84, 27], [91, 24], [91, 50], [84, 60], [69, 67], [69, 98]])
    for (const [px, py] of [[47, 23], [56, 38], [49, 62], [58, 82], [15, 44], [87, 42]]) {
      polygon(ctx, '#fff3bc', [[px - 4, py], [px + 3, py - 4], [px + 2, py + 4]])
    }
  } else if (theme === 'forest') {
    polygon(ctx, '#422a3a', [[2, 100], [3, 68], [10, 32], [21, 44], [27, 9], [45, 37], [55, 2], [69, 38], [87, 11], [88, 52], [99, 62], [99, 100]])
    polygon(ctx, '#996343', [[10, 96], [12, 65], [24, 53], [77, 50], [91, 62], [93, 96]])
    ellipse(ctx, '#edbb76', 73, 76, 19, 20)
    ellipse(ctx, '#a76846', 73, 76, 13, 14)
    ellipse(ctx, '#e7aa6b', 73, 76, 7, 8)
    polygon(ctx, '#c79164', [[17, 75], [49, 68], [45, 79], [15, 83]])
  } else {
    polygon(ctx, '#364b83', [[2, 100], [0, 46], [17, 59], [30, 10], [48, 37], [63, 1], [82, 61], [95, 39], [100, 100]])
    polygon(ctx, '#64bfd8', [[9, 95], [8, 57], [23, 72], [32, 24], [52, 48], [63, 14], [80, 74], [91, 55], [94, 95]])
    polygon(ctx, '#e4fbff', [[34, 27], [43, 45], [43, 82], [25, 94]])
    polygon(ctx, '#c3fbff', [[64, 15], [72, 43], [71, 88], [52, 94]])
  }
  ctx.restore()
}
