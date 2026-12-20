import { wardrobeCollections, wardrobeById, wardrobePieces } from './wardrobe.js'

export { wardrobeById, wardrobePieces }

export const cuts = [
  {
    id: 'ondulado',
    name: 'Ondulado',
    line: 'Corte',
    kind: 'none',
    src: '/juna.png',
    eyes: [
      { cx: 440, cy: 296, rx: 34, ry: 32 },
      { cx: 564, cy: 272, rx: 40, ry: 34 }
    ]
  },
  {
    id: 'franja',
    name: 'Franja',
    line: 'Corte',
    kind: 'franja',
    src: '/hair/franja.png',
    eyes: [
      { cx: 384, cy: 230, rx: 36, ry: 34 },
      { cx: 474, cy: 215, rx: 36, ry: 34 }
    ]
  },
  {
    id: 'curto',
    name: 'Curto',
    line: 'Corte',
    kind: 'curto',
    src: '/hair/curto.png',
    eyes: [
      { cx: 387, cy: 226, rx: 36, ry: 34 },
      { cx: 477, cy: 213, rx: 36, ry: 34 }
    ]
  },
  {
    id: 'liso',
    name: 'Liso',
    line: 'Corte',
    kind: 'liso',
    src: '/hair/liso.png',
    eyes: [
      { cx: 398, cy: 228, rx: 36, ry: 34 },
      { cx: 500, cy: 224, rx: 36, ry: 34 }
    ]
  },
  {
    id: 'cacheado',
    name: 'Cacheado',
    line: 'Corte',
    kind: 'cacheado',
    src: '/hair/cacheado.png',
    eyes: [
      { cx: 388, cy: 240, rx: 36, ry: 34 },
      { cx: 487, cy: 226, rx: 36, ry: 34 }
    ]
  }
]

export const hairs = [
  { id: 'natural-hair', name: 'Sem tinta', line: 'Original', kind: 'none', tint: '#6b3a28', shine: '#c4896a' },
  { id: 'raposa', name: 'Raposa', line: 'Cabelo', tint: '#e2b15a', shine: '#fff1c2' },
  { id: 'neon', name: 'Néon', line: 'Cabelo', tint: '#ff4f9a', shine: '#ffd6ea' },
  { id: 'bruxa', name: 'Bruxa', line: 'Cabelo', tint: '#3f9a55', shine: '#d9ffc8' }
]

export const lenses = [
  { id: 'natural', name: 'Sem lente', line: 'Original', kind: 'none' },
  { id: 'uzumaki', name: 'Uzumaki', line: 'Naruto', kind: 'anime', tone: 'tone-naruto', pupil: 'round', tint: '#1d74e0' },
  { id: 'kurama', name: 'Kurama', line: 'Naruto', kind: 'anime', tone: 'tone-kurama', pupil: 'slit', tint: '#e02323' },
  { id: 'sabio', name: 'Sábio', line: 'Naruto', kind: 'anime', tone: 'tone-sabio', pupil: 'bar', tint: '#f0a318' },
  { id: 'circuit', name: 'Circuit', line: 'Cyberpunk', kind: 'cyber', tone: 'cyan', pupil: 'round', tint: '#00e6d0' },
  { id: 'glitch', name: 'Glitch', line: 'Cyberpunk', kind: 'cyber', tone: 'magenta', pupil: 'slit', tint: '#ff2bd6' },
  { id: 'volt', name: 'Volt', line: 'Cyberpunk', kind: 'cyber', tone: 'volt', pupil: 'round', tint: '#c6f000' },
  { id: 'geass', name: 'Geass', line: 'Code Geass', kind: 'geass', tone: 'lelouch', pupil: 'round', tint: '#e10600' },
  { id: 'cc', name: 'C.C.', line: 'Code Geass', kind: 'geass', tone: 'cc', pupil: 'round', tint: '#e2a31a' },
  { id: 'zero', name: 'Zero', line: 'Code Geass', kind: 'geass', tone: 'zero', pupil: 'visor', tint: '#241810' },
  { id: 'anya', name: 'Anya', line: 'Spy x Family', kind: 'spy', tone: 'anya', pupil: 'round', tint: '#3c9a48' },
  { id: 'yor', name: 'Yor', line: 'Spy x Family', kind: 'spy', tone: 'yor', pupil: 'round', tint: '#c4303a' },
  { id: 'loid', name: 'Loid', line: 'Spy x Family', kind: 'spy', tone: 'loid', pupil: 'round', tint: '#2f74c8' }
]

export const collections = [
  {
    id: 'colecao',
    theme: '',
    eyebrow: 'LINHA NARUTO',
    title: 'O clássico',
    count: '03 olhos do ninja',
    disclaimer: 'Projeto demonstrativo: produtos, preços e disponibilidade são fictícios.',
    products: [
      { id: 'uzumaki', name: 'JUNA Uzumaki', detail: 'Azul • Os olhos do Naruto', price: 89.9, tag: 'MAIS VENDIDA', visual: 'uzumaki' },
      { id: 'kurama', name: 'JUNA Kurama', detail: 'Vermelho • Modo raposa', price: 94.9, visual: 'kurama' },
      { id: 'sabio', name: 'JUNA Sábio', detail: 'Âmbar • Modo sábio', price: 89.9, visual: 'sabio' }
    ]
  },
  {
    id: 'cyber',
    theme: 'cyber',
    eyebrow: 'LINHA FUTURO',
    title: 'Cyberpunk',
    count: '03 lentes de néon',
    disclaimer: 'Mesma loja fictícia: a linha cyberpunk também é só demonstração.',
    products: [
      { id: 'circuit', name: 'JUNA Circuit', detail: 'Ciano • Mira digital', price: 109.9, tag: 'NOVA LINHA', visual: 'night' },
      { id: 'glitch', name: 'JUNA Glitch', detail: 'Magenta • Varredura neon', price: 119.9, visual: 'night' },
      { id: 'volt', name: 'JUNA Volt', detail: 'Lima • Íris mecânica', price: 109.9, visual: 'night' }
    ]
  },
  {
    id: 'geass',
    theme: 'geass',
    eyebrow: 'LINHA GEASS',
    title: 'Code Geass',
    count: '03 olhares do contrato',
    disclaimer: 'Inspiração no anime, sem vínculo oficial. Produtos e preços são fictícios.',
    products: [
      { id: 'geass', name: 'JUNA Geass', detail: 'Vermelho • O olho do contrato', price: 99.9, tag: 'O SIGILO', visual: 'contract' },
      { id: 'cc', name: 'JUNA C.C.', detail: 'Dourado • O olhar da bruxa', price: 104.9, visual: 'witch' },
      { id: 'zero', name: 'JUNA Zero', detail: 'Preto • A máscara', price: 99.9, visual: 'mask' }
    ]
  },
  {
    id: 'spy',
    theme: 'spy',
    eyebrow: 'LINHA FORGER',
    title: 'Spy x Family',
    count: '03 olhares da família',
    disclaimer: 'Inspiração no anime, sem vínculo oficial. Produtos e preços são fictícios.',
    products: [
      { id: 'anya', name: 'JUNA Anya', detail: 'Verde • Os olhos da Anya', price: 94.9, tag: 'A FAMÍLIA', visual: 'anya' },
      { id: 'yor', name: 'JUNA Yor', detail: 'Vermelho • Os olhos da Yor', price: 99.9, visual: 'yor' },
      { id: 'loid', name: 'JUNA Loid', detail: 'Azul • Os olhos do Loid', price: 94.9, visual: 'loid' }
    ]
  },
  {
    id: 'cabelo',
    theme: 'hair',
    eyebrow: 'LINHA CABELO',
    title: 'A mecha',
    count: '03 tintas de anime',
    disclaimer: 'Inspiração no anime, sem vínculo oficial. Produtos e preços são fictícios.',
    products: [
      { id: 'raposa', name: 'JUNA Raposa', detail: 'Loiro • O loiro da raposa', price: 89.9, tag: 'NOVA LINHA', visual: 'lock' },
      { id: 'neon', name: 'JUNA Néon', detail: 'Rosa • Mecha de néon', price: 99.9, visual: 'lock' },
      { id: 'bruxa', name: 'JUNA Bruxa', detail: 'Verde • O verde da bruxa', price: 94.9, visual: 'lock' }
    ]
  },
  {
    id: 'cortes',
    theme: 'cut',
    eyebrow: 'LINHA CORTE',
    title: 'O desenho',
    count: '04 cortes de anime',
    disclaimer: 'Inspiração no anime, sem vínculo oficial. Produtos e preços são fictícios.',
    products: [
      { id: 'franja', name: 'JUNA Franja', detail: 'Reta • A franja na testa', price: 79.9, tag: 'NOVO CORTE', visual: 'lock' },
      { id: 'curto', name: 'JUNA Curto', detail: 'Chanel • Na altura do queixo', price: 84.9, visual: 'lock' },
      { id: 'liso', name: 'JUNA Liso', detail: 'Liso • A mecha reta', price: 89.9, visual: 'lock' },
      { id: 'cacheado', name: 'JUNA Cacheado', detail: 'Cachos • O cabelo todo enrolado', price: 99.9, visual: 'lock' }
    ]
  },
  ...wardrobeCollections
]

export const colaboradoras = [
  {
    name: 'Seo-yoon',
    photo: '/assets/img/seo-yoon.png',
    text: 'Seo-yoon é a criadora da JUNA. Ela é uma garota que adora desenhar e criar coisas novas. Ela é também a criadora da JUNA.'
  },
  {
    name: 'Mel',
    text: 'Mel é a criadora da JUNA. Ela é uma garota que adora desenhar e criar coisas novas. Ela é também a criadora da JUNA.'
  },
  {
    name: 'Aurora',
    text: 'Aurora é a criadora da JUNA. Ela é uma garota que adora desenhar e criar coisas novas. Ela é também a criadora da JUNA.'
  }
]

const products = collections.flatMap((collection) => collection.products)

export function lensById(id) {
  return lenses.find((lens) => lens.id === id)
}

export function hairById(id) {
  return hairs.find((hair) => hair.id === id)
}

export function cutById(id) {
  return cuts.find((cut) => cut.id === id)
}

export function productById(id) {
  return products.find((product) => product.id === id) || wardrobeById(id)
}

export function formatPrice(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function coinPrice(value) {
  return Math.round(value)
}

export function formatCoins(value) {
  const amount = Math.round(value)
  return `${amount} ${amount === 1 ? 'moeda' : 'moedas'}`
}

export function lineTotal(price, qty) {
  return Math.round(price * 100 * qty) / 100
}
