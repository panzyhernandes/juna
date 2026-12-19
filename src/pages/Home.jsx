import { collections } from '../data/catalog'
import { Hero } from '../components/Hero'
import { TryOn } from '../components/TryOn'
import { Collection } from '../components/Collection'
export function Home() {
  return (
    <>
      <main>
        <Hero />
        <TryOn />
        <section className="intro" id="sobre">
          <p className="eyebrow">O ESTÚDIO JUNA</p>
          <h2>Uma loja.<br /><em>Quatro mundos.</em></h2>
          <p>Naruto, néon, Code Geass e Spy x Family. Cada linha guarda a íris de um anime. A tinta muda a cor da mecha, e o corte troca o desenho: franja, curto, liso ou cacheado.</p>
        </section>
        <section id="loja" aria-label="Loja">
          {collections.map((collection) => (
            <Collection key={collection.id} collection={collection} />
          ))}
        </section>
        <section className="care" id="cuidados">
          <div>
            <p className="eyebrow">ANTES DE USAR</p>
            <h2>Olhar de anime.<br /><em>Cuidado real.</em></h2>
          </div>
          <p>Antes de usar lentes de contato, consulte um oftalmologista. A adaptação, a prescrição e as orientações de higiene são essenciais para a saúde dos seus olhos.</p>
        </section>
      </main>
    </>
  )
}
