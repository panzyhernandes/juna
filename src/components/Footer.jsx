import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer>
      <Link className="logo" to="/">JUNA<span>★</span></Link>
      <p>Lentes para quem vive em anime.</p>
      <small>© 2026 JUNA. Loja fictícia para fins de demonstração. Visuais inspirados em animes, sem vínculo oficial.</small>
    </footer>
  )
}
