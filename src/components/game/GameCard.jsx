import { Link } from 'react-router-dom'
import { formatCoins } from '../../data/catalog'

export function GameCard({ game, showInstructions = false }) {
  const Heading = showInstructions ? 'h2' : 'h3'
  return (
    <article className="platform-game-card">
      <img src={game.image} width="640" height="320" alt="" />
      <div>
        <p className="platform-kicker">{game.genre} · {game.rewards.phases} fases</p>
        <Heading>{game.name}</Heading>
        <p>{game.description}</p>
        <p className="platform-reward">◉ Até {formatCoins(game.rewards.coins)} para coletar</p>
        {showInstructions && <details><summary>Como jogar</summary><p>{game.instructions}</p></details>}
        <Link className="platform-button" to={game.path}>Jogar {game.name}</Link>
      </div>
    </article>
  )
}
