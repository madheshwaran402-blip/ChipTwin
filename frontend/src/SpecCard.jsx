function SpecCard({ specJson }) {
  let spec = null
  try {
    spec = JSON.parse(specJson)
  } catch (e) {
    return null
  }
  if (!spec) return null

  return (
    <div className="bg-blue-50 border border-blue-100 rounded-lg p-5 mb-6">
      <div className="text-xs font-semibold text-blue-700 uppercase mb-1">Design Specification</div>
      <h4 className="font-semibold text-gray-800 mb-1">{spec.title}</h4>
      <p className="text-sm text-gray-600 mb-4">{spec.summary}</p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-xs font-semibold text-gray-500 mb-1">Inputs</div>
          {spec.inputs.map((p) => (
            <div key={p.name} className="text-xs text-gray-600">
              <span className="font-mono text-blue-700">{p.name}</span> [{p.width}-bit]: {p.description}
            </div>
          ))}
        </div>
        <div>
          <div className="text-xs font-semibold text-gray-500 mb-1">Outputs</div>
          {spec.outputs.map((p) => (
            <div key={p.name} className="text-xs text-gray-600">
              <span className="font-mono text-green-700">{p.name}</span> [{p.width}-bit]: {p.description}
            </div>
          ))}
        </div>
      </div>

      <div className="text-xs font-semibold text-gray-500 mb-1">Behavior</div>
      <ul className="list-disc ml-5 text-xs text-gray-600">
        {spec.behavior.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    </div>
  )
}

export default SpecCard