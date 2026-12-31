import { useState, useEffect, useRef } from 'react'
import VirtualLED from './VirtualLED'
import WaveformViewer from './WaveformViewer'

const isClock = (n) => /clk|clock/i.test(n)
const isReset = (n) => /^(reset|rst|rst_n|resetn|reset_n|rstn|nrst)$/i.test(n)

function GpioBoard({ projectId }) {
  const [ports, setPorts] = useState([])
  const [moduleName, setModuleName] = useState('')
  const [gpioIn, setGpioIn] = useState('')
  const [gpioOut, setGpioOut] = useState('')
  const [savedMap, setSavedMap] = useState(null)
  const [switchOn, setSwitchOn] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [mapError, setMapError] = useState(null)
  const [running, setRunning] = useState(false)
  const [saving, setSaving] = useState(false)
  const [events, setEvents] = useState([])
  const [loadError, setLoadError] = useState(null)
  const reqId = useRef(0)
  const eventNo = useRef(0)

  useEffect(() => {
    setLoadError(null)
    Promise.all([
      fetch(`http://localhost:5000/api/projects/${projectId}/pins`).then((res) => res.json()),
      fetch(`http://localhost:5000/api/projects/${projectId}`).then((res) => res.json()),
    ])
      .then(([pinData, project]) => {
        if (pinData.error) {
          setLoadError(pinData.error)
          return
        }
        setModuleName(pinData.module_name)
        setPorts(pinData.ports)
        let saved = {}
        try {
          saved = project.pin_map_json ? JSON.parse(project.pin_map_json) : {}
        } catch (e) {
          saved = {}
        }
        if (saved.gpio_in) setGpioIn(saved.gpio_in)
        if (saved.gpio_out) setGpioOut(saved.gpio_out)
        if (saved.gpio_in || saved.gpio_out) {
          setSavedMap({ gpio_in: saved.gpio_in || '', gpio_out: saved.gpio_out || '' })
        }
      })
      .catch((err) => setLoadError(String(err)))
  }, [projectId])

  function portByName(name) {
    return ports.find((p) => p.name === name)
  }

  function mappingProblems() {
    const problems = []
    if (!gpioIn) problems.push('No GPIO input mapped yet — pick a 1-bit input port for the switch.')
    if (!gpioOut) problems.push('No GPIO output mapped yet — pick a 1-bit output port for the LED.')
    const inPort = portByName(gpioIn)
    const outPort = portByName(gpioOut)
    if (gpioIn && !inPort) problems.push(`GPIO input "${gpioIn}" is not a port of this chip.`)
    if (gpioOut && !outPort) problems.push(`GPIO output "${gpioOut}" is not a port of this chip.`)
    if (inPort && inPort.direction !== 'input') {
      problems.push(`"${gpioIn}" is an output, not an input — a switch cannot drive an output. Pick an input port.`)
    }
    if (outPort && outPort.direction !== 'output') {
      problems.push(`"${gpioOut}" is an input, not an output — an LED cannot be driven by an input. Pick an output port.`)
    }
    if (inPort && inPort.width !== 1) {
      problems.push(`"${gpioIn}" is ${inPort.width}-bit — a switch is 1-bit. Pick a 1-bit input port.`)
    }
    if (outPort && outPort.width !== 1) {
      problems.push(`"${gpioOut}" is ${outPort.width}-bit — an LED is 1-bit. Pick a 1-bit output port.`)
    }
    if (inPort && isClock(inPort.name)) {
      problems.push(`"${gpioIn}" is a clock — the clock is driven automatically. Pick a data input port.`)
    }
    if (inPort && isReset(inPort.name)) {
      problems.push(`"${gpioIn}" is a reset — reset is released automatically. Pick a data input port.`)
    }
    return problems
  }

  function runBoard(nextSwitch) {
    const problems = mappingProblems()
    if (problems.length > 0) {
      setMapError(problems.join('\n'))
      return
    }
    setMapError(null)
    const id = ++reqId.current
    setRunning(true)
    const payload = {}
    ports
      .filter((p) => p.direction === 'input' && !isClock(p.name))
      .forEach((p) => {
        if (isReset(p.name)) payload[p.name] = 'release'
        else if (p.name === gpioIn) payload[p.name] = nextSwitch ? '1' : '0'
        else payload[p.name] = '0'
      })
    const ledBefore = result?.outputs?.[gpioOut] ?? 'x'
    fetch(`http://localhost:5000/api/projects/${projectId}/live-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input_values: payload }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (id !== reqId.current) return
        setRunning(false)
        if (data.error) {
          setError(data.details || data.error)
          return
        }
        setError(null)
        setResult(data)
        const ledAfter = data.outputs?.[gpioOut] ?? 'x'
        eventNo.current += 1
        const time = new Date().toLocaleTimeString()
        const newEvents = [
          {
            n: eventNo.current,
            time,
            text: `Switch ${gpioIn} ${nextSwitch ? '0 -> 1 (ON)' : '1 -> 0 (OFF)'}`,
          },
        ]
        if (ledAfter !== ledBefore) {
          eventNo.current += 1
          newEvents.push({
            n: eventNo.current,
            time,
            text: `LED ${gpioOut} ${ledBefore} -> ${ledAfter}`,
          })
        } else {
          eventNo.current += 1
          newEvents.push({
            n: eventNo.current,
            time,
            text: `LED ${gpioOut} stays ${ledAfter} (debouncer needs 4 stable clocks)`,
          })
        }
        setEvents((prev) => [...prev, ...newEvents])
      })
      .catch((err) => {
        if (id !== reqId.current) return
        setRunning(false)
        setError(String(err))
      })
  }

  function flipSwitch() {
    const next = !switchOn
    setSwitchOn(next)
    runBoard(next)
  }

  function handleSave() {
    const problems = mappingProblems()
    if (problems.length > 0) {
      setMapError(problems.join('\n'))
      return
    }
    setMapError(null)
    setSaving(true)
    fetch(`http://localhost:5000/api/projects/${projectId}`)
      .then((res) => res.json())
      .then((project) => {
        let saved = {}
        try {
          saved = project.pin_map_json ? JSON.parse(project.pin_map_json) : {}
        } catch (e) {
          saved = {}
        }
        const merged = { ...saved, gpio_in: gpioIn, gpio_out: gpioOut }
        return fetch(`http://localhost:5000/api/projects/${projectId}/pin-map`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin_map: merged }),
        })
      })
      .then((res) => res.json())
      .then(() => {
        setSaving(false)
        setSavedMap({ gpio_in: gpioIn, gpio_out: gpioOut })
      })
      .catch((err) => {
        setSaving(false)
        setError(String(err))
      })
  }

  if (loadError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3">
        {loadError} (Save Verilog in the Synthesis tab or create the project from Design Studio first.)
      </div>
    )
  }

  if (ports.length === 0) {
    return <div className="text-gray-400 text-sm">Loading chip pins...</div>
  }

  const inputPorts = ports.filter((p) => p.direction === 'input' && !isClock(p.name) && !isReset(p.name))
  const outputPorts = ports.filter((p) => p.direction === 'output')
  const ledValue = result?.outputs?.[gpioOut] ?? 'x'
  const mapped = gpioIn && gpioOut && mappingProblems().length === 0

  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-600 mb-1">
        GPIO Board — Chip: <span className="font-mono text-gray-800">{moduleName}</span>
      </h4>
      <p className="text-xs text-gray-400 mb-4">
        One switch → one GPIO input, one GPIO output → one LED. Every switch flip re-runs a short
        simulation (reset pulse, then 60 time units of clock) and the LED shows where the chip settles.
        This is not a timer animation — the waveform below is the real simulation.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-50 rounded px-3 py-3">
          <label className="text-xs font-semibold text-gray-500 uppercase block mb-2">GPIO input — switch</label>
          <select
            value={gpioIn}
            onChange={(e) => setGpioIn(e.target.value)}
            className="border border-gray-300 rounded px-2 py-2 text-sm font-mono w-full"
          >
            <option value="">— pick a 1-bit input —</option>
            {inputPorts.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} [{p.width}-bit]
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-400 mt-2">For the debouncer demo, pick <span className="font-mono">noisy_in</span>.</p>
        </div>
        <div className="bg-gray-50 rounded px-3 py-3">
          <label className="text-xs font-semibold text-gray-500 uppercase block mb-2">GPIO output — LED</label>
          <select
            value={gpioOut}
            onChange={(e) => setGpioOut(e.target.value)}
            className="border border-gray-300 rounded px-2 py-2 text-sm font-mono w-full"
          >
            <option value="">— pick a 1-bit output —</option>
            {outputPorts.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} [{p.width}-bit]
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-400 mt-2">For the debouncer demo, pick <span className="font-mono">clean_out</span>.</p>
        </div>
      </div>

      {mapError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4 whitespace-pre-wrap">
          {mapError}
        </div>
      )}

      {savedMap && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded p-3 mb-4">
          Saved mapping loaded: switch → <span className="font-mono">{savedMap.gpio_in || '—'}</span>, LED →{' '}
          <span className="font-mono">{savedMap.gpio_out || '—'}</span>
        </div>
      )}

      <button
        onClick={handleSave}
        disabled={saving || !gpioIn || !gpioOut}
        className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50 mb-6"
      >
        {saving ? 'Saving...' : 'Save GPIO Mapping'}
      </button>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-gray-50 rounded-lg p-6 flex flex-col items-center">
          <div className="text-xs font-semibold text-gray-500 uppercase mb-3">Switch — GPIO input</div>
          <button
            onClick={flipSwitch}
            disabled={!mapped || running}
            className={`px-6 py-3 rounded text-sm font-semibold text-white ${
              switchOn ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-500 hover:bg-gray-600'
            } disabled:opacity-50`}
          >
            {switchOn ? 'ON (1)' : 'OFF (0)'}
          </button>
          <div className="text-xs text-gray-500 font-mono mt-3">
            {gpioIn ? `${gpioIn} = ${switchOn ? '1' : '0'}` : 'No input mapped yet'}
          </div>
          <div className="text-xs text-gray-400 mt-1">{running ? 'Simulating...' : 'Up to date'}</div>
        </div>
        <div className="bg-gray-100 rounded-lg p-6 flex flex-col items-center">
          <div className="text-xs font-semibold text-gray-500 uppercase mb-3">LED — GPIO output</div>
          <VirtualLED on={ledValue === '1'} label={`${gpioOut || '—'} = ${ledValue}`} />
          <div className="text-xs text-gray-400 mt-3">
            {mapped
              ? 'LED changes only when the simulated output changes.'
              : 'Map a 1-bit output first, then flip the switch.'}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4 whitespace-pre-wrap font-mono">
          {error}
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h5 className="text-xs font-semibold text-gray-500 uppercase">Event log</h5>
          <button
            onClick={() => setEvents([])}
            className="text-xs text-gray-500 underline"
          >
            Clear log
          </button>
        </div>
        {events.length === 0 ? (
          <p className="text-xs text-gray-400">No events yet — flip the switch. Each flip logs the switch change and the LED change.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b">
                <th className="py-1 pr-2">#</th>
                <th className="py-1 pr-2">Time</th>
                <th className="py-1">Event</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.n} className="border-b border-gray-100">
                  <td className="py-1 pr-2 font-mono text-xs">{e.n}</td>
                  <td className="py-1 pr-2 font-mono text-xs">{e.time}</td>
                  <td className="py-1 font-mono text-xs">{e.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {result?.waveform && (
        <div>
          <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Waveform of the last run</h5>
          <WaveformViewer signals={result.waveform} />
          <p className="text-xs text-gray-400 mt-2">
            Check the waveform: the LED output changes only after the input has been stable for 4 clocks.
            That is the debouncer working — and it is why the event log and the waveform agree.
          </p>
        </div>
      )}
    </div>
  )
}

export default GpioBoard