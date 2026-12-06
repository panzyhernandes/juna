import { useEffect } from 'react'
import { formatPrice } from '../data/catalog'
import { useCart } from '../cart/CartContext'

export function CartDrawer() {
  const {
    items, total, open, summary, closeCart, showSummary, hideSummary, changeQty, remove
  } = useCart()

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') closeCart()
    }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('cart-open')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('cart-open')
    }
  }, [open, closeCart])

  if (!open) return null

  return (
    <>
      <button className="cart-overlay" type="button" aria-label="Fechar sacola" onClick={closeCart} />
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
        <div className="cart-head">
          <h2 id="cartTitle">{summary ? 'Resumo' : 'Sacola'}</h2>
          <button className="icon-button" type="button" onClick={closeCart}>Fechar</button>
        </div>
        <div className="cart-body">
          {items.length === 0 ? (
            <p className="cart-empty">Sua sacola ainda está vazia.</p>
          ) : items.map((item) => (
            <div className="cart-line" key={item.id}>
              <div>
                <h3>{item.product.name}</h3>
                <p>{item.product.detail}</p>
                {summary ? (
                  <p className="cart-qty-label">{item.qty} × {formatPrice(item.product.price)}</p>
                ) : (
                  <div className="qty">
                    <button type="button" aria-label={`Diminuir ${item.product.name}`} disabled={item.qty <= 1} onClick={() => changeQty(item.id, item.qty - 1)}>−</button>
                    <span>{item.qty}</span>
                    <button type="button" aria-label={`Aumentar ${item.product.name}`} onClick={() => changeQty(item.id, item.qty + 1)}>＋</button>
                    <button className="text-button" type="button" onClick={() => remove(item.id)}>Tirar</button>
                  </div>
                )}
              </div>
              <strong>{formatPrice(item.total)}</strong>
            </div>
          ))}
        </div>
        {items.length > 0 ? (
          <div className="cart-foot">
            <div className="cart-total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            {summary ? (
              <>
                <p className="cart-note">Resumo visual. A sacola fica salva neste navegador, sem cobrança e sem PIX.</p>
                <button className="primary-button" type="button" onClick={hideSummary}>Voltar à sacola</button>
              </>
            ) : (
              <button className="primary-button" type="button" onClick={showSummary}>Ver resumo</button>
            )}
          </div>
        ) : null}
      </aside>
    </>
  )
}
