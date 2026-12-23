import { useMemo, useState } from 'react'
import { completeLesson, loseHeart, readProgress } from '../systems/progress'
import { JunaMascot } from './JunaMascot'
import { ChoiceExercise, DragSentenceExercise, TypeExercise } from './ExerciseViews'

function MistakeActions({ message, onContinue }) {
  return (
    <>
      <p className="jl-feedback bad">{message}</p>
      <button type="button" className="jl-primary" onClick={onContinue}>Continuar</button>
    </>
  )
}

export function LessonSession({ lesson, onExit, onComplete }) {
  const [index, setIndex] = useState(0)
  const [hearts, setHearts] = useState(() => readProgress().hearts)
  const [feedback, setFeedback] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const exercise = lesson.exercises[index]
  const progress = useMemo(
    () => ((index + (feedback === 'ok' ? 1 : 0)) / lesson.exercises.length) * 100,
    [feedback, index, lesson.exercises.length],
  )
  const disabled = Boolean(feedback)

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
        <JunaMascot line="Eita, os corações acabaram… Descansa um pouco e volta, tá?" />
        <button type="button" className="jl-primary" onClick={onExit}>Voltar à trilha</button>
      </section>
    )
  }

  return (
    <section className="jl-session" aria-label={`Lição ${lesson.title}`}>
      <div className="jl-session-top">
        <button type="button" className="jl-link" onClick={onExit} aria-label="Sair da lição">×</button>
        <div className="jl-progress"><span style={{ width: `${progress}%` }} /></div>
        <span className="jl-hearts" aria-label={`${hearts} corações`}>{'♥'.repeat(hearts)}</span>
      </div>
      <p className="jl-lesson-title">{lesson.title}</p>

      <JunaMascot line={exercise.junaSays} prompt={exercise.prompt} />

      {exercise.type === 'choice' && (
        <ChoiceExercise exercise={exercise} disabled={disabled} feedback={feedback} onPick={advance} />
      )}
      {exercise.type === 'order' && (
        <DragSentenceExercise key={`${index}-${attempt}`} exercise={exercise} disabled={disabled} onResult={advance} />
      )}
      {exercise.type === 'type' && (
        <TypeExercise key={`${index}-${attempt}`} exercise={exercise} disabled={disabled} onResult={advance} />
      )}

      {feedback === 'bad' && (
        <MistakeActions message="Quase! Perdeu um coração — vamos tentar de novo." onContinue={retryAfterMistake} />
      )}
      {feedback === 'ok' && index >= lesson.exercises.length - 1 && (
        <p className="jl-feedback ok">Lição completa! +10 XP</p>
      )}
    </section>
  )
}