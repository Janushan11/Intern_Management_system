import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  HomeIcon,
  UsersIcon,
  DocumentTextIcon,
  BriefcaseIcon,
  PlusCircleIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  BookOpenIcon,
  ChatBubbleLeftIcon,
  NewspaperIcon,
  IdentificationIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline'

const navByRole = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', Icon: HomeIcon },
    { to: '/admin/users', label: 'Users', Icon: UsersIcon },
    { to: '/admin/reports', label: 'Reports', Icon: ChartBarIcon },
  ],
  company: [
    { to: '/company/jobs', label: 'My Jobs', Icon: BriefcaseIcon },
    { to: '/company/jobs/new', label: 'Post New Job', Icon: PlusCircleIcon },
  ],
  student: [
    { to: '/student/jobs', label: 'Browse Jobs', Icon: MagnifyingGlassIcon },
    { to: '/student/quiz', label: 'Quizzes', Icon: AcademicCapIcon },
    { to: '/student/diary', label: 'Diary', Icon: BookOpenIcon },
    { to: '/student/feedback', label: 'Feedback', Icon: ChatBubbleLeftIcon },
    { to: '/student/blog', label: 'Blog', Icon: NewspaperIcon },
    { to: '/student/cv', label: 'CV Builder', Icon: IdentificationIcon },
  ],
  supervisor: [
    { to: '/supervisor/diary', label: 'Diary Approval', Icon: ClipboardDocumentListIcon },
    { to: '/supervisor/progress', label: 'Weekly Progress', Icon: ChartBarIcon },
  ],
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const links = navByRole[user?.role] || []

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const roleLabel = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : ''

  const roleColors = {
    admin: 'bg-purple-600',
    company: 'bg-blue-600',
    student: 'bg-indigo-600',
    supervisor: 'bg-teal-600',
  }
  const sidebarBg = roleColors[user?.role] || 'bg-indigo-600'

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-30 w-64 ${sidebarBg} flex flex-col transform transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:flex`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div>
            <h1 className="text-white text-xl font-bold tracking-tight">Skill Nest</h1>
            <p className="text-white/60 text-xs mt-0.5">Internship Management</p>
          </div>
          <button
            className="lg:hidden text-white/70 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* User badge */}
        <div className="px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-semibold text-sm">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <span className="text-white/60 text-xs capitalize">{roleLabel}</span>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
          {links.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="no-print bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 flex-shrink-0">
          <button
            className="lg:hidden text-gray-500 hover:text-gray-700"
            onClick={() => setSidebarOpen(true)}
          >
            <Bars3Icon className="w-6 h-6" />
          </button>
          <div className="flex-1" />
          <span className="hidden sm:inline text-sm text-gray-500">
            Welcome back, <span className="font-medium text-gray-900">{user?.name}</span>
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
