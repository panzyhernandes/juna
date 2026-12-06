function Sigil() {
  return (
    <svg className="sigil" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="31" fill="none" stroke="#2b070c" strokeWidth="2.5" />
      <path fill="#2b070c" d="M50 16 C47 34 38 38 16 34 C34 42 42 48 47 70 L50 56 L53 70 C58 48 66 42 84 34 C62 38 53 34 50 16 Z" />
      <circle cx="50" cy="42" r="3.2" fill="#ffd0c8" />
    </svg>
  )
}

export function LensGraphic({ lens, tryOn = false }) {
  if (!lens || lens.kind === 'none') return null

  const Tag = tryOn ? 'span' : 'div'
  const eye = tryOn ? 'try-eye ' : ''

  if (lens.kind === 'anime') {
    return (
      <Tag className={`${eye}lens ${lens.tone}`}>
        <span className={`pupil ${lens.pupil}`} />
        <i /><i className="b" />
      </Tag>
    )
  }

  if (lens.kind === 'cyber' && lens.tone === 'magenta') {
    return (
      <Tag className={`${eye}cyber-lens magenta`}>
        <span className="core slit" />
        <span className="scan" />
        <span className="spark" />
      </Tag>
    )
  }

  if (lens.kind === 'cyber' && lens.tone === 'volt') {
    return (
      <Tag className={`${eye}cyber-lens volt`}>
        <span className="core diamond" />
        <span className="spark" />
      </Tag>
    )
  }

  if (lens.kind === 'cyber') {
    return (
      <Tag className={`${eye}cyber-lens cyan`}>
        <span className="ticks" />
        <span className="core" />
        <span className="spark" />
      </Tag>
    )
  }

  if (lens.kind === 'geass' && lens.tone === 'lelouch') {
    return (
      <Tag className={`${eye}geass-lens lelouch`}>
        <Sigil />
        <span className="spark" />
      </Tag>
    )
  }

  if (lens.kind === 'geass' && lens.tone === 'cc') {
    return (
      <Tag className={`${eye}geass-lens cc`}>
        <span className="pupil round" />
        <i /><i className="b" />
      </Tag>
    )
  }

  if (lens.kind === 'geass') {
    return (
      <Tag className={`${eye}geass-lens zero`}>
        <span className="visor" />
        <span className="spark" />
      </Tag>
    )
  }

  if (lens.tone === 'anya') {
    return (
      <Tag className={`${eye}spy-lens anya`}>
        <span className="pupil round" />
        <i />
        <span className="star" />
      </Tag>
    )
  }

  return (
    <Tag className={`${eye}spy-lens ${lens.tone}`}>
      <span className="pupil round" />
      <i /><i className="b" />
    </Tag>
  )
}
