import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:5000/api/projects'

function Pill({ done, label }) {
  return (
    <span
      className={`text-xs rounded px-2 py-0.5 ${
        done ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'
      }`}
    >
      {label}
    </span>
  )
}

// Works out the design type and the headline signoff numbers shown on a card
function summarize(p) {
  let title = null
  try {
    title = p.spec_json ? JSON.parse(p.spec_json).title : null
  } catch (e) {
    title = null
  }

  let metrics = null
  try {
    if (p.signoff_json) {
      const s = JSON.parse(p.signoff_json)
      const parts = []
      if (s.metrics && s.metrics.cell_count) parts.push(`${s.metrics.cell_count} cells`)
      if (s.power && typeof s.power.total_w === 'number') parts.push(`${(s.power.total_w * 1000).toFixed(3)} mW`)
      if (s.drc && s.drc.violation_count !== null && s.drc.violation_count !== undefined) {
        parts.push(`DRC ${s.drc.violation_count}`)
      }
      if (s.lvs) parts.push(s.lvs.clean ? 'LVS clean' : 'LVS errors')
      metrics = parts.join('  ·  ')
    }
  } catch (e) {
    metrics = null
  }

  const kind =
    title || (p.verilog_code ? 'Custom design' : p.render_filename ? 'Imported layout' : 'Empty project')
  return { kind, metrics }
}

function Dashboard() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
    const [version, setVersion] = useState('')

      useEffect(() => {
    fetch('http://localhost:5000/api/version')
      .then((res) => res.json())
      .then((data) => setVersion(data.version || ''))
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetch(API)
      .then((res) => res.json())
      .then((data) => {
        setProjects(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => {
        setError("Can't reach the backend. Is node server.js running?")
        setLoading(false)
      })
  }, [])

  // Full page reloads after changes keep the sidebar project list in step with this page
  function renameProject(p, e) {
    e.stopPropagation()
    const name = window.prompt('New name for this project:', p.name)
    if (!name || !name.trim() || name.trim() === p.name) return
    fetch(`${API}/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim() }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(data.error)
        else window.location.reload()
      })
      .catch((err) => setError(String(err)))
  }

  function duplicateProject(p, e) {
    e.stopPropagation()
    fetch(`${API}/${p.id}/duplicate`, { method: 'POST' })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(data.error)
        else window.location.href = `/project/${data.id}`
      })
      .catch((err) => setError(String(err)))
  }

  function deleteProject(p, e) {
    e.stopPropagation()
    if (!window.confirm(`Delete "${p.name}" and all of its files? This cannot be undone.`)) return
    fetch(`${API}/${p.id}`, { method: 'DELETE' })
      .then(() => window.location.reload())
      .catch((err) => setError(String(err)))
  }

  const shown = projects.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div>
                    <h2 className="text-2xl font-semibold text-gray-800">
            ChipTwin
            {version && <span className="text-sm font-normal text-gray-400 ml-2">v{version}</span>}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            From a design idea to simulation, synthesis, timing, layout and signoff, using real open-source EDA
            tools.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/design')}
            className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded text-sm"
          >
            Design Studio
          </button>
          <button
            onClick={() => navigate('/compare')}
            className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded text-sm"
          >
            Compare
          </button>
          <button
            onClick={() => navigate('/system')}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded text-sm"
          >
            System Check
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4">{error}</div>
      )}

      {loading && <div className="text-gray-400 text-sm">Loading projects...</div>}

      {!loading && !error && projects.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-8 max-w-2xl">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Welcome. Let's build your first chip.</h3>
          <ol className="list-decimal ml-5 text-sm text-gray-600 space-y-2 mb-5">
            <li>
              Open <b>Design Studio</b>, pick a template (counter, UART transmitter, 7-segment driver...), set its
              parameters and confirm each step.
            </li>
            <li>
              In the project, run <b>Simulation</b> and <b>Verify</b>, then try the <b>Virtual Lab</b> to drive its
              inputs and watch LEDs, displays and serial lines respond.
            </li>
            <li>
              Open <b>Run Flow</b> to take the design through the real OpenLane flow: layout, timing, DRC, LVS and
              power.
            </li>
          </ol>
          <button
            onClick={() => navigate('/design')}
            className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded text-sm"
          >
            Start in Design Studio
          </button>
          <p className="text-xs text-gray-400 mt-4">
            If anything fails to run, the System Check page tells you what is missing and how to fix it.
          </p>
        </div>
      )}

      {!loading && projects.length > 0 && (
        <>
          <div className="flex items-center gap-3 mb-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects..."
              className="border border-gray-300 rounded px-3 py-2 text-sm w-64"
            />
            <span className="text-xs text-gray-400">
              {shown.length} of {projects.length} project{projects.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {shown.map((p) => {
              const { kind, metrics } = summarize(p)
              return (
                <div
                  key={p.id}
                  onClick={() => navigate(`/project/${p.id}`)}
                  className="bg-white border border-gray-200 hover:border-blue-400 rounded-lg p-5 cursor-pointer transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-gray-800 truncate">{p.name}</div>
                      <div className="text-xs text-gray-500 truncate">{kind}</div>
                    </div>
                    <div className="text-xs text-gray-400 shrink-0">
                      {p.created_at ? p.created_at.slice(0, 10) : ''}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-3">
                    <Pill done={!!p.verilog_code} label="RTL" />
                    <Pill done={!!p.testbench_code} label="Testbench" />
                    <Pill done={!!p.synth_stats} label="Synthesized" />
                    <Pill done={!!p.timing_report} label="Timing" />
                    <Pill done={!!p.render_filename} label="Layout" />
                    <Pill done={!!p.signoff_json} label="Signoff" />
                    <Pill done={!!p.vectors_json} label="Vectors" />
                  </div>

                  {metrics && <div className="text-xs text-gray-600 mt-3 font-mono">{metrics}</div>}

                  <div className="flex gap-4 mt-4 text-xs">
                    <button onClick={(e) => duplicateProject(p, e)} className="text-blue-600 hover:underline">
                      Duplicate
                    </button>
                    <button onClick={(e) => renameProject(p, e)} className="text-blue-600 hover:underline">
                      Rename
                    </button>
                    <button onClick={(e) => deleteProject(p, e)} className="text-red-500 hover:underline ml-auto">
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {shown.length === 0 && (
            <div className="text-gray-400 text-sm mt-4">No project matches "{query}".</div>
          )}
        </>
      )}
    </div>
  )
}

export default Dashboard