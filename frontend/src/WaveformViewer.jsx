import { useState, useMemo } from 'react'

const BASE_WIDTH = 760
const ROW_H = 36
const RULER_H = 22
const NICE_STEPS = [
  1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000,
  500000, 1000000,
]

function formatBus(value, width, radix) {
  if (/^[xz]+$/i.test(value)) return value[0].toLowerCase()
  if (/[xz]/i.test(value)) return value
  const padded = value.padStart(width, '0')
  if (radix === 'bin') return padded
  try {
    const n = BigInt('0b' + padded)
    return radix === 'hex' ? n.toString(16).toUpperCase() : n.toString(10)
  } catch (e) {
    return value
  }
}

function valueAt(signal, time) {
  let result = signal.values[0].value
  for (const v of signal.values) {
    if (v.time > time) break
    result = v.value
  }
  return result
}

function WaveformViewer({ signals }) {
  const [zoomPow, setZoomPow] = useState(0)
  const [radix, setRadix] = useState('bin')
  const [hidden, setHidden] = useState({})
  const [cursor, setCursor] = useState(null)

  const usable = useMemo(
    () => (signals || []).filter((s) => s.values && s.values.length > 0),
    [signals]
  )

  if (usable.length === 0) return null

  let maxSeen = 10
  usable.forEach((s) =>
    s.values.forEach((v) => {
      if (v.time > maxSeen) maxSeen = v.time
    })
  )
  const endTime = maxSeen + Math.max(1, Math.round(maxSeen * 0.03))

  const zoom = 2 ** zoomPow
  const totalWidth = BASE_WIDTH * zoom
  const px = totalWidth / endTime

  const visible = usable.filter((s) => !hidden[s.name])
  const svgHeight = RULER_H + visible.length * ROW_H

  const rawStep = 70 / px
  const tickStep = NICE_STEPS.find((s) => s >= rawStep) || NICE_STEPS[NICE_STEPS.length - 1]
  const ticks = []
  for (let t = 0; t <= endTime; t += tickStep) ticks.push(t)

  function handleSvgClick(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const t = Math.max(0, Math.min(endTime, Math.round(x / px)))
    setCursor(t)
  }

  function toggleSignal(name) {
    setHidden((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  function renderOneBit(s, high, low, mid) {
    let d = ''
    s.values.forEach((v, k) => {
      const x1 = v.time * px
      const x2 = (k + 1 < s.values.length ? s.values[k + 1].time : endTime) * px
      const y = v.value === '1' ? high : v.value === '0' ? low : mid
      d += k === 0 ? `M${x1.toFixed(1)},${y} H${x2.toFixed(1)}` : ` V${y} H${x2.toFixed(1)}`
    })

    const unknowns = []
    s.values.forEach((v, k) => {
      if (v.value === '0' || v.value === '1') return
      const x1 = v.time * px
      const x2 = (k + 1 < s.values.length ? s.values[k + 1].time : endTime) * px
      unknowns.push(
        <line key={k} x1={x1} y1={mid} x2={x2} y2={mid} stroke="#f87171" strokeWidth="2" strokeDasharray="3 2" />
      )
    })

    return (
      <g>
        <path d={d} fill="none" stroke="#4ade80" strokeWidth="1.5" />
        {unknowns}
      </g>
    )
  }

  function renderBus(s, width, top, bot, mid) {
    const out = []
    s.values.forEach((v, k) => {
      const x1 = v.time * px
      const x2 = (k + 1 < s.values.length ? s.values[k + 1].time : endTime) * px
      const w = x2 - x1
      if (w < 0.5) return
      const c = Math.min(3, w / 2)
      const unknown = /[xz]/i.test(v.value)
      const label = formatBus(v.value, width, radix)
      const points = [
        `${x1},${mid}`,
        `${x1 + c},${top}`,
        `${x2 - c},${top}`,
        `${x2},${mid}`,
        `${x2 - c},${bot}`,
        `${x1 + c},${bot}`,
      ].join(' ')
      out.push(
        <g key={k}>
          <polygon points={points} fill="none" stroke={unknown ? '#f87171' : '#4ade80'} strokeWidth="1.5" />
          {w - 8 > label.length * 6.5 && (
            <text
              x={(x1 + x2) / 2}
              y={mid + 4}
              fill={unknown ? '#fca5a5' : '#86efac'}
              fontSize="11"
              textAnchor="middle"
              fontFamily="monospace"
            >
              {label}
            </text>
          )}
        </g>
      )
    })
    return out
  }

  return (
    <div className="bg-gray-900 rounded p-3">
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoomPow((z) => Math.max(0, z - 1))}
            className="bg-gray-700 hover:bg-gray-600 text-gray-100 rounded px-2 py-1 text-xs"
          >
            −
          </button>
          <span className="text-xs text-gray-400 w-12 text-center">{zoom}x</span>
          <button
            onClick={() => setZoomPow((z) => Math.min(6, z + 1))}
            className="bg-gray-700 hover:bg-gray-600 text-gray-100 rounded px-2 py-1 text-xs"
          >
            +
          </button>
          <button
            onClick={() => setZoomPow(0)}
            className="bg-gray-700 hover:bg-gray-600 text-gray-100 rounded px-2 py-1 text-xs ml-1"
          >
            Fit
          </button>
        </div>

        <label className="flex items-center gap-1 text-xs text-gray-400">
          Bus values
          <select
            value={radix}
            onChange={(e) => setRadix(e.target.value)}
            className="bg-gray-800 text-gray-200 border border-gray-600 rounded px-2 py-1 text-xs"
          >
            <option value="bin">binary</option>
            <option value="hex">hex</option>
            <option value="dec">decimal</option>
          </select>
        </label>

        {cursor !== null && (
          <button
            onClick={() => setCursor(null)}
            className="bg-gray-700 hover:bg-gray-600 text-gray-100 rounded px-2 py-1 text-xs"
          >
            Clear cursor
          </button>
        )}
        <span className="text-xs text-gray-500">Click the waveform to place a cursor</span>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {usable.map((s, i) => (
          <button
            key={`${s.name}-${i}`}
            onClick={() => toggleSignal(s.name)}
            className={`text-xs font-mono rounded px-2 py-0.5 border ${
              hidden[s.name]
                ? 'border-gray-700 text-gray-600'
                : 'border-green-700 text-green-300 bg-gray-800'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="flex">
        <div className="shrink-0" style={{ width: 120 }}>
          <div style={{ height: RULER_H }} />
          {visible.map((s, i) => {
            const width = parseInt(s.width, 10) || 1
            return (
              <div
                key={`${s.name}-${i}`}
                style={{ height: ROW_H }}
                className="flex items-center text-xs font-mono text-gray-300 px-2"
              >
                {s.name}
                {width > 1 && <span className="text-gray-500 ml-1">[{width - 1}:0]</span>}
              </div>
            )
          })}
        </div>

        <div className="overflow-x-auto flex-1">
          <svg
            width={totalWidth + 2}
            height={svgHeight}
            onClick={handleSvgClick}
            className="cursor-crosshair"
          >
            {ticks.map((t) => (
              <g key={t}>
                <line x1={t * px} y1={RULER_H - 4} x2={t * px} y2={svgHeight} stroke="#1f2937" strokeWidth="1" />
                <text x={t * px + 3} y={12} fill="#6b7280" fontSize="10" fontFamily="monospace">
                  {t}
                </text>
              </g>
            ))}

            {visible.map((s, i) => {
              const y0 = RULER_H + i * ROW_H
              const high = y0 + 8
              const low = y0 + ROW_H - 8
              const mid = y0 + ROW_H / 2
              const width = parseInt(s.width, 10) || 1
              return (
                <g key={`${s.name}-${i}`}>
                  <line x1={0} y1={y0 + ROW_H} x2={totalWidth} y2={y0 + ROW_H} stroke="#1f2937" strokeWidth="1" />
                  {width === 1 ? renderOneBit(s, high, low, mid) : renderBus(s, width, high, low, mid)}
                </g>
              )
            })}

            {cursor !== null && (
              <g>
                <line x1={cursor * px} y1={0} x2={cursor * px} y2={svgHeight} stroke="#f87171" strokeWidth="1" />
                <text x={cursor * px + 3} y={RULER_H - 8} fill="#f87171" fontSize="10" fontFamily="monospace">
                  {cursor}
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>

      {cursor !== null && (
        <div className="mt-3 border-t border-gray-700 pt-3">
          <div className="text-xs text-gray-400 mb-2 font-mono">Cursor at t = {cursor}</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {visible.map((s, i) => {
              const width = parseInt(s.width, 10) || 1
              const v = valueAt(s, cursor)
              const shown = width === 1 ? v : formatBus(v, width, radix)
              return (
                <div key={`${s.name}-${i}`} className="bg-gray-800 rounded px-2 py-1 text-xs font-mono">
                  <span className="text-gray-400">{s.name}</span> <span className="text-green-300">{shown}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default WaveformViewer