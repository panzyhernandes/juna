export function HairSwatch({ hair, mini = false }) {
  return (
    <span
      className={mini ? 'hair-swatch is-mini' : 'hair-swatch'}
      style={{ '--dye': hair.tint, '--shine': hair.shine }}
      aria-hidden="true"
    />
  )
}
