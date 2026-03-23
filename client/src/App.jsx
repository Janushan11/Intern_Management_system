import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import Layout from './components/common/Layout'
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/AdminDashboard'
import UserManagement from './pages/UserManagement'
import InternshipPosts from './pages/InternshipPosts'
import Applications from './pages/Applications'
import Reports from './pages/Reports'
import Complaints from './pages/Complaints'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import Blogs from './pages/Blogs'
import CVBuilder from './pages/CVBuilder'
import { EngagementProvider } from './components/common/GlobalEngagement'
<<<<<<< Updated upstream

function App() {
    return (
        <EngagementProvider>
            <Router>
                <Routes>
                    {/* Admin Interface */}
                    <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
                    <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
                    <Route path="/admin/internships" element={<AdminLayout><InternshipPosts /></AdminLayout>} />
                    <Route path="/admin/applications" element={<AdminLayout><Applications /></AdminLayout>} />
                    <Route path="/admin/reports" element={<AdminLayout><Reports /></AdminLayout>} />
                    <Route path="/admin/blogs" element={<AdminLayout><Blogs /></AdminLayout>} />
                    <Route path="/admin/complaints" element={<AdminLayout><Complaints /></AdminLayout>} />
                    <Route path="/admin/notifications" element={<AdminLayout><Notifications /></AdminLayout>} />
                    <Route path="/admin/settings" element={<AdminLayout><Settings /></AdminLayout>} />

                    {/* Standard pages with user Layout */}
                    <Route path="*" element={
                        <Layout>
                            <Routes>
=======
import ProtectedRoute from './components/common/ProtectedRoute'
import { useAuth } from './context/AuthContext'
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
                        {/* Public Auth Routes (No Header/Footer) */}
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />

                        {/* Admin Interface (Protected) */}
                        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                        <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
                            <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
                            <Route path="/admin/internships" element={<AdminLayout><InternshipPosts /></AdminLayout>} />
                            <Route path="/admin/reports" element={<AdminLayout><Reports /></AdminLayout>} />
                            <Route path="/admin/blogs" element={<AdminLayout><Blogs /></AdminLayout>} />
                            <Route path="/admin/settings" element={<AdminLayout><Settings /></AdminLayout>} />
                        </Route>

                        {/* App Pages with Layout */}
                        <Route element={<LayoutWrapper />}>
                            {/* Public App Pages */}
                            <Route path="/" element={<RoleAwareHome />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/internships" element={<InternshipsPage />} />
                            <Route path="/internships/:id" element={<InternshipDetailPage />} />
                            <Route path="/blogs" element={<BlogListPage />} />
                            <Route path="/blogs/:id" element={<BlogDetailPage />} />

                            {/* Protected Intern Pages */}
                            <Route element={<ProtectedRoute allowedRoles={['intern']} />}>
                                <Route path="/skill-assessment" element={<SkillAssessmentPage />} />
                                <Route path="/feedback" element={<FeedbackPage />} />
                                <Route path="/blogs/new" element={<BlogCreatePage />} />
                                <Route path="/blogs/:id/edit" element={<BlogCreatePage />} />
>>>>>>> Stashed changes
                                <Route path="/cv-builder" element={<CVBuilder />} />
                                <Route path="/" element={
                                    <div className="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
                                        <p className="text-gray-400">Dashboard Content Area</p>
                                    </div>
                                } />
                            </Routes>
                        </Layout>
                    } />
                </Routes>
            </Router>
        </EngagementProvider>
    )
}

<<<<<<< Updated upstream
=======
const LayoutWrapper = () => (
    <Layout>
        <Outlet />
    </Layout>
)

const RoleAwareHome = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return null;
    }

    if (user?.role === 'admin') {
        return <Navigate to="/admin" replace />;
    }

    return <HomeDashboard />;
}

>>>>>>> Stashed changes
export default App
