import { useState, useEffect, useRef } from 'react'
import VirtualLED from './VirtualLED'
import VirtualLEDBank from './VirtualLEDBank'
import VirtualUART from './VirtualUART'

function SystemView({ waveform, pinMap, ports }) {
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const intervalRef = useRef(null)

  const connectedPorts = ports.filter((p) => pinMap[p.name] && pinMap[p.name] !== 'none')

  useEffect(() => {
    return () => clearInterval(intervalRef.current)
  }, [])

  function getSignal(name) {
    return waveform?.find((s) => s.name === name)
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
    connectedPorts.forEach((p) => {
      const signal = getSignal(p.name)
      if (signal) {
        signal.values.forEach((v) => {
          if (v.time > max) max = v.time
        })
      }
    })
    return max
  }

  const maxTime = getMaxTime()

  function handlePlay() {
    setPlaying(true)
    setCurrentTime(0)
    let t = 0
    intervalRef.current = setInterval(() => {
      t += 1
      if (t > maxTime) {
        clearInterval(intervalRef.current)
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

  if (connectedPorts.length === 0) {
    return (
      <div className="text-gray-400 text-sm">
        No pins connected yet — use the Pin Map above to connect at least one output to a peripheral.
      </div>
    )
  }

  if (!waveform || waveform.length === 0) {
    return (
      <div className="text-gray-400 text-sm">
        Run a simulation (Simulation tab) first to get waveform data for the System View.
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
              {peripheral === 'uart' ? (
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