import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { ownedItems } from '../cart/ownedItems'
import { formatCoins } from '../data/catalog'
import { filterStore, storeCategories, storeProducts } from '../data/store'
import { ProductCard } from '../components/store/ProductCard'
import { TryOn } from '../components/TryOn'

export function Store() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const { saldo, user, purchases, add, openCart } = useCart()
  const owned = useMemo(() => new Set(ownedItems(purchases).map(({ product_id }) => product_id)), [purchases])
  const collectionParam = params.get('colecao')
  const collection = storeProducts.some(({ collectionId }) => collectionId === collectionParam) ? collectionParam : ''
  const products = filterStore({ query, category, collection, maxPrice })

  function clearCollection() {
    if (!params.has('colecao')) return
    const next = new URLSearchParams(params)
    next.delete('colecao')
    setParams(next, { replace: true })
  }

  function resetFilters() {
    setQuery('')
    setCategory('')
    setMaxPrice('')
    clearCollection()
  }

  return (
    <main className="platform-page">
      <header className="platform-heading platform-heading--row">
        <div>
          <p className="platform-kicker">Personalização</p>
          <h1>Store</h1>
          <p>Encontre as próximas peças do seu avatar.</p>
        </div>
        <div className="platform-actions">
          {user ? <span className="platform-pill">◉ {formatCoins(saldo)}</span> : <Link className="platform-link" to="/conta">Entre para comprar</Link>}
          <Link className="platform-button platform-button--soft" to="/store/provador">Abrir provador</Link>
        </div>
      </header>
      <section id="loja" aria-label="Catálogo de itens">
        <div className="store-filters">
          <label>Buscar itens<input type="search" value={query} placeholder="Ex.: cabelo rosa" onChange={(event) => setQuery(event.target.value)} /></label>
          <label>Categoria
            <select value={category} onChange={(event) => { setCategory(event.target.value); clearCollection() }}>
              <option value="">Todas</option>
              {storeCategories.map((entry) => <option key={entry}>{entry}</option>)}
            </select>
          </label>
          <label>Preço máximo
            <input type="number" min="0" inputMode="numeric" placeholder="Sem limite" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
          </label>
        </div>
        <div className="store-count">
          <span role="status">{products.length} {products.length === 1 ? 'item' : 'itens'}{collection ? ' da coleção' : ''}</span>
          {Boolean(query || category || maxPrice || collection) && <button className="platform-link" type="button" onClick={resetFilters}>Limpar filtros</button>}
        </div>
        {products.length > 0 ? (
          <div className="platform-products">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} owned={owned.has(product.id)} onBuy={(id) => { add(id); openCart() }} />
            ))}
          </div>
        ) : <p className="platform-empty">Nenhum item encontrado. Tente outra busca ou ajuste os filtros.</p>}
      </section>
      <p className="platform-note" id="cuidados">Os itens são virtuais. Antes de usar lentes de contato reais, consulte um oftalmologista.</p>
    </main>
  )
}

export function StoreTryOn() {
  return (
    <main className="platform-try-on">
      <div className="platform-page platform-back"><Link className="platform-link" to="/store">← Voltar à Store</Link></div>
      <TryOn />
    </main>
  )
}
