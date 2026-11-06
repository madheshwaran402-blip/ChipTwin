import { useState, useEffect } from 'react'

function SystemCheck() {
  const [checks, setChecks] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  function runChecks() {
    setBusy(true)
    setError(null)
    fetch('http://localhost:5000/api/system-check')
      .then((res) => res.json())
      .then((data) => {
        setBusy(false)
        if (data.error) setError(data.error)
        else setChecks(data.checks)
      })
      .catch((err) => {
        setBusy(false)
        setError(String(err))
      })
  }

  useEffect(() => {
    runChecks()
  }, [])

  const failed = checks ? checks.filter((c) => !c.ok).length : 0

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-semibold text-gray-800">System Check</h2>
        <button
          onClick={runChecks}
          disabled={busy}
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
        >
          {busy ? 'Checking...' : 'Re-run checks'}
        </button>
      </div>
      <p className="text-sm text-gray-500 mb-6">
        Checks every tool ChipTwin depends on. Each problem comes with the fix that worked during setup. Checking
        WSL and Docker can take a few seconds.
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4">{error}</div>
      )}

      {checks && (
        <div
          className={`mb-4 rounded p-3 text-sm border ${
            failed === 0
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {failed === 0
            ? `All ${checks.length} checks passed.`
            : `${failed} of ${checks.length} checks need attention.`}
        </div>
      )}

      {checks && (
        <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100">
          {checks.map((c) => (
            <div key={c.name} className="px-4 py-3 flex gap-3">
              <span className="text-lg leading-none">{c.ok ? '✅' : '❌'}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-800">{c.name}</div>
                <div className={`text-xs font-mono break-words ${c.ok ? 'text-gray-500' : 'text-red-600'}`}>
                  {c.detail}
                </div>
                {!c.ok && c.hint && (
                  <div className="text-xs text-gray-700 mt-1 bg-yellow-50 border border-yellow-100 rounded px-2 py-1">
                    Fix: {c.hint}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SystemCheck