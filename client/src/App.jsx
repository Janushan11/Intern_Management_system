import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import Layout from './components/common/Layout'
import AdminLayout from './components/admin/AdminLayout'
import FeatureGuard from './components/admin/FeatureGuard'
import RoleDashboardLayout from './components/dashboard/RoleDashboardLayout'
import ProtectedRoute from './components/common/ProtectedRoute'
import { EngagementProvider } from './components/common/GlobalEngagement'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AdminPreferencesProvider } from './context/AdminPreferencesContext'
import { ThemeProvider } from './context/ThemeContext'
import { LanguageProvider } from './context/LanguageContext'
import { FeatureFlagProvider } from './context/FeatureFlagContext'
import AdminDashboard from './pages/AdminDashboard'
import AdminFeaturePlaceholder from './pages/AdminFeaturePlaceholder'
import AboutPage from './pages/AboutPage'
import BlogCreatePage from './pages/BlogCreatePage'
import BlogDetailPage from './pages/BlogDetailPage'
import BlogListPage from './pages/BlogListPage'
import Blogs from './pages/Blogs'
import AdminLogs from './pages/AdminLogs'
import ConnectSupervisor from './pages/ConnectSupervisor'
import ContactPage from './pages/ContactPage'
import CVBuilder from './pages/CVBuilder'
import FeedbackPage from './pages/FeedbackPage'
import FeatureFlags from './pages/FeatureFlags'
import HomePage from './pages/HomePage'
import HRDashboard from './pages/HRDashboard'
import HRSettings from './pages/HRSettings'
import AdminInternships from './pages/AdminInternships'
import InternDashboard from './pages/InternDashboard'
import InternDiaryPage from './pages/InternDiaryPage'
import InternshipDetailPage from './pages/InternshipDetailPage'
import InternshipPosts from './pages/InternshipPosts'
import Login from './pages/Login'
import ProfilePage from './pages/ProfilePage'
import Register from './pages/Register'
import RoleManagement from './pages/RoleManagement'
import Settings from './pages/Settings'
import SkillAssessmentPage from './pages/SkillAssessmentPage'
import SupervisorDashboard from './pages/SupervisorDashboard'
import UserManagement from './pages/UserManagement'
import SupervisorConnections from './pages/SupervisorConnections'
import DiaryFeed from './pages/DiaryFeed'
import SupervisorReportsPage from './pages/SupervisorReportsPage'
import SupervisorProfilePage from './pages/SupervisorProfilePage'
import DiaryLockPage from './pages/DiaryLockPage'
import SubmissionReportPage from './pages/SubmissionReportPage'
import ApplyLeave from './pages/ApplyLeave'
import LeaveRequests from './pages/LeaveRequests'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import { getRoleLandingRoute } from './utils/authRoles'
import 'react-toastify/dist/ReactToastify.css'
import './styles/toast.css'

function App() {
    return (
        <AuthProvider>
            <AdminPreferencesProvider>
                <ThemeProvider>
                    <LanguageProvider>
                        <FeatureFlagProvider>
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
                        <Route element={<ProtectedRoute guestOnly />}>
                            <Route path="/register" element={<Register />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/forgot-password" element={<ForgotPassword />} />
                            <Route path="/reset-password" element={<ResetPassword />} />
                        </Route>

                        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                            <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
                            <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
                            <Route path="/admin/internships" element={<AdminLayout><FeatureGuard flagKey="internship_posting"><AdminInternships /></FeatureGuard></AdminLayout>} />
                            <Route path="/admin/blogs" element={<AdminLayout><FeatureGuard flagKey="blog_system"><Blogs /></FeatureGuard></AdminLayout>} />
                            <Route path="/admin/logs" element={<AdminLayout><AdminLogs /></AdminLayout>} />
                            <Route path="/admin/roles" element={<AdminLayout><RoleManagement /></AdminLayout>} />
                            <Route path="/admin/features" element={<AdminLayout><FeatureFlags /></AdminLayout>} />
                            <Route path="/admin/settings" element={<AdminLayout><Settings /></AdminLayout>} />
                            <Route path="/admin/applications" element={<Navigate to="/admin" replace />} />
                            <Route path="/admin/reports" element={<AdminLayout><FeatureGuard flagKey="reports_module"><AdminFeaturePlaceholder /></FeatureGuard></AdminLayout>} />
                            <Route path="/admin/complaints" element={<AdminLayout><FeatureGuard flagKey="complaints_module"><AdminFeaturePlaceholder /></FeatureGuard></AdminLayout>} />
                            <Route path="/admin/notifications" element={<AdminLayout><FeatureGuard flagKey="notifications_module"><AdminFeaturePlaceholder /></FeatureGuard></AdminLayout>} />
                        </Route>

                        <Route element={<ProtectedRoute allowedRoles={['supervisor']} />}>
                            <Route
                                path="/supervisor/*"
                                element={
                                    <RoleDashboardLayout
                                        title="Supervisor Dashboard"
                                        badge="Supervisor Console"
                                        navItems={[
                                            { to: '/supervisor', label: 'Dashboard', icon: 'dashboard', pageTitle: 'Supervisor Dashboard' },
                                            { to: '/supervisor/connections', label: 'Connections', icon: 'group', pageTitle: 'Intern Connections' },
                                            { to: '/supervisor/diary-feed', label: 'Diary Feed', icon: 'auto_stories', pageTitle: 'Diary Feed' },
                                            { to: '/supervisor/leave-requests', label: 'Leave Requests', icon: 'event_busy', pageTitle: 'Leave Requests' },
                                            { to: '/supervisor/reports', label: 'Reports', icon: 'assessment', pageTitle: 'Reports' },
                                            { to: '/supervisor/profile', label: 'Profile', icon: 'person', pageTitle: 'Profile' },
                                        ]}
                                        quickActions={[]}
                                    >
                                        <Routes>
                                            <Route index element={<SupervisorDashboard />} />
                                            <Route path="connections" element={<SupervisorConnections />} />
                                            <Route path="diary-feed" element={<DiaryFeed />} />
                                            <Route path="leave-requests" element={<LeaveRequests />} />
                                            <Route path="reports" element={<SupervisorReportsPage />} />
                                            <Route path="profile" element={<SupervisorProfilePage />} />
                                        </Routes>
                                    </RoleDashboardLayout>
                                }
                            />
                        </Route>

                        <Route element={<ProtectedRoute allowedRoles={['hr']} />}>
                            <Route
                                path="/hr"
                                element={
                                    <RoleDashboardLayout
                                        title="HR Dashboard"
                                        badge="Job Giver Workspace"
                                        navItems={[
                                            { to: '/hr', label: 'Hiring Hub', icon: 'dashboard', pageTitle: 'HR Dashboard' },
                                        ]}
                                        quickActions={[]}
                                    >
                                        <HRDashboard />
                                    </RoleDashboardLayout>
                                }
                            />
                            <Route
                                path="/hr/settings"
                                element={
                                    <RoleDashboardLayout
                                        title="HR Profile"
                                        badge="Job Giver Workspace"
                                        navItems={[
                                            { to: '/hr', label: 'Hiring Hub', icon: 'dashboard', pageTitle: 'HR Dashboard' },
                                        ]}
                                        quickActions={[]}
                                    >
                                        <HRSettings />
                                    </RoleDashboardLayout>
                                }
                            />
                        </Route>

                        <Route element={<LayoutWrapper />}>
                            <Route path="/" element={<RoleAwareHome />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/internships" element={<InternshipPosts />} />
                            <Route path="/internships/:id" element={<InternshipDetailPage />} />
                            <Route path="/blogs" element={<BlogListPage />} />
                            <Route path="/blogs/:id" element={<BlogDetailPage />} />
                            <Route path="/feedback" element={<FeedbackPage />} />

                            <Route element={<ProtectedRoute allowedRoles={['intern']} />}>
                                <Route path="/intern/dashboard" element={<InternDashboard />} />
                                <Route path="/skill-assessment" element={<SkillAssessmentPage />} />
                                <Route path="/blogs/new" element={<BlogCreatePage />} />
                                <Route path="/blogs/:id/edit" element={<BlogCreatePage />} />
                                <Route path="/cv-builder" element={<CVBuilder />} />
                                <Route path="/connect-supervisor" element={<ConnectSupervisor />} />
                                <Route path="/diary-lock" element={<DiaryLockPage />} />
                                <Route path="/daily-diary" element={<InternDiaryPage />} />
                                <Route path="/submission-report" element={<SubmissionReportPage />} />
                                <Route path="/intern/apply-leave" element={<ApplyLeave />} />
                                <Route path="/profile" element={<ProfilePage />} />
                            </Route>
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                                    </Routes>
                                </Router>
                            </EngagementProvider>
                        </FeatureFlagProvider>
                    </LanguageProvider>
                </ThemeProvider>
            </AdminPreferencesProvider>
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

    if (user?.role === 'admin' || user?.role === 'supervisor' || user?.role === 'hr') {
        return <Navigate to={getRoleLandingRoute(user.role)} replace />
    }

    return <HomePage />
}

export default App





