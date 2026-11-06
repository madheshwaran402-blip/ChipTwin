import { useState, useEffect } from 'react'

const isClock = (n) => /clk|clock/i.test(n)
const isReset = (n) => /^(reset|rst|rst_n|resetn|reset_n|rstn|nrst)$/i.test(n)

function toDecimal(bits) {
  if (!bits || /[xz]/i.test(bits)) return '?'
  try {
    return BigInt('0b' + bits).toString(10)
  } catch (e) {
    return '?'
  }
}

const emptyRow = () => ({ inputs: {}, expected: {} })

function VectorTester({ projectId }) {
  const [ports, setPorts] = useState([])
  const [rows, setRows] = useState([])
  const [settle, setSettle] = useState('3')
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [problems, setProblems] = useState([])

  useEffect(() => {
    setLoaded(false)
    setLoadError(null)
    setResult(null)
    Promise.all([
      fetch(`http://localhost:5000/api/projects/${projectId}/pins`).then((r) => r.json()),
      fetch(`http://localhost:5000/api/projects/${projectId}`).then((r) => r.json()),
    ])
      .then(([pinData, project]) => {
        if (pinData.error) {
          setLoadError(pinData.error)
          return
        }
        setPorts(pinData.ports)
        let saved = null
        try {
          saved = project.vectors_json ? JSON.parse(project.vectors_json) : null
        } catch (e) {
          saved = null
        }
        setRows(saved && saved.vectors && saved.vectors.length > 0 ? saved.vectors : [emptyRow()])
        if (saved && saved.settle_cycles) setSettle(String(saved.settle_cycles))
        setLoaded(true)
      })
      .catch((err) => setLoadError(String(err)))
  }, [projectId])

  const drivable = ports.filter((p) => p.direction === 'input' && !isClock(p.name) && !isReset(p.name))
  const outputs = ports.filter((p) => p.direction === 'output')
  const hasClock = ports.some((p) => p.direction === 'input' && isClock(p.name))
  const totalInputBits = drivable.reduce((sum, p) => sum + p.width, 0)

  function updateCell(rowIdx, kind, name, value) {
    setRows((prev) =>
      prev.map((row, i) => (i === rowIdx ? { ...row, [kind]: { ...row[kind], [name]: value } } : row))
    )
  }

  function addRow() {
    setRows((prev) => [...prev, emptyRow()])
  }

  function removeRow(index) {
    setRows((prev) => (prev.length === 1 ? [emptyRow()] : prev.filter((_, i) => i !== index)))
    setResult(null)
  }

  // A full truth table: one row per combination of all the drivable input bits
  function fillCombinations() {
    const count = 2 ** totalInputBits
    const newRows = []
    for (let n = 0; n < count; n++) {
      const inputs = {}
      let shift = totalInputBits
      drivable.forEach((p) => {
        shift -= p.width
        inputs[p.name] = String((n >> shift) & ((1 << p.width) - 1))
      })
      newRows.push({ inputs, expected: {} })
    }
    setRows(newRows)
    setResult(null)
  }

  function runVectors() {
    setBusy(true)
    setError(null)
    setProblems([])
    setResult(null)
    fetch(`http://localhost:5000/api/projects/${projectId}/vector-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vectors: rows, settle_cycles: Number(settle) || 3 }),
    })
      .then((res) => res.json())
      .then((data) => {
        setBusy(false)
        if (data.error) {
          setError(data.details ? `${data.error}\n${data.details}` : data.error)
          if (data.problems) setProblems(data.problems)
          return
        }
        setResult(data)
      })
      .catch((err) => {
        setBusy(false)
        setError(String(err))
      })
  }

  // Copy what the chip produced into the expected column (only do this after checking it by hand)
  function useResultsAsExpected() {
    if (!result || result.results.length !== rows.length) return
    setRows((prev) =>
      prev.map((row, i) => {
        const actual = result.results[i].outputs
        const expected = {}
        outputs.forEach((p) => {
          if (actual[p.name] !== undefined && !/[xz]/i.test(actual[p.name])) {
            expected[p.name] = toDecimal(actual[p.name])
          }
        })
        return { ...row, expected }
      })
    )
    setResult(null)
  }

  function badge(r) {
    if (!r) return null
    if (!r.ran) return <span className="text-xs text-gray-400">not run</span>
    if (!r.checked) return <span className="text-xs text-gray-400">no check</span>
    return r.passed ? (
      <span className="text-xs font-semibold text-green-700 bg-green-100 rounded px-2 py-0.5">PASS</span>
    ) : (
      <span className="text-xs font-semibold text-red-700 bg-red-100 rounded px-2 py-0.5">FAIL</span>
    )
  }

  if (loadError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3">
        {loadError} (Save the project's Verilog first: Synthesis tab, then Synthesize.)
      </div>
    )
  }

  if (!loaded) return <div className="text-gray-400 text-sm">Loading...</div>

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          onClick={runVectors}
          disabled={busy}
          className="bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
        >
          {busy ? 'Running...' : 'Run vectors'}
        </button>
        <button onClick={addRow} className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-3 rounded text-sm">
          + Add row
        </button>
        {totalInputBits >= 1 && totalInputBits <= 6 && (
          <button
            onClick={fillCombinations}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-3 rounded text-sm"
          >
            Fill all input combinations ({2 ** totalInputBits} rows)
          </button>
        )}
        {result && (
          <button
            onClick={useResultsAsExpected}
            className="bg-indigo-100 hover:bg-indigo-200 text-indigo-800 py-2 px-3 rounded text-sm"
          >
            Use these outputs as expected
          </button>
        )}
        {hasClock && (
          <label className="flex items-center gap-1 text-xs text-gray-500 ml-auto">
            Clock cycles per row
            <input
              type="number"
              min="1"
              max="50"
              value={settle}
              onChange={(e) => setSettle(e.target.value)}
              className="w-16 border border-gray-300 rounded px-2 py-1 text-sm"
            />
          </label>
        )}
      </div>

      {result && result.checkedCount === 0 && (
        <div className="mb-4 bg-gray-50 border border-gray-200 text-gray-600 text-sm rounded p-3">
          The rows ran, but no expected values were entered, so nothing was checked. Fill in the expected columns
          (or use "Use these outputs as expected" once you have checked them by hand).
        </div>
      )}
      {result && result.checkedCount > 0 && result.passedCount === result.checkedCount && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded p-3">
          PASS: {result.passedCount} of {result.checkedCount} checked rows passed.
        </div>
      )}
      {result && result.checkedCount > 0 && result.passedCount < result.checkedCount && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded p-3">
          FAIL: {result.passedCount} of {result.checkedCount} checked rows passed.
        </div>
      )}

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 whitespace-pre-wrap font-mono">
          {error}
        </div>
      )}
      {problems.length > 0 && (
        <ul className="mb-4 list-disc ml-5 text-sm text-red-700">
          {problems.map((p, i) => (
            <li key={i}>
              {p.vector !== null && p.vector !== undefined ? `Row ${p.vector + 1}` : 'Design'}
              {p.field ? `, ${p.field}` : ''}: {p.message}
            </li>
          ))}
        </ul>
      )}

      <div className="overflow-x-auto">
        <table className="text-sm border-collapse">
          <thead>
            <tr>
              <th className="px-2 py-1 text-left text-xs text-gray-400">#</th>
              {drivable.map((p) => (
                <th key={p.name} className="px-2 py-1 text-left text-xs font-mono text-blue-700">
                  {p.name} <span className="text-gray-400">[{p.width}-bit]</span>
                </th>
              ))}
              {outputs.map((p) => (
                <th key={p.name} className="px-2 py-1 text-left text-xs font-mono text-green-700">
                  expect {p.name} <span className="text-gray-400">[{p.width}-bit]</span>
                </th>
              ))}
              <th className="px-2 py-1 text-left text-xs text-gray-400">Result</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const r = result ? result.results[i] : null
              return (
                <tr key={i} className="border-t border-gray-100 align-top">
                  <td className="px-2 py-2 text-xs text-gray-400">{i + 1}</td>
                  {drivable.map((p) => (
                    <td key={p.name} className="px-1 py-1">
                      <input
                        type="text"
                        placeholder="keep"
                        value={row.inputs[p.name] ?? ''}
                        onChange={(e) => updateCell(i, 'inputs', p.name, e.target.value)}
                        className="w-24 border border-gray-300 rounded px-2 py-1 text-sm font-mono"
                      />
                    </td>
                  ))}
                  {outputs.map((p) => {
                    const got = r ? r.outputs[p.name] : undefined
                    const bad = r && r.mismatches.includes(p.name)
                    return (
                      <td key={p.name} className="px-1 py-1">
                        <input
                          type="text"
                          placeholder="skip"
                          value={row.expected[p.name] ?? ''}
                          onChange={(e) => updateCell(i, 'expected', p.name, e.target.value)}
                          className={`w-24 border rounded px-2 py-1 text-sm font-mono ${
                            bad ? 'border-red-400 bg-red-50' : 'border-gray-300'
                          }`}
                        />
                        {got !== undefined && (
                          <div className={`text-xs font-mono mt-0.5 ${bad ? 'text-red-600' : 'text-gray-500'}`}>
                            got {toDecimal(got)} ({got})
                          </div>
                        )}
                      </td>
                    )
                  })}
                  <td className="px-2 py-2">{badge(r)}</td>
                  <td className="px-1 py-1">
                    <button onClick={() => removeRow(i)} className="text-gray-400 hover:text-red-500" title="Remove row">
                      ✕
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400 mt-4">
        Values: 25, 0b11001 or 0x19. A blank input keeps the previous row's value; a blank expected value is not
        checked. Clock and reset are handled for you, and rows run in order in one simulation, so a counter keeps its
        count from row to row. Ports must be declared one direction keyword per name in the module header.
      </p>
    </div>
  )
}

export default VectorTester