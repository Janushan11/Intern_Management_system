import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const statusBadge = { approved: 'badge-green', rejected: 'badge-red', pending: 'badge-yellow' }

export default function Diary() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], tasksCompleted: '', hoursWorked: '', notes: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { fetchEntries() }, [])

  const fetchEntries = async () => {
    try {
      const { data } = await api.get('/diary/me')
      setEntries(data)
    } catch {
      toast.error('Failed to load diary entries')
    } finally {
      setLoading(false)
    }
  }

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submitEntry = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data } = await api.post('/diary', form)
      setEntries((prev) => [data, ...prev])
      setForm({ date: new Date().toISOString().split('T')[0], tasksCompleted: '', hoursWorked: '', notes: '' })
      setShowForm(false)
      toast.success('Diary entry submitted!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  // Group entries by month for calendar-style view
  const grouped = entries.reduce((acc, e) => {
    const key = new Date(e.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    if (!acc[key]) acc[key] = []
    acc[key].push(e)
    return acc
  }, {})

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Internship Diary</h2>
          <p className="text-gray-500 text-sm mt-1">{entries.length} entries logged</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ New Entry'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6 border-indigo-200">
          <h3 className="font-semibold text-gray-900 mb-4">New Diary Entry</h3>
          <form onSubmit={submitEntry} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Date</label>
                <input type="date" name="date" value={form.date} onChange={handle} required className="input" />
              </div>
              <div>
                <label className="label">Hours Worked</label>
                <input type="number" name="hoursWorked" value={form.hoursWorked} onChange={handle} required min="0" max="24" className="input" placeholder="e.g. 8" />
              </div>
            </div>
            <div>
              <label className="label">Tasks Completed</label>
              <input type="text" name="tasksCompleted" value={form.tasksCompleted} onChange={handle} required className="input" placeholder="What did you work on today?" />
            </div>
            <div>
              <label className="label">Notes / Observations</label>
              <textarea name="notes" value={form.notes} onChange={handle} rows={4} className="input resize-none" placeholder="Describe your learning, activities, and observations…" />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Submitting…' : 'Submit Entry'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100" />)}
        </div>
      ) : entries.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p>No diary entries yet. Start logging your internship journey!</p>
        </div>
      ) : (
        Object.entries(grouped).map(([month, items]) => (
          <div key={month} className="mb-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">{month}</h3>
            <div className="space-y-3">
              {items.map((entry) => (
                <div key={entry._id} className="card hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-indigo-50 flex flex-col items-center justify-center text-indigo-600 flex-shrink-0">
                        <span className="text-lg font-bold leading-none">{new Date(entry.date).getDate()}</span>
                        <span className="text-xs">{new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{entry.tasksCompleted}</h4>
                        <p className="text-gray-500 text-sm mt-0.5 line-clamp-2">{entry.notes}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={statusBadge[entry.status] || 'badge-gray'}>{entry.status || 'pending'}</span>
                    </div>
                  </div>
                  {entry.supervisorComment && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-500">
                        <span className="font-medium">Supervisor:</span> {entry.supervisorComment}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
