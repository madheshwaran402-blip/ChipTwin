import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = 'http://localhost:5000/api/projects'

function Sidebar() {
  const [projects, setProjects] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [loading, setLoading] = useState(true)
  const [backendDown, setBackendDown] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchProjects()
  }, [])

  function fetchProjects() {
    setLoading(true)
    setBackendDown(false)
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setProjects(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to fetch projects:', err)
        setLoading(false)
        setBackendDown(true)
      })
  }

  function handleCreateProject() {
    if (newProjectName.trim() === '') return
    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newProjectName.trim() }),
    })
      .then((res) => res.json())
      .then((created) => {
        setNewProjectName('')
        setShowForm(false)
        fetchProjects()
        navigate(`/project/${created.id}`)
      })
      .catch((err) => console.error('Failed to create project:', err))
  }

    function handleDeleteProject(id, e) {
    e.stopPropagation()
    const project = projects.find((p) => p.id === id)
    const label = project ? project.name : 'this project'
    if (!window.confirm(`Delete "${label}" and all of its files? This cannot be undone.`)) return
    fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      .then(() => {
        fetchProjects()
        navigate('/')
      })
      .catch((err) => console.error('Failed to delete project:', err))
  }

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col p-4 overflow-y-auto">
      <h1
        className="text-xl font-bold mb-8 cursor-pointer"
        onClick={() => navigate('/')}
      >
        ChipTwin
      </h1>

      <button
        onClick={() => navigate('/design')}
        className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded mb-3 text-sm"
      >
        Design Studio
      </button>
            <button
        onClick={() => navigate('/system-builder')}
        className="bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded mb-3 text-sm"
      >
        System Builder
      </button>

      <button
        onClick={() => navigate('/showcase')}
        className="bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded mb-3 text-sm"
      >
        Showcase / Demo
      </button>

      <button
  onClick={() => navigate('/guided')}
  className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded mb-3 text-sm"
>
  Guided idea-to-chip
</button>

      <button
        onClick={() => setShowForm(true)}
        className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded mb-3"
      >
        + New Project
      </button>

            <button
        onClick={() => navigate('/compare')}
        className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded mb-3 text-sm"
      >
        Compare Projects
      </button>

      <button
        onClick={() => navigate('/system')}
        className="bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 px-4 rounded mb-4 text-sm"
      >
        System Check
      </button>

      {backendDown ? (
        <div className="text-red-400 text-xs">
          Can't reach the backend. Is <code>node server.js</code> running?
        </div>
      ) : loading ? (
        <div className="text-gray-400 text-sm">Loading...</div>
      ) : projects.length === 0 ? (
        <div className="text-gray-400 text-sm">No projects yet</div>
      ) : (
        <div className="flex flex-col gap-2">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => navigate(`/project/${project.id}`)}
              className="bg-gray-800 hover:bg-gray-700 rounded px-3 py-2 text-sm flex justify-between items-center group cursor-pointer"
            >
              <span>{project.name}</span>
              <button
                onClick={(e) => handleDeleteProject(project.id, e)}
                className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                title="Delete project"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-96 text-gray-900">
            <h3 className="text-lg font-semibold mb-4">New Project</h3>
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="Project name (e.g. ALU_8BIT)"
              className="w-full border border-gray-300 rounded px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowForm(false)
                  setNewProjectName('')
                }}
                className="px-4 py-2 rounded text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProject}
                className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Sidebar