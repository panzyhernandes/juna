import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../cart/CartContext'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count, saldo, user, openCart } = useCart()
  const { pathname, hash } = useLocation()

  function closeMenu() {
    setMenuOpen(false)
  }

  function storeHref() {
    return pathname === '/' ? '#loja' : '/#loja'
  }

  function navClass(target) {
    if (target === 'home') return pathname === '/' && !hash ? 'is-current' : undefined
    if (target === 'store') return pathname === '/' && hash === '#loja' ? 'is-current' : undefined
    if (target === 'perfil') return (pathname === '/perfil' || pathname === '/conta') ? 'is-current' : undefined
    if (target === 'games') return pathname === '/jogar' ? 'is-current' : undefined
    return undefined
  }

  return (
    <header className="topbar">
      <Link className="logo" to="/" onClick={closeMenu}>JUNA<span>★</span></Link>
      <button
        className="menu-button"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="siteNav"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? 'Fechar' : 'Menu'}
      </button>
      <nav id="siteNav" className={menuOpen ? 'is-open' : undefined}>
        <Link to="/" className={navClass('home')} onClick={closeMenu}>Home</Link>
        <a href={storeHref()} className={navClass('store')} onClick={closeMenu}>Store</a>
        <Link to={user ? '/perfil' : '/conta'} className={navClass('perfil')} onClick={closeMenu}>Perfil</Link>
        <Link to="/jogar" className={navClass('games')} onClick={closeMenu}>Games</Link>
      </nav>
      <div className="topbar-actions">
        <Link className="saldo" to={user ? '/perfil' : '/conta'} onClick={closeMenu} aria-label={user ? `Saldo de ${saldo} moedas` : 'Entrar na conta'}>
          {user ? `${saldo} moedas` : 'Entrar'}
        </Link>
        <button className="cart-button" type="button" aria-label="Abrir sacola" onClick={() => { closeMenu(); openCart(); }}>
          Sacola <span>{count}</span>
        </button>
      </div>
    </header>
  )
}