import { Link } from 'react-router-dom'
import { GameCanvas } from './components/GameCanvas'
import './styles/city.css'

export default function JunaCityPage() {
  return (
    <main className="jc-page">
      <header className="jc-header">
        <div>
          <p>Distrito da moda</p>
          <h1>Juna City</h1>
        </div>
        <Link className="jc-pill" to="/game">← Games</Link>
      </header>
      <GameCanvas />
    </main>
  )
}
