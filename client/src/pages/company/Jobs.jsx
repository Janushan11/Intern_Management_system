import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { UsersIcon, XCircleIcon, BriefcaseIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../../context/AuthContext'

const statusColor = {
  open: 'badge-green',
  closed: 'badge-red',
  draft: 'badge-gray',
}

export default function CompanyJobs() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchJobs() }, [])

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs')
      // Filter jobs belonging to this company
      const all = data.jobs || data
      const mine = all.filter((j) => {
        const cId = j.company?._id || j.company
        return cId && cId.toString() === user?._id?.toString()
      })
      setJobs(mine)
    } catch {
      toast.error('Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }

  const closeJob = async (id) => {
    if (!window.confirm('Close this job posting?')) return
    try {
      await api.put(`/jobs/${id}`, { status: 'closed' })
      setJobs((prev) => prev.map((j) => j._id === id ? { ...j, status: 'closed' } : j))
      toast.success('Job closed')
    } catch {
      toast.error('Action failed')
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Job Posts</h2>
          <p className="text-gray-500 text-sm mt-1">{jobs.length} postings</p>
        </div>
        <Link to="/company/jobs/new" className="btn-primary">+ Post New Job</Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card h-24 animate-pulse bg-gray-100" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <BriefcaseIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No job posts yet. <Link to="/company/jobs/new" className="text-indigo-600">Create one</Link></p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job._id} className="card hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                    <span className={statusColor[job.status] || 'badge-gray'}>{job.status}</span>
                  </div>
                  <p className="text-gray-500 text-sm mt-1 line-clamp-2">{job.description}</p>
                  <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
                    {job.deadline && <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>}
                    {job.duration && <span>Duration: {job.duration}</span>}
                    <span>{job.applicants?.length || 0} applicant(s)</span>
                  </div>
                  {(job.requiredSkills || job.skills)?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(job.requiredSkills || job.skills || []).map((s) => (
                        <span key={s} className="badge-blue text-xs">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    to={`/company/jobs/${job._id}/applicants`}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <UsersIcon className="w-4 h-4 mr-1" />
                    Applicants
                  </Link>
                  {job.status === 'open' && (
                    <button
                      onClick={() => closeJob(job._id)}
                      className="btn-danger py-1.5 text-xs"
                    >
                      <XCircleIcon className="w-4 h-4 mr-1" />
                      Close
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
