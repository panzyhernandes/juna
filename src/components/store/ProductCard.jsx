import { cutById, formatCoins, hairById, lensById, wardrobeById } from '../../data/catalog'
import { HairSwatch } from '../HairSwatch'
import { LensGraphic } from '../LensGraphic'

export function ProductVisual({ id }) {
  const piece = wardrobeById(id)
  const lens = lensById(id)
  const hair = hairById(id)
  const cut = cutById(id)
  if (piece) return <img src={piece.image} alt="" loading="lazy" decoding="async" />
  if (lens) return <LensGraphic lens={lens} />
  if (hair || cut) return <HairSwatch hair={hair} cut={cut} />
  return <span aria-hidden="true">✦</span>
}

export function ProductCard({ product, owned, onBuy }) {
  return (
    <article className="platform-product">
      <div className="platform-product-art">
        <ProductVisual id={product.id} />
        {owned && <span className="platform-owned">Adquirido</span>}
      </div>
      <div className="platform-product-info">
        <p>{product.category}</p>
        <h3>{product.name}</h3>
        <strong>{formatCoins(product.coins)}</strong>
        {onBuy && (
          <button type="button" className="platform-button platform-button--soft"
            aria-label={`Comprar ${product.name}`} onClick={() => onBuy(product.id)}>
            Comprar
          </button>
        )}
      </div>
    </article>
  )
}
