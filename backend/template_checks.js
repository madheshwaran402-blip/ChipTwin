// Behavior checks for every Design Studio template.
// Used by selftest.js (npm test) and by the /verify route in server.js.
// Each check gets the simulation output lines, the template parameters and the parsed
// waveform, and returns a list of problems. An empty list means the design behaved correctly.

import { parsePorts } from './parse_ports.js'

export function matches(lines, re) {
  return lines.map((l) => l.match(re)).filter(Boolean)
}

function sigValueAt(signal, time) {
  let result = signal.values[0].value
  for (const v of signal.values) {
    if (v.time > time) break
    result = v.value
  }
  return result
}

// Independent serial decoder: find each start bit, sample mid-bit, LSB first
function decodeSerialBytes(signal, bitTime) {
  const bytes = []
  let nextAllowed = 0
  for (let i = 1; i < signal.values.length; i++) {
    if (!(signal.values[i - 1].value === '1' && signal.values[i].value === '0')) continue
    const t0 = signal.values[i].time
    if (t0 < nextAllowed) continue
    if (sigValueAt(signal, t0 + bitTime * 0.5) !== '0') continue
    let byte = 0
    for (let b = 0; b < 8; b++) {
      if (sigValueAt(signal, t0 + bitTime * (1.5 + b)) === '1') byte |= 1 << b
    }
    if (sigValueAt(signal, t0 + bitTime * 9.5) !== '1') {
      return { bytes, error: `missing stop bit after byte ${bytes.length + 1}` }
    }
    bytes.push(byte)
    nextAllowed = t0 + bitTime * 10
  }
  return { bytes }
}

// Independent description of the 7-segment glyphs: which segments light for each digit
const GLYPHS = [
  'abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc',
  'abcdefg', 'abcdfg', 'abcefg', 'cdefg', 'adef', 'bcdeg', 'adefg', 'aefg',
]
const glyphBits = (letters) =>
  'gfedcba'
    .split('')
    .map((ch) => (letters.includes(ch) ? '1' : '0'))
    .join('')

const SHIFT_PATTERN = '10110010'

// Checks that apply to every generated design: right module name, ports match the spec
export function commonChecks(verilogCode, spec) {
  const problems = []

  const first = verilogCode.match(/module\s+(\w+)/)
  if (!first || first[1] !== spec.top_module) {
    problems.push(
      `the first "module <name>" in the Verilog is "${first ? first[1] : 'none'}", but the specification expects "${spec.top_module}"`
    )
  }

  const ports = parsePorts(verilogCode, spec.top_module)
    .map((p) => `${p.direction}:${p.name}:${p.width}`)
    .sort()
  const fromSpec = [
    ...spec.inputs.map((p) => `input:${p.name}:${p.width}`),
    ...spec.outputs.map((p) => `output:${p.name}:${p.width}`),
  ].sort()
  if (JSON.stringify(ports) !== JSON.stringify(fromSpec)) {
    problems.push(`ports in the Verilog [${ports.join(', ')}] do not match the specification [${fromSpec.join(', ')}]`)
  }

  return problems
}

const CHECKS = {
  counter(lines, p) {
    const vals = matches(lines, /^count=\s*(\d+)$/).map((m) => parseInt(m[1], 10))
    const N = Math.min(2 ** p.width + 3, 24)
    if (vals.length !== N) return [`expected ${N} count lines, got ${vals.length}`]
    const bad = vals.findIndex((v, i) => v !== (i + 1) % 2 ** p.width)
    return bad >= 0 ? [`count line ${bad + 1} should be ${(bad + 1) % 2 ** p.width} but was ${vals[bad]}`] : []
  },

  threshold_alarm(lines, p) {
    const rows = matches(lines, /^sensor=\s*(\d+)\s+alarm=([01xz])$/)
    if (rows.length < 4) return [`expected at least 4 result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m) => {
      const sensor = parseInt(m[1], 10)
      const expected = sensor > p.threshold ? '1' : '0'
      if (m[2] !== expected) problems.push(`sensor=${sensor}: alarm should be ${expected} but was ${m[2]}`)
    })
    if (!rows.some((m) => m[2] === '1')) problems.push('alarm never went high')
    if (!rows.some((m) => m[2] === '0')) problems.push('alarm never stayed low')
    return problems
  },

  pwm(lines, p, waveform) {
    const problems = []
    const P = 2 ** p.width
    const duties = [Math.max(1, Math.floor(P / 4)), Math.floor((P * 3) / 4)]

    const rows = matches(lines, /^duty=\s*(\d+) done$/).map((m) => parseInt(m[1], 10))
    if (JSON.stringify(rows) !== JSON.stringify(duties)) {
      problems.push(`expected duty phases ${JSON.stringify(duties)}, got ${JSON.stringify(rows)}`)
    }

    const sig = waveform && waveform.find((s) => s.name === 'pwm_out')
    if (!sig) {
      problems.push('no pwm_out signal found in the waveform')
      return problems
    }

    // The testbench clock rises at 15, 25, 35, ... (period 10). Phase 1 runs from the first
    // edge; phase 2 starts at the 2P-th edge. In any window of P consecutive clocks with a
    // steady duty setting, pwm_out must be high exactly `duty` times.
    const firstEdge = 15
    const phaseStart = [firstEdge, firstEdge + 10 * (2 * P - 1)]
    duties.forEach((duty, i) => {
      let highs = 0
      for (let k = 2; k <= P + 1; k++) {
        if (sigValueAt(sig, phaseStart[i] + 10 * k + 1) === '1') highs++
      }
      if (highs !== duty) problems.push(`duty setting ${duty}: pwm_out was high ${highs} of ${P} clock cycles`)
    })
    return problems
  },

  traffic_light(lines, p) {
    const states = lines.filter((l) => /^(RED|GREEN|YELLOW)$/.test(l))
    const total = (p.red + p.green + p.yellow) * 2 + 2
    if (states.length !== total) return [`expected ${total} state lines, got ${states.length}`]

    const runs = []
    states.forEach((s) => {
      if (runs.length && runs[runs.length - 1].s === s) runs[runs.length - 1].n++
      else runs.push({ s, n: 1 })
    })

    const expectLen = { RED: p.red, GREEN: p.green, YELLOW: p.yellow }
    const nextOf = { RED: 'GREEN', GREEN: 'YELLOW', YELLOW: 'RED' }
    const problems = []
    for (let i = 1; i < runs.length; i++) {
      if (runs[i].s !== nextOf[runs[i - 1].s]) {
        problems.push(`${runs[i].s} followed ${runs[i - 1].s}, expected ${nextOf[runs[i - 1].s]}`)
      }
    }
    for (let i = 1; i < runs.length - 1; i++) {
      if (runs[i].n !== expectLen[runs[i].s]) {
        problems.push(`${runs[i].s} lasted ${runs[i].n} cycles, expected ${expectLen[runs[i].s]}`)
      }
    }
    return problems
  },

  shift_register(lines, p) {
    const rows = matches(lines, /^data=([01]+)$/).map((m) => m[1])
    if (rows.length !== p.width) return [`expected ${p.width} data lines, got ${rows.length}`]
    const bits = Array.from({ length: p.width }, (_, i) => SHIFT_PATTERN[i % SHIFT_PATTERN.length])
    const problems = []
    rows.forEach((row, i) => {
      const expected = bits.slice(0, i + 1).join('').padStart(p.width, '0')
      if (row !== expected) problems.push(`after ${i + 1} shifts data should be ${expected} but was ${row}`)
    })
    return problems
  },

  debouncer(lines, p) {
    const rows = matches(lines, /^noisy=([01]) clean=([01])$/).map((m) => ({ n: m[1], c: m[2] }))
    if (rows.length < p.stable * 2 + 8) return [`only ${rows.length} result lines`]
    const problems = []

    if (rows.slice(0, p.stable + 2).some((r) => r.c !== '0')) {
      problems.push('clean_out should stay 0 while the input is idle low')
    }

    const rise = rows.findIndex((r) => r.c === '1')
    if (rise < 0) {
      problems.push('clean_out never went high')
    } else {
      let lastChange = 0
      for (let i = 1; i <= rise; i++) if (rows[i].n !== rows[i - 1].n) lastChange = i
      if (rise - lastChange < p.stable) {
        problems.push(`clean_out rose only ${rise - lastChange} cycles after the input last changed (needs ${p.stable})`)
      }
    }

    if (rows[rows.length - 1].c !== '0') problems.push('clean_out should return to 0 after the button is released')
    return problems
  },

  seven_seg(lines, p) {
    const rows = matches(lines, /^digit=\s*(\d+)\s+seg=([01]{7})$/)
    if (rows.length !== 16) return [`expected 16 digit lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m) => {
      const d = parseInt(m[1], 10)
      const shown = p.hex === 1 || d <= 9
      const expected = shown ? glyphBits(GLYPHS[d]) : '0000000'
      if (m[2] !== expected) problems.push(`digit ${d}: seg should be ${expected} but was ${m[2]}`)
    })
    return problems
  },

  uart_tx(lines, p, waveform) {
    const tx = waveform && waveform.find((s) => s.name === 'tx')
    if (!tx) return ['no tx signal found in the waveform']
    // the testbench clock period is 10 time units
    const { bytes, error } = decodeSerialBytes(tx, p.clocks_per_bit * 10)
    const problems = []
    if (error) problems.push(error)
    if (JSON.stringify(bytes) !== JSON.stringify([72, 105])) {
      problems.push(`decoded bytes ${JSON.stringify(bytes)} but expected [72,105] ("Hi")`)
    }
    return problems
  },
    edge_detector(lines, p) {
    const rows = matches(lines, /^in=([01]) pulse=([01])$/).map((m) => ({
      input: parseInt(m[1], 10),
      pulse: parseInt(m[2], 10),
    }))
    if (rows.length !== 15) return [`expected 15 result lines, got ${rows.length}`]

    const problems = []
    let pulses = 0
    rows.forEach((r, i) => {
      const previous = i > 0 ? rows[i - 1].input : 0
      let expected
      if (p.rising === 1) expected = r.input === 1 && previous === 0 ? 1 : 0
      else expected = r.input === 0 && previous === 1 ? 1 : 0
      if (r.pulse !== expected) problems.push(`line ${i + 1}: pulse should be ${expected} but was ${r.pulse}`)
      pulses += r.pulse
    })
    if (pulses !== 2) problems.push(`expected 2 pulses in total, saw ${pulses}`)
    return problems
  },
}

export function runChecks(templateId, params, lines, waveform) {
  const check = CHECKS[templateId]
  if (!check) return [`no behavior check is defined for template "${templateId}"`]
  return check(lines, params, waveform)
}