function VirtualUART({ receivedBytes }) {
  return (
    <div className="bg-black rounded-lg p-4 font-mono text-sm">
      <div className="text-gray-500 text-xs mb-2">UART RX — received bytes</div>
      <div className="text-green-400 min-h-[60px] whitespace-pre-wrap break-all">
        {receivedBytes.length === 0 ? (
          <span className="text-gray-600">Waiting for data...</span>
        ) : (
          receivedBytes.map((b, i) => (
            <span key={i} className="mr-2">
              0x{b.toString(16).padStart(2, '0').toUpperCase()}
            </span>
          ))
        )}
      </div>
      {receivedBytes.length > 0 && (
        <div className="text-gray-500 text-xs mt-2">
          As text: <span className="text-yellow-300">{receivedBytes.map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('')}</span>
        </div>
      )}
    </div>
  )
}

export default VirtualUART