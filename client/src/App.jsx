import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/common/Layout'
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/AdminDashboard'
import UserManagement from './pages/UserManagement'
import Login from './pages/Login'
import Register from './pages/Register'
import InternshipPosts from './pages/InternshipPosts'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Blogs from './pages/Blogs'
import CVBuilder from './pages/CVBuilder'
import { AuthProvider } from './context/AuthContext'
import FeedbackPage from './pages/FeedbackPage'
import ProfilePage from './pages/ProfilePage'
import BlogListPage from './pages/BlogListPage'
import BlogDetailPage from './pages/BlogDetailPage'
import BlogCreatePage from './pages/BlogCreatePage'
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import InternshipsPage from './pages/InternshipsPage';
import InternshipDetailPage from './pages/InternshipDetailPage';
import SkillAssessmentPage from './pages/SkillAssessmentPage';
import SupervisorRegistration from './pages/SupervisorRegistration';
import SupervisorLogin from './pages/SupervisorLogin';
import SupervisorConn from './pages/SupervisorConn';
import DailyDiaryEntry from './pages/DailyDiaryEntry';
import DailyDiaryPage from './pages/DailyDiaryPage';
import DiaryFeed from './pages/DiaryFeed';
import HomeDashboard from './pages/HomeDashboard';
import ApplyLeave from './pages/ApplyLeave';
import LeaveRequests from './pages/LeaveRequests';
import InternSupConnection from './pages/InternSupConnection';
import { EngagementProvider } from './components/common/GlobalEngagement'
import ProtectedRoute from './components/common/ProtectedRoute'

function App() {
    return (
        <AuthProvider>
            <EngagementProvider>
                <Router>
                    <Routes>
                        {/* Public Auth Routes (No Header/Footer) */}
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/supervisor-registration" element={<SupervisorRegistration />} />
                        <Route path="/supervisor-login" element={<SupervisorLogin />} />

                        {/* Admin Interface (Protected) */}
                        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                        <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
                            <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
                            <Route path="/admin/internships" element={<AdminLayout><InternshipPosts /></AdminLayout>} />
                            <Route path="/admin/reports" element={<AdminLayout><Reports /></AdminLayout>} />
                            <Route path="/admin/blogs" element={<AdminLayout><Blogs /></AdminLayout>} />
                            <Route path="/admin/settings" element={<AdminLayout><Settings /></AdminLayout>} />
                        </Route>

                        {/* Supervisor Interface (Protected) */}
                        <Route element={<ProtectedRoute allowedRoles={['supervisor']} />}>
                            <Route path="/supervisor-connection-requests" element={<SupervisorConn />} />
                            <Route path="/supervisor/diary-feed" element={<DiaryFeed />} />
                            <Route path="/supervisor/leave-requests" element={<LeaveRequests />} />
                        </Route>

                        {/* App Pages with Layout */}
                        <Route element={<LayoutWrapper />}>
                            {/* Public App Pages */}
                            <Route path="/" element={<HomeDashboard />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/blogs" element={<BlogListPage />} />
                            <Route path="/blogs/:id" element={<BlogDetailPage />} />

                            {/* Protected Intern/Admin Pages */}
                            <Route element={<ProtectedRoute allowedRoles={['intern', 'admin']} />}>
                                <Route path="/internships" element={<InternshipsPage />} />
                                <Route path="/internships/:id" element={<InternshipDetailPage />} />
                                <Route path="/skill-assessment" element={<SkillAssessmentPage />} />
                                <Route path="/feedback" element={<FeedbackPage />} />
                                <Route path="/blogs/new" element={<BlogCreatePage />} />
                                <Route path="/blogs/:id/edit" element={<BlogCreatePage />} />
                                <Route path="/cv-builder" element={<CVBuilder />} />
                                <Route path="/profile" element={<ProfilePage />} />
                                <Route path="/daily-diary-entry" element={<DailyDiaryEntry />} />
                                <Route path="/daily-diary" element={<DailyDiaryPage />} />
                                <Route path="/intern/apply-leave" element={<ApplyLeave />} />
                                <Route path="/Intern-connect-supervisor" element={<InternSupConnection />} />
                            </Route>
                        </Route>
                    </Routes>
                </Router>
            </EngagementProvider>
        </AuthProvider>
    )
}

// Simple wrapper to use Layout as a layout route
import { Outlet } from 'react-router-dom'
const LayoutWrapper = () => (
    <Layout>
        <Outlet />
    </Layout>
)

export default App





