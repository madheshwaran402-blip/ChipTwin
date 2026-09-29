import { useState, useEffect, useRef } from 'react'
import VirtualLED from './VirtualLED'
import VirtualLEDBank from './VirtualLEDBank'
import VirtualOscilloscope from './VirtualOscilloscope'
import VirtualUART from './VirtualUART'

function VirtualHardwareLab({ waveform }) {
  const [selectedSignal, setSelectedSignal] = useState('')
  const [currentValue, setCurrentValue] = useState('0')
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const intervalRef = useRef(null)
    const [peripheralMode, setPeripheralMode] = useState('led')

  useEffect(() => {
    if (waveform && waveform.length > 0 && !selectedSignal) {
      setSelectedSignal(waveform[0].name)
    }
  }, [waveform])

  useEffect(() => {
    return () => clearInterval(intervalRef.current)
  }, [])

  function getSignal() {
    return waveform?.find((s) => s.name === selectedSignal)
  }

  function getMaxTime() {
    const signal = getSignal()
    if (!signal || signal.values.length === 0) return 10
    return Math.max(...signal.values.map((v) => v.time), 10)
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

    function getReceivedBytes() {
    if (!signal) return []
    return signal.values
      .filter((v) => v.time <= currentTime)
      .map((v) => parseInt(v.value, 2))
      .filter((n) => !isNaN(n))
  }

  function handlePlay() {
    const signal = getSignal()
    if (!signal) return

    const maxTime = getMaxTime()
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
      setCurrentValue(valueAtTime(signal, t))
    }, 150)
  }

  function handleStop() {
    clearInterval(intervalRef.current)
    setPlaying(false)
  }

  function handleScrub(e) {
    const signal = getSignal()
    if (!signal) return
    const t = parseInt(e.target.value, 10)
    setCurrentTime(t)
    setCurrentValue(valueAtTime(signal, t))
  }

  if (!waveform || waveform.length === 0) {
    return (
      <div className="text-gray-400 text-sm">
        Run a simulation with a waveform first (Simulation tab) to use the virtual hardware lab.
      </div>
    )
  }

  const signal = getSignal()
  const isMultiBit = signal && signal.width !== '1'
  const maxTime = getMaxTime()

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <label className="text-sm text-gray-500">Signal:</label>
        <select
          value={selectedSignal}
          onChange={(e) => setSelectedSignal(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm font-mono"
        >
          {waveform.map((s) => (
            <option key={s.name} value={s.name}>{s.name}</option>
          ))}
        </select>

        <button
          onClick={playing ? handleStop : handlePlay}
          className={`py-2 px-4 rounded text-sm text-white ${
            playing ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {playing ? 'Stop' : 'Play Simulation'}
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
        className="w-full mb-4"
      />

            <div className="flex items-center gap-2 mb-3">
        <label className="text-sm text-gray-500">Peripheral view:</label>
        <select
          value={peripheralMode}
          onChange={(e) => setPeripheralMode(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1 text-sm"
        >
          <option value="led">LED / LED Bank</option>
          {isMultiBit && parseInt(signal.width, 10) === 8 && (
            <option value="uart">UART Receiver</option>
          )}
        </select>
      </div>

      <div className="bg-gray-100 rounded-lg p-8 flex items-center justify-center mb-4">
        {peripheralMode === 'uart' ? (
          <VirtualUART receivedBytes={getReceivedBytes()} />
        ) : isMultiBit ? (
          <VirtualLEDBank value={currentValue} width={signal.width} label={selectedSignal} />
        ) : (
          <VirtualLED on={currentValue === '1'} label={`${selectedSignal} = ${currentValue}`} />
        )}
      </div>

      <h4 className="text-sm font-semibold text-gray-600 mb-2">Oscilloscope</h4>
      <VirtualOscilloscope signal={signal} currentTime={currentTime} maxTime={maxTime} />
    </div>
  )
}

export default VirtualHardwareLab