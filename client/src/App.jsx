import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/common/Layout'
import SupervisorPage from './pages/newConnectionReq'

function App() {
    return (
        <Router>
            <Layout>
                <Routes>
                    <Route path="/" element={<SupervisorPage />} />
                    <Route path="/supervisor" element={<SupervisorPage />} />
                    <Route path="/connection-requests" element={<SupervisorPage />} />
                </Routes>
            </Layout>
        </Router>
    )
}

export default App
