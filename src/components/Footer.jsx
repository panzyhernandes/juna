import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="juna-footer">
      <Link className="logo" to="/">JUNA<span>★</span></Link>
      <nav aria-label="Informações sobre o Juna">
        <Link to="/#sobre">Sobre o Juna</Link>
        <Link to="/colaboradoras">Colaboradoras</Link>
        <Link to="/termos">Termos de uso</Link>
        <Link to="/privacidade">Política de privacidade</Link>
      </nav>
      <small>© 2026 JUNA · Jogos e itens virtuais demonstrativos.</small>
    </footer>
  )
}
