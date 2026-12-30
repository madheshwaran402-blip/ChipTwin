import { useState, useEffect } from 'react'

const PERIPHERAL_OPTIONS = [
  { value: 'none', label: 'Not connected' },
  { value: 'led', label: 'LED (1-bit)' },
  { value: 'led_bank', label: 'LED Bank (multi-bit)' },
    { value: 'uart', label: 'UART Receiver (8-bit only)' },
    { value: 'seven_seg', label: '7-Segment Display (7-bit only)' },
  { value: 'uart_serial', label: 'UART Serial Line (1-bit, decoded)' },
  { value: 'spi_bus', label: 'SPI Bus (decoded)' },
]

function PinMapper({ projectId, onSaved }) {
  const [ports, setPorts] = useState([])
  const [moduleName, setModuleName] = useState('')
  const [pinMap, setPinMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const [inputValues, setInputValues] = useState({})
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [testError, setTestError] = useState(null)

  useEffect(() => {
    loadPins()
  }, [projectId])

  function loadPins() {
    setLoading(true)
    setError(null)
    Promise.all([
      fetch(`http://localhost:5000/api/projects/${projectId}/pins`).then((res) => res.json()),
      fetch(`http://localhost:5000/api/projects/${projectId}`).then((res) => res.json()),
    ])
      .then(([pinData, project]) => {
        setLoading(false)
        if (pinData.error) {
          setError(pinData.error)
          return
        }

        let saved = {}
        try {
          saved = project.pin_map_json ? JSON.parse(project.pin_map_json) : {}
        } catch (e) {
          saved = {}
        }

        setModuleName(pinData.module_name)
        setPorts(pinData.ports)

        const initial = {}
        pinData.ports.forEach((p) => {
          initial[p.name] = saved[p.name] || 'none'
        })
        setPinMap(initial)
      })
      .catch((err) => {
        setLoading(false)
        setError(String(err))
      })
  }

  function updatePin(portName, value) {
    setPinMap((prev) => ({ ...prev, [portName]: value }))
  }

  function updateInputValue(name, value) {
    setInputValues((prev) => ({ ...prev, [name]: value }))
  }

  function handleSave() {
    setSaving(true)
    fetch(`http://localhost:5000/api/projects/${projectId}/pin-map`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin_map: pinMap }),
    })
      .then((res) => res.json())
      .then(() => {
        setSaving(false)
        if (onSaved) onSaved(pinMap, ports)
      })
      .catch((err) => {
        setSaving(false)
        setError(String(err))
      })
  }

  function handleQuickTest() {
    setTesting(true)
    setTestError(null)
    fetch(`http://localhost:5000/api/projects/${projectId}/quick-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input_values: inputValues }),
    })
      .then((res) => res.json())
      .then((data) => {
        setTesting(false)
        if (data.error) setTestError(data.details || data.error)
        else setTestResult(data)
      })
      .catch((err) => {
        setTesting(false)
        setTestError(String(err))
      })
  }

  if (loading) return <div className="text-gray-400 text-sm">Loading pins...</div>
  if (error) return <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3">{error}</div>

  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-600 mb-3">
        Module: <span className="font-mono text-gray-800">{moduleName}</span>
      </h4>

      <div className="flex flex-col gap-2 mb-4">
        {ports.map((port) => (
          <div
            key={port.name}
            className="flex items-center justify-between bg-gray-50 rounded px-3 py-2"
          >
            <div className="text-sm font-mono">
              <span className={port.direction === 'output' ? 'text-green-700' : 'text-blue-700'}>
                {port.direction}
              </span>{' '}
              {port.name}
              <span className="text-gray-400"> [{port.width}-bit]</span>
            </div>

            {port.direction === 'output' ? (
              <select
                value={pinMap[port.name] || 'none'}
                onChange={(e) => updatePin(port.name, e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                                {PERIPHERAL_OPTIONS.filter(
                  (opt) =>
                                        (opt.value !== 'uart' || port.width === 8) &&
                    (opt.value !== 'seven_seg' || port.width === 7) &&
                    (opt.value !== 'uart_serial' || port.width === 1) &&
                    (opt.value !== 'spi_bus' || port.width === 1) 
                ).map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder={
                  port.name.toLowerCase().includes('clk') || port.name.toLowerCase().includes('clock')
                    ? '"clock" or a value'
                    : 'binary value, e.g. 0 or 101'
                }
                value={inputValues[port.name] || ''}
                onChange={(e) => updateInputValue(port.name, e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm w-40 font-mono"
              />
            )}
          </div>
        ))}
      </div>

      <button
        onClick={handleQuickTest}
        disabled={testing}
        className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50 mb-4"
      >
        {testing ? 'Testing...' : 'Run Quick Test with These Inputs'}
      </button>

      {testError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4 whitespace-pre-wrap font-mono">
          {testError}
        </div>
      )}

      {testResult && (
        <div className="bg-gray-900 text-yellow-300 text-xs rounded p-4 mb-4 whitespace-pre-wrap font-mono">
          {testResult.output}
        </div>
      )}

      <p className="text-xs text-gray-400 mb-3">
        Output pins can be connected to a peripheral (saved with the project and restored when you come back). Input
        pins can be given test values and run with "Run Quick Test". For live controls, use the Interactive view.
      </p>

      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Pin Map'}
      </button>
    </div>
  )
}

export default PinMapper