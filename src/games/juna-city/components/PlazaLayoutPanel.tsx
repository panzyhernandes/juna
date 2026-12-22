import { useSyncExternalStore } from 'react'
import { plazaNpc } from '../config/npcs'
import { formatLayoutExport, type LayoutStore } from '../systems/plazaLayout'

type Props = {
  store: LayoutStore
  selection: string
}

export function PlazaLayoutPanel({ store, selection }: Props) {
  const snapshot = useSyncExternalStore(store.subscribe, store.read)
  const text = formatLayoutExport(snapshot, plazaNpc)

  return (
    <aside className="jc-layout-panel" aria-label="Editor de layout da praça">
      <p className="jc-layout-title">Modo arquiteto — arraste prédios, itens e NPCs</p>
      <p className="jc-layout-selection">{selection}</p>
      <textarea className="jc-layout-export" readOnly value={text} rows={14} aria-label="Coordenadas para colar em plaza.ts e npcs.ts" />
      <button
        type="button"
        className="jc-pill"
        onClick={() => navigator.clipboard.writeText(text)}
      >
        Copiar coordenadas
      </button>
    </aside>
  )
}