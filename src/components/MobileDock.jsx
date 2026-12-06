import { useCart } from '../cart/CartContext'

export function MobileDock() {
  const { openCart } = useCart()

  return (
    <nav className="mobile-dock" aria-label="Atalhos">
      <a href="#colecao">Linhas</a>
      <a href="#game">Provador</a>
      <button type="button" onClick={openCart}>Sacola</button>
    </nav>
  )
}
