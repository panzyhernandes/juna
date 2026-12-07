import { useState } from 'react'
import { cuts, hairs, lenses } from '../data/catalog'
import { EyeTint } from './EyeTint'
import { HairSwatch } from './HairSwatch'
import { LensGraphic } from './LensGraphic'

export function TryOn() {
  const [currentId, setCurrentId] = useState(lenses[0].id)
  const [hairId, setHairId] = useState(hairs[0].id)
  const [cutId, setCutId] = useState(cuts[0].id)
  const current = lenses.find((lens) => lens.id === currentId) ?? lenses[0]
  const hair = hairs.find((item) => item.id === hairId) ?? hairs[0]
  const cut = cuts.find((item) => item.id === cutId) ?? cuts[0]
  const lines = [...new Set(lenses.map((lens) => lens.line))]

  function applyLens(lens) {
    setCurrentId(lens.id)
  }

  const eyeLabel = current.kind === 'none' ? 'Olhos originais' : `${current.name} · ${current.line}`
  const hairLabel = hair.kind === 'none' ? 'cor original' : `tinta ${hair.name}`
  const cutLabel = cut.kind === 'none' ? 'corte ondulado' : `corte ${cut.name}`

  return (
    <section className="game" id="game">
      <div className="game-stage">
        <p className="eyebrow">PROVADOR</p>
        <h2>Escolhe a lente.<br /><em>E a mecha.</em></h2>
        <p className="game-now">{eyeLabel} · {cutLabel} · {hairLabel}</p>
        <div className="stage">
          <EyeTint
            portrait={cut}
            lens={current.kind === 'none' ? null : current}
            hair={hair.kind === 'none' ? null : hair}
          />
        </div>
      </div>
      <div className="game-picker" aria-label="Lentes, cortes e tintas para provar">
        <div className="lens-group">
          <p className="eyebrow">Corte</p>
          <div className="lens-row">
            {cuts.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`lens-choice${item.id === cut.id ? ' is-on' : ''}`}
                onClick={() => setCutId(item.id)}
              >
                <span className="choice-preview">
                  <HairSwatch cut={item} mini />
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="lens-group">
          <p className="eyebrow">Tinta</p>
          <div className="lens-row">
            {hairs.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`lens-choice${item.id === hair.id ? ' is-on' : ''}`}
                onClick={() => setHairId(item.id)}
              >
                <span className="choice-preview">
                  <HairSwatch hair={item} mini />
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </div>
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
