import { useRef, useEffect } from 'react'

function VirtualOscilloscope({ signal, currentTime, maxTime }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    draw()
  }, [signal, currentTime, maxTime])

  function draw() {
    const canvas = canvasRef.current
    if (!canvas || !signal) return
    const ctx = canvas.getContext('2d')
    const w = canvas.width
    const h = canvas.height
    const pxPerUnit = w / Math.max(maxTime, 1)

    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, w, h)

    // Grid lines
    ctx.strokeStyle = '#1e293b'
    ctx.lineWidth = 1
    for (let t = 0; t <= maxTime; t += 10) {
      const x = t * pxPerUnit
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }

    const isMultiBit = signal.width !== '1'
    const highY = h * 0.25
    const lowY = h * 0.75

    // Build steps only up to currentTime (this creates the "scrolling reveal" effect)
    const visibleValues = signal.values.filter((v) => v.time <= currentTime)
    if (visibleValues.length === 0) return

    ctx.strokeStyle = '#4ade80'
    ctx.lineWidth = 2
    ctx.beginPath()

    let lastY = null
    for (let i = 0; i < visibleValues.length; i++) {
      const point = visibleValues[i]
      const nextTime = i + 1 < visibleValues.length ? visibleValues[i + 1].time : currentTime
      const x1 = point.time * pxPerUnit
      const x2 = nextTime * pxPerUnit

      if (isMultiBit) {
        // Draw multi-bit as a mid-height line with the value labeled
        const y = h / 2
        if (i === 0) ctx.moveTo(x1, y)
        ctx.lineTo(x2, y)
        ctx.font = '10px monospace'
        ctx.fillStyle = '#4ade80'
        ctx.fillText(point.value, x1 + 2, y - 6)
      } else {
        const y = point.value === '1' ? highY : lowY
        if (lastY === null) {
          ctx.moveTo(x1, y)
        } else if (lastY !== y) {
          ctx.lineTo(x1, lastY)
          ctx.lineTo(x1, y)
        }
        ctx.lineTo(x2, y)
        lastY = y
      }
    }
    ctx.stroke()

    // Playhead cursor
    const cursorX = currentTime * pxPerUnit
    ctx.strokeStyle = '#f87171'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(cursorX, 0)
    ctx.lineTo(cursorX, h)
    ctx.stroke()
  }

  return (
    <canvas
      ref={canvasRef}
      width={760}
      height={140}
      className="border border-gray-700 rounded w-full"
    />
  )
}

export default VirtualOscilloscope