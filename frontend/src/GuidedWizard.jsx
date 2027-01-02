import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api'

const STAGES = ['Idea', 'Blocks & parameters', 'Specification', 'RTL & smoke test', 'Done']

const EXAMPLE_IDEAS = [
  'Count button presses and show the count on a 7-segment display',
  'Alarm when temperature goes above 40 degrees',
  'Send a byte over SPI',
  'A counter that counts up',
  'Sensor alarm sends a byte over UART',
  'Slow counter with display',
]

const STOPWORDS = new Set([
  'the', 'and', 'that', 'this', 'with', 'for', 'from', 'into', 'when', 'then',
  'chip', 'build', 'make', 'want', 'need', 'that', 'your', 'into', 'over',
])

function words(text) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
}

// One fixed list of real chip words per template / preset.
// An idea only matches if it uses one of these words — never from the description text.
const KEYWORDS = {
  counter: ['count', 'counter', 'counts', 'counting', 'increment', 'up'],
  updown_counter: ['updown', 'down', 'direction', 'reverse'],
  threshold_alarm: ['alarm', 'temperature', 'sensor', 'heat', 'threshold', 'degrees', 'hot', 'cold'],
  spi_master: ['spi', 'transfer', 'send', 'sends'],
  uart_tx: ['uart', 'serial', 'transmit', 'tx', 'send', 'sends'],
  pwm: ['pwm', 'brightness', 'motor', 'dim', 'pulse'],
  traffic_light: ['traffic', 'signal', 'road', 'light', 'lights'],
  shift_register: ['shift', 'register'],
  debouncer: ['button', 'bounce', 'debounce', 'press', 'presses', 'pressed', 'switch'],
  seven_seg: ['seven', 'segment', 'display', 'displays', 'digit', 'show'],
  clock_divider: ['clock', 'divide', 'divider', 'slow', 'frequency'],
  comparator: ['compare', 'comparator', 'equal', 'greater', 'less'],
  fifo_buffer: ['fifo', 'queue', 'buffer', 'store'],
  edge_detector: ['edge', 'rising', 'falling', 'detect'],
  button_counter: ['button', 'count', 'counts', 'press', 'presses', 'pressed', 'display', 'displays', 'seven'],
  alarm_uart: ['alarm', 'sensor', 'uart', 'temperature'],
  spi_alarm: ['alarm', 'sensor', 'spi', 'temperature'],
  slow_counter_display: ['slow', 'counter', 'counts', 'display', 'displays', 'clock'],
  comparator_check: ['compare', 'equal', 'greater', 'less'],
  fifo_queue: ['fifo', 'queue'],
  counter_display: ['counter', 'counts', 'display', 'displays', 'seven'],
   adder: ['add', 'adder', 'addition', 'sum', 'plus'],
  subtractor: ['subtract', 'subtractor', 'subtraction', 'minus', 'difference'],
  alu: ['alu', 'arithmetic', 'logic', 'operation', 'calculate', 'calculator'],
   multiplier: ['multiply', 'multiplier', 'multiplication', 'times', 'product'],
  divider: ['divide', 'divider', 'division', 'quotient', 'remainder'],
  barrel_shifter: ['shift', 'shifter', 'barrel', 'rotate'],
   register_file: ['register', 'registers', 'file', 'store', 'memory'],
  ram: ['ram', 'memory', 'store'],
  rom: ['rom', 'lookup', 'table', 'constant', 'fixed'],
   uart_rx: ['receive', 'receiver', 'uart', 'rx'],
  spi_slave: ['slave', 'spi', 'miso', 'mosi'],
  i2c_master: ['i2c', 'iic'],
  i2c_slave: ['i2c', 'iic', 'slave'],
  timer: ['timer', 'timeout', 'countdown', 'periodic', 'interval'],
  watchdog: ['watchdog', 'kick', 'feed'],
   mux: ['mux', 'multiplexer', 'select'],
  demux: ['demux', 'demultiplexer'],
  decoder: ['decoder', 'decode'],
  encoder: ['encoder', 'encode'],
  priority_encoder: ['priority', 'priority encoder'],
  parity: ['parity', 'parity bit', 'error check'],
  stack: ['stack', 'lifo', 'push', 'pop'],
  dual_port_ram: ['dual', 'dualport'],
  crc: ['crc', 'checksum'],
  freq_divider: ['frequency', 'divider'],
  pulse_generator: ['pulse', 'one-shot', 'oneshot'],
  digital_clock: ['digital clock', 'time', 'hours', 'minutes'],
  pwm_deadtime: ['dead-time', 'deadtime', 'half-bridge', 'motor'],
  seven_seg_mux: ['multiplex', 'multiplexing', 'digits', 'display'],
  led_driver: ['led', 'chaser', 'running light'],
}

// A word matches a keyword ONLY if it is exactly the same word.
// No prefix matching: "reads" must not match "read", "writes" must not match "write".
// Word variants (counts, presses, sends) are listed explicitly in KEYWORDS instead.
function keywordMatch(ideaWords, keywords) {
  const matched = []
  ideaWords.forEach((w) => {
    keywords.forEach((k) => {
      if (w === k && !matched.includes(k)) matched.push(k)
    })
  })
  return { score: matched.length, matched }
}

function GuidedWizard() {
  const [stage, setStage] = useState(1)
  const [stageStatus, setStageStatus] = useState(['current', 'pending', 'pending', 'pending', 'pending'])
  const [idea, setIdea] = useState('')
  const [templates, setTemplates] = useState([])
  const [presets, setPresets] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [matches, setMatches] = useState(null)
  const [choice, setChoice] = useState(null) // { kind: 'template'|'preset', item }
  const [params, setParams] = useState({})
  const [paramError, setParamError] = useState(null)
  const [generated, setGenerated] = useState(null)
  const [specError, setSpecError] = useState(null)
  const [projectName, setProjectName] = useState('')
  const [projectId, setProjectId] = useState(null)
  const [simResult, setSimResult] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(`${API}/design/templates`).then((res) => res.json()),
      fetch(`${API}/system/presets`).then((res) => res.json()),
    ])
      .then(([tData, pData]) => {
        setTemplates(Array.isArray(tData) ? tData : tData.templates || [])
        setPresets(Array.isArray(pData) ? pData : [])
      })
      .catch(() => setLoadError('Could not reach the backend. Is node server.js running?'))
  }, [])

  function markStage(n, status) {
    setStageStatus((prev) => prev.map((s, i) => (i === n - 1 ? status : s)))
  }

  function goToStage(n) {
    setStage(n)
    setStageStatus((prev) => prev.map((s, i) => (i === n - 1 ? 'current' : s === 'current' ? 'pending' : s)))
  }

  function runIdea() {
    setError(null)
    setMatches(null)
    setChoice(null)
    const ideaWords = words(idea)
    if (ideaWords.length === 0) {
      setError('Type your idea in plain words first — for example, "Count button presses and show the count on a display".')
      return
    }
    const scored = []
    templates.forEach((t) => {
      const s = keywordMatch(ideaWords, KEYWORDS[t.id] || [])
      if (s.score > 0) scored.push({ kind: 'template', item: t, score: s.score, matched: s.matched })
    })
    presets.forEach((p) => {
      const s = keywordMatch(ideaWords, KEYWORDS[p.id] || [])
      if (s.score > 0) scored.push({ kind: 'preset', item: p, score: s.score, matched: s.matched })
    })
    scored.sort((a, b) => b.score - a.score)
    setMatches(scored)
    if (scored.length === 0) {
      markStage(1, 'fail')
      setError(
        'No template or preset in ChipTwin matches that idea yet. ChipTwin can only build from the blocks it already has — it cannot invent a new chip type from words alone. Try one of the example ideas, or pick a template from Design Studio.'
      )
      return
    }
    markStage(1, 'pass')
    goToStage(2)
  }

  function chooseMatch(m) {
    setChoice(m)
    setError(null)
    setParamError(null)
    if (m.kind === 'template') {
      const defaults = {}
      m.item.params.forEach((p) => {
        defaults[p.key] = String(p.default)
      })
      setParams(defaults)
    }
  }

  function paramProblems() {
    if (!choice || choice.kind !== 'template') return []
    const problems = []
    choice.item.params.forEach((p) => {
      const v = Number(params[p.key])
      if (params[p.key] === '' || Number.isNaN(v)) problems.push(`${p.label}: enter a number.`)
      else if (v < p.min || v > p.max) problems.push(`${p.label}: ${v} is out of range — allowed ${p.min} to ${p.max}.`)
    })
    return problems
  }

  function runGenerate() {
    const problems = paramProblems()
    if (problems.length > 0) {
      setParamError(problems.join('\n'))
      markStage(2, 'fail')
      return
    }
    setParamError(null)
    setError(null)
    setBusy(true)
    const body =
      choice.kind === 'template'
        ? { template: choice.item.id, params }
        : { blocks: choice.item.blocks, connections: choice.item.connections, expose_all: false, pin_names: choice.item.pin_names || {} }
    const url = choice.kind === 'template' ? `${API}/design/generate` : `${API}/system/compose`
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((res) => res.json())
      .then((data) => {
        setBusy(false)
        if (data.error) {
          // A bad connection or a bad parameter is caught HERE, at Stage 2 — never at the end
          setError(`Stage 2 failed: ${data.error}`)
          markStage(2, 'fail')
          return
        }
        setGenerated(data)
        const spec = data.spec
        const specProblems = []
        if (!spec) specProblems.push('No specification was generated.')
        if (spec && (!spec.inputs || spec.inputs.length === 0)) specProblems.push('Specification has no inputs.')
        if (spec && (!spec.outputs || spec.outputs.length === 0)) specProblems.push('Specification has no outputs.')
        if (spec && (!spec.behavior || spec.behavior.length === 0)) specProblems.push('Specification has no behaviour.')
        if (spec && !spec.top_module) specProblems.push('Specification has no top module.')
        if (specProblems.length > 0) {
          setSpecError(specProblems.join('\n'))
          markStage(3, 'fail')
          return
        }
        setSpecError(null)
        setProjectName(
          (spec.title || 'GUIDED_CHIP').split(' (')[0].toUpperCase().replace(/[^A-Z0-9]+/g, '_')
        )
        markStage(2, 'pass')
        goToStage(3)
      })
      .catch((err) => {
        setBusy(false)
        setError(`Stage 2 failed: ${String(err)}`)
        markStage(2, 'fail')
      })
  }

  function runCreateAndSimulate() {
    setError(null)
    setBusy(true)
    fetch(`${API}/design/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: projectName.trim() || 'GUIDED_CHIP',
        verilog_code: generated.verilog_code,
        testbench_code: generated.testbench_code,
        spec: generated.spec,
        vectors: choice.kind === 'preset' ? choice.item.vectors : undefined,
        settle_cycles: choice.kind === 'preset' ? choice.item.settle_cycles : undefined,
      }),
    })
      .then((res) => res.json())
      .then((created) => {
        if (created.error) {
          setBusy(false)
          setError(`Stage 4 failed at project creation: ${created.error}`)
          markStage(4, 'fail')
          return
        }
        setProjectId(created.id)
        return fetch(`${API}/projects/${created.id}/simulate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ verilog_code: generated.verilog_code, testbench_code: generated.testbench_code }),
        })
          .then((res) => res.json())
          .then((sim) => {
            setBusy(false)
            if (sim.error) {
              setError(`Stage 4 failed at simulation: ${sim.details || sim.error}`)
              markStage(4, 'fail')
              return
            }
            setSimResult(sim)
            markStage(3, 'pass')
            markStage(4, 'pass')
            goToStage(5)
          })
      })
      .catch((err) => {
        setBusy(false)
        setError(`Stage 4 failed: ${String(err)}`)
        markStage(4, 'fail')
      })
  }

  function resetAll() {
    setStage(1)
    setStageStatus(['current', 'pending', 'pending', 'pending', 'pending'])
    setIdea('')
    setMatches(null)
    setChoice(null)
    setParams({})
    setParamError(null)
    setGenerated(null)
    setSpecError(null)
    setProjectName('')
    setProjectId(null)
    setSimResult(null)
    setError(null)
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <h2 className="text-2xl font-semibold text-gray-800 mb-1">Guided idea-to-chip</h2>
      <p className="text-sm text-gray-500 mb-6 max-w-3xl">
        Type an idea in plain words. ChipTwin maps it to the blocks it already has, checks each stage before the
        next one unlocks, and creates a working project. It cannot invent a new chip type from words alone — if no
        block matches, it says so at Stage 1.
      </p>

      <div className="flex items-center gap-2 mb-8 flex-wrap">
        {STAGES.map((label, idx) => {
          const n = idx + 1
          const status = stageStatus[idx]
          return (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                  status === 'pass'
                    ? 'bg-green-500 text-white'
                    : status === 'fail'
                      ? 'bg-red-500 text-white'
                      : status === 'current'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                }`}
              >
                {status === 'pass' ? '✓' : status === 'fail' ? '✕' : n}
              </div>
              <span className={`text-sm ${n === stage ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>{label}</span>
              {n < STAGES.length && <span className="text-gray-300 mx-1">—</span>}
            </div>
          )
        })}
      </div>

      {loadError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4">{loadError}</div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4 whitespace-pre-wrap">{error}</div>
      )}

      {stage === 1 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-2xl">
          <label className="text-sm text-gray-500">Your idea, in plain words</label>
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            rows={3}
            placeholder="For example: Count button presses and show the count on a 7-segment display"
            className="w-full border border-gray-300 rounded px-3 py-2 mt-1 mb-4 text-sm"
          />
          <button
            onClick={runIdea}
            disabled={busy || !idea.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50 mb-4"
          >
            Find matching blocks
          </button>
          <div className="text-sm text-gray-500 mb-2">Try one of these:</div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_IDEAS.map((ex) => (
              <button
                key={ex}
                onClick={() => setIdea(ex)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded px-3 py-2 text-sm text-left"
              >
                {ex}
              </button>
            ))}
          </div>
          {matches && matches.length === 0 && (
            <div className="mt-4 text-sm text-gray-600">
              <div className="font-semibold mb-2">All blocks ChipTwin has today ({templates.length} templates, {presets.length} presets):</div>
              <ul className="list-disc ml-5">
                {templates.map((t) => (
                  <li key={t.id}>{t.name}</li>
                ))}
                {presets.map((p) => (
                  <li key={p.id}>{p.label} (system)</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {stage === 2 && matches && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-2xl">
          <h3 className="font-semibold text-gray-800 mb-1">Matching blocks</h3>
          <p className="text-sm text-gray-500 mb-4">
            Pick one. A template is one block; a preset is a ready-made system of blocks.
          </p>
          <div className="flex flex-col gap-2 mb-6">
            {matches.map((m) => (
              <button
                key={`${m.kind}:${m.item.id}`}
                onClick={() => chooseMatch(m)}
                className={`text-left border rounded-lg p-4 ${
                  choice === m ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-400'
                }`}
              >
                <div className="font-semibold text-gray-800">
                  {m.kind === 'template' ? m.item.name : `${m.item.label} (system)`}
                </div>
                <div className="text-sm text-gray-500">
                  {m.kind === 'template' ? m.item.description : `Blocks: ${m.item.blocks.map((b) => b.template).join(', ')}`}
                </div>
                <div className="text-xs text-gray-400 mt-1">Matched words: {m.matched.join(', ')}</div>
              </button>
            ))}
          </div>

          {choice && choice.kind === 'template' && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Parameters — checked now, against the allowed range</h4>
              {choice.item.params.map((p) => (
                <div key={p.key} className="mb-3">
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
          )}

          {choice && choice.kind === 'preset' && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Blocks in this system</h4>
              {choice.item.blocks.map((b) => (
                <div key={b.id} className="text-sm bg-gray-50 rounded px-3 py-2 mb-1 font-mono">
                  {b.id}: {b.template} {JSON.stringify(b.params)}
                </div>
              ))}
              <h4 className="text-sm font-semibold text-gray-600 mt-4 mb-2">Connections</h4>
              {choice.item.connections.map((c, i) => (
                <div key={i} className="text-sm bg-gray-50 rounded px-3 py-2 mb-1 font-mono">
                  {c.from} → {c.to}
                </div>
              ))}
              <p className="text-xs text-gray-400 mt-2">
                Connections are checked now, with the same width / direction check as System Builder — a wrong-width
                connection is rejected at this stage, not at the end.
              </p>
            </div>
          )}

          {paramError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4 whitespace-pre-wrap">{paramError}</div>
          )}

          <div className="flex gap-2">
            <button onClick={() => goToStage(1)} className="px-4 py-2 rounded text-gray-600 hover:bg-gray-100 text-sm">
              Back
            </button>
            <button
              onClick={runGenerate}
              disabled={!choice || busy}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
            >
              {busy ? 'Checking...' : 'Check & generate specification'}
            </button>
          </div>
        </div>
      )}

      {stage === 3 && generated && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-2xl">
          <h3 className="font-semibold text-gray-800 mb-1">{generated.spec.title}</h3>
          <p className="text-sm text-gray-600 mb-5">{generated.spec.summary}</p>
          <div className="grid grid-cols-2 gap-6 mb-5">
            <div>
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Inputs</h4>
              {generated.spec.inputs.map((p) => (
                <div key={p.name} className="text-sm bg-gray-50 rounded px-3 py-2 mb-1">
                  <span className="font-mono text-blue-700">{p.name}</span>
                  <span className="text-gray-400"> [{p.width}-bit]</span>
                </div>
              ))}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Outputs</h4>
              {generated.spec.outputs.map((p) => (
                <div key={p.name} className="text-sm bg-gray-50 rounded px-3 py-2 mb-1">
                  <span className="font-mono text-green-700">{p.name}</span>
                  <span className="text-gray-400"> [{p.width}-bit]</span>
                </div>
              ))}
            </div>
          </div>
          <h4 className="text-sm font-semibold text-gray-600 mb-2">Behaviour</h4>
          <ul className="list-disc ml-5 text-sm text-gray-600 mb-6">
            {generated.spec.behavior.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          {specError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4 whitespace-pre-wrap">{specError}</div>
          )}
          <label className="text-sm text-gray-500">Project name</label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 mt-1 mb-6 text-sm"
          />
          <div className="flex gap-2">
            <button onClick={() => goToStage(2)} className="px-4 py-2 rounded text-gray-600 hover:bg-gray-100 text-sm">
              Back
            </button>
            <button
              onClick={runCreateAndSimulate}
              disabled={busy}
              className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
            >
              {busy ? 'Creating & simulating...' : 'Create project & run smoke test'}
            </button>
          </div>
        </div>
      )}

      {stage === 5 && projectId && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-2xl">
          <h3 className="font-semibold text-gray-800 mb-1">Done — your chip passed its smoke test ✓</h3>
          <p className="text-sm text-gray-600 mb-4">
            Project <span className="font-mono">{projectName}</span> was created and its simulation ran with no
            error. That is Stage 4 — it is a smoke test, not a full verification. The full flow is next.
          </p>
          {simResult && (
            <div className="text-sm bg-gray-50 rounded px-3 py-2 mb-4 font-mono whitespace-pre-wrap">
              {typeof simResult === 'string' ? simResult : JSON.stringify(simResult, null, 2).slice(0, 800)}
            </div>
          )}
          <h4 className="text-sm font-semibold text-gray-600 mb-2">Next steps — each only runs after the one before it passes</h4>
          <ul className="text-sm text-gray-600 mb-6">
            <li>✓ Stage 4 — RTL simulation: PASS</li>
            <li>○ Synthesis: NOT RUN — open the project, Synthesis tab</li>
            <li>○ Timing: NOT RUN — after synthesis passes</li>
            <li>○ OpenLane flow to GDSII: NOT RUN — after timing passes</li>
            <li>○ Signoff (DRC / LVS / power): NOT RUN — after the flow passes</li>
          </ul>
          <div className="flex gap-2">
            <a
              href={`/project/${projectId}`}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm"
            >
              Open the project
            </a>
            <button onClick={resetAll} className="px-4 py-2 rounded text-gray-600 hover:bg-gray-100 text-sm">
              Start another idea
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default GuidedWizard