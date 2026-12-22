import Phaser from 'phaser'
import type { Npc } from '../config/npcs'
import { TILE } from '../config/plaza'
import type { LayoutStore } from '../systems/plazaLayout'
import type { Target } from '../systems/interaction'

const snap = (value: number) => Math.round(value / 4) * 4

type BuildingDrag = {
  key: string
  shop?: string
  label: string
  left: number
  top: number
  width: number
  height: number
  footprint: { x: number; y: number; width: number; height: number }
  image: Phaser.GameObjects.Image
  zone: Phaser.GameObjects.Zone
  door?: Target
}

type PropDrag = {
  index: number
  key: string
  solidWidth: number
  solidDepth: number
  image: Phaser.GameObjects.Image
  zone: Phaser.GameObjects.Zone
}

type NpcDrag = {
  image: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image
  zone: Phaser.GameObjects.Zone
  target: Target
  marker?: Phaser.GameObjects.Text
}

export function bindPlazaLayout(
  scene: Phaser.Scene,
  store: LayoutStore,
  npc: Npc,
  items: {
    buildings: BuildingDrag[]
    props: PropDrag[]
    npc: NpcDrag
  },
  onSelect: (label: string) => void,
) {
  scene.input.setTopOnly(true)

  const objects: Array<Phaser.GameObjects.Image | Phaser.GameObjects.Sprite> = []
  const handlers = new Map<Phaser.GameObjects.Image | Phaser.GameObjects.Sprite, {
    label: string
    onDrag: (x: number, y: number) => void
  }>()

  const wire = (object: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite) => {
    object.on('pointerdown', () => {
      object.setTint(0xdfe8ff)
      onSelect(handlers.get(object)!.label)
    })
    object.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      object.setPosition(snap(dragX), snap(dragY))
      handlers.get(object)!.onDrag(object.x, object.y)
    })
    object.on('dragend', () => object.clearTint())
    object.on('pointerup', () => object.clearTint())
  }

  const draggable = (
    object: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite,
    onDrag: (x: number, y: number) => void,
    label: string,
  ) => {
    objects.push(object)
    handlers.set(object, { label, onDrag })
    wire(object)
  }

  const enable = () => {
    for (const object of objects) {
      object.setInteractive({ useHandCursor: true, draggable: true })
      scene.input.setDraggable(object)
    }
  }

  const disable = () => {
    for (const object of objects) {
      object.disableInteractive()
      object.clearTint()
    }
  }

  store.reset({
    buildings: items.buildings.map((item) => ({
      shop: item.shop,
      label: item.label,
      key: item.key,
      left: item.left,
      top: item.top,
      width: item.width,
      height: item.height,
    })),
    props: items.props.map((item) => ({
      index: item.index,
      key: item.key,
      column: item.image.x / TILE,
      row: item.image.y / TILE,
      solidWidth: item.solidWidth,
      solidDepth: item.solidDepth,
    })),
    npc: { id: npc.id, x: npc.x, y: npc.y },
  })

  for (const building of items.buildings) {
    const id = building.shop ?? building.label
    draggable(
      building.image,
      (left, top) => {
        const footY = top + building.footprint.y + building.footprint.height
        building.image.setDepth(footY)
        building.zone.setPosition(
          left + building.footprint.x + building.footprint.width / 2,
          footY - building.footprint.height / 2,
        )
        if (building.door) {
          const center = left + building.width / 2
          const entrance = top + building.height
          building.door.x = center
          building.door.y = entrance + 14
          building.door.minY = entrance - 2
        }
        store.patchBuilding(building.shop ?? building.label, left, top)
      },
      `Prédio: ${building.label}`,
    )
  }

  for (const prop of items.props) {
    draggable(
      prop.image,
      (x, y) => {
        prop.image.setDepth(y)
        prop.zone.setPosition(x, y - prop.solidDepth / 2)
        store.patchProp(prop.index, Number((x / TILE).toFixed(2)), Number((y / TILE).toFixed(2)))
      },
      `Item: ${prop.key}`,
    )
  }

  draggable(
    items.npc.image,
    (x, y) => {
      items.npc.image.setDepth(y)
      items.npc.zone.setPosition(x, y - 6)
      items.npc.target.x = x
      items.npc.target.y = y
      items.npc.marker?.setPosition(x, y - 47)
      store.patchNpc(x, y)
    },
    `NPC: ${npc.name}`,
  )

  return { enable, disable }
}