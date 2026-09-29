import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './Sidebar'
import Dashboard from './Dashboard'
import ProjectDetail from './ProjectDetail'
import ErrorBoundary from './ErrorBoundary'
import ComparePage from './ComparePage'

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="flex h-screen bg-gray-100">
          <Sidebar />
                  <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/compare" element={<ComparePage />} />
        </Routes>
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App