import React, { useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className={`text-3xl transition-colors ${
            star <= (hover || value) ? 'text-yellow-400' : 'text-gray-200'
          }`}
        >
          ★
        </button>
      ))}
    </div>
  )
}

export default function Feedback() {
  const [form, setForm] = useState({ rating: 0, category: 'general', comment: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (form.rating === 0) { toast.error('Please select a rating'); return }
    setSubmitting(true)
    try {
      await api.post('/feedback', form)
      toast.success('Feedback submitted! Thank you.')
      setSubmitted(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) return (
    <div className="max-w-lg mx-auto">
      <div className="card text-center py-16">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
        <p className="text-gray-500 mb-6">Your feedback has been submitted successfully.</p>
        <button onClick={() => { setSubmitted(false); setForm({ rating: 0, category: 'general', comment: '' }) }} className="btn-secondary">
          Submit Another
        </button>
      </div>
    </div>
  )

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Submit Feedback</h2>
        <p className="text-gray-500 text-sm mt-1">Share your internship experience</p>
      </div>

      <div className="card">
        <form onSubmit={submit} className="space-y-6">
          <div>
            <label className="label">Overall Rating</label>
            <StarRating value={form.rating} onChange={(r) => setForm({ ...form, rating: r })} />
            {form.rating > 0 && (
              <p className="text-sm text-gray-500 mt-1">
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][form.rating]}
              </p>
            )}
          </div>

          <div>
            <label className="label">Category</label>
            <select name="category" value={form.category} onChange={handle} className="input">
              <option value="general">General Experience</option>
              <option value="mentor">Mentor/Supervisor</option>
              <option value="tasks">Tasks & Responsibilities</option>
              <option value="environment">Work Environment</option>
              <option value="learning">Learning Opportunities</option>
            </select>
          </div>

          <div>
            <label className="label">Comments</label>
            <textarea
              name="comment"
              value={form.comment}
              onChange={handle}
              rows={5}
              className="input resize-none"
              placeholder="Tell us about your experience, what went well, and areas for improvement…"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full justify-center py-2.5">
            {submitting ? 'Submitting…' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  )
}
