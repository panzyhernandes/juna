import { coinPrice, collections } from './catalog.js'

const categoryByCollection = {
  cabelo: 'Cabelos',
  cortes: 'Cabelos',
  'cabelos-peca': 'Cabelos',
  colecao: 'Olhos e lentes',
  cyber: 'Olhos e lentes',
  geass: 'Olhos e lentes',
  spy: 'Olhos e lentes',
  'olhos-peca': 'Olhos e lentes',
  boneca: 'Bases',
  blusas: 'Roupas',
  calcas: 'Roupas',
  'shorts-loja': 'Roupas',
  saias: 'Roupas'
}

export const storeProducts = collections.flatMap(({ id, theme, products }) =>
  products.map((product) => ({
    ...product,
    collectionId: id,
    theme,
    category: categoryByCollection[id] ?? 'Acessórios',
    coins: coinPrice(product.price)
  }))
)

export const storeCategories = [...new Set(storeProducts.map(({ category }) => category))]
  .sort((a, b) => a.localeCompare(b, 'pt-BR'))

export const featuredProducts = ['hair-16', 'top-03', 'eyes-02'].flatMap((id) =>
  storeProducts.filter((product) => product.id === id)
)

function normalized(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export function filterStore({ query = '', category = '', collection = '', maxPrice = '' } = {}) {
  const words = normalized(query).split(/\s+/).filter(Boolean)
  return storeProducts.filter((product) =>
    (!category || product.category === category)
    && (!collection || product.collectionId === collection)
    && (!maxPrice || product.coins <= Number(maxPrice))
    && words.every((word) => normalized(`${product.name} ${product.detail} ${product.category}`).includes(word))
  )
}
