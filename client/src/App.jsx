import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/common/Layout'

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
                </Routes>
            </Layout>
        </Router>
    )
}

export default App
