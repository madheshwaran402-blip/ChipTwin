import { useState, useEffect } from 'react'

function ComparePage() {
  const [projects, setProjects] = useState([])
  const [idA, setIdA] = useState('')
  const [idB, setIdB] = useState('')
  const [comparison, setComparison] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('http://localhost:5000/api/projects')
      .then((res) => res.json())
      .then((data) => setProjects(data))
      .catch((err) => console.error('Failed to load projects:', err))
  }, [])

  function handleCompare() {
    if (!idA || !idB) {
      setError('Select two projects to compare')
      return
    }
    setError(null)
    fetch(`http://localhost:5000/api/compare?a=${idA}&b=${idB}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(data.error)
        else setComparison(data)
      })
      .catch((err) => setError(String(err)))
  }

  const rows = [
    { key: 'cell_count', label: 'Cell Count' },
    { key: 'die_area_mm2', label: 'Die Area (mm²)' },
    { key: 'power_total_mw', label: 'Total Power (mW)', decimals: 4 },
    { key: 'critical_path_ns', label: 'Critical Path (ns)' },
    { key: 'wns_ns', label: 'WNS (ns)' },
    { key: 'tns_ns', label: 'TNS (ns)' },
    { key: 'wire_length', label: 'Wire Length (µm)' },
    { key: 'vias', label: 'Vias' },
    { key: 'drc_violations', label: 'DRC Violations' },
  ]

    function fmt(value, decimals) {
    if (value === null || value === undefined) return '—'
    const num = parseFloat(value)
    if (!isNaN(num)) return num.toFixed(decimals ?? 3).replace(/\.?0+$/, '') || '0'
    return value
  }

  function betterClass(key, valA, valB, which) {
    // Lower is better for these metrics
    const lowerIsBetter = ['cell_count', 'die_area_mm2', 'power_total_mw', 'critical_path_ns', 'wire_length', 'vias', 'drc_violations']
    if (valA === null || valB === null || valA === valB) return ''
    if (!lowerIsBetter.includes(key)) return ''
    const numA = parseFloat(valA)
    const numB = parseFloat(valB)
    if (isNaN(numA) || isNaN(numB)) return ''
    const isBetter = which === 'a' ? numA < numB : numB < numA
    return isBetter ? 'text-green-600 font-semibold' : ''
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Compare Projects</h2>

      <div className="flex items-center gap-3 mb-6">
        <select
          value={idA}
          onChange={(e) => setIdA(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm"
        >
          <option value="">Select Project A</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <span className="text-gray-400">vs</span>

        <select
          value={idB}
          onChange={(e) => setIdB(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm"
        >
          <option value="">Select Project B</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <button
          onClick={handleCompare}
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm"
        >
          Compare
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4">
          {error}
        </div>
      )}

      {comparison && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Metric</th>
                <th className="text-left px-4 py-3 text-gray-800 font-semibold">{comparison.a.name}</th>
                <th className="text-left px-4 py-3 text-gray-800 font-semibold">{comparison.b.name}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-b border-gray-100">
                  <td className="px-4 py-2 text-gray-500">{row.label}</td>
                  <td className={`px-4 py-2 ${betterClass(row.key, comparison.a[row.key], comparison.b[row.key], 'a')}`}>
                    {fmt(comparison.a[row.key], row.decimals)}
                  </td>
                  <td className={`px-4 py-2 ${betterClass(row.key, comparison.a[row.key], comparison.b[row.key], 'b')}`}>
                    {fmt(comparison.b[row.key], row.decimals)}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="px-4 py-2 text-gray-500">LVS Clean</td>
                <td className="px-4 py-2">{comparison.a.lvs_clean === null ? '—' : comparison.a.lvs_clean ? '✅ Yes' : '❌ No'}</td>
                <td className="px-4 py-2">{comparison.b.lvs_clean === null ? '—' : comparison.b.lvs_clean ? '✅ Yes' : '❌ No'}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-gray-400 px-4 py-3 bg-gray-50">
            Green highlights the better value for metrics where lower is generally better.
          </p>
        </div>
      )}
    </div>
  )
}

export default ComparePage