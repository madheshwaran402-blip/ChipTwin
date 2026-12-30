import { useState, useEffect, useRef } from 'react'
import VirtualLED from './VirtualLED'
import VirtualLEDBank from './VirtualLEDBank'
import VirtualUART from './VirtualUART'
import VirtualSevenSegment from './VirtualSevenSegment'
import VirtualSerialUART from './VirtualSerialUART'
import VirtualSPI from './VirtualSPI'

function SystemView({ projectId, waveform: externalWaveform }) {
  const [ports, setPorts] = useState([])
  const [pinMap, setPinMap] = useState({})
  const [projectCode, setProjectCode] = useState({ verilog: '', testbench: '' })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [localWaveform, setLocalWaveform] = useState(null)
  const [simBusy, setSimBusy] = useState(false)
  const [simError, setSimError] = useState(null)

  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const intervalRef = useRef(null)

  // A waveform from a fresh Simulation-tab run wins; otherwise use one from "Run saved testbench"
  const waveform = externalWaveform || localWaveform

  useEffect(() => {
    setLoading(true)
    setLoadError(null)
    Promise.all([
      fetch(`http://localhost:5000/api/projects/${projectId}/pins`).then((res) => res.json()),
      fetch(`http://localhost:5000/api/projects/${projectId}`).then((res) => res.json()),
    ])
      .then(([pinData, project]) => {
        setLoading(false)
        if (pinData.error) {
          setLoadError(pinData.error)
          return
        }
        let saved = {}
        try {
          saved = project.pin_map_json ? JSON.parse(project.pin_map_json) : {}
        } catch (e) {
          saved = {}
        }
        setPorts(pinData.ports)
        setPinMap(saved)
        setProjectCode({
          verilog: project.verilog_code || '',
          testbench: project.testbench_code || '',
        })
      })
      .catch((err) => {
        setLoading(false)
        setLoadError(String(err))
      })
  }, [projectId])

  useEffect(() => {
    return () => clearInterval(intervalRef.current)
  }, [])

  const connectedPorts = ports.filter((p) => pinMap[p.name] && pinMap[p.name] !== 'none')

  function getSignal(name) {
    return waveform?.find((s) => s.name === name)
  }

  function findSignal(base) {
    return waveform?.find((s) => s.name === base || s.name.endsWith(`_${base}`))
  }

  function valueAtTime(signal, time) {
    if (!signal || signal.values.length === 0) return '0'
    let result = signal.values[0].value
    for (const v of signal.values) {
      if (v.time > time) break
      result = v.value
    }
    return result
  }

    function getMaxTime() {
    let max = 10
    ;(waveform || []).forEach((signal) => {
      signal.values.forEach((v) => {
        if (v.time > max) max = v.time
      })
    })
    return max
  }

  const maxTime = getMaxTime()
  const playStep = Math.max(1, Math.ceil(maxTime / 100))

  function handlePlay() {
    setPlaying(true)
    setCurrentTime(0)
    let t = 0
    intervalRef.current = setInterval(() => {
      t += playStep
      if (t > maxTime) {
        clearInterval(intervalRef.current)
        setCurrentTime(maxTime)
        setPlaying(false)
        return
      }
      setCurrentTime(t)
    }, 150)
  }

  function handleStop() {
    clearInterval(intervalRef.current)
    setPlaying(false)
  }

  function handleScrub(e) {
    setCurrentTime(parseInt(e.target.value, 10))
  }

  function runSavedTestbench() {
    if (!projectCode.verilog || !projectCode.testbench) {
      setSimError('This project has no saved Verilog and testbench yet. Run a simulation in the Simulation tab first.')
      return
    }
    setSimBusy(true)
    setSimError(null)
    fetch(`http://localhost:5000/api/projects/${projectId}/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        verilog_code: projectCode.verilog,
        testbench_code: projectCode.testbench,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setSimBusy(false)
        if (data.error) {
          setSimError(data.details || data.error)
        } else if (!data.waveform) {
          setSimError('The simulation ran but produced no waveform. Make sure the testbench has $dumpfile and $dumpvars.')
        } else {
          setLocalWaveform(data.waveform)
        }
      })
      .catch((err) => {
        setSimBusy(false)
        setSimError(String(err))
      })
  }

  if (loading) {
    return <div className="text-gray-400 text-sm">Loading system...</div>
  }

  if (loadError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3">
        {loadError} (Save Verilog in the Synthesis tab or create the project from Design Studio first.)
      </div>
    )
  }

  if (connectedPorts.length === 0) {
    return (
      <div className="text-gray-400 text-sm">
        No pins connected yet. Open "Pin Map", connect at least one output to a peripheral, and save.
      </div>
    )
  }

  if (!waveform || waveform.length === 0) {
    return (
      <div>
        <p className="text-gray-500 text-sm mb-3">
          No simulation data in memory. Run the simulation from the Simulation tab, or replay this project's saved
          testbench here.
        </p>
        <button
          onClick={runSavedTestbench}
          disabled={simBusy}
          className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
        >
          {simBusy ? 'Simulating...' : 'Run saved testbench'}
        </button>
        {simError && (
          <div className="mt-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 whitespace-pre-wrap font-mono">
            {simError}
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={playing ? handleStop : handlePlay}
          className={`py-2 px-4 rounded text-sm text-white ${
            playing ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {playing ? 'Stop' : 'Play System'}
        </button>
        <span className="text-xs text-gray-400 font-mono">t = {currentTime} / {maxTime}</span>
      </div>

      <input
        type="range"
        min="0"
        max={maxTime}
        value={currentTime}
        onChange={handleScrub}
        disabled={playing}
        className="w-full mb-6"
      />

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {connectedPorts.map((port) => {
          const signal = getSignal(port.name)
          const value = valueAtTime(signal, currentTime)
          const peripheral = pinMap[port.name]

          return (
            <div key={port.name} className="bg-gray-100 rounded-lg p-4 flex flex-col items-center">
              <span className="text-xs text-gray-500 font-mono mb-2">{port.name}</span>
              {peripheral === 'spi_bus' ? (
  (() => {
    const sclkSig = findSignal('sclk')
    const csSig = findSignal('cs_n')
    if (!sclkSig || !csSig) {
      return (
        <div className="text-gray-400 text-xs">
          SPI Bus needs sclk and cs_n signals in the waveform
          {!sclkSig ? ' (sclk not found)' : ''}
          {!csSig ? ' (cs_n not found)' : ''}
        </div>
      )
    }
    return <VirtualSPI sclk={sclkSig} mosi={signal} cs_n={csSig} currentTime={currentTime} label={port.name} />
  })()
) : peripheral === 'uart_serial' ? (
                <VirtualSerialUART signal={signal} currentTime={currentTime} label={port.name} />
              ) : peripheral === 'seven_seg' ? (
                <VirtualSevenSegment value={value} label={port.name} />
              ) : peripheral === 'uart' ? (
                <VirtualUART
                  receivedBytes={
                    signal
                      ? signal.values
                          .filter((v) => v.time <= currentTime)
                          .map((v) => parseInt(v.value, 2))
                          .filter((n) => !isNaN(n))
                      : []
                  }
                />
              ) : peripheral === 'led_bank' ? (
                <VirtualLEDBank value={value} width={port.width} label={port.name} />
              ) : (
                <VirtualLED on={value === '1'} label={`${port.name} = ${value}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default SystemView