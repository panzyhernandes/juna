import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AvatarBuilder } from '../components/AvatarBuilder'
import { wardrobePieces } from '../data/wardrobe'

/** Somente `npm run dev`: previa do avatar sem conta nem API. */
export function DevAvatar() {
  const [savedOutfit, setSavedOutfit] = useState({
    doll: 'doll-01',
    eyes: 'eyes-03',
    hair: 'hair-13',
    top: 'top-03',
    bottom: 'skirt-04'
  })

  const ownedIds = useMemo(() => new Set(wardrobePieces.map((piece) => piece.id)), [])

  if (!import.meta.env.DEV) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="perfil dev-avatar">
      <p className="perfil-lead">
        Modo desenvolvimento: todas as pecas liberadas. Rota <code>/dev/avatar</code> nao existe em producao.
      </p>
      <AvatarBuilder
        ownedIds={ownedIds}
        savedOutfit={savedOutfit}
        busy={false}
        onSave={async (outfit) => {
          setSavedOutfit(outfit)
        }}
      />
    </main>
  )
}