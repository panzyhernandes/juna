import { nextLessonId, units } from '../config/curriculum'
import { lessonStatus } from '../systems/progress'

export function PathView({ progress, onStartLesson }) {
  const nextId = nextLessonId(progress.completedLessonIds)

  return (
    <div className="jl-path">
      {units.map((unit) => (
        <section key={unit.id} className="jl-unit" aria-labelledby={`unit-${unit.id}`}>
          <header className="jl-unit-head">
            <p className="jl-unit-eyebrow">{unit.eyebrow}</p>
            <h2 id={`unit-${unit.id}`}>{unit.title}</h2>
          </header>
          <ol className="jl-trail">
            {unit.lessons.map((lesson, lessonIndex) => {
              const status = lessonStatus(lesson.id, progress.completedLessonIds, nextId)
              const offset = lessonIndex % 2 === 0 ? 'left' : 'right'
              return (
                <li key={lesson.id} className={`jl-node jl-node--${status} jl-node--${offset}`}>
                  <button
                    type="button"
                    className="jl-node-btn"
                    disabled={status === 'locked'}
                    aria-label={`${lesson.title}${status === 'done' ? ', completa' : status === 'locked' ? ', bloqueada' : ', disponível'}`}
                    onClick={() => onStartLesson(lesson.id)}
                  >
                    {status === 'done' ? '✓' : status === 'current' ? '★' : lessonIndex + 1}
                  </button>
                  <span className="jl-node-label">{lesson.title}</span>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}

export function LearnStats({ progress }) {
  return (
    <ul className="jl-stats" aria-label="Seu progresso">
      <li><strong>{progress.xp}</strong> XP</li>
      <li><strong>{progress.streak}</strong> dias seguidos</li>
      <li><strong>{'♥'.repeat(progress.hearts)}</strong> corações</li>
      <li><strong>{progress.completedLessonIds.length}</strong> / {units.reduce((n, u) => n + u.lessons.length, 0)} lições</li>
    </ul>
  )
}