import { Link } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { Navigation } from './Navigation'

export function Header() {
  const { count, saldo, user, openCart } = useCart()

  return (
    <header className="topbar">
      <Link className="logo" to="/">JUNA<span>★</span></Link>
      <Navigation />
      <div className="topbar-actions">
        <Link className="saldo" to="/profile" aria-label={user ? `Perfil · saldo de ${saldo} moedas` : 'Entrar na conta'}>
          {user ? <><span aria-hidden="true">◉</span> {saldo}</> : 'Entrar'}
        </Link>
        <button className="cart-button" type="button" aria-label={`Abrir sacola (${count} itens)`} onClick={openCart}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 8h14l2 13H3zm4 1V6a3 3 0 0 1 6 0v3" /></svg>
          <span>{count}</span>
        </button>
      </div>
    </header>
  )
}