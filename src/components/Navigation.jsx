import { Link, useLocation } from 'react-router-dom'

const links = [
  ['/','Home', 'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z'],
  ['/store','Store', 'M5 8h14l2 13H3zm4 1V6a3 3 0 0 1 6 0v3'],
  ['/profile','Perfil', 'M20 21v-2a7 7 0 0 0-7-7h-2a7 7 0 0 0-7 7v2zm-4-15a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'],
  ['/game','Games', 'M7 7h10c3 0 4.5 3.5 4.5 8 0 3-2 4-4 2l-2-2h-7l-2 2c-2 2-4 1-4-2 0-4.5 1.5-8 4.5-8Zm1 3v4m-2-2h4m5 0h.01m3 0h.01']
]

export function Navigation({ mobile = false }) {
  const { pathname } = useLocation()
  return (
    <nav className={mobile ? 'mobile-dock' : 'juna-nav'} aria-label="Navegação principal">
      {links.map(([to, label, icon]) => {
        const active = pathname === to || (to !== '/' && pathname.startsWith(`${to}/`))
          || (to === '/profile' && pathname === '/conta')
        return (
          <Link key={to} to={to} className={active ? 'is-current' : undefined} aria-current={active ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={icon} />
            </svg>
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
