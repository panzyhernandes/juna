import { Link } from 'react-router-dom'
import { formatCoins } from '../../../data/catalog'
import { learnRewards } from '../config/curriculum'
import { JUNA_LEARN_PATH } from '../config/route'

export function LearnCard({ showInstructions = false }) {
  const Heading = showInstructions ? 'h2' : 'h3'
  return (
    <article className="platform-game-card">
      <img src="/assets/game/juna-learn.svg" width={640} height={320} alt="" loading="lazy" />
      <div>
        <p className="platform-kicker">Idiomas · Trilha · {learnRewards.phases} lições</p>
        <Heading>Juna Learn</Heading>
        <p>Aprenda a se apresentar em inglês com a Juna: arraste frases, escolha opções e digite suas respostas.</p>
        <p className="platform-reward">◉ Até {formatCoins(learnRewards.coins)} de bônus ao completar a trilha</p>
        {showInstructions && (
          <details>
            <summary>Como jogar</summary>
            <p>Escolha a próxima bolinha desbloqueada, responda os desafios e mantenha sua sequência de dias.</p>
          </details>
        )}
        <Link className="platform-button" to={JUNA_LEARN_PATH}>Jogar Juna Learn</Link>
      </div>
    </article>
  )
}