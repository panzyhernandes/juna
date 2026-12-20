import { GameCard } from '../components/game/GameCard'
import { games } from '../game/library'

export function Game() {
  return (
    <main className="platform-page">
      <header className="platform-heading">
        <p className="platform-kicker">Escolha sua aventura</p>
        <h1>Games</h1>
        <p>Supere desafios e colete moedas para personalizar seu avatar.</p>
      </header>
      <section className="platform-game-list" aria-label="Jogos disponíveis">
        {games.map((game) => <GameCard key={game.id} game={game} showInstructions />)}
      </section>
    </main>
  )
}
