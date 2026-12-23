import { useMemo, useState } from 'react'
import { completeLesson, loseHeart, readProgress } from '../systems/progress'

function OrderExercise({ exercise, disabled, onResult }) {
  const [picked, setPicked] = useState([])
  const [bank, setBank] = useState(() => shuffle([...exercise.words]))

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }

  function pick(word) {
    if (disabled) return
    setPicked((current) => [...current, word])
    setBank((current) => current.filter((item) => item !== word))
  }

  function undo() {
    if (disabled || !picked.length) return
    const last = picked[picked.length - 1]
    setPicked((current) => current.slice(0, -1))
    setBank((current) => [...current, last])
  }

  function check() {
    const ok = picked.length === exercise.answer.length &&
      picked.every((word, index) => word === exercise.answer[index])
    onResult(ok)
  }

  return (
    <div className="jl-exercise">
      <p className="jl-prompt">{exercise.prompt}</p>
      <hr />
      <p className="jl-build">{picked.join(' ') || ' '}</p>
      <div className="jl-chip-row" role="group" aria-label="Palavras disponíveis">
        {bank.map((word) => (
          <button key={word} type="button" className="jl-chip" disabled={disabled} onClick={() => pick(word)}>{word}</button>
        ))}
      </div>
      <div className="jl-actions">
        <button type="button" className="jl-link" disabled={disabled || !picked.length} onClick={undo}>Desfazer</button>
        <button type="button" className="jl-primary" disabled={disabled || picked.length !== exercise.answer.length} onClick={check}>Verificar</button>
      </div>
    </div>
  )
}

export function LessonSession({ lesson, onExit, onComplete }) {
  const [index, setIndex] = useState(0)
  const [hearts, setHearts] = useState(() => readProgress().hearts)
  const [feedback, setFeedback] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const exercise = lesson.exercises[index]
  const progress = useMemo(() => ((index + (feedback === 'ok' ? 1 : 0)) / lesson.exercises.length) * 100, [feedback, index, lesson.exercises.length])

  function advance(ok) {
    if (!ok) {
      const next = loseHeart()
      setHearts(next.hearts)
      if (next.hearts <= 0) {
        setFeedback('out')
        return
      }
      setFeedback('bad')
      return
    }
    setFeedback('ok')
    setAttempt((value) => value + 1)
    if (index >= lesson.exercises.length - 1) {
      const saved = completeLesson(lesson.id)
      onComplete(saved)
      return
    }
    window.setTimeout(() => {
      setIndex((value) => value + 1)
      setFeedback(null)
      setAttempt(0)
    }, 650)
  }

  function retryAfterMistake() {
    setFeedback(null)
    setAttempt((value) => value + 1)
  }

  if (feedback === 'out') {
    return (
      <section className="jl-panel">
        <h2>Sem corações</h2>
        <p>Descanse um pouco e volte mais tarde. Sua sequência de dias continua guardada.</p>
        <button type="button" className="jl-primary" onClick={onExit}>Voltar à trilha</button>
      </section>
    )
  }

  return (
    <section className="jl-session" aria-label={`Lição ${lesson.title}`}>
      <div className="jl-session-top">
        <button type="button" className="jl-link" onClick={onExit}>×</button>
        <div className="jl-progress"><span style={{ width: `${progress}%` }} /></div>
        <span className="jl-hearts" aria-label={`${hearts} corações`}>{'♥'.repeat(hearts)}</span>
      </div>
      <h2 className="jl-lesson-title">{lesson.title}</h2>
      {exercise.type === 'choice' ? (
        <div className="jl-exercise">
          <p className="jl-prompt">{exercise.prompt}</p>
          <div className="jl-options">
            {exercise.options.map((option, optionIndex) => (
              <button
                key={option}
                type="button"
                className={`jl-option${feedback === 'bad' && optionIndex === exercise.answer ? ' is-correct' : ''}${feedback === 'bad' && optionIndex !== exercise.answer ? ' is-wrong' : ''}`}
                disabled={Boolean(feedback)}
                onClick={() => advance(optionIndex === exercise.answer)}
              >
                {option}
              </button>
            ))}
          </div>
          {feedback === 'bad' && (
            <>
              <p className="jl-feedback bad">Quase! Perdeu um coração.</p>
              <button type="button" className="jl-primary" onClick={retryAfterMistake}>Continuar</button>
            </>
          )}
        </div>
      ) : (
        <>
          <OrderExercise key={`${index}-${attempt}`} exercise={exercise} disabled={Boolean(feedback)} onResult={advance} />
          {feedback === 'bad' && (
            <>
              <p className="jl-feedback bad">Ordem incorreta.</p>
              <button type="button" className="jl-primary" onClick={retryAfterMistake}>Continuar</button>
            </>
          )}
        </>
      )}
      {feedback === 'ok' && index >= lesson.exercises.length - 1 && (
        <p className="jl-feedback ok">Lição completa! +10 XP</p>
      )}
    </section>
  )
}