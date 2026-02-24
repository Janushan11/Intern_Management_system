import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function NewJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    description: '',
    duration: '',
    deadline: '',
    location: '',
    skillInput: '',
    skills: [],
  })
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const addSkill = () => {
    const s = form.skillInput.trim()
    if (s && !form.skills.includes(s)) {
      setForm({ ...form, skills: [...form.skills, s], skillInput: '' })
    }
  }

  const removeSkill = (s) => setForm({ ...form, skills: form.skills.filter((x) => x !== s) })

  const handleSkillKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill() }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description) { toast.error('Title and description are required'); return }
    setLoading(true)
    try {
      await api.post('/jobs', {
        title: form.title,
        description: form.description,
        duration: form.duration,
        deadline: form.deadline || new Date(Date.now() + 30 * 86400000).toISOString(),
        location: form.location,
        requiredSkills: form.skills,
      })
      toast.success('Job posted successfully!')
      navigate('/company/jobs')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Post New Internship</h2>
        <p className="text-gray-500 text-sm mt-1">Fill in the details for the new position</p>
      </div>

      <div className="card">
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="label">Job Title *</label>
            <input name="title" value={form.title} onChange={handle} required className="input" placeholder="e.g. Frontend Developer Intern" />
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea name="description" value={form.description} onChange={handle} required rows={4} className="input resize-none" placeholder="Describe the role, responsibilities, and what the intern will learn…" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Duration</label>
              <input name="duration" value={form.duration} onChange={handle} className="input" placeholder="e.g. 3 months" />
            </div>
            <div>
              <label className="label">Location</label>
              <input name="location" value={form.location} onChange={handle} className="input" placeholder="e.g. Remote / Colombo" />
            </div>
          </div>

          <div>
            <label className="label">Application Deadline</label>
            <input type="date" name="deadline" value={form.deadline} onChange={handle} className="input" />
          </div>

          <div>
            <label className="label">Required Skills</label>
            <div className="flex gap-2">
              <input
                value={form.skillInput}
                onChange={(e) => setForm({ ...form, skillInput: e.target.value })}
                onKeyDown={handleSkillKey}
                className="input"
                placeholder="Type a skill and press Enter"
              />
              <button type="button" onClick={addSkill} className="btn-secondary flex-shrink-0">Add</button>
            </div>
            {form.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.skills.map((s) => (
                  <span key={s} className="badge-blue flex items-center gap-1">
                    {s}
                    <button type="button" onClick={() => removeSkill(s)} className="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate('/company/jobs')} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Posting…' : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
