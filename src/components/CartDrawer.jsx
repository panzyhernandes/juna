import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { coinPrice, formatCoins, formatPrice } from '../data/catalog'
import { useCart } from '../cart/CartContext'

export function CartDrawer() {
  const {
    items, total, saldo, coinsDue, user, open, summary, closeCart, showSummary, hideSummary, changeQty, remove, pay
  } = useCart()
  const navigate = useNavigate()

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
          <p className="cart-saldo">Saldo <strong>{formatCoins(saldo)}</strong></p>
          {items.length === 0 ? (
            <p className="cart-empty">
              {user
                ? 'Sua sacola ainda está vazia. As moedas do jogo entram neste saldo.'
                : 'Sua sacola ainda está vazia. Entre na conta para guardar as moedas.'}
            </p>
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
              <strong>{formatCoins(coinPrice(item.product.price) * item.qty)}</strong>
            </div>
          ))}
        </div>
        {items.length > 0 ? (
          <div className="cart-foot">
            <div className="cart-total">
              <span>Total</span>
              <strong>{formatCoins(coinsDue)}</strong>
            </div>
            <p className="cart-note">{formatPrice(total)} na vitrine. O saldo paga em moedas, sem cobrança real.</p>
            {summary ? (
              <button className="primary-button" type="button" onClick={hideSummary}>Voltar à sacola</button>
            ) : (
              <>
                <button className="primary-button" type="button" onClick={showSummary}>Ver resumo</button>
                <button
                  className="primary-button"
                  type="button"
                  onClick={() => {
                    if (!user) {
                      closeCart()
                      navigate('/conta')
                      return
                    }
                    pay()
                  }}
                  disabled={Boolean(user) && saldo < coinsDue}
                >
                  {!user ? 'Entre para pagar' : saldo < coinsDue ? `Faltam ${coinsDue - saldo} moedas` : 'Pagar com o saldo'}
                </button>
              </>
            )}
          </div>
        ) : null}
      </aside>
    </>
  )
}
