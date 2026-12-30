import { useState } from 'react'

function valueAt(signal, time) {
  let result = signal.values[0].value
  for (const v of signal.values) {
    if (v.time > time) break
    result = v.value
  }
  return result
}

// Find each CS_N frame, sample MOSI on every rising edge of SCLK while CS_N
// is low, MSB first. A byte counts as received once its eighth rising edge
// has passed.
function decodeSpiFrames(sclk, mosi, cs_n) {
  const frames = []
  if (!sclk || !mosi || !cs_n) return frames

  const falls = []
  const rises = []
  for (let i = 1; i < cs_n.values.length; i++) {
    if (cs_n.values[i - 1].value === '1' && cs_n.values[i].value === '0') falls.push(cs_n.values[i].time)
    if (cs_n.values[i - 1].value === '0' && cs_n.values[i].value === '1') rises.push(cs_n.values[i].time)
  }

  falls.forEach((fallTime) => {
    const riseTime = rises.find((t) => t > fallTime)
    const endTime = riseTime === undefined ? Infinity : riseTime
    const samples = []
    const sampleTimes = []
    for (let i = 1; i < sclk.values.length; i++) {
      if (!(sclk.values[i - 1].value === '0' && sclk.values[i].value === '1')) continue
      const t = sclk.values[i].time
      if (t > fallTime && t < endTime) {
        samples.push(valueAt(mosi, t))
        sampleTimes.push(t)
      }
    }
    let byte = 0
    for (let b = 0; b < samples.length && b < 8; b++) {
      if (samples[b] === '1') byte |= 1 << (7 - b)
    }
    frames.push({
      start: fallTime,
      end: sampleTimes.length > 0 ? sampleTimes[sampleTimes.length - 1] : fallTime,
      byte,
      bitCount: samples.length,
      complete: samples.length === 8,
    })
  })
  return frames
}

const toChar = (b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')

function VirtualSPI({ sclk, mosi, cs_n, currentTime, label }) {
  if (!sclk || !mosi || !cs_n || sclk.values.length === 0 || mosi.values.length === 0 || cs_n.values.length === 0) {
    return <div className="text-gray-400 text-xs">No SPI data on {label}</div>
  }

  const frames = decodeSpiFrames(sclk, mosi, cs_n)
  const received = frames.filter((f) => f.complete && currentTime >= f.end)
  const incomplete = frames.filter((f) => !f.complete && currentTime >= f.end)
  const csLevel = valueAt(cs_n, currentTime)
  const sclkLevel = valueAt(sclk, currentTime)

  return (
    <div className="bg-black rounded-lg p-4 font-mono text-sm w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-500 text-xs">SPI Bus (decoded) on {label}</span>
        <span className="text-xs text-gray-400">
          CS_N = {csLevel} · SCLK = {sclkLevel}
        </span>
      </div>

      <div className="text-green-400 min-h-[40px] break-all">
        {received.length === 0 && incomplete.length === 0 ? (
          <span className="text-gray-600">Waiting for a byte...</span>
        ) : (
          received.map((f, i) => (
            <span key={i} className="mr-3">
              0x{f.byte.toString(16).padStart(2, '0').toUpperCase()}
              <span className="text-yellow-300"> '{toChar(f.byte)}'</span>
            </span>
          ))
        )}
        {incomplete.map((f, i) => (
          <span key={`inc-${i}`} className="mr-3 text-red-400">
            incomplete frame ({f.bitCount} bits, expected 8)
          </span>
        ))}
      </div>

      {received.length > 0 && (
        <div className="text-gray-500 text-xs mt-2">
          As text: <span className="text-yellow-300">{received.map((f) => toChar(f.byte)).join('')}</span>
        </div>
      )}
    </div>
  )
}

export default VirtualSPI