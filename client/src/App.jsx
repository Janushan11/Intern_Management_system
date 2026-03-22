import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/common/Layout'
import ConnectToSupervisor from './pages/connectToSupervisor'
import IntWaiteSupAccept from './pages/IntWaiteSupAccept'

function App() {
    return (
        <Router>
            <Layout>
                <Routes>
                    <Route path="/" element={
                        <div className="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
                            <p className="text-gray-400">Dashboard Content Area</p>
                        </div>
                    } />
                    <Route path="/connect-supervisor" element={<ConnectToSupervisor />} />
                    <Route path="/wait-supervisor-approval" element={<IntWaiteSupAccept />} />
                </Routes>
            </Layout>
        </Router>
    )
}

export default App
