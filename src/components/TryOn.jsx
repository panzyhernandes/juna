import { useState } from 'react'
import { lenses } from '../data/catalog'
import { LensGraphic } from './LensGraphic'

export function TryOn() {
  const [currentId, setCurrentId] = useState(lenses[0].id)
  const [tick, setTick] = useState(0)
  const current = lenses.find((lens) => lens.id === currentId) ?? lenses[0]
  const lines = [...new Set(lenses.map((lens) => lens.line))]

  function applyLens(lens) {
    setCurrentId(lens.id)
    setTick((value) => value + 1)
  }

  return (
    <section className="game" id="game">
      <div className="game-stage">
        <p className="eyebrow">PROVADOR</p>
        <h2>Escolhe a lente.<br /><em>Troca o olhar.</em></h2>
        <p className="game-now">
          {current.kind === 'none' ? 'Olhos originais do avatar' : `${current.name} · ${current.line}`}
        </p>
        <div className="stage">
          <img src="/juna.png" alt="Avatar da JUNA, pronto para provar as lentes" />
          <div className={`eye-slot left${current.kind !== 'none' ? ' pop' : ''}`}>
            <LensGraphic key={`left-${tick}`} lens={current} tryOn />
          </div>
          <div className={`eye-slot right${current.kind !== 'none' ? ' pop' : ''}`}>
            <LensGraphic key={`right-${tick}`} lens={current} tryOn />
          </div>
        </div>
      </div>
      <div className="game-picker" aria-label="Lentes para provar">
        {lines.map((line) => (
          <div className="lens-group" key={line}>
            <p className="eyebrow">{line}</p>
            <div className="lens-row">
              {lenses.filter((lens) => lens.line === line).map((lens) => (
                <button
                  key={lens.id}
                  type="button"
                  className={`lens-choice${lens.id === current.id ? ' is-on' : ''}`}
                  onClick={() => applyLens(lens)}
                >
                  <span className="choice-preview">
                    {lens.kind === 'none' ? <span className="bare-eye" /> : <LensGraphic lens={lens} tryOn />}
                  </span>
                  <span>{lens.name}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
