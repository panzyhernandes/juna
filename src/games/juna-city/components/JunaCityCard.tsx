import { Link } from 'react-router-dom'
import { cityAssets } from '../config/assets'
import { JUNA_CITY_PATH } from '../config/route'

export function JunaCityCard() {
  return (
    <article className="platform-game-card">
      <img src={cityAssets.preview} width={960} height={640} alt="" loading="lazy" />
      <div>
        <p className="platform-kicker">Exploração · Praça Central</p>
        <h2>Juna City</h2>
        <p>Passeie por uma cidade em pixel art e conheça as ruas e vitrines da Praça Central.</p>
        <details>
          <summary>Como jogar</summary>
          <p>Use WASD ou as setas no teclado, ou o joystick na tela sensível ao toque.</p>
        </details>
        <Link className="platform-button" to={JUNA_CITY_PATH}>Jogar Juna City</Link>
      </div>
    </article>
  )
}
