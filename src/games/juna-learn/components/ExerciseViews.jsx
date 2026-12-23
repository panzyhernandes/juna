import { useMemo, useState } from 'react'
import { matchesTypedAnswer } from '../systems/answers'

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function ChoiceExercise({ exercise, disabled, feedback, onPick }) {
  return (
    <div className="jl-exercise-body">
      <div className="jl-options">
        {exercise.options.map((option, optionIndex) => (
          <button
            key={option}
            type="button"
            className={`jl-option${feedback === 'bad' && optionIndex === exercise.answer ? ' is-correct' : ''}${feedback === 'bad' && optionIndex !== exercise.answer ? ' is-wrong' : ''}`}
            disabled={disabled}
            onClick={() => onPick(optionIndex === exercise.answer)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

export function DragSentenceExercise({ exercise, disabled, onResult }) {
  const tokenFactory = useMemo(
    () => exercise.words.map((word, index) => ({ id: `w-${index}`, word })),
    [exercise.words],
  )
  const [bank, setBank] = useState(() => shuffle(tokenFactory))
  const [slots, setSlots] = useState(() => Array(exercise.answer.length).fill(null))
  const [selected, setSelected] = useState(null)

  function findToken(id) {
    return bank.find((item) => item.id === id) ?? slots.find((item) => item?.id === id) ?? null
  }

  function placeInSlot(slotIndex, token) {
    if (disabled || !token) return
    setSlots((current) => {
      const next = current.map((item) => (item?.id === token.id ? null : item))
      const bumped = next[slotIndex]
      next[slotIndex] = token
      setBank((bankCurrent) => {
        let updated = bankCurrent.filter((item) => item.id !== token.id)
        if (bumped && bumped.id !== token.id) updated = [...updated, bumped]
        return updated
      })
      return next
    })
    setSelected(null)
  }

  function returnToBank(token) {
    if (disabled) return
    setSlots((current) => current.map((item) => (item?.id === token.id ? null : item)))
    setBank((current) => (current.some((item) => item.id === token.id) ? current : [...current, token]))
    setSelected(null)
  }

  function check() {
    const ok = slots.every((token, index) => token?.word === exercise.answer[index])
    onResult(ok)
  }

  function reset() {
    setBank(shuffle(tokenFactory))
    setSlots(Array(exercise.answer.length).fill(null))
    setSelected(null)
  }

  const filled = slots.filter(Boolean).length

  return (
    <div className="jl-exercise-body">
      <p className="jl-drag-hint">Arraste ou toque nas palavras para completar a frase.</p>
      <div className="jl-drop-row" onDragOver={(event) => event.preventDefault()}>
        {slots.map((token, slotIndex) => (
          <button
            key={slotIndex}
            type="button"
            className={`jl-drop-slot${token ? ' is-filled' : ''}${selected && !token ? ' is-target' : ''}`}
            disabled={disabled}
            onClick={() => {
              if (selected) placeInSlot(slotIndex, selected)
              else if (token) returnToBank(token)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              const token = findToken(event.dataTransfer.getData('text/plain'))
              if (token) placeInSlot(slotIndex, token)
            }}
          >
            {token?.word ?? ''}
          </button>
        ))}
      </div>
      <div className="jl-chip-row" role="group" aria-label="Palavras para arrastar">
        {bank.map((token) => (
          <span
            key={token.id}
            role="button"
            tabIndex={disabled ? -1 : 0}
            className={`jl-chip jl-chip--drag${selected?.id === token.id ? ' is-selected' : ''}`}
            draggable={!disabled}
            onDragStart={(event) => {
              event.dataTransfer.setData('text/plain', token.id)
              setSelected(token)
            }}
            onClick={() => setSelected((current) => (current?.id === token.id ? null : token))}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                setSelected((current) => (current?.id === token.id ? null : token))
              }
            }}
          >
            {token.word}
          </span>
        ))}
      </div>
      <div className="jl-actions">
        <button type="button" className="jl-link" disabled={disabled || !filled} onClick={reset}>Limpar</button>
        <button type="button" className="jl-primary" disabled={disabled || filled !== exercise.answer.length} onClick={check}>Verificar</button>
      </div>
    </div>
  )
}

export function TypeExercise({ exercise, disabled, onResult }) {
  const [value, setValue] = useState('')

  function check() {
    onResult(matchesTypedAnswer(value, exercise))
  }

  return (
    <div className="jl-exercise-body">
      <label className="jl-type-field">
        <span className="jl-sr-only">Sua resposta em inglês</span>
        <input
          type="text"
          className="jl-type-input"
          value={value}
          disabled={disabled}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Digite em inglês…"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && value.trim()) check()
          }}
        />
      </label>
      <div className="jl-actions jl-actions--end">
        <button type="button" className="jl-primary" disabled={disabled || !value.trim()} onClick={check}>Verificar</button>
      </div>
    </div>
  )
}