import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function Quiz() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState(null)       // quiz being taken
  const [current, setCurrent] = useState(0)        // question index
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get('/quizzes')
      .then(({ data }) => setQuizzes(data))
      .catch(() => toast.error('Failed to load quizzes'))
      .finally(() => setLoading(false))
  }, [])

  const startQuiz = (quiz) => {
    setActive(quiz)
    setCurrent(0)
    setAnswers({})
    setResult(null)
  }

  const selectAnswer = (qIdx, optIdx) => {
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
  }

  const next = () => setCurrent((c) => Math.min(c + 1, active.questions.length - 1))
  const prev = () => setCurrent((c) => Math.max(c - 1, 0))

  const submit = async () => {
    setSubmitting(true)
    try {
      const { data } = await api.post(`/quizzes/${active._id}/submit`, { answers })
      setResult(data)
    } catch {
      toast.error('Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {[...Array(4)].map((_, i) => <div key={i} className="card h-32 animate-pulse bg-gray-100" />)}
    </div>
  )

  if (result) return <QuizResult result={result} quiz={active} onBack={() => { setActive(null); setResult(null) }} />

  if (active) return (
    <QuizPlayer
      quiz={active}
      current={current}
      answers={answers}
      onSelect={selectAnswer}
      onNext={next}
      onPrev={prev}
      onSubmit={submit}
      submitting={submitting}
      onBack={() => setActive(null)}
    />
  )

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Available Quizzes</h2>
        <p className="text-gray-500 text-sm mt-1">Test your knowledge and identify weak areas</p>
      </div>
      {quizzes.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">No quizzes available yet</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {quizzes.map((q) => (
            <div key={q._id} className="card hover:shadow-md transition-shadow flex flex-col">
              <h3 className="font-semibold text-gray-900 text-lg">{q.title}</h3>
              <p className="text-gray-500 text-sm mt-1 flex-1">{q.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-gray-400">{q.questions?.length || 0} questions</span>
                <button onClick={() => startQuiz(q)} className="btn-primary py-1.5 text-xs">Start Quiz</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function QuizPlayer({ quiz, current, answers, onSelect, onNext, onPrev, onSubmit, submitting, onBack }) {
  const q = quiz.questions[current]
  const total = quiz.questions.length
  const answered = Object.keys(answers).length
  const isLast = current === total - 1

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="btn-secondary py-1.5 text-xs">← Back</button>
        <span className="text-sm text-gray-500">{answered}/{total} answered</span>
      </div>

      <div className="card mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{quiz.title}</h3>
          <span className="text-sm text-gray-500">Q{current + 1}/{total}</span>
        </div>
        {/* Progress bar */}
        <div className="w-full bg-gray-100 rounded-full h-2 mb-6">
          <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{ width: `${((current + 1) / total) * 100}%` }} />
        </div>

        <p className="text-gray-900 font-medium mb-5">{q.question}</p>

        <div className="space-y-3">
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => onSelect(current, i)}
              className={`w-full text-left px-4 py-3 rounded-lg border-2 text-sm transition-colors ${
                answers[current] === i
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50'
              }`}
            >
              <span className="font-medium mr-2">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={onPrev} disabled={current === 0} className="btn-secondary">← Previous</button>
        {isLast ? (
          <button onClick={onSubmit} disabled={submitting || answered < total} className="btn-primary">
            {submitting ? 'Submitting…' : 'Submit Quiz'}
          </button>
        ) : (
          <button onClick={onNext} className="btn-primary">Next →</button>
        )}
      </div>
    </div>
  )
}

function QuizResult({ result, quiz, onBack }) {
  const pct = Math.round((result.score / result.total) * 100)
  const color = pct >= 70 ? 'text-green-600' : pct >= 40 ? 'text-amber-500' : 'text-red-600'

  return (
    <div className="max-w-2xl">
      <div className="card text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
        <p className="text-gray-500 mb-6">{quiz.title}</p>
        <div className={`text-6xl font-bold mb-2 ${color}`}>{pct}%</div>
        <p className="text-gray-600">{result.score} / {result.total} correct</p>
      </div>

      {result.weakAreas?.length > 0 && (
        <div className="card mb-4 border-amber-200 bg-amber-50">
          <h3 className="font-semibold text-amber-800 mb-3">Areas to Improve</h3>
          <div className="flex flex-wrap gap-2">
            {result.weakAreas.map((area, i) => (
              <span key={i} className="badge-yellow">{area}</span>
            ))}
          </div>
        </div>
      )}

      <button onClick={onBack} className="btn-primary">← Back to Quizzes</button>
    </div>
  )
}
