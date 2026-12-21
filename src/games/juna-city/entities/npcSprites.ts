import Phaser from 'phaser'
import type { Npc } from '../config/npcs'
import { cityAssets } from '../config/assets'

export const NPC_FRAME = { frameWidth: 32, frameHeight: 48 }

export function npcTexture(npc: Npc) {
  return `npc-${npc.id}`
}

export function npcPortraitUrl(npc: Npc) {
  return npc.sprite ? cityAssets.npcs[npc.sprite] : null
}

export function ensureNpcWalkAnims(scene: Phaser.Scene, npc: Npc) {
  if (!npc.sprite) return
  const texture = npcTexture(npc)
  const facings = ['down', 'up', 'left', 'right'] as const
  facings.forEach((facing, row) => {
    const key = `${texture}-walk-${facing}`
    if (scene.anims.exists(key)) return
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(texture, { start: row * 4, end: row * 4 + 3 }),
      frameRate: 9,
      repeat: -1,
    })
  })
}
