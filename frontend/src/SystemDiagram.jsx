import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api'

const BOX_W = 190
const COL_GAP = 110
const HEADER_H = 34
const ROW_H = 20
const BOX_GAP = 26
const MARGIN_X = 175
const MARGIN_Y = 20

const titleOf = (template) => template.replace(/_/g, ' ')
const labelOf = (port) => (port.width > 1 ? `${port.name} [${port.width}]` : port.name)

// Turns the engine's pin list (a probe with no connections) into per-block ports
export function portsFromProbe(blocks, probe) {
  const found = {}
  blocks.forEach((b) => {
    found[b.id] = { inputs: [], outputs: [] }
  })
  const add = (list, kind) =>
    list.forEach((p) => {
      const cut = p.name.indexOf('_')
      if (cut < 0) return // clk and reset are shared by every block
      const id = p.name.slice(0, cut)
      if (found[id]) found[id][kind].push({ name: p.name.slice(cut + 1), width: p.width })
    })
  add(probe.ports.inputs, 'inputs')
  add(probe.ports.outputs, 'outputs')
  return found
}

function SystemDiagram({ blocks, ports, connections, exposeAll, pinNames }) {
  if (!blocks || blocks.length === 0) return null
  if (!ports || !blocks.every((b) => ports[b.id])) {
    return <div className="text-xs text-gray-400">Drawing...</div>
  }

  const active = connections.filter((c) => c.from && c.to)

  // The name shown at a system pin: the friendly name if one was chosen
  const pinLabel = (id, port) => {
    const key = `${id}_${port}`
    const alias = pinNames && pinNames[key] ? String(pinNames[key]).trim() : ''
    return alias !== '' ? alias : key
  }

  // A block's column is the longest chain of connections that leads to it
  const level = {}
  blocks.forEach((b) => {
    level[b.id] = 0
  })
  for (let pass = 0; pass < blocks.length; pass++) {
    active.forEach((c) => {
      const from = c.from.split('.')[0]
      const to = c.to.split('.')[0]
      if (level[from] !== undefined && level[to] !== undefined) {
        level[to] = Math.max(level[to], Math.min(level[from] + 1, blocks.length - 1))
      }
    })
  }
  const maxLevel = Math.max(0, ...blocks.map((b) => level[b.id]))
  const columns = Array.from({ length: maxLevel + 1 }, () => [])
  blocks.forEach((b) => columns[level[b.id]].push(b))

  // Box positions
  const boxes = {}
  let tallest = 0
  columns.forEach((col, ci) => {
    let y = MARGIN_Y
    col.forEach((b) => {
      const p = ports[b.id]
      const rows = Math.max(p.inputs.length, p.outputs.length, 1)
      const h = HEADER_H + rows * ROW_H + 10
      boxes[b.id] = {
        x: MARGIN_X + ci * (BOX_W + COL_GAP),
        y,
        h,
        inputs: p.inputs,
        outputs: p.outputs,
      }
      y += h + BOX_GAP
    })
    tallest = Math.max(tallest, y)
  })
  const width = MARGIN_X * 2 + (maxLevel + 1) * BOX_W + maxLevel * COL_GAP
  const height = tallest - BOX_GAP + MARGIN_Y

  const portY = (box, index) => box.y + HEADER_H + index * ROW_H + ROW_H / 2
  const inPos = (id, name) => {
    const box = boxes[id]
    const i = box.inputs.findIndex((p) => p.name === name)
    return i < 0 ? null : { x: box.x, y: portY(box, i) }
  }
  const outPos = (id, name) => {
    const box = boxes[id]
    const i = box.outputs.findIndex((p) => p.name === name)
    return i < 0 ? null : { x: box.x + BOX_W, y: portY(box, i) }
  }

  const drivenInputs = new Set(active.map((c) => c.to))
  const usedOutputs = new Set(active.map((c) => c.from))
  let isExposed = (id, name) => exposeAll || !usedOutputs.has(`${id}.${name}`)
  // Same rule as the engine: if nothing would be left, show every output
  if (!blocks.some((b) => ports[b.id].outputs.some((o) => isExposed(b.id, o.name)))) {
    isExposed = () => true
  }

  const wires = active.map((c, i) => {
    const [fromId, fromPort] = c.from.split('.')
    const [toId, toPort] = c.to.split('.')
    if (!boxes[fromId] || !boxes[toId]) return null
    const a = outPos(fromId, fromPort)
    const b = inPos(toId, toPort)
    if (!a || !b) return null
    return (
      <path
        key={i}
        d={`M${a.x},${a.y} C${a.x + 50},${a.y} ${b.x - 50},${b.y} ${b.x},${b.y}`}
        fill="none"
        stroke="#2563eb"
        strokeWidth="1.5"
      />
    )
  })

  const drawBox = (b) => {
    const box = boxes[b.id]
    return (
      <g key={b.id}>
        <rect x={box.x} y={box.y} width={BOX_W} height={box.h} rx="6" fill="#f9fafb" stroke="#9ca3af" />
        <text x={box.x + 10} y={box.y + 16} fontSize="12" fontWeight="600" fill="#111827">
          {b.label || titleOf(b.template)}
        </text>
        <text x={box.x + 10} y={box.y + 29} fontSize="10" fill="#6b7280" fontFamily="monospace">
          {b.id}
        </text>

        {box.inputs.map((p, i) => {
          const y = portY(box, i)
          const driven = drivenInputs.has(`${b.id}.${p.name}`)
          return (
            <g key={`in-${p.name}`}>
              {!driven && <line x1={box.x - 28} y1={y} x2={box.x} y2={y} stroke="#9ca3af" />}
              {!driven && (
                <text x={box.x - 32} y={y + 4} fontSize="11" fill="#1d4ed8" fontFamily="monospace" textAnchor="end">
                  {pinLabel(b.id, p.name)}
                </text>
              )}
              <circle cx={box.x} cy={y} r="3" fill="#2563eb" />
              <text x={box.x + 8} y={y + 4} fontSize="11" fill="#374151" fontFamily="monospace">
                {labelOf(p)}
              </text>
            </g>
          )
        })}

        {box.outputs.map((p, i) => {
          const y = portY(box, i)
          const shown = isExposed(b.id, p.name)
          const edge = box.x + BOX_W
          return (
            <g key={`out-${p.name}`}>
              {shown && <line x1={edge} y1={y} x2={edge + 28} y2={y} stroke="#9ca3af" />}
              {shown && (
                <text x={edge + 32} y={y + 4} fontSize="11" fill="#15803d" fontFamily="monospace">
                  {pinLabel(b.id, p.name)}
                </text>
              )}
              <circle cx={edge} cy={y} r="3" fill="#16a34a" />
              <text x={edge - 8} y={y + 4} fontSize="11" fill="#374151" fontFamily="monospace" textAnchor="end">
                {labelOf(p)}
              </text>
            </g>
          )
        })}
      </g>
    )
  }

  return (
    <div className="overflow-x-auto">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ minWidth: width }}>
        {wires}
        {blocks.map(drawBox)}
      </svg>
    </div>
  )
}

export default SystemDiagram

// Shown on a system project's Overview tab, drawn from the saved specification
export function ProjectSystemDiagram({ specJson }) {
  const [ports, setPorts] = useState(null)

  let system = null
  try {
    system = specJson ? JSON.parse(specJson).system : null
  } catch (e) {
    system = null
  }
  const key = system ? JSON.stringify(system) : ''

  useEffect(() => {
    if (!system) return
    let stale = false
    fetch(`${API}/system/compose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocks: system.blocks, connections: [] }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (stale || data.error) return
        setPorts(portsFromProbe(system.blocks, data))
      })
      .catch(() => {})
    return () => {
      stale = true
    }
  }, [key])

  if (!system || !ports) return null

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 mb-6">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">System diagram</div>
      <SystemDiagram
        blocks={system.blocks}
        ports={ports}
        connections={system.connections}
        exposeAll={!!system.expose_all}
        pinNames={system.pin_names}
      />
      <p className="text-xs text-gray-400 mt-1">Clock and reset go to every block and are not drawn.</p>
    </div>
  )
}