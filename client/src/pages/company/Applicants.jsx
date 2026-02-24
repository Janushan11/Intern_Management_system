import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const statusColor = {
  pending: 'badge-yellow',
  accepted: 'badge-green',
  rejected: 'badge-red',
}

export default function Applicants() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get(`/jobs/${id}`).catch(() => ({ data: null })),
      api.get(`/jobs/${id}/applicants`),
    ]).then(([j, a]) => {
      setJob(j.data)
      setApplicants(a.data)
    }).catch(() => toast.error('Failed to load applicants'))
      .finally(() => setLoading(false))
  }, [id])

  const updateStatus = async (jobId, studentId, status) => {
    try {
      await api.put(`/jobs/${jobId}/applicants/${studentId}`, { status })
      setApplicants((prev) => prev.map((a) => {
        const sid = a.student?._id || a.student
        return sid?.toString() === studentId ? { ...a, status } : a
      }))
      toast.success(`Applicant ${status}`)
    } catch {
      toast.error('Action failed')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {job ? `Applicants – ${job.title}` : 'Applicants'}
        </h2>
        <p className="text-gray-500 text-sm mt-1">{applicants.length} application(s)</p>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Applicant</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Email</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Applied</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i}>{[...Array(5)].map((_, j) => (
                    <td key={j} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : applicants.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No applicants yet</td></tr>
              ) : (
                applicants.map((app) => (
                  <tr key={app._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{app.student?.name || '—'}</td>
                    <td className="px-6 py-4 text-gray-600">{app.student?.email || '—'}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={statusColor[app.status] || 'badge-gray'}>{app.status || 'pending'}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {app.status !== 'accepted' && (
                          <button onClick={() => updateStatus(id, (app.student?._id || app.student)?.toString(), 'accepted')} className="btn-success py-1.5 text-xs">Accept</button>
                        )}
                        {app.status !== 'rejected' && (
                          <button onClick={() => updateStatus(id, (app.student?._id || app.student)?.toString(), 'rejected')} className="btn-danger py-1.5 text-xs">Reject</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
