import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const statusBadge = {
  pending: 'badge-yellow',
  approved: 'badge-green',
  rejected: 'badge-red',
}

export default function DiaryApproval() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [filter, setFilter] = useState('pending')

  useEffect(() => { fetchEntries() }, [])

  const fetchEntries = async () => {
    try {
      const { data } = await api.get('/diary/supervisor')
      setEntries(data)
    } catch {
      toast.error('Failed to load diary entries')
    } finally {
      setLoading(false)
    }
  }

  const review = async (id, status) => {
    setSubmitting(true)
    try {
      await api.put(`/diary/${id}/approve`, { status, supervisorComment: comment })
      setEntries((prev) => prev.map((e) => e._id === id ? { ...e, status, supervisorComment: comment } : e))
      setSelected(null)
      setComment('')
      toast.success(`Entry ${status}!`)
    } catch {
      toast.error('Action failed')
    } finally {
      setSubmitting(false)
    }
  }

  const filtered = entries.filter((e) => filter === 'all' || e.status === filter || (!e.status && filter === 'pending'))

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Diary Approval</h2>
          <p className="text-gray-500 text-sm mt-1">Review intern diary entries</p>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {['pending', 'approved', 'rejected', 'all'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                filter === f ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Entry list */}
        <div className="space-y-3">
          {loading ? (
            [...Array(4)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100" />)
          ) : filtered.length === 0 ? (
            <div className="card text-center py-12 text-gray-400">No entries found</div>
          ) : (
            filtered.map((entry) => (
              <div
                key={entry._id}
                onClick={() => { setSelected(entry); setComment('') }}
                className={`card cursor-pointer hover:shadow-md transition-shadow ${selected?._id === entry._id ? 'ring-2 ring-indigo-500' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{entry.tasksCompleted}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                      <span className="font-medium text-gray-700">{entry.intern?.name || '—'}</span>
                      <span>·</span>
                      <span>{entry.date ? new Date(entry.date).toLocaleDateString() : '—'}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1.5 line-clamp-2">{entry.notes}</p>
                  </div>
                  <span className={`${statusBadge[entry.status] || 'badge-yellow'} flex-shrink-0`}>
                    {entry.status || 'pending'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Review panel */}
        <div>
          {selected ? (
            <div className="card sticky top-4">
              <h3 className="font-semibold text-gray-900 text-lg mb-1">{selected.tasksCompleted}</h3>
              <div className="flex gap-3 text-sm text-gray-500 mb-4">
                <span>{selected.intern?.name}</span>
                <span>·</span>
                <span>{selected.date ? new Date(selected.date).toLocaleDateString() : '—'}</span>
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-5 p-4 bg-gray-50 rounded-lg">{selected.notes}</p>
              <div className="mb-4">
                <label className="label">Comment / Feedback</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="input resize-none"
                  placeholder="Provide feedback for the student…"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => review(selected._id, 'approved')}
                  disabled={submitting || selected.status === 'approved'}
                  className="btn-success flex-1 justify-center"
                >
                  ✓ Approve
                </button>
                <button
                  onClick={() => review(selected._id, 'rejected')}
                  disabled={submitting || selected.status === 'rejected'}
                  className="btn-danger flex-1 justify-center"
                >
                  ✕ Reject
                </button>
              </div>
            </div>
          ) : (
            <div className="card flex items-center justify-center py-16 text-gray-400">
              <div className="text-center">
                <div className="text-4xl mb-3">📋</div>
                <p>Select an entry to review</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
