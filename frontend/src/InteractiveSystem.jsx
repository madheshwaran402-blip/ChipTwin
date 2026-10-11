import { useState, useEffect, useRef } from 'react'
import VirtualLED from './VirtualLED'
import VirtualLEDBank from './VirtualLEDBank'
import WaveformViewer from './WaveformViewer'
import VirtualSevenSegment from './VirtualSevenSegment'

const isClock = (n) => /clk|clock/i.test(n)
const isReset = (n) => /^(reset|rst|rst_n|resetn|reset_n|rstn|nrst)$/i.test(n)

function InteractiveSystem({ projectId }) {
  const [ports, setPorts] = useState([])
  const [moduleName, setModuleName] = useState('')
  const [values, setValues] = useState({})
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [pinError, setPinError] = useState(null)
  const [running, setRunning] = useState(false)
  const reqId = useRef(0)
  const timer = useRef(null)

  useEffect(() => {
    setPinError(null)
    fetch(`http://localhost:5000/api/projects/${projectId}/pins`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setPinError(data.error)
          return
        }
        setModuleName(data.module_name)
        const initial = {}
        data.ports
          .filter((p) => p.direction === 'input' && !isClock(p.name))
          .forEach((p) => {
            initial[p.name] = isReset(p.name) ? 'release' : 0
          })
        setValues(initial)
        setPorts(data.ports)
      })
      .catch((err) => setPinError(String(err)))
  }, [projectId])

  function toPayload() {
    const payload = {}
    ports
      .filter((p) => p.direction === 'input' && !isClock(p.name))
      .forEach((p) => {
        if (isReset(p.name)) {
          payload[p.name] = values[p.name] === 'hold' ? 'hold' : 'release'
        } else {
          payload[p.name] = Number(values[p.name] || 0).toString(2)
        }
      })
    return payload
  }

  function runTest() {
    const id = ++reqId.current
    setRunning(true)
    fetch(`http://localhost:5000/api/projects/${projectId}/live-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input_values: toPayload() }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (id !== reqId.current) return // a newer request replaced this one
        setRunning(false)
        if (data.error) {
          setError(data.details || data.error)
          return
        }
        setError(null)
        setResult(data)
      })
      .catch((err) => {
        if (id !== reqId.current) return
        setRunning(false)
        setError(String(err))
      })
  }

  // Re-run (debounced) whenever any control changes
  useEffect(() => {
    if (ports.length === 0) return
    clearTimeout(timer.current)
    timer.current = setTimeout(runTest, 250)
    return () => clearTimeout(timer.current)
  }, [values, ports])

  function setValue(name, v) {
    setValues((prev) => ({ ...prev, [name]: v }))
  }

  function renderControl(p) {
    if (isClock(p.name)) {
      return <span className="text-xs text-gray-400">driven automatically (10 time-unit period)</span>
    }

    if (isReset(p.name)) {
      const held = values[p.name] === 'hold'
      return (
        <button
          onClick={() => setValue(p.name, held ? 'release' : 'hold')}
          className={`px-3 py-1 rounded text-xs font-medium ${
            held ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'
          }`}
        >
          {held ? 'HELD (reset active)' : 'Released'}
        </button>
      )
    }

    if (p.width === 1) {
      const on = Number(values[p.name]) === 1
      return (
        <button
          onClick={() => setValue(p.name, on ? 0 : 1)}
          className={`px-3 py-1 rounded text-xs font-medium ${
            on ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'
          }`}
        >
          {on ? 'ON (1)' : 'OFF (0)'}
        </button>
      )
    }

    const max = 2 ** p.width - 1
    const v = Number(values[p.name] || 0)

    if (p.width <= 16) {
      return (
        <div className="flex items-center gap-3">
          <input
            type="range"
            min="0"
            max={max}
            value={v}
            onChange={(e) => setValue(p.name, parseInt(e.target.value, 10))}
            className="w-48"
          />
          <span className="text-xs font-mono text-gray-600 w-44">
            {v} = {v.toString(2).padStart(p.width, '0')}b
          </span>
        </div>
      )
    }

    return (
      <input
        type="number"
        min="0"
        max={max}
        value={v}
        onChange={(e) => setValue(p.name, Math.max(0, parseInt(e.target.value || '0', 10)))}
        className="border border-gray-300 rounded px-2 py-1 text-sm w-40 font-mono"
      />
    )
  }

  if (pinError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3">
        {pinError} (Save Verilog in the Synthesis tab or create the project from Design Studio first.)
      </div>
    )
  }

  if (ports.length === 0) {
    return <div className="text-gray-400 text-sm">Loading chip pins...</div>
  }

  const inputPorts = ports.filter((p) => p.direction === 'input')
  const outputPorts = ports.filter((p) => p.direction === 'output')

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-gray-600">
          Chip: <span className="font-mono text-gray-800">{moduleName}</span>
        </h4>
        <span className="text-xs text-gray-400">{running ? 'Simulating...' : 'Up to date'}</span>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Inputs (you control these)</h5>
          <div className="flex flex-col gap-2">
            {inputPorts.map((p) => (
              <div key={p.name} className="bg-gray-50 rounded px-3 py-2">
                <div className="text-sm font-mono mb-1">
                  {p.name} <span className="text-gray-400">[{p.width}-bit]</span>
                </div>
                {renderControl(p)}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Outputs (the chip drives these)</h5>
          <div className="grid grid-cols-2 gap-4">
            {outputPorts.map((p) => {
              const raw = result?.outputs?.[p.name] ?? 'x'
              return (
                <div key={p.name} className="bg-gray-100 rounded-lg p-4 flex flex-col items-center">
                                    {p.width === 1 ? (
                    <VirtualLED on={raw === '1'} label={`${p.name} = ${raw}`} />
                  ) : p.width === 7 && /seg/i.test(p.name) ? (
                    <VirtualSevenSegment value={raw} label={p.name} />
                  ) : (
                    <VirtualLEDBank value={raw} width={p.width} label={p.name} />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 whitespace-pre-wrap font-mono">
          {error}
        </div>
      )}

      {result?.waveform && (
        <div className="mt-6">
          <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Waveform of the last run</h5>
          <WaveformViewer signals={result.waveform} />
        </div>
      )}

      <p className="text-xs text-gray-400 mt-4">
        Every change re-runs a short simulation: reset pulse, then 60 time units of clock. Outputs show where the
        chip settles. A counter with enable on will always read 6, because the run length is fixed.
      </p>
    </div>
  )
}

export default InteractiveSystem