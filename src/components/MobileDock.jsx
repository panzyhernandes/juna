import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../cart/CartContext'

export function MobileDock() {
  const { user } = useCart()
  const { pathname, hash } = useLocation()

  function storeHref() {
    return pathname === '/' ? '#loja' : '/#loja'
  }

  function current(part) {
    if (part === 'home') return pathname === '/' && !hash ? 'is-current' : undefined
    if (part === 'store') return pathname === '/' && hash === '#loja' ? 'is-current' : undefined
    if (part === 'games') return pathname === '/jogar' ? 'is-current' : undefined
    if (part === 'perfil') return pathname === '/perfil' || pathname === '/conta' ? 'is-current' : undefined
    return undefined
  }

  return (
    <nav className="mobile-dock" aria-label="Navegação principal">
      <Link to="/" className={current('home')}>Home</Link>
      <a href={storeHref()} className={current('store')}>Store</a>
      <Link to="/jogar" className={current('games')}>Games</Link>
      <Link to={user ? '/perfil' : '/conta'} className={current('perfil')}>Perfil</Link>
    </nav>
  )
}