function WaveformViewer({ signals }) {
  if (!signals || signals.length === 0) return null

  const maxTime = Math.max(
    10,
    ...signals.flatMap((s) => s.values.map((v) => v.time))
  )
  const pxPerUnit = 8
  const width = maxTime * pxPerUnit + 40
  const rowHeight = 40

  function buildSteps(values, isMultiBit) {
    // Turn sparse value changes into a continuous step list
    const steps = []
    for (let i = 0; i < values.length; i++) {
      const start = values[i].time
      const end = i + 1 < values.length ? values[i + 1].time : maxTime
      steps.push({ start, end, value: values[i].value })
    }
    return steps
  }

  return (
    <div className="overflow-x-auto bg-gray-900 rounded p-4">
      <svg width={width} height={signals.length * rowHeight + 20} className="font-mono">
        {signals.map((signal, rowIdx) => {
          const isMultiBit = signal.width !== '1'
          const steps = buildSteps(signal.values, isMultiBit)
          const y = rowIdx * rowHeight + 15

          return (
            <g key={signal.name}>
              <text x={0} y={y + 5} fill="#9ca3af" fontSize="11">
                {signal.name}
              </text>
              {steps.map((step, i) => {
                const x1 = 40 + step.start * pxPerUnit
                const x2 = 40 + step.end * pxPerUnit
                const high = step.value === '1'
                const yTop = high ? y - 10 : y
                return (
                  <g key={i}>
                    <line x1={x1} y1={yTop} x2={x2} y2={yTop} stroke="#4ade80" strokeWidth="2" />
                    <line x1={x1} y1={y - 10} x2={x1} y2={y} stroke="#4ade80" strokeWidth="2" />
                    {isMultiBit && (
                      <text x={(x1 + x2) / 2} y={y - 14} fill="#4ade80" fontSize="9" textAnchor="middle">
                        {step.value}
                      </text>
                    )}
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default WaveformViewer