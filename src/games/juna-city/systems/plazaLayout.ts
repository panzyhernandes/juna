import type { Npc } from '../config/npcs'
import { TILE } from '../config/plaza'

export type LayoutBuilding = {
  shop?: string
  label: string
  key: string
  left: number
  top: number
  width: number
  height: number
}

export type LayoutProp = {
  index: number
  key: string
  column: number
  row: number
  solidWidth: number
  solidDepth: number
}

export type LayoutSnapshot = {
  buildings: LayoutBuilding[]
  props: LayoutProp[]
  npc: { id: string; x: number; y: number } | null
}

export function createLayoutStore() {
  let snapshot: LayoutSnapshot = { buildings: [], props: [], npc: null }
  const listeners = new Set<() => void>()

  const publish = () => {
    for (const listener of listeners) listener()
  }

  return {
    read: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    reset(next: LayoutSnapshot) {
      snapshot = next
      publish()
    },
    patchBuilding(id: string, left: number, top: number) {
      snapshot = {
        ...snapshot,
        buildings: snapshot.buildings.map((item) =>
          (item.shop ?? item.label) === id ? { ...item, left, top } : item,
        ),
      }
      publish()
    },
    patchProp(index: number, column: number, row: number) {
      snapshot = {
        ...snapshot,
        props: snapshot.props.map((item) =>
          item.index === index ? { ...item, column, row } : item,
        ),
      }
      publish()
    },
    patchNpc(x: number, y: number) {
      if (!snapshot.npc) return
      snapshot = { ...snapshot, npc: { ...snapshot.npc, x, y } }
      publish()
    },
  }
}

export type LayoutStore = ReturnType<typeof createLayoutStore>

export function isPlazaLayoutMode() {
  return typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('layout')
}

function formatBuilding(item: LayoutBuilding) {
  const left = Number((item.left / TILE).toFixed(2))
  const top = Number((item.top / TILE).toFixed(2))
  const shop = item.shop ? `shop: '${item.shop}', ` : ''
  return `  { key: '${item.key}', ${shop}label: '${item.label}', left: ${left} * TILE, top: ${top} * TILE, width: ${item.width}, height: ${item.height}, footprint: { ... } },`
}

function formatProp(item: LayoutProp) {
  return `  { key: '${item.key}', column: ${item.column}, row: ${item.row}, solidWidth: ${item.solidWidth}, solidDepth: ${item.solidDepth} },`
}

export function formatLayoutExport(snapshot: LayoutSnapshot, npc: Npc) {
  const buildings = snapshot.buildings.map(formatBuilding).join('\n')
  const props = snapshot.props.map(formatProp).join('\n')
  const npcLine = snapshot.npc
    ? `export const plazaNpc = { ...plazaNpc, x: ${Math.round(snapshot.npc.x)}, y: ${Math.round(snapshot.npc.y)} } // ${npc.name}`
    : ''
  return [
    '// buildings em config/plaza.ts',
    buildings,
    '',
    '// props em config/plaza.ts',
    props,
    '',
    '// config/npcs.ts',
    npcLine,
  ].join('\n')
}