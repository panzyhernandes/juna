import { useLayoutEffect, useRef } from 'react'
import { npcArt } from '../entities/npcArt'
import { npcPortraitUrl } from '../entities/npcSprites'
import type { Conversation } from '../systems/interaction'

type Props = {
  conversation: Conversation
  onChoose: (index: number) => void
  onDismiss: () => void
}

export function NpcDialogue({ conversation, onChoose, onDismiss }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const firstReply = useRef<HTMLButtonElement>(null)
  const { npc, line } = conversation
  const portrait = npcPortraitUrl(npc)
  const entry = npc.dialogue[line]

  useLayoutEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => { if (node?.open) node.close() }
  }, [])

  useLayoutEffect(() => {
    firstReply.current?.focus({ preventScroll: true })
  }, [line])

  return (
    <dialog
      className="jc-dialogue"
      ref={dialog}
      aria-labelledby="jc-speaker"
      aria-describedby="jc-speech"
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
    >
      <header className="jc-dialogue-heading">
        {portrait ? (
          <span className="jc-portrait" role="img" aria-hidden="true" style={{ backgroundImage: `url(${portrait})` }} />
        ) : (
          <img src={npcArt(npc)} width={32} height={48} alt="" />
        )}
        <div>
          <p>{npc.role}</p>
          <h2 id="jc-speaker">{npc.name}</h2>
        </div>
        <button type="button" className="jc-pill jc-dialogue-close" onClick={onDismiss} aria-label="Fechar conversa">×</button>
      </header>
      <p className="jc-speech" id="jc-speech" aria-live="polite">{entry.text}</p>
      <div className="jc-replies">
        {entry.choices.map(({ label }, index) => (
          <button key={`${line}-${index}`} ref={index === 0 ? firstReply : undefined} type="button" className="jc-reply" onClick={() => onChoose(index)}>
            {label}
          </button>
        ))}
      </div>
    </dialog>
  )
}
