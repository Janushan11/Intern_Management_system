import React, { useEffect, useState } from 'react'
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
  const [form, setForm] = useState({ rating: 0, company: '', workEnvironment: '', learningExperience: '' })
  const [companies, setCompanies] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    api.get('/jobs').then(({ data }) => {
      const seen = new Set()
      const unique = []
      const list = data.jobs || data
      for (const job of list) {
        const id = job.company?._id
        if (id && !seen.has(id)) {
          seen.add(id)
          unique.push({ _id: id, name: job.company.companyName || job.company.name })
        }
      }
      setCompanies(unique)
    }).catch(() => {})
  }, [])

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (form.rating === 0) { toast.error('Please select a rating'); return }
    if (!form.company) { toast.error('Please select a company'); return }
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
        <button onClick={() => { setSubmitted(false); setForm({ rating: 0, company: '', workEnvironment: '', learningExperience: '' }) }} className="btn-secondary">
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
            <label className="label">Company</label>
            <select name="company" value={form.company} onChange={handle} required className="input">
              <option value="">Select the company</option>
              {companies.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Work Environment</label>
            <textarea
              name="workEnvironment"
              value={form.workEnvironment}
              onChange={handle}
              rows={3}
              className="input resize-none"
              placeholder="Comment on the work environment, culture, and team…"
            />
          </div>

          <div>
            <label className="label">Learning Experience</label>
            <textarea
              name="learningExperience"
              value={form.learningExperience}
              onChange={handle}
              rows={3}
              className="input resize-none"
              placeholder="Describe the learning opportunities and growth during your internship…"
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
