import { useState } from 'react'

function valueAt(signal, time) {
  let result = signal.values[0].value
  for (const v of signal.values) {
    if (v.time > time) break
    result = v.value
  }
  return result
}

// One bit time is normally the shortest gap between clean 0/1 transitions, but only
// AFTER the first start bit: the idle stretch before the first frame can be any length.
function detectBitTime(signal) {
  let firstFall = -1
  for (let i = 1; i < signal.values.length; i++) {
    if (signal.values[i - 1].value === '1' && signal.values[i].value === '0') {
      firstFall = i
      break
    }
  }
  if (firstFall < 0) return 0

  let min = Infinity
  for (let i = firstFall + 1; i < signal.values.length; i++) {
    const a = signal.values[i - 1]
    const b = signal.values[i]
    if ((a.value !== '0' && a.value !== '1') || (b.value !== '0' && b.value !== '1')) continue
    const d = b.time - a.time
    if (d > 0 && d < min) min = d
  }
  return Number.isFinite(min) ? min : 0
}

// Finds each falling edge (start bit), then samples in the middle of every bit
function decodeFrames(signal, bitTime) {
  const frames = []
  if (!(bitTime > 0)) return frames
  let nextAllowed = 0
  for (let i = 1; i < signal.values.length; i++) {
    if (!(signal.values[i - 1].value === '1' && signal.values[i].value === '0')) continue
    const t0 = signal.values[i].time
    if (t0 < nextAllowed) continue
    if (valueAt(signal, t0 + bitTime * 0.5) !== '0') continue // glitch, not a start bit

    let byte = 0
    for (let b = 0; b < 8; b++) {
      if (valueAt(signal, t0 + bitTime * (1.5 + b)) === '1') byte |= 1 << b
    }
    frames.push({
      start: t0,
      byte,
      stopOk: valueAt(signal, t0 + bitTime * 9.5) === '1',
    })
    nextAllowed = t0 + bitTime * 10
  }
  return frames
}

const toChar = (b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')

function VirtualSerialUART({ signal, currentTime, label }) {
  const [override, setOverride] = useState('')

  if (!signal || signal.values.length === 0) {
    return <div className="text-gray-400 text-xs">No data on {label}</div>
  }

  const auto = detectBitTime(signal)
  const typed = Number(override)
  const bitTime = override !== '' && typed > 0 ? typed : auto
  const frames = decodeFrames(signal, bitTime)
  // A byte counts as received once its 8 data bits are over (the stop bit starts)
  const received = frames.filter((f) => currentTime >= f.start + bitTime * 9)
  const level = valueAt(signal, currentTime)

  return (
    <div className="bg-black rounded-lg p-4 font-mono text-sm w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-500 text-xs">UART RX on {label}</span>
        <span className={`text-xs ${level === '1' ? 'text-green-400' : 'text-yellow-300'}`}>
          line = {level} {level === '1' ? '(high)' : '(low)'}
        </span>
      </div>

      <div className="flex items-center gap-2 mb-3 text-xs text-gray-400">
        Bit time
        <input
          type="number"
          min="1"
          placeholder={String(auto)}
          value={override}
          onChange={(e) => setOverride(e.target.value)}
          className="w-20 bg-gray-800 text-gray-200 border border-gray-600 rounded px-2 py-0.5"
        />
        <span>
          time units {override === '' ? `(auto-detected: ${auto})` : '(manual)'}
        </span>
      </div>

      <div className="text-green-400 min-h-[40px] break-all">
        {received.length === 0 ? (
          <span className="text-gray-600">Waiting for a byte...</span>
        ) : (
          received.map((f, i) => (
            <span key={i} className="mr-3">
              0x{f.byte.toString(16).padStart(2, '0').toUpperCase()}
              <span className="text-yellow-300"> '{toChar(f.byte)}'</span>
              {!f.stopOk && <span className="text-red-400"> (bad stop bit)</span>}
            </span>
          ))
        )}
      </div>

      {received.length > 0 && (
        <div className="text-gray-500 text-xs mt-2">
          As text: <span className="text-yellow-300">{received.map((f) => toChar(f.byte)).join('')}</span>
        </div>
      )}

      {received.some((f) => !f.stopOk) && (
        <div className="text-red-400 text-xs mt-2">
          Some frames have a bad stop bit. The bit time is probably wrong, so try typing it in manually.
        </div>
      )}
    </div>
  )
}

export default VirtualSerialUART