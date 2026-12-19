import { coinPrice, cutById, formatCoins, formatPrice, hairById, lensById, wardrobeById } from '../data/catalog'
import { useCart } from '../cart/CartContext'
import { HairSwatch } from './HairSwatch'
import { LensGraphic } from './LensGraphic'

export function Collection({ collection }) {
  const { add } = useCart()

  return (
    <section className={`collection${collection.theme ? ` ${collection.theme}` : ''}`} id={collection.id}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{collection.eyebrow}</p>
          <h2>{collection.title}</h2>
        </div>
        <span className="muted">{collection.count}</span>
      </div>
      <div className="products">
        {collection.products.map((product) => {
          const piece = wardrobeById(product.id)
          return (
          <article className={`product-card${collection.theme ? ` ${collection.theme}-card` : ''}`} key={product.id}>
            <div className={`product-visual ${product.visual}`}>
              {product.tag ? <span className="product-tag">{product.tag}</span> : null}
              {piece
                ? <img className="wardrobe-thumb" src={piece.image} alt="" />
                : collection.theme === 'hair' || collection.theme === 'cut'
                  ? <HairSwatch hair={hairById(product.id)} cut={cutById(product.id)} />
                  : <LensGraphic lens={lensById(product.id)} />}
            </div>
            <div className="product-info">
              <div>
                <h3>{product.name}</h3>
                <p>{product.detail}</p>
              </div>
              <strong>{formatPrice(product.price)}<small>{formatCoins(coinPrice(product.price))}</small></strong>
            </div>
            <button className="add-button" type="button" onClick={() => add(product.id)}>
              Adicionar à sacola <span>＋</span>
            </button>
          </article>
          )
        })}
      </div>
      <p className="disclaimer">{collection.disclaimer}</p>
    </section>
  )
}
