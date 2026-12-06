import { colaboradoras } from '../data/catalog'

export function Colaboradoras() {
  return (
    <main className="colab">
      <p className="eyebrow">O BALCÃO</p>
      <h1>Colaboradoras</h1>
      <div className="colab-grid">
        {colaboradoras.map((person) => (
          <article className="colab-card" key={person.name}>
            {person.photo ? (
              <div className="colab-photo">
                <img src={person.photo} alt={person.name} />
              </div>
            ) : (
              <div className="colab-mark" aria-hidden="true">{person.name.slice(0, 1)}</div>
            )}
            <h2>{person.name}</h2>
            <p>{person.text}</p>
          </article>
        ))}
      </div>
    </main>
  )
}
