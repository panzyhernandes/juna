import type { Npc } from '../config/npcs'

// Original 16 × 24 pattern, shared by the world sprite and dialogue portrait.
const pixels = [
  '................',
  '......HHHH......',
  '....HHHHHHHH....',
  '...HHHHHHHHHH...',
  '...HHHHHHHHHH...',
  '..HHHHSSSSSHHH..',
  '..HHSSSSSSSHHH..',
  '..HSSKSSSKSSHH..',
  '..HSSSSSSSSSHH..',
  '...HSSRSRSSHH...',
  '....HSSSSSHH....',
  '......SSSS......',
  '.....ACCAAC.....',
  '....ACCCCCCC....',
  '...SCCCCCCCCS...',
  '...SCCCAACCCS...',
  '....CCCCCCCC....',
  '....AACCCCAA....',
  '.....PPPPPP.....',
  '.....PP.PPP.....',
  '.....PP..PP.....',
  '....KKK..KKK....',
  '....AAA..AAA....',
  '................',
]

export function npcArt(npc: Npc) {
  const { hair = '#425668', skin = '#dca46f', outfit = '#507ead', accent = '#f2bb64' } = npc.colors ?? {}
  const colors: Record<string, string> = { H: hair, S: skin, C: outfit, A: accent, P: '#575073', K: '#332940', R: '#e48989' }
  const rects = pixels.flatMap((row, y) => Array.from(row, (pixel, x) => colors[pixel]
    ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[pixel]}"/>`
    : '')).join('')
  return `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="48" viewBox="0 0 16 24" shape-rendering="crispEdges">${rects}</svg>`)}`
}
