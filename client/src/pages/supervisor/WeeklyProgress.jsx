import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function WeeklyProgress() {
  const [interns, setInterns] = useState([])
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    internId: '',
    week: getCurrentWeek(),
    notes: '',
    rating: 3,
  })
  const [submitting, setSubmitting] = useState(false)

  function getCurrentWeek() {
    const now = new Date()
    const year = now.getFullYear()
    const start = new Date(year, 0, 1)
    const week = Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7)
    return `${year}-W${String(week).padStart(2, '0')}`
  }

  useEffect(() => {
    Promise.all([
      api.get('/supervisor/interns').catch(() => ({ data: [] })),
      api.get('/supervisor/progress').catch(() => ({ data: [] })),
    ]).then(([i, n]) => {
      setInterns(i.data)
      setNotes(n.data)
    }).finally(() => setLoading(false))
  }, [])

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (!form.internId) { toast.error('Please select an intern'); return }
    setSubmitting(true)
    try {
      const { data } = await api.post('/supervisor/progress', form)
      setNotes((prev) => [data, ...prev])
      setForm({ internId: '', week: getCurrentWeek(), notes: '', rating: 3 })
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
              <label className="label">Select Intern</label>
              {loading ? (
                <div className="input animate-pulse bg-gray-100 h-10" />
              ) : (
                <select name="internId" value={form.internId} onChange={handle} required className="input">
                  <option value="">— Select an intern —</option>
                  {interns.map((i) => (
                    <option key={i._id} value={i._id}>{i.name} ({i.email})</option>
                  ))}
                </select>
              )}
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
                name="notes"
                value={form.notes}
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
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100" />)}
            </div>
          ) : notes.length === 0 ? (
            <div className="card text-center py-12 text-gray-400">No progress notes yet</div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {notes.map((note) => (
                <div key={note._id} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900">{note.intern?.name || '—'}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">{note.week}</p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span key={s} className={`text-sm ${s <= note.rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{note.notes}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
