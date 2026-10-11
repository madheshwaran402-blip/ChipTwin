function VirtualSevenSegment({ value, label }) {
  const bits = String(value).padStart(7, '0')
  const lit = {
    g: bits[0] === '1',
    f: bits[1] === '1',
    e: bits[2] === '1',
    d: bits[3] === '1',
    c: bits[4] === '1',
    b: bits[5] === '1',
    a: bits[6] === '1',
  }

  const segments = {
    a: '10,4 14,0 46,0 50,4 46,8 14,8',
    f: '6,6 10,10 10,40 6,44 2,40 2,10',
    b: '54,6 58,10 58,40 54,44 50,40 50,10',
    g: '10,46 14,42 46,42 50,46 46,50 14,50',
    e: '6,48 10,52 10,82 6,86 2,82 2,52',
    c: '54,48 58,52 58,82 54,86 50,82 50,52',
    d: '10,88 14,84 46,84 50,88 46,92 14,92',
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="bg-black rounded-lg p-4">
        <svg viewBox="0 0 60 92" width="70" height="106">
          {Object.entries(segments).map(([name, points]) => (
            <polygon
              key={name}
              points={points}
              fill={lit[name] ? '#ef4444' : '#2d3748'}
              style={{ filter: lit[name] ? 'drop-shadow(0 0 3px #ef4444)' : 'none' }}
            />
          ))}
        </svg>
      </div>
      <span className="text-xs text-gray-500 font-mono">
        {label} = {value}
      </span>
    </div>
  )
}

export default VirtualSevenSegment