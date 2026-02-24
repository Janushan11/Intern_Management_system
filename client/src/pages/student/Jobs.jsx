import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'

export default function StudentJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [applying, setApplying] = useState(null)

  useEffect(() => { fetchJobs() }, [])

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs')
      // API returns { jobs, total }
      setJobs(data.jobs || data)
    } catch {
      toast.error('Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }

  const apply = async (jobId) => {
    setApplying(jobId)
    try {
      await api.post(`/jobs/${jobId}/apply`)
      setJobs((prev) => prev.map((j) => j._id === jobId ? { ...j, applied: true } : j))
      toast.success('Application submitted!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed')
    } finally {
      setApplying(null)
    }
  }

  const filtered = jobs.filter(
    (j) =>
      j.title?.toLowerCase().includes(search.toLowerCase()) ||
      j.company?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (j.requiredSkills || j.skills || []).some((s) => s.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Browse Internships</h2>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} open positions</p>
        </div>
        <div className="relative max-w-xs w-full">
          <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by title, company, skills…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="card h-48 animate-pulse bg-gray-100" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">No internships found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((job) => (
            <div key={job._id} className="card flex flex-col hover:shadow-md transition-shadow">
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900 text-lg leading-tight">{job.title}</h3>
                  <span className="badge-green flex-shrink-0">Open</span>
                </div>
                {job.company?.name && (
                  <p className="text-indigo-600 text-sm font-medium mb-1">{job.company.name}</p>
                )}
                <p className="text-gray-500 text-sm line-clamp-3 mb-3">{job.description}</p>
                <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
                  {job.duration && <span>⏱ {job.duration}</span>}
                  {job.location && <span>📍 {job.location}</span>}
                  {job.deadline && <span>📅 {new Date(job.deadline).toLocaleDateString()}</span>}
                </div>
                {(job.requiredSkills || job.skills)?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {(job.requiredSkills || job.skills).slice(0, 5).map((s) => (
                      <span key={s} className="badge-blue text-xs">{s}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => apply(job._id)}
                  disabled={applying === job._id || job.applied}
                  className={`w-full justify-center ${job.applied ? 'btn-secondary cursor-default' : 'btn-primary'}`}
                >
                  {job.applied ? '✓ Applied' : applying === job._id ? 'Applying…' : 'Apply Now'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
