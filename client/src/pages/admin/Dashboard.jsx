import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import {
  UsersIcon,
  BriefcaseIcon,
  BookOpenIcon,
  ChatBubbleLeftIcon,
} from '@heroicons/react/24/outline'

const StatCard = ({ label, value, Icon, color }) => (
  <div className="card flex items-center gap-5">
    <div className={`w-14 h-14 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
      <Icon className="w-7 h-7 text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value ?? '—'}</p>
    </div>
  </div>
)

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Admin Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">System overview and key metrics</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-24 animate-pulse bg-gray-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard label="Total Users" value={stats?.totalUsers} Icon={UsersIcon} color="bg-indigo-500" />
          <StatCard label="Active Jobs" value={stats?.activeJobs} Icon={BriefcaseIcon} color="bg-blue-500" />
          <StatCard label="Pending Diary Entries" value={stats?.pendingDiary} Icon={BookOpenIcon} color="bg-amber-500" />
          <StatCard label="Feedback Received" value={stats?.feedbackCount} Icon={ChatBubbleLeftIcon} color="bg-green-500" />
        </div>
      )}

      <div className="mt-8 card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <a href="/admin/users" className="btn-primary">Manage Users</a>
          <a href="/admin/reports" className="btn-secondary">View Reports</a>
        </div>
      </div>
    </div>
  )
}
