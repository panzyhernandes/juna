export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">LOJA DE LENTES DE ANIME</p>
        <h1>Seu anime.<br /><em>Seu olhar.</em></h1>
        <p className="hero-text">A JUNA desenha lentes do jeito que o anime desenha o olho: íris grande, pupila marcada e brilho no canto. No balcão, Seo-yoon e Mili cuidam da loja — de brincadeira.</p>
        <div className="hero-actions">
          <a className="primary-button" href="#colecao">Ver as linhas <span>↗</span></a>
          <a className="ghost-button" href="#game">Provar no avatar</a>
        </div>
        <div className="hero-note">
          <span className="dot" /> <a href="#colecao">Naruto</a> · <a href="#cyber">Cyberpunk</a> · <a href="#geass">Code Geass</a> · <a href="#spy">Spy x Family</a> · <a href="#cabelo">Cabelos</a> · <a href="#cortes">Cortes</a>
        </div>
      </div>
      <div className="hero-art" aria-label="Vitrine da loja JUNA. Atrás do balcão estão Seo-yoon e Mili, as admins de brincadeira.">
        <div className="awning" aria-hidden="true" />
        <div className="shop-top">
          <div className="shop-sign">JUNA<small>aberta agora</small></div>
          <span className="open-badge">admins de brincadeira</span>
        </div>
        <div className="admins">
          <figure className="admin seoyoon">
            <div className="avatar-photo">
              <img src="/assets/img/seo-yoon.png" alt="Seo-yoon, admin da loja JUNA" />
            </div>
            <figcaption>Seo-yoon<small>admin</small></figcaption>
          </figure>
          <figure className="admin mili">
            <div className="avatar-photo">
              <img src="/assets/img/mili.png" alt="Mili, admin da loja JUNA" />
            </div>
            <figcaption>Mili<small>admin</small></figcaption>
          </figure>
        </div>
        <div className="counter" aria-hidden="true">
          <span className="register" />
          <span>balcão da JUNA</span>
        </div>
      </div>
    </section>
  )
}
