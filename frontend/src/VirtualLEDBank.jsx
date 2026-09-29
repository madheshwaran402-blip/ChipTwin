function VirtualLEDBank({ value, width, label }) {
  // value comes as a binary string like "1010"; pad to expected width
  const bitWidth = parseInt(width, 10) || value.length
  const padded = value.padStart(bitWidth, '0')
  const bits = padded.split('').map((b) => b === '1')
  const decimal = parseInt(padded, 2)

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2">
        {bits.map((on, idx) => (
          <div
            key={idx}
            className={`w-8 h-8 rounded border-2 flex items-center justify-center text-xs font-mono transition-all duration-100 ${
              on
                ? 'bg-red-500 border-red-700 text-white shadow-[0_0_12px_rgba(239,68,68,0.7)]'
                : 'bg-gray-700 border-gray-800 text-gray-500'
            }`}
          >
            {bitWidth - idx - 1}
          </div>
        ))}
      </div>
      <span className="text-xs text-gray-500 font-mono">
        {label} = {padded}b = {isNaN(decimal) ? '?' : decimal}d
      </span>
    </div>
  )
}

export default VirtualLEDBank