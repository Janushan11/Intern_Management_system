import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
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

export default App
