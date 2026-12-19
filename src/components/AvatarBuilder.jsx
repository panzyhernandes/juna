import { useEffect, useMemo, useState } from 'react'
import { AVATAR_SLOT_LABELS, AVATAR_SLOTS, wardrobePieces } from '../data/wardrobe'
import { AvatarPreview } from './AvatarPreview'

function emptyOutfit() {
  return { doll: '', eyes: '', hair: '', top: '', bottom: '' }
}

export function AvatarBuilder({ ownedIds, savedOutfit, onSave, busy }) {
  const [outfit, setOutfit] = useState(emptyOutfit)
  const owned = useMemo(
    () => wardrobePieces.filter((piece) => ownedIds.has(piece.id)),
    [ownedIds]
  )
  const bySlot = useMemo(() => {
    const groups = { doll: [], eyes: [], hair: [], top: [], bottom: [] }
    owned.forEach((piece) => groups[piece.slot].push(piece))
    return groups
  }, [owned])

  useEffect(() => {
    const next = { ...emptyOutfit(), ...(savedOutfit || {}) }
    AVATAR_SLOTS.forEach((slot) => {
      if (next[slot] && !ownedIds.has(next[slot])) next[slot] = ''
    })
    setOutfit(next)
  }, [savedOutfit, ownedIds])

  function pick(slot, id) {
    setOutfit((current) => ({ ...current, [slot]: current[slot] === id ? '' : id }))
  }

  async function save() {
    await onSave(outfit)
  }

  if (!owned.length) {
    return (
      <p className="perfil-lead">
        Compre bonecas, olhos, cabelos e roupas na Store para montar seu avatar aqui.
      </p>
    )
  }

  return (
    <div className="avatar-builder">
      <div className="avatar-stage" aria-label="Previa do avatar">
        <AvatarPreview outfit={outfit} />
        {!outfit.doll ? <p className="avatar-empty">Escolha uma boneca</p> : null}
      </div>

      {AVATAR_SLOTS.map((slot) => (
        <section key={slot} className="avatar-slot">
          <h3>{AVATAR_SLOT_LABELS[slot]}</h3>
          {!bySlot[slot].length ? (
            <p className="avatar-slot-empty">Nenhuma peça comprada nesta categoria.</p>
          ) : (
            <div className="avatar-picks">
              {bySlot[slot].map((piece) => (
                <button
                  type="button"
                  key={piece.id}
                  className={outfit[slot] === piece.id ? 'is-on' : ''}
                  onClick={() => pick(slot, piece.id)}
                  aria-pressed={outfit[slot] === piece.id}
                >
                  <img src={piece.image} alt={piece.name} />
                  <span>{piece.name}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      ))}

      <button className="primary-button" type="button" disabled={busy} onClick={save}>
        {busy ? 'Salvando…' : 'Salvar avatar'}
      </button>
    </div>
  )
}