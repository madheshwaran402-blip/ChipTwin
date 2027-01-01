import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './Sidebar'
import Dashboard from './Dashboard'
import ProjectDetail from './ProjectDetail'
import ComparePage from './ComparePage'
import DesignStudio from './DesignStudio'
import SystemBuilder from './SystemBuilder'
import SystemCheck from './SystemCheck'
import Showcase from './Showcase'
import ErrorBoundary from './ErrorBoundary'
import GuidedWizard from './GuidedWizard'

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="flex h-screen bg-gray-100">
          <Sidebar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/showcase" element={<Showcase />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/design" element={<DesignStudio />} />
            <Route path="/system-builder" element={<SystemBuilder />} />
            <Route path="/system" element={<SystemCheck />} />
            <Route path="/guided" element={<GuidedWizard />} />
          </Routes>
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App