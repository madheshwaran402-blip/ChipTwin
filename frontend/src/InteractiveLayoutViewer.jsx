import { useRef, useEffect, useState, useCallback } from 'react'

const LAYER_COLORS = [
  '#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7',
  '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#6366f1',
]

function InteractiveLayoutViewer({ geometryUrl }) {
  const canvasRef = useRef(null)
  const [geometry, setGeometry] = useState(null)
  const [visibleLayers, setVisibleLayers] = useState({})
  const pathsRef = useRef([]) // precomputed Path2D per layer, in model coordinates
  const transformRef = useRef({ scale: 1, offsetX: 0, offsetY: 0 })
  const draggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const rafRef = useRef(null)
    const [selectedInfo, setSelectedInfo] = useState(null)

  useEffect(() => {
    if (!geometryUrl) return
    fetch(geometryUrl)
      .then((res) => res.json())
      .then((data) => {
        setGeometry(data)

        // Build each layer's Path2D ONCE, in raw model (GDS) coordinates.
        // No screen-space math here at all — that happens via ctx transform at draw time.
        pathsRef.current = data.layers.map((layer) => {
          const path = new Path2D()
          layer.polygons.forEach((poly) => {
            poly.forEach(([x, y], i) => {
              if (i === 0) path.moveTo(x, y)
              else path.lineTo(x, y)
            })
            path.closePath()
          })
          return path
        })

        const initial = {}
        data.layers.forEach((l) => {
          initial[`${l.layer}/${l.datatype}`] = true
        })
        setVisibleLayers(initial)
        fitToView(data)
      })
      .catch((err) => console.error('Failed to load geometry:', err))
  }, [geometryUrl])

  function fitToView(data) {
    const canvas = canvasRef.current
    if (!canvas || !data) return
    const w = data.bbox.right - data.bbox.left
    const h = data.bbox.top - data.bbox.bottom
    const scale = Math.min(canvas.width / w, canvas.height / h) * 0.9
    transformRef.current = {
      scale,
      offsetX: canvas.width / 2 - ((data.bbox.left + data.bbox.right) / 2) * scale,
      offsetY: canvas.height / 2 + ((data.bbox.top + data.bbox.bottom) / 2) * scale,
    }
    scheduleDraw()
  }

  // Draw is now cheap: just set the transform matrix and fill/stroke the
  // ALREADY-BUILT paths. No per-point recalculation, no Path2D rebuilding.
  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !geometry) return
    const ctx = canvas.getContext('2d')
    const t = transformRef.current

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Canvas transform: scale + flip Y (GDS Y-up vs canvas Y-down) + translate.
    // This maps model coordinates straight to screen space natively.
    ctx.setTransform(t.scale, 0, 0, -t.scale, t.offsetX, t.offsetY)

    geometry.layers.forEach((layer, idx) => {
      const key = `${layer.layer}/${layer.datatype}`
      if (!visibleLayers[key]) return

      const path = pathsRef.current[idx]
      if (!path) return

      ctx.fillStyle = LAYER_COLORS[idx % LAYER_COLORS.length] + '99'
      ctx.fill(path)

      if (t.scale > 3) {
        // Line width must be set in model-space units since the transform scales it too
        ctx.strokeStyle = LAYER_COLORS[idx % LAYER_COLORS.length]
        ctx.lineWidth = 1 / t.scale
        ctx.stroke(path)
      }
    })
  }, [geometry, visibleLayers])

  function scheduleDraw() {
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      draw()
      rafRef.current = null
    })
  }

  useEffect(() => {
    scheduleDraw()
  }, [draw])

  function handleWheel(e) {
    e.preventDefault()
    const zoomFactor = e.deltaY < 0 ? 1.15 : 1 / 1.15
    const rect = canvasRef.current.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const t = transformRef.current

    const worldX = (mouseX - t.offsetX) / t.scale
    const worldY = (mouseY - t.offsetY) / t.scale
    const newScale = t.scale * zoomFactor

    transformRef.current = {
      scale: newScale,
      offsetX: mouseX - worldX * newScale,
      offsetY: mouseY - worldY * newScale,
    }
    scheduleDraw()
  }

  function handleMouseDown(e) {
    draggingRef.current = true
    dragStartRef.current = {
      x: e.clientX - transformRef.current.offsetX,
      y: e.clientY - transformRef.current.offsetY,
    }
  }

  function handleMouseMove(e) {
    if (!draggingRef.current) return
    transformRef.current = {
      ...transformRef.current,
      offsetX: e.clientX - dragStartRef.current.x,
      offsetY: e.clientY - dragStartRef.current.y,
    }
    scheduleDraw()
  }

    function handleMouseUp(e) {
    const wasDragging = draggingRef.current
    draggingRef.current = false

    // Treat as a click only if the mouse barely moved (distinguishes click from drag-end)
    if (!wasDragging) return
    const dx = Math.abs(e.clientX - (dragStartRef.current.x + transformRef.current.offsetX))
    const dy = Math.abs(e.clientY - (dragStartRef.current.y + transformRef.current.offsetY))
    if (dx > 3 || dy > 3) return // was a real drag, not a click

    handleCanvasClick(e)
  }

  function handleCanvasClick(e) {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const t = transformRef.current

    ctx.setTransform(t.scale, 0, 0, -t.scale, t.offsetX, t.offsetY)

    // Check topmost (last-drawn) layer first, so overlapping shapes pick the visually top one
    for (let idx = geometry.layers.length - 1; idx >= 0; idx--) {
      const layer = geometry.layers[idx]
      const key = `${layer.layer}/${layer.datatype}`
      if (!visibleLayers[key]) continue

      const path = pathsRef.current[idx]
      if (path && ctx.isPointInPath(path, mouseX, mouseY)) {
        const worldX = (mouseX - t.offsetX) / t.scale
        const worldY = -(mouseY - t.offsetY) / t.scale
        setSelectedInfo({
          layer: layer.layer,
          datatype: layer.datatype,
          x: worldX.toFixed(3),
          y: worldY.toFixed(3),
        })
        return
      }
    }
    setSelectedInfo(null) // clicked empty space
  } 

  function toggleLayer(key) {
    setVisibleLayers((v) => ({ ...v, [key]: !v[key] }))
  }

  useEffect(() => {
    scheduleDraw()
  }, [visibleLayers])

  if (!geometry) {
    return <div className="text-gray-400 text-sm">Loading layout geometry...</div>
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {geometry.layers.map((layer, idx) => {
          const key = `${layer.layer}/${layer.datatype}`
          return (
            <label
              key={key}
              className="flex items-center gap-1 text-xs bg-gray-100 rounded px-2 py-1 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={visibleLayers[key] || false}
                onChange={() => toggleLayer(key)}
              />
              <span
                className="w-3 h-3 rounded-sm inline-block"
                style={{ backgroundColor: LAYER_COLORS[idx % LAYER_COLORS.length] }}
              />
              Layer {key}
            </label>
          )
        })}
        <button
          onClick={() => fitToView(geometry)}
          className="text-xs bg-blue-100 text-blue-700 rounded px-2 py-1"
        >
          Reset View
        </button>
      </div>
            <canvas
        ref={canvasRef}
        width={800}
        height={500}
        className="border border-gray-300 rounded cursor-move w-full"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      <p className="text-xs text-gray-400 mt-2">Scroll to zoom (centers on cursor), drag to pan, click a shape to inspect it.</p>

      {selectedInfo && (
        <div className="mt-3 bg-gray-800 text-white rounded p-3 text-sm font-mono">
          <span className="text-gray-400">Selected shape:</span>{' '}
          Layer {selectedInfo.layer}/{selectedInfo.datatype} at ({selectedInfo.x}, {selectedInfo.y}) µm
        </div>
      )}
    </div>
  )
}

export default InteractiveLayoutViewer