import { Link } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { AvatarPreview } from '../components/AvatarPreview'
import { GameCard } from '../components/game/GameCard'
import { ProductCard } from '../components/store/ProductCard'
import { wardrobeById } from '../data/catalog'
import { featuredProducts } from '../data/store'
import { games } from '../game/library'
import { LearnCard } from '../games/juna-learn/components/LearnCard'
import { outfitReady } from '../utils/avatarRender'

const personalize = '/profile?tab=avatar'

function HomeHero({ outfit }) {
  return (
    <section className="platform-hero">
      <div className="platform-hero-copy">
        <p className="platform-kicker">Bem-vindo ao universo JUNA</p>
        <h1>Jogue do <em>seu jeito.</em></h1>
        <p>Encare desafios, ganhe moedas e monte um avatar que é a sua cara.</p>
        <div className="platform-actions">
          <Link className="platform-button" to={games[0]?.path ?? '/game'}>Jogar agora <span aria-hidden="true">→</span></Link>
          <Link className="platform-button platform-button--soft" to={personalize}>Personalizar avatar</Link>
        </div>
      </div>
      <figure className="platform-hero-avatar">
        <span className="platform-spark" aria-hidden="true">✦</span>
        {outfit ? <AvatarPreview outfit={outfit} /> : <img src="/juna.png" width="1024" height="1536" alt="" />}
        <figcaption>{outfit ? 'Seu avatar' : 'Personagem JUNA'}</figcaption>
      </figure>
    </section>
  )
}

function MyAvatar({ outfit }) {
  const pieces = outfit ? ['hair', 'eyes', 'top', 'bottom'].map((slot) => wardrobeById(outfit[slot])).filter(Boolean) : []
  return (
    <section className="platform-my-avatar" aria-labelledby="home-avatar">
      <div className="platform-avatar-small">
        {outfit ? <AvatarPreview outfit={outfit} /> : <span aria-hidden="true">✦</span>}
      </div>
      <div>
        <h2 id="home-avatar">Meu avatar</h2>
        {pieces.length ? (
          <ul className="platform-pieces" aria-label="Itens equipados">
            {pieces.map((piece) => <li key={piece.id}>{piece.name}</li>)}
          </ul>
        ) : <p>{outfit ? 'Equipe peças da sua coleção para montar seu look.' : 'Escolha uma base e combine suas peças no editor.'}</p>}
        <Link className="platform-link" to={personalize}>{outfit ? 'Personalizar meu avatar' : 'Criar meu avatar'} →</Link>
      </div>
    </section>
  )
}

const steps = [
  ['Jogue', 'Escolha uma aventura.'],
  ['Colete moedas', 'Supere os desafios.'],
  ['Explore a Store', 'Troque moedas por itens.'],
  ['Crie seu estilo', 'Equipe sua coleção.']
]

export function Home() {
  const { user } = useCart()
  const outfit = outfitReady(user?.avatar_outfit) ? user.avatar_outfit : null
  return (
    <main className="platform-page platform-home">
      <HomeHero outfit={outfit} />
      <section aria-labelledby="home-games">
        <header className="platform-section-title">
          <h2 id="home-games">Jogos em destaque</h2>
          <Link className="platform-link" to="/game">Todos os jogos →</Link>
        </header>
        <div className="platform-game-list">
          {games.slice(0, 3).map((game) => <GameCard key={game.id} game={game} />)}
          <LearnCard />
        </div>
      </section>
      <MyAvatar outfit={outfit} />
      <section aria-labelledby="home-store">
        <header className="platform-section-title">
          <h2 id="home-store">Explore a Store</h2>
          <Link className="platform-link" to="/store">Ver a loja completa →</Link>
        </header>
        <div className="platform-products platform-products--featured">
          {featuredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
      <section id="sobre" className="platform-how">
        <h2>Como funciona o Juna</h2>
        <ol>
          {steps.map(([title, detail], i) => <li key={title}><span aria-hidden="true">{i + 1}</span><div><strong>{title}</strong><p>{detail}</p></div></li>)}
        </ol>
      </section>
    </main>
  )
}
