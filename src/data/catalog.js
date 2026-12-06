export const lenses = [
  { id: 'natural', name: 'Sem lente', line: 'Original', kind: 'none' },
  { id: 'uzumaki', name: 'Uzumaki', line: 'Naruto', kind: 'anime', tone: 'tone-naruto', pupil: 'round' },
  { id: 'kurama', name: 'Kurama', line: 'Naruto', kind: 'anime', tone: 'tone-kurama', pupil: 'slit' },
  { id: 'sabio', name: 'Sábio', line: 'Naruto', kind: 'anime', tone: 'tone-sabio', pupil: 'bar' },
  { id: 'circuit', name: 'Circuit', line: 'Cyberpunk', kind: 'cyber', tone: 'cyan' },
  { id: 'glitch', name: 'Glitch', line: 'Cyberpunk', kind: 'cyber', tone: 'magenta' },
  { id: 'volt', name: 'Volt', line: 'Cyberpunk', kind: 'cyber', tone: 'volt' },
  { id: 'geass', name: 'Geass', line: 'Code Geass', kind: 'geass', tone: 'lelouch' },
  { id: 'cc', name: 'C.C.', line: 'Code Geass', kind: 'geass', tone: 'cc' },
  { id: 'zero', name: 'Zero', line: 'Code Geass', kind: 'geass', tone: 'zero' },
  { id: 'anya', name: 'Anya', line: 'Spy x Family', kind: 'spy', tone: 'anya' },
  { id: 'yor', name: 'Yor', line: 'Spy x Family', kind: 'spy', tone: 'yor' },
  { id: 'loid', name: 'Loid', line: 'Spy x Family', kind: 'spy', tone: 'loid' }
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
  }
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

export function productById(id) {
  return products.find((product) => product.id === id)
}

export function formatPrice(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function lineTotal(price, qty) {
  return Math.round(price * 100 * qty) / 100
}
