import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { formatCoins } from '../../data/catalog'

export function GameResults({ coins, onReplay }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])

  return (
    <section className="game-results" aria-label="Resultado da partida">
      <div>
        <p>Partida concluída</p>
        <h2 ref={heading} tabIndex={-1}>A JUNA chegou!</h2>
        <p>Você coletou <strong>{formatCoins(coins)}</strong> nesta partida.</p>
        <div className="platform-actions">
          <button type="button" className="platform-button" onClick={onReplay}>Jogar de novo</button>
          <Link className="platform-button platform-button--soft" to="/game">Voltar aos jogos</Link>
        </div>
      </div>
    </section>
  )
}
