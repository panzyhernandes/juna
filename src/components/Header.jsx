import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../cart/CartContext'

const links = [
  { hash: 'colecao', label: 'Naruto' },
  { hash: 'cyber', label: 'Cyberpunk' },
  { hash: 'geass', label: 'Geass' },
  { hash: 'spy', label: 'Spy Family' },
  { hash: 'cabelo', label: 'Cabelos' },
  { hash: 'cortes', label: 'Cortes' },
  { hash: 'game', label: 'Provador' },
  { hash: 'sobre', label: 'O estúdio' },
  { hash: 'cuidados', label: 'Cuidados' }
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count, saldo, user, openCart } = useCart()
  const { pathname } = useLocation()

  function closeMenu() {
    setMenuOpen(false)
  }

  function sectionHref(hash) {
    return pathname === '/' ? `#${hash}` : `/#${hash}`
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
        {links.map((link) => (
          <a key={link.hash} href={sectionHref(link.hash)} onClick={closeMenu}>{link.label}</a>
        ))}
        <Link to="/jogar" onClick={closeMenu}>Jogar</Link>
        <Link to="/colaboradoras" onClick={closeMenu}>Colaboradoras</Link>
        {user ? <Link to="/perfil" onClick={closeMenu}>Perfil</Link> : null}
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
