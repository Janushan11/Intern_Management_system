import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline'

const TABS = ['Applications', 'Diary', 'Feedback']

function exportCSV(data, filename) {
  if (!data.length) { toast.error('No data to export'); return }
  const keys = Object.keys(data[0])
  const rows = [keys.join(','), ...data.map((r) => keys.map((k) => `"${r[k] ?? ''}"`).join(','))]
  const blob = new Blob([rows.join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export default function AdminReports() {
  const [tab, setTab] = useState(0)
  const [reports, setReports] = useState({ applications: [], diary: [], feedback: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/admin/reports/applications').catch(() => ({ data: [] })),
      api.get('/admin/reports/diary').catch(() => ({ data: [] })),
      api.get('/admin/reports/feedback').catch(() => ({ data: [] })),
    ]).then(([a, d, f]) => {
      setReports({ applications: a.data, diary: d.data, feedback: f.data })
    }).finally(() => setLoading(false))
  }, [])

  const datasets = [reports.applications, reports.diary, reports.feedback]
  const filenames = ['applications-report.csv', 'diary-report.csv', 'feedback-report.csv']

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reports</h2>
          <p className="text-gray-500 text-sm mt-1">System analytics and exports</p>
        </div>
        <button
          onClick={() => exportCSV(datasets[tab], filenames[tab])}
          className="btn-secondary"
        >
          <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
          Export CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit">
        {TABS.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              tab === i ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card animate-pulse h-48" />
      ) : (
        <>
          {tab === 0 && <ReportTable data={reports.applications} cols={['studentName', 'jobTitle', 'company', 'status', 'appliedAt']} />}
          {tab === 1 && <ReportTable data={reports.diary} cols={['studentName', 'date', 'title', 'status', 'supervisorComment']} />}
          {tab === 2 && <FeedbackSummary data={reports.feedback} />}
        </>
      )}
    </div>
  )
}

function ReportTable({ data, cols }) {
  if (!data.length) return (
    <div className="card text-center py-12 text-gray-400">No data available</div>
  )
  return (
    <div className="card p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {cols.map((c) => (
                <th key={c} className="text-left px-6 py-3 font-semibold text-gray-600 capitalize">
                  {c.replace(/([A-Z])/g, ' $1')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((row, i) => (
              <tr key={i} className="hover:bg-gray-50">
                {cols.map((c) => (
                  <td key={c} className="px-6 py-3 text-gray-700">
                    {row[c] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function FeedbackSummary({ data }) {
  if (!data.length) return (
    <div className="card text-center py-12 text-gray-400">No feedback yet</div>
  )
  const avg = (data.reduce((s, f) => s + (f.rating || 0), 0) / data.length).toFixed(1)
  const dist = [5, 4, 3, 2, 1].map((r) => ({
    r,
    count: data.filter((f) => f.rating === r).length,
  }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Rating Distribution</h3>
        <div className="flex items-end gap-2 mb-4">
          <span className="text-5xl font-bold text-indigo-600">{avg}</span>
          <span className="text-gray-400 text-lg pb-1">/ 5</span>
        </div>
        <div className="space-y-2">
          {dist.map(({ r, count }) => (
            <div key={r} className="flex items-center gap-3">
              <span className="text-sm w-4 text-gray-600">{r}★</span>
              <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                <div
                  className="bg-indigo-500 h-2.5 rounded-full"
                  style={{ width: `${data.length ? (count / data.length) * 100 : 0}%` }}
                />
              </div>
              <span className="text-sm text-gray-500 w-6">{count}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Feedback</h3>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {data.slice(0, 10).map((f, i) => (
            <div key={i} className="border-b border-gray-100 pb-3 last:border-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-800">{f.studentName || 'Anonymous'}</span>
                <span className="text-yellow-500 text-sm">{'★'.repeat(f.rating || 0)}</span>
              </div>
              <p className="text-sm text-gray-500">{f.comment || '—'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
