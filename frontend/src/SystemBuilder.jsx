import { useState, useEffect } from 'react'
import SystemDiagram from './SystemDiagram'

const API = 'http://localhost:5000/api'

function composeRequest(request) {
  return fetch(`${API}/system/compose`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  }).then((res) => res.json())
}

// Identifies a system, so we can tell when it is exactly one of the ready-made examples
function fingerprint(blocks, connections, exposeAll, pinNames) {
  return JSON.stringify({
    blocks: blocks.map((b) => ({
      id: b.id,
      template: b.template,
      params: Object.fromEntries(Object.entries(b.params).map(([k, v]) => [k, String(v)])),
    })),
    connections: connections
      .filter((c) => c.from && c.to)
      .map((c) => `${c.from}>${c.to}`)
      .sort(),
    exposeAll: !!exposeAll,
    pins: Object.entries(pinNames || {})
      .filter(([, v]) => String(v).trim() !== '')
      .map(([k, v]) => `${k}=${String(v).trim()}`)
      .sort(),
  })
}

function SystemBuilder() {
  const [templates, setTemplates] = useState([])
  const [projects, setProjects] = useState([])
  const [presets, setPresets] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [picker, setPicker] = useState('')

  const [blocks, setBlocks] = useState([])
  const [connections, setConnections] = useState([])
  const [exposeAll, setExposeAll] = useState(false)
  const [pinNames, setPinNames] = useState({}) // { b1_noisy_in: 'button' }

  const [ports, setPorts] = useState({}) // { b1: { inputs: [{name, width}], outputs: [...] } }
  const [portsError, setPortsError] = useState(null)
  const [preview, setPreview] = useState(null)
  const [previewError, setPreviewError] = useState(null)
  const [pinList, setPinList] = useState([]) // pins of the last system that built successfully

  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState(null)

  useEffect(() => {
    fetch(`${API}/design/templates`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data.templates || []
        setTemplates(list)
        if (list.length > 0) setPicker(`template:${list[0].id}`)
      })
      .catch(() => setLoadError("Can't reach the backend. Is node server.js running?"))

    fetch(`${API}/system/presets`)
      .then((res) => res.json())
      .then((data) => setPresets(Array.isArray(data) ? data : []))
      .catch(() => {})

    // Your own projects can be used as blocks (only those that have Verilog code)
    fetch(`${API}/projects`)
      .then((res) => res.json())
      .then((data) => {
        const list = (Array.isArray(data) ? data : [])
          .filter((p) => p.verilog_code)
          .map((p) => {
            let isSystem = false
            try {
              isSystem = p.spec_json ? JSON.parse(p.spec_json).kind === 'system' : false
            } catch (e) {
              isSystem = false
            }
            return { id: p.id, name: p.name, isSystem }
          })
        setProjects(list)
      })
      .catch(() => {})
  }, [])

  // Learn each block's real ports (their widths depend on the parameters).
  // With no connections and no friendly names, every block port shows up as a pin named <block>_<port>.
  useEffect(() => {
    if (blocks.length === 0) {
      setPorts({})
      setPortsError(null)
      return
    }
    let stale = false
    const timer = setTimeout(() => {
      composeRequest({ blocks, connections: [] })
        .then((data) => {
          if (stale) return
          if (data.error) {
            setPortsError(data.error)
            return
          }
          const found = {}
          blocks.forEach((b) => {
            found[b.id] = { inputs: [], outputs: [] }
          })
          const add = (list, kind) =>
            list.forEach((p) => {
              const cut = p.name.indexOf('_')
              if (cut < 0) return // clk and reset are wired automatically
              const id = p.name.slice(0, cut)
              if (found[id]) found[id][kind].push({ name: p.name.slice(cut + 1), width: p.width })
            })
          add(data.ports.inputs, 'inputs')
          add(data.ports.outputs, 'outputs')
          setPorts(found)
          setPortsError(null)
        })
        .catch(() => {
          if (!stale) setPortsError("Can't reach the backend")
        })
    }, 250)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [blocks])

  // Build the whole system whenever anything changes
  useEffect(() => {
    if (blocks.length === 0) {
      setPreview(null)
      setPreviewError(null)
      setPinList([])
      return
    }
    let stale = false
    const timer = setTimeout(() => {
      const active = connections.filter((c) => c.from && c.to)
      composeRequest({ blocks, connections: active, expose_all: exposeAll, pin_names: pinNames })
        .then((data) => {
          if (stale) return
          if (data.error) {
            setPreview(null)
            setPreviewError(data.error)
          } else {
            setPreview(data)
            setPreviewError(null)
            setPinList([
              ...data.ports.inputs
                .filter((p) => p.defaultName !== 'clk' && p.defaultName !== 'reset')
                .map((p) => ({ key: p.defaultName, width: p.width, direction: 'in' })),
              ...data.ports.outputs.map((p) => ({ key: p.defaultName, width: p.width, direction: 'out' })),
            ])
          }
        })
        .catch(() => {
          if (!stale) {
            setPreview(null)
            setPreviewError("Can't reach the backend")
          }
        })
    }, 250)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [blocks, connections, exposeAll, pinNames])

  function addBlock() {
    if (blocks.length >= 8) return
    let n = 1
    while (blocks.some((b) => b.id === `b${n}`)) n++

    if (picker.startsWith('project:')) {
      const projectId = parseInt(picker.slice('project:'.length), 10)
      const project = projects.find((p) => p.id === projectId)
      if (!project) return
      setBlocks((prev) => [
        ...prev,
        { id: `b${n}`, template: 'custom', label: project.name, project_id: projectId, params: {} },
      ])
      return
    }

    const tpl = templates.find((t) => t.id === picker.slice('template:'.length))
    if (!tpl) return
    const params = {}
    tpl.params.forEach((p) => {
      params[p.key] = p.default
    })
    setBlocks((prev) => [...prev, { id: `b${n}`, template: tpl.id, params }])
  }

  function removeBlock(id) {
    setBlocks((prev) => prev.filter((b) => b.id !== id))
    setConnections((prev) =>
      prev.filter((c) => !c.from.startsWith(`${id}.`) && !c.to.startsWith(`${id}.`))
    )
  }

  function updateParam(id, key, value) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, params: { ...b.params, [key]: value } } : b))
    )
  }

  function addConnection() {
    setConnections((prev) => [...prev, { from: '', to: '' }])
  }

  function updateConnection(index, side, value) {
    setConnections((prev) => prev.map((c, i) => (i === index ? { ...c, [side]: value } : c)))
  }

  function removeConnection(index) {
    setConnections((prev) => prev.filter((_, i) => i !== index))
  }

  function setPinName(key, value) {
    setPinNames((prev) => ({ ...prev, [key]: value }))
  }

  function loadPreset(preset) {
    setBlocks(preset.blocks.map((b) => ({ ...b, params: { ...b.params } })))
    setConnections(preset.connections.map((c) => ({ ...c })))
    setExposeAll(false)
    setPinNames({ ...(preset.pin_names || {}) })
    setName('')
    setCreateError(null)
  }

  function clearAll() {
    setBlocks([])
    setConnections([])
    setExposeAll(false)
    setPinNames({})
    setPinList([])
    setName('')
    setCreateError(null)
  }

  const outputOptions = blocks.flatMap((b) =>
    ((ports[b.id] && ports[b.id].outputs) || []).map((p) => ({
      value: `${b.id}.${p.name}`,
      label: `${b.id}.${p.name} (${p.width}-bit)`,
    }))
  )
  const inputOptions = blocks.flatMap((b) =>
    ((ports[b.id] && ports[b.id].inputs) || []).map((p) => ({
      value: `${b.id}.${p.name}`,
      label: `${b.id}.${p.name} (${p.width}-bit)`,
    }))
  )

  const defaultName =
    blocks.length > 0
      ? `SYSTEM_${blocks
          .map((b) => (b.template === 'custom' ? b.label : b.template))
          .join('_')
          .toUpperCase()
          .replace(/[^A-Z0-9_]+/g, '_')}`
      : ''
  const finalName = name.trim() || defaultName

  // When the system is exactly one of the ready-made examples, its known-good test vectors come along
  const current = fingerprint(blocks, connections, exposeAll, pinNames)
  const matchingPreset =
    presets.find((p) => fingerprint(p.blocks, p.connections, false, p.pin_names) === current) || null

  function createProject() {
    if (!preview) return
    setCreating(true)
    setCreateError(null)
    fetch(`${API}/design/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: finalName,
        verilog_code: preview.verilog_code,
        testbench_code: preview.testbench_code,
        spec: preview.spec,
        vectors: matchingPreset ? matchingPreset.vectors : undefined,
        settle_cycles: matchingPreset ? matchingPreset.settle_cycles : undefined,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setCreating(false)
        if (data.error) setCreateError(data.error)
        else window.location.href = `/project/${data.id}`
      })
      .catch((err) => {
        setCreating(false)
        setCreateError(String(err))
      })
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <h2 className="text-2xl font-semibold text-gray-800">System Builder</h2>
      <p className="text-sm text-gray-500 mt-1 mb-6 max-w-3xl">
        Combine blocks into one system. A block can be a template or one of your own projects. Wire a block's output
        to another block's input; every block shares one clock and reset. Anything you leave unconnected becomes a
        pin of the whole system, and you can give those pins friendly names.
      </p>

      {loadError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4">{loadError}</div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-5">
        <div className="text-sm font-semibold text-gray-800 mb-2">Start from an example</div>
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => loadPreset(p)}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded px-3 py-2 text-sm"
            >
              {p.label}
            </button>
          ))}
          {blocks.length > 0 && (
            <button
              onClick={clearAll}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded px-3 py-2 text-sm ml-auto"
            >
              Clear everything
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="text-sm font-semibold text-gray-800 mr-2">Blocks</div>
          <select
            value={picker}
            onChange={(e) => setPicker(e.target.value)}
            className="border border-gray-300 rounded px-2 py-2 text-sm max-w-xs"
          >
            <optgroup label="Templates">
              {templates.map((t) => (
                <option key={`t-${t.id}`} value={`template:${t.id}`}>
                  {t.name}
                </option>
              ))}
            </optgroup>
            {projects.length > 0 && (
              <optgroup label="Your projects">
                {projects.map((p) => (
                  <option key={`p-${p.id}`} value={`project:${p.id}`}>
                    {p.name}
                    {p.isSystem ? ' (system)' : ''}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          <button
            onClick={addBlock}
            disabled={blocks.length >= 8}
            className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
          >
            + Add block
          </button>
          <span className="text-xs text-gray-400">{blocks.length} of 8</span>
        </div>

        {blocks.length === 0 && (
          <div className="text-sm text-gray-400">
            No blocks yet. Add a template or one of your projects above, or load an example.
          </div>
        )}

        {portsError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded p-2 mb-3">{portsError}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {blocks.map((b) => {
            const isCustom = b.template === 'custom'
            const tpl = isCustom ? null : templates.find((t) => t.id === b.template)
            const title = isCustom ? b.label : tpl ? tpl.name : b.template
            const p = ports[b.id]
            return (
              <div key={b.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-semibold text-gray-800">
                      {title}
                      {isCustom && (
                        <span className="ml-2 text-[10px] font-normal bg-purple-100 text-purple-700 rounded px-1.5 py-0.5">
                          your project
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-400 font-mono">{b.id}</div>
                  </div>
                  <button
                    onClick={() => removeBlock(b.id)}
                    className="text-gray-400 hover:text-red-500"
                    title="Remove block"
                  >
                    ✕
                  </button>
                </div>

                {isCustom && (
                  <p className="mt-2 text-xs text-gray-400">
                    Uses this project's Verilog as it is right now. The system keeps its own copy when you create it.
                  </p>
                )}

                <div className="mt-3 space-y-2">
                  {tpl &&
                    tpl.params.map((param) => (
                      <label key={param.key} className="block text-xs text-gray-500">
                        {param.label}
                        <input
                          type="number"
                          min={param.min}
                          max={param.max}
                          value={b.params[param.key] ?? ''}
                          onChange={(e) => updateParam(b.id, param.key, e.target.value)}
                          className="mt-1 w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        />
                      </label>
                    ))}
                </div>

                {p && (
                  <div className="mt-3 text-xs text-gray-500 font-mono">
                    <div>
                      in: {p.inputs.length > 0 ? p.inputs.map((x) => `${x.name}(${x.width})`).join(' ') : 'none'}
                    </div>
                    <div>
                      out: {p.outputs.length > 0 ? p.outputs.map((x) => `${x.name}(${x.width})`).join(' ') : 'none'}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="text-sm font-semibold text-gray-800">Connections</div>
          <button
            onClick={addConnection}
            disabled={blocks.length < 2}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-1 px-3 rounded text-sm disabled:opacity-50"
          >
            + Add connection
          </button>
        </div>

        {connections.length === 0 && (
          <div className="text-sm text-gray-400">
            {blocks.length < 2
              ? 'Add at least two blocks to connect them.'
              : 'No connections yet. Unconnected ports become pins of the system.'}
          </div>
        )}

        {connections.map((c, i) => {
          const usedElsewhere = new Set(connections.filter((_, j) => j !== i).map((x) => x.to))
          return (
            <div key={i} className="flex flex-wrap items-center gap-2 mb-2">
              <select
                value={c.from}
                onChange={(e) => updateConnection(i, 'from', e.target.value)}
                className="border border-gray-300 rounded px-2 py-2 text-sm font-mono"
              >
                <option value="">Select an output...</option>
                {outputOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <span className="text-gray-400 text-sm">drives</span>
              <select
                value={c.to}
                onChange={(e) => updateConnection(i, 'to', e.target.value)}
                className="border border-gray-300 rounded px-2 py-2 text-sm font-mono"
              >
                <option value="">Select an input...</option>
                {inputOptions.map((o) => (
                  <option key={o.value} value={o.value} disabled={usedElsewhere.has(o.value)}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => removeConnection(i)}
                className="text-gray-400 hover:text-red-500"
                title="Remove connection"
              >
                ✕
              </button>
            </div>
          )
        })}

        {blocks.length > 0 && (
          <label className="flex items-center gap-2 text-xs text-gray-500 mt-4">
            <input type="checkbox" checked={exposeAll} onChange={(e) => setExposeAll(e.target.checked)} />
            Also show connected outputs as pins of the system (handy for watching internal signals)
          </label>
        )}
      </div>

      {blocks.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="text-sm font-semibold text-gray-800 mb-3">Your system</div>

          <div className="mb-5">
            <SystemDiagram
              blocks={blocks}
              ports={ports}
              connections={connections}
              exposeAll={exposeAll}
              pinNames={pinNames}
            />
            <p className="text-xs text-gray-400 mt-1">Clock and reset go to every block and are not drawn.</p>
          </div>

          {pinList.length > 0 && (
            <div className="mb-5">
              <div className="text-xs font-semibold text-gray-500 mb-1">
                Pin names (optional): give the system's pins friendly names
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {pinList.map((p) => (
                  <label key={p.key} className="flex items-center gap-2 text-xs text-gray-500">
                    <span
                      className={`font-mono w-44 truncate ${p.direction === 'in' ? 'text-blue-700' : 'text-green-700'}`}
                      title={`${p.key} (${p.width}-bit)`}
                    >
                      {p.key}
                    </span>
                    <input
                      type="text"
                      value={pinNames[p.key] || ''}
                      placeholder={p.key}
                      onChange={(e) => setPinName(p.key, e.target.value)}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm font-mono"
                    />
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Letters, digits and underscores. clk and reset always keep their names.
              </p>
            </div>
          )}

          {previewError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3">{previewError}</div>
          )}

          {preview && (
            <div>
              <div className="text-sm font-medium text-gray-800">{preview.spec.title}</div>
              <p className="text-xs text-gray-500 mb-4">{preview.spec.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="text-xs font-semibold text-gray-500 mb-1">System inputs</div>
                  {preview.spec.inputs.map((p) => (
                    <div key={p.name} className="text-xs text-gray-600">
                      <span className="font-mono text-blue-700">{p.name}</span> [{p.width}-bit]: {p.description}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-500 mb-1">System outputs</div>
                  {preview.spec.outputs.map((p) => (
                    <div key={p.name} className="text-xs text-gray-600">
                      <span className="font-mono text-green-700">{p.name}</span> [{p.width}-bit]: {p.description}
                    </div>
                  ))}
                </div>
              </div>

              <details className="mb-4">
                <summary className="text-xs text-blue-700 cursor-pointer">
                  Show the generated Verilog ({preview.verilog_code.split('\n').length} lines)
                </summary>
                <pre className="mt-2 max-h-96 overflow-auto text-xs bg-gray-900 text-green-300 p-3 rounded">
                  {preview.verilog_code}
                </pre>
              </details>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={defaultName}
                  className="border border-gray-300 rounded px-3 py-2 text-sm w-80"
                />
                <button
                  onClick={createProject}
                  disabled={creating || !preview}
                  className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create project'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                The project gets a simple smoke-test testbench. Use the Test Vectors tab to drive specific inputs.
              </p>
              {matchingPreset && (
                <p className="text-xs text-green-700 mt-1">
                  This is a ready-made example, so the project will include test vectors that are known to pass (see
                  the Test Vectors tab).
                </p>
              )}
              {createError && <div className="text-sm text-red-600 mt-2">{createError}</div>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SystemBuilder