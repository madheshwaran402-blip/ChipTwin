import { useState } from 'react'

function SystemVerifyPanel({ projectId, specJson, verilogCode, testbenchCode }) {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  let kind = null
  try {
    kind = specJson ? JSON.parse(specJson).kind : null
  } catch (e) {
    kind = null
  }
  if (kind !== 'system') return null

  function runVerify() {
    setBusy(true)
    setError(null)
    setResult(null)
    fetch(`http://localhost:5000/api/projects/${projectId}/system-verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verilog_code: verilogCode, testbench_code: testbenchCode }),
    })
      .then((res) => res.json())
      .then((data) => {
        setBusy(false)
        if (data.error) setError(data.details ? `${data.error}\n${data.details}` : data.error)
        else setResult(data)
      })
      .catch((err) => {
        setBusy(false)
        setError(String(err))
      })
  }

  return (
    <div className="mb-5 border border-gray-200 rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-gray-800">Verify system</div>
          <div className="text-xs text-gray-500">
            Checks the structure, looks for unknown values after reset, and re-runs your saved Test Vectors.
          </div>
        </div>
        <button
          onClick={runVerify}
          disabled={busy}
          className="bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
        >
          {busy ? 'Verifying...' : 'Verify system'}
        </button>
      </div>

      {error && (
        <div className="mt-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 whitespace-pre-wrap font-mono">
          {error}
        </div>
      )}

      {result && result.passed && (
        <div className="mt-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded p-3">
          PASS: structure and sanity checks passed
          {result.vectors
            ? `, and ${result.vectors.passed} of ${result.vectors.checked} test vector rows passed.`
            : '.'}
        </div>
      )}

      {result && !result.passed && (
        <div className="mt-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded p-3">
          <div className="font-semibold mb-1">
            FAIL: {result.problems.length} problem{result.problems.length === 1 ? '' : 's'} found
          </div>
          <ul className="list-disc ml-5 font-mono text-xs">
            {result.problems.slice(0, 12).map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          {result.problems.length > 12 && <div className="text-xs mt-1">...and {result.problems.length - 12} more</div>}
        </div>
      )}

      {result && result.warnings.length > 0 && (
        <div className="mt-3 bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs rounded p-3">
          <div className="font-semibold mb-1">Notes</div>
          <ul className="list-disc ml-5">
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default SystemVerifyPanel