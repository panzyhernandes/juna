const NATURAL = { tint: '#6b3a28', shine: '#c4896a' }

export function HairSwatch({ hair, cut, mini = false }) {
  const tone = hair ?? NATURAL
  const shape = cut?.kind && cut.kind !== 'none' ? ` is-${cut.kind}` : ''
  return (
    <span
      className={`${mini ? 'hair-swatch is-mini' : 'hair-swatch'}${shape}`}
      style={{ '--dye': tone.tint, '--shine': tone.shine }}
      aria-hidden="true"
    />
  )
}
