function VirtualLED({ on, label }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`w-12 h-12 rounded-full border-4 transition-all duration-100 ${
          on
            ? 'bg-red-500 border-red-700 shadow-[0_0_20px_rgba(239,68,68,0.8)]'
            : 'bg-gray-700 border-gray-800'
        }`}
      />
      <span className="text-xs text-gray-500 font-mono">{label}</span>
    </div>
  )
}

export default VirtualLED