import React, { useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function WeeklyProgress() {
  const [internId, setInternId] = useState('')
  const [history, setHistory] = useState([])
  const [loadingNotes, setLoadingNotes] = useState(false)
  const [form, setForm] = useState({
    week: getCurrentWeek(),
    progressNotes: '',
    rating: 3,
  })
  const [submitting, setSubmitting] = useState(false)
  const [searched, setSearched] = useState(false)

  function getCurrentWeek() {
    const now = new Date()
    const year = now.getFullYear()
    const start = new Date(year, 0, 1)
    const week = Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7)
    return `${year}-W${String(week).padStart(2, '0')}`
  }

  const fetchProgress = async () => {
    if (!internId.trim()) { toast.error('Enter an intern ID'); return }
    setLoadingNotes(true)
    setSearched(true)
    try {
      const { data } = await api.get(`/diary/progress/${internId.trim()}`)
      setHistory(data)
    } catch {
      toast.error('Failed to load progress')
      setNotes([])
    } finally {
      setLoadingNotes(false)
    }
  }

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (!internId.trim()) { toast.error('Enter an intern ID'); return }
    setSubmitting(true)
    try {
      const { data } = await api.post('/diary/progress', { intern: internId.trim(), ...form })
      setHistory((prev) => [data, ...prev])
      setForm({ week: getCurrentWeek(), progressNotes: '', rating: 3 })
      toast.success('Progress note saved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally {
      setSubmitting(false)
    }
  }

  const ratingLabel = ['', 'Poor', 'Below Average', 'Average', 'Good', 'Excellent']

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Weekly Progress</h2>
        <p className="text-gray-500 text-sm mt-1">Track intern progress week by week</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add note form */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Add Progress Note</h3>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Intern ID</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={internId}
                  onChange={(e) => setInternId(e.target.value)}
                  className="input"
                  placeholder="Paste intern's user ID"
                />
                <button type="button" onClick={fetchProgress} className="btn-secondary flex-shrink-0 text-xs">Load</button>
              </div>
              <p className="text-xs text-gray-400 mt-1">Enter the intern's user ID to load their progress history</p>
            </div>
            <div>
              <label className="label">Week</label>
              <input type="week" name="week" value={form.week} onChange={handle} className="input" />
            </div>
            <div>
              <label className="label">Performance Rating: <span className="text-indigo-600 font-semibold">{form.rating}/5 – {ratingLabel[form.rating]}</span></label>
              <input
                type="range"
                name="rating"
                min="1"
                max="5"
                value={form.rating}
                onChange={handle}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Poor</span><span>Average</span><span>Excellent</span>
              </div>
            </div>
            <div>
              <label className="label">Progress Notes</label>
              <textarea
                name="progressNotes"
                value={form.progressNotes}
                onChange={handle}
                required
                rows={4}
                className="input resize-none"
                placeholder="Describe the intern's progress, achievements, and areas to improve this week…"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
              {submitting ? 'Saving…' : 'Save Progress Note'}
            </button>
          </form>
        </div>

        {/* Notes history */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-4">Progress History</h3>
          {loadingNotes ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100" />)}
            </div>
          ) : !searched ? (
            <div className="card text-center py-12 text-gray-400">Enter an intern ID and click Load</div>
          ) : history.length === 0 ? (
            <div className="card text-center py-12 text-gray-400">No progress notes for this intern</div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {history.map((note, i) => (
                <div key={note._id || i} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="text-xs text-gray-400">{note.week}</p>
                    </div>
                    <div className="flex gap-0.5 flex-shrink-0">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <span key={s} className={`text-sm ${s <= note.rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{note.progressNotes}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
