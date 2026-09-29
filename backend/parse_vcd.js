import fs from 'fs'

export function parseVCD(vcdPath) {
  const content = fs.readFileSync(vcdPath, 'utf-8')
  const lines = content.split('\n')

  const signals = {} // symbol -> { name, width, values: [{time, value}] }
  let currentTime = 0
  let inDumpvars = false

  for (const line of lines) {
    const trimmed = line.trim()

    if (trimmed.startsWith('$var')) {
      // Example: $var wire 1 ! a $end
      const parts = trimmed.split(/\s+/)
      const width = parts[2]
      const symbol = parts[3]
      const name = parts[4]
      signals[symbol] = { name, width, values: [] }
    } else if (trimmed.startsWith('#')) {
      currentTime = parseInt(trimmed.slice(1), 10)
    } else if (trimmed.startsWith('$dumpvars')) {
      inDumpvars = true
    } else if (trimmed === '$end' && inDumpvars) {
      inDumpvars = false
    } else if (/^[01xz]/.test(trimmed) && trimmed.length >= 2) {
      // Example: 1! or 0"
      const value = trimmed[0]
      const symbol = trimmed.slice(1)
      if (signals[symbol]) {
        signals[symbol].values.push({ time: currentTime, value })
      }
    } else if (trimmed.startsWith('b')) {
      // Multi-bit value, e.g. "b0101 #"
      const spaceIdx = trimmed.indexOf(' ')
      if (spaceIdx > 0) {
        const value = trimmed.slice(1, spaceIdx)
        const symbol = trimmed.slice(spaceIdx + 1)
        if (signals[symbol]) {
          signals[symbol].values.push({ time: currentTime, value })
        }
      }
    }
  }


  
  return Object.values(signals)
}

export function getSignalTimeline(signals, signalName) {
  const signal = signals.find((s) => s.name === signalName)
  if (!signal) return null
  return signal.values.map((v) => ({ time: v.time, value: v.value }))
}