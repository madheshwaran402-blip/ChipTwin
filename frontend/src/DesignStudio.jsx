import { useState, useEffect } from 'react'

const STEPS = ['Choose', 'Parameters', 'Specification', 'RTL & Testbench']

function DesignStudio() {
  const [step, setStep] = useState(1)
  const [templates, setTemplates] = useState([])
  const [templateId, setTemplateId] = useState(null)
  const [params, setParams] = useState({})
  const [generated, setGenerated] = useState(null)
  const [verilogCode, setVerilogCode] = useState('')
  const [testbenchCode, setTestbenchCode] = useState('')
  const [projectName, setProjectName] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch('http://localhost:5000/api/design/templates')
      .then((res) => res.json())
      .then((data) => setTemplates(data))
      .catch(() => setError('Could not reach the backend. Is node server.js running?'))
  }, [])

  const template = templates.find((t) => t.id === templateId)

  function chooseTemplate(t) {
    setTemplateId(t.id)
    const defaults = {}
    t.params.forEach((p) => {
      defaults[p.key] = String(p.default)
    })
    setParams(defaults)
    setError(null)
    setStep(2)
  }

  function handleGenerate() {
    setBusy(true)
    setError(null)
    fetch('http://localhost:5000/api/design/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ template: templateId, params }),
    })
      .then((res) => res.json())
      .then((data) => {
        setBusy(false)
        if (data.error) {
          setError(data.error)
          return
        }
        setGenerated(data)
        setVerilogCode(data.verilog_code)
        setTestbenchCode(data.testbench_code)
        setProjectName(data.spec.title.split(' (')[0].toUpperCase().replace(/[^A-Z0-9]+/g, '_'))
        setStep(3)
      })
      .catch((err) => {
        setBusy(false)
        setError(String(err))
      })
  }

  function handleCreate() {
    setBusy(true)
    setError(null)
    fetch('http://localhost:5000/api/design/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
        name: projectName,
        verilog_code: verilogCode,
        testbench_code: testbenchCode,
        spec: generated.spec,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setBusy(false)
        if (data.error) {
          setError(data.error)
          return
        }
        // Full page load so the sidebar project list refreshes too
        window.location.href = `/project/${data.id}`
      })
      .catch((err) => {
        setBusy(false)
        setError(String(err))
      })
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <h2 className="text-2xl font-semibold text-gray-800 mb-1">Design Studio</h2>
      <p className="text-sm text-gray-500 mb-6">
        Describe what you want to build, review each step, and ChipTwin creates a ready-to-run project.
      </p>

      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((label, idx) => {
          const n = idx + 1
          const active = n === step
          const done = n < step
          return (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                  active ? 'bg-blue-600 text-white' : done ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                }`}
              >
                {done ? '✓' : n}
              </div>
              <span className={`text-sm ${active ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>{label}</span>
              {n < STEPS.length && <span className="text-gray-300 mx-1">—</span>}
            </div>
          )
        })}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4">{error}</div>
      )}

      {step === 1 && (
        <div className="grid grid-cols-2 gap-4">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => chooseTemplate(t)}
              className="text-left bg-white border border-gray-200 hover:border-blue-500 rounded-lg p-5 transition"
            >
              <div className="font-semibold text-gray-800 mb-1">{t.name}</div>
              <div className="text-sm text-gray-500">{t.description}</div>
            </button>
          ))}
        </div>
      )}

      {step === 2 && template && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-xl">
          <h3 className="font-semibold text-gray-800 mb-4">{template.name}: parameters</h3>
          <div className="flex flex-col gap-4 mb-6">
            {template.params.map((p) => (
              <div key={p.key}>
                <label className="text-sm text-gray-500">
                  {p.label} <span className="text-gray-300">({p.min} to {p.max})</span>
                </label>
                <input
                  type="number"
                  value={params[p.key] ?? ''}
                  onChange={(e) => setParams((prev) => ({ ...prev, [p.key]: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 mt-1 text-sm"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setStep(1)} className="px-4 py-2 rounded text-gray-600 hover:bg-gray-100 text-sm">
              Back
            </button>
            <button
              onClick={handleGenerate}
              disabled={busy}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
            >
              {busy ? 'Generating...' : 'Generate Specification'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && generated && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-1">{generated.spec.title}</h3>
          <p className="text-sm text-gray-600 mb-5">{generated.spec.summary}</p>

          <div className="grid grid-cols-2 gap-6 mb-5">
            <div>
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Inputs</h4>
              {generated.spec.inputs.map((p) => (
                <div key={p.name} className="text-sm bg-gray-50 rounded px-3 py-2 mb-1">
                  <span className="font-mono text-blue-700">{p.name}</span>
                  <span className="text-gray-400"> [{p.width}-bit]</span>
                  <div className="text-xs text-gray-500">{p.description}</div>
                </div>
              ))}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Outputs</h4>
              {generated.spec.outputs.map((p) => (
                <div key={p.name} className="text-sm bg-gray-50 rounded px-3 py-2 mb-1">
                  <span className="font-mono text-green-700">{p.name}</span>
                  <span className="text-gray-400"> [{p.width}-bit]</span>
                  <div className="text-xs text-gray-500">{p.description}</div>
                </div>
              ))}
            </div>
          </div>

          <h4 className="text-sm font-semibold text-gray-600 mb-2">Behavior</h4>
          <ul className="list-disc ml-5 text-sm text-gray-600 mb-6">
            {generated.spec.behavior.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>

          <div className="flex gap-2">
            <button onClick={() => setStep(2)} className="px-4 py-2 rounded text-gray-600 hover:bg-gray-100 text-sm">
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm"
            >
              Confirm Specification
            </button>
          </div>
        </div>
      )}

      {step === 4 && generated && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <p className="text-sm text-gray-500 mb-4">
            Review (and edit if you like) the generated Verilog and testbench. Top module:{' '}
            <span className="font-mono text-gray-800">{generated.top_module}</span>
          </p>

          <label className="text-sm text-gray-500">Verilog (RTL)</label>
          <textarea
            value={verilogCode}
            onChange={(e) => setVerilogCode(e.target.value)}
            rows={16}
            className="w-full border border-gray-300 rounded px-3 py-2 mt-1 mb-4 font-mono text-xs bg-gray-50"
          />

          <label className="text-sm text-gray-500">Testbench</label>
          <textarea
            value={testbenchCode}
            onChange={(e) => setTestbenchCode(e.target.value)}
            rows={16}
            className="w-full border border-gray-300 rounded px-3 py-2 mt-1 mb-4 font-mono text-xs bg-gray-50"
          />

          <label className="text-sm text-gray-500">Project name</label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 mt-1 mb-6 text-sm"
          />

          <div className="flex gap-2">
            <button onClick={() => setStep(3)} className="px-4 py-2 rounded text-gray-600 hover:bg-gray-100 text-sm">
              Back
            </button>
            <button
              onClick={handleCreate}
              disabled={busy}
              className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
            >
              {busy ? 'Creating...' : 'Confirm & Create Project'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DesignStudio