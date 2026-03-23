import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import Layout from './components/common/Layout'
import AdminLayout from './components/admin/AdminLayout'
import ProtectedRoute from './components/common/ProtectedRoute'
import { EngagementProvider } from './components/common/GlobalEngagement'
import { AuthProvider, useAuth } from './context/AuthContext'
import AdminDashboard from './pages/AdminDashboard'
import Applications from './pages/Applications'
import AdminQrApprove from './pages/AdminQrApprove'
import BlogCreatePage from './pages/BlogCreatePage'
import BlogDetailPage from './pages/BlogDetailPage'
import BlogListPage from './pages/BlogListPage'
import Blogs from './pages/Blogs'
import Complaints from './pages/Complaints'
import ConnectSupervisor from './pages/ConnectSupervisor'
import ContactPage from './pages/ContactPage'
import FeedbackPage from './pages/FeedbackPage'
import HomePage from './pages/HomePage'
import InternshipDetailPage from './pages/InternshipDetailPage'
import InternshipPosts from './pages/InternshipPosts'
import Login from './pages/Login'
import Notifications from './pages/Notifications'
import Register from './pages/Register'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import SkillAssessmentPage from './pages/SkillAssessmentPage'
import UserManagement from './pages/UserManagement'
import CVBuilder from './pages/CVBuilder'
import 'react-toastify/dist/ReactToastify.css'
import './styles/toast.css'

function App() {
    return (
        <AuthProvider>
            <EngagementProvider>
                <ToastContainer
                    newestOnTop
                    closeButton
                    icon={false}
                    toastClassName="app-toast-shell"
                    bodyClassName="app-toast-body"
                />
                <Router>
                    <Routes>
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/admin-qr-approve/:approveToken" element={<AdminQrApprove />} />

                        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                            <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
                            <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
                            <Route path="/admin/internships" element={<AdminLayout><InternshipPosts /></AdminLayout>} />
                            <Route path="/admin/applications" element={<AdminLayout><Applications /></AdminLayout>} />
                            <Route path="/admin/reports" element={<AdminLayout><Reports /></AdminLayout>} />
                            <Route path="/admin/blogs" element={<AdminLayout><Blogs /></AdminLayout>} />
                            <Route path="/admin/complaints" element={<AdminLayout><Complaints /></AdminLayout>} />
                            <Route path="/admin/notifications" element={<AdminLayout><Notifications /></AdminLayout>} />
                            <Route path="/admin/settings" element={<AdminLayout><Settings /></AdminLayout>} />
                        </Route>

                        <Route element={<LayoutWrapper />}>
                            <Route path="/" element={<RoleAwareHome />} />
                            <Route path="/about" element={<PlaceholderPage title="About" description="Project information will appear here." />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/internships" element={<InternshipPosts />} />
                            <Route path="/internships/:id" element={<InternshipDetailPage />} />
                            <Route path="/blogs" element={<BlogListPage />} />
                            <Route path="/blogs/:id" element={<BlogDetailPage />} />

                            <Route element={<ProtectedRoute allowedRoles={['intern']} />}>
                                <Route path="/skill-assessment" element={<SkillAssessmentPage />} />
                                <Route path="/feedback" element={<FeedbackPage />} />
                                <Route path="/blogs/new" element={<BlogCreatePage />} />
                                <Route path="/blogs/:id/edit" element={<BlogCreatePage />} />
                                <Route path="/cv-builder" element={<CVBuilder />} />
                                <Route path="/connect-supervisor" element={<ConnectSupervisor />} />
                                <Route path="/daily-diary" element={<PlaceholderPage title="Daily Diary" description="Diary features are not wired into this branch yet." />} />
                            </Route>
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Router>
            </EngagementProvider>
        </AuthProvider>
    )
}

const LayoutWrapper = () => (
    <Layout>
        <Outlet />
    </Layout>
)

const RoleAwareHome = () => {
    const { user, loading } = useAuth()

    if (loading) {
        return null
    }

    if (user?.role === 'admin') {
        return <Navigate to="/admin" replace />
    }

    return <HomePage />
}

const PlaceholderPage = ({ title, description }) => (
    <section className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-black text-slate-900">{title}</h1>
        <p className="mt-3 text-sm text-slate-600">{description}</p>
    </section>
)

export default App
