import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { lessonById } from './config/curriculum'
import { registerPracticeDay, readProgress } from './systems/progress'
import { LessonSession } from './components/LessonSession'
import { JunaMascot } from './components/JunaMascot'
import { LearnStats, PathView } from './components/PathView'
import './styles/learn.css'

export default function JunaLearnPage() {
  const [progress, setProgress] = useState(() => {
    registerPracticeDay()
    return readProgress()
  })
  const [activeLessonId, setActiveLessonId] = useState(null)
  const activeLesson = activeLessonId ? lessonById(activeLessonId) : null

  const refresh = useCallback(() => setProgress(readProgress()), [])

  function startLesson(id) {
    setActiveLessonId(id)
  }

  function exitLesson() {
    setActiveLessonId(null)
    refresh()
  }

  function onComplete(saved) {
    setProgress(saved)
    setActiveLessonId(null)
  }

  return (
    <main className="jl-page">
      <header className="jl-header">
        <div>
          <p className="jl-kicker">Inglês · Trilha gamificada</p>
          <h1>Juna Learn</h1>
        </div>
        <Link className="jl-pill" to="/game">← Games</Link>
      </header>

      {activeLesson ? (
        <LessonSession lesson={activeLesson} onExit={exitLesson} onComplete={onComplete} />
      ) : (
        <>
          <JunaMascot line="Oi! Siga as bolinhas verdes — na Unidade 1 você aprende a se apresentar em inglês." />
          <LearnStats progress={progress} />
          <PathView progress={progress} onStartLesson={startLesson} />
        </>
      )}
    </main>
  )
}