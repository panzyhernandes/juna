import assert from 'node:assert/strict'
import test from 'node:test'
import { ownedItems } from '../cart/ownedItems.js'
import { legacyHomeDestination } from '../routes/legacy.js'
import { coinPrice, collections } from './catalog.js'
import { featuredProducts, filterStore, storeProducts } from './store.js'

test('Store keeps every existing product id and checkout coin price', () => {
  const original = collections.flatMap(({ products }) => products)
  assert.deepEqual(storeProducts.map(({ id }) => id), original.map(({ id }) => id))
  assert.deepEqual(storeProducts.map(({ coins }) => coins), original.map(({ price }) => coinPrice(price)))
  assert.equal(new Set(featuredProducts.map(({ id }) => id)).size, 3)
})

test('search combines accent-insensitive terms with category, price and collection', () => {
  assert.deepEqual(filterStore({ query: '  LILÁS blusa ', category: 'Roupas', maxPrice: '84' }).map(({ id }) => id), ['top-03'])
  assert.equal(filterStore({ query: 'lilás blusa', category: 'Roupas', maxPrice: '83' }).length, 0)
  assert.equal(filterStore({ collection: 'colecao' }).length, 3)
  assert.equal(filterStore({ maxPrice: '0' }).length, 0)
})

test('inventory deduplicates items across checkout records', () => {
  const top = { product_id: 'top-03', name: 'Blusa lilas' }
  const eyes = { product_id: 'eyes-02', name: 'Violeta felinos' }
  assert.deepEqual(ownedItems([{ items: [top] }, { items: [top, eyes] }]), [top, eyes])
  assert.deepEqual(ownedItems(null), [])
})

test('old Store and provador bookmarks point to the corresponding new pages', () => {
  const ids = collections.map(({ id }) => id)
  assert.equal(legacyHomeDestination('#loja', ids), '/store')
  assert.equal(legacyHomeDestination('#game', ids), '/store/provador')
  assert.equal(legacyHomeDestination('#cuidados', ids), '/store#cuidados')
  assert.equal(legacyHomeDestination('#cyber', ids), '/store?colecao=cyber')
  assert.equal(legacyHomeDestination('#sobre', ids), null)
})
