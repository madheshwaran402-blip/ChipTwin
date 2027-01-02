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
// Independent SPI decoder: find each CS_N frame, sample MOSI on every rising
// edge of SCLK while CS_N is low, MSB first. Returns the decoded bytes and
// how many rising edges each frame had.
function decodeSpiBytes(sclk, mosi, cs_n) {
  const bytes = []
  const frameCounts = []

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
    for (let i = 1; i < sclk.values.length; i++) {
      if (!(sclk.values[i - 1].value === '0' && sclk.values[i].value === '1')) continue
      const t = sclk.values[i].time
      if (t > fallTime && t < endTime) samples.push(sigValueAt(mosi, t))
    }
    frameCounts.push(samples.length)
    if (samples.length === 8) {
      let byte = 0
      for (let b = 0; b < 8; b++) {
        if (samples[b] === '1') byte |= 1 << (7 - b)
      }
      bytes.push(byte)
    }
  })

  return { bytes, frameCounts }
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
    clock_divider(lines, p) {
    const rows = matches(lines, /^tick=([01])$/).map((m) => parseInt(m[1], 10))
    const total = 4 * p.divide + 2
    if (rows.length !== total) return [`expected ${total} result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((value, i) => {
      // tick is high after every Nth clock edge, so clock number (i + 1) is a multiple of N
      const expected = (i + 1) % p.divide === 0 ? 1 : 0
      if (value !== expected) problems.push(`clock ${i + 1}: tick should be ${expected} but was ${value}`)
    })
    return problems
  },

  updown_counter(lines, p) {
    const vals = matches(lines, /^count=\s*(\d+)$/).map((m) => parseInt(m[1], 10))
    if (vals.length !== 13) return [`expected 13 count lines, got ${vals.length}`]
    const modulus = 2 ** p.width
    let expected = 0
    const problems = []
    vals.forEach((got, i) => {
      // the testbench counts up for 5 clocks, then down for 8
      expected = i < 5 ? (expected + 1) % modulus : (expected - 1 + modulus) % modulus
      if (got !== expected) problems.push(`clock ${i + 1}: count should be ${expected} but was ${got}`)
    })
    return problems
  },

  comparator(lines) {
    const rows = matches(lines, /^a=\s*(\d+) b=\s*(\d+) eq=([01]) gt=([01]) lt=([01])$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m) => {
      const a = parseInt(m[1], 10)
      const b = parseInt(m[2], 10)
      const want = { eq: a === b ? '1' : '0', gt: a > b ? '1' : '0', lt: a < b ? '1' : '0' }
      if (m[3] !== want.eq) problems.push(`a=${a}, b=${b}: equal should be ${want.eq} but was ${m[3]}`)
      if (m[4] !== want.gt) problems.push(`a=${a}, b=${b}: greater should be ${want.gt} but was ${m[4]}`)
      if (m[5] !== want.lt) problems.push(`a=${a}, b=${b}: less should be ${want.lt} but was ${m[5]}`)
    })
    return problems
  },
    fifo(lines, p) {
    const rows = matches(
      lines,
      /^w=([01]) r=([01]) din=\s*(\d+) dout=\s*(\d+) full=([01]) empty=([01]) level=\s*(\d+)$/
    )
    const total = 2 * p.depth + 8
    if (rows.length !== total) return [`expected ${total} result lines, got ${rows.length}`]

    // A small software FIFO, driven by the inputs the testbench applied on each clock
    const problems = []
    const queue = []
    let dout = 0
    let sawFull = false
    let blockedWrite = false
    let blockedRead = false

    rows.forEach((m, i) => {
      const write = m[1] === '1'
      const read = m[2] === '1'
      const din = parseInt(m[3], 10)

      const wasFull = queue.length === p.depth
      const wasEmpty = queue.length === 0
      if (write && wasFull) blockedWrite = true
      if (read && wasEmpty) blockedRead = true

      if (read && !wasEmpty) dout = queue.shift()
      if (write && !wasFull) queue.push(din)

      const want = {
        dout,
        full: queue.length === p.depth ? 1 : 0,
        empty: queue.length === 0 ? 1 : 0,
        level: queue.length,
      }
      const got = {
        dout: parseInt(m[4], 10),
        full: parseInt(m[5], 10),
        empty: parseInt(m[6], 10),
        level: parseInt(m[7], 10),
      }
      ;['dout', 'full', 'empty', 'level'].forEach((key) => {
        if (got[key] !== want[key]) problems.push(`clock ${i + 1}: ${key} should be ${want[key]} but was ${got[key]}`)
      })
      if (want.full === 1) sawFull = true
    })

    if (!sawFull) problems.push('the FIFO never became full in the testbench')
    if (!blockedWrite) problems.push('the testbench never wrote into a full FIFO')
    if (!blockedRead) problems.push('the testbench never read from an empty FIFO')
    return problems
  },
  spi_master(lines, p, waveform) {
    const sclk = waveform && waveform.find((s) => s.name === 'sclk')
    const mosi = waveform && waveform.find((s) => s.name === 'mosi')
    const cs_n = waveform && waveform.find((s) => s.name === 'cs_n')
    if (!sclk) return ['no sclk signal found in the waveform']
    if (!mosi) return ['no mosi signal found in the waveform']
    if (!cs_n) return ['no cs_n signal found in the waveform']

    const problems = []
    const { bytes, frameCounts } = decodeSpiBytes(sclk, mosi, cs_n)

    if (JSON.stringify(bytes) !== JSON.stringify([0xa5, 0x3c])) {
      problems.push(`decoded bytes ${JSON.stringify(bytes)} but expected [165,60] (0xA5, 0x3C)`)
    }
    frameCounts.forEach((n, i) => {
      if (n !== 8) problems.push(`frame ${i + 1} had ${n} rising SCLK edges, expected 8`)
    })
    if (frameCounts.length !== 2) {
      problems.push(`expected 2 SPI frames, found ${frameCounts.length}`)
    }

    // SCLK must stay low while CS_N is high (idle)
    for (const v of sclk.values) {
      if (v.value === '1' && sigValueAt(cs_n, v.time) === '1') {
        problems.push(`sclk was high at time ${v.time} while cs_n was high`)
        break
      }
    }

    const sent = matches(lines, /^sent byte 0x[0-9a-fA-F]+$/)
    if (sent.length !== 2) {
      problems.push(`expected 2 "sent byte" lines, got ${sent.length}`)
    }
    return problems
  },
  adder(lines, p) {
    const rows = matches(lines, /^a=\s*(\d+)\s+b=\s*(\d+)\s+sum=\s*(\d+)\s+carry=([01])$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    const M = 2 ** p.width
    rows.forEach((m) => {
      const a = parseInt(m[1], 10)
      const b = parseInt(m[2], 10)
      const expectedSum = (a + b) % M
      const expectedCarry = a + b >= M ? '1' : '0'
      if (parseInt(m[3], 10) !== expectedSum) problems.push(`a=${a} b=${b}: sum should be ${expectedSum} but was ${m[3]}`)
      if (m[4] !== expectedCarry) problems.push(`a=${a} b=${b}: carry should be ${expectedCarry} but was ${m[4]}`)
    })
    return problems
  },

  subtractor(lines, p) {
    const rows = matches(lines, /^a=\s*(\d+)\s+b=\s*(\d+)\s+diff=\s*(\d+)\s+borrow=([01])$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    const M = 2 ** p.width
    rows.forEach((m) => {
      const a = parseInt(m[1], 10)
      const b = parseInt(m[2], 10)
      const expectedDiff = ((a - b) % M + M) % M
      const expectedBorrow = a < b ? '1' : '0'
      if (parseInt(m[3], 10) !== expectedDiff) problems.push(`a=${a} b=${b}: diff should be ${expectedDiff} but was ${m[3]}`)
      if (m[4] !== expectedBorrow) problems.push(`a=${a} b=${b}: borrow should be ${expectedBorrow} but was ${m[4]}`)
    })
    return problems
  },

  alu(lines, p) {
    const rows = matches(lines, /^op=\s*(\d+)\s+a=\s*(\d+)\s+b=\s*(\d+)\s+result=\s*(\d+)\s+carry=([01])\s+zero=([01])$/)
    if (rows.length !== 8) return [`expected 8 result lines, got ${rows.length}`]
    const problems = []
    const M = 2 ** p.width
    const mask = M - 1
    rows.forEach((m) => {
      const op = parseInt(m[1], 10)
      const a = parseInt(m[2], 10)
      const b = parseInt(m[3], 10)
      let expectedResult
      let expectedCarry
      if (op === 0) { expectedResult = (a + b) % M; expectedCarry = a + b >= M ? '1' : '0' }
      else if (op === 1) { expectedResult = ((a - b) % M + M) % M; expectedCarry = a < b ? '1' : '0' }
      else if (op === 2) { expectedResult = a & b; expectedCarry = '0' }
      else if (op === 3) { expectedResult = a | b; expectedCarry = '0' }
      else if (op === 4) { expectedResult = a ^ b; expectedCarry = '0' }
      else if (op === 5) { expectedResult = ~a & mask; expectedCarry = '0' }
      else if (op === 6) { expectedResult = (a << 1) & mask; expectedCarry = ((a >> (p.width - 1)) & 1).toString() }
      else { expectedResult = a >> 1; expectedCarry = (a & 1).toString() }
      const expectedZero = expectedResult === 0 ? '1' : '0'
      if (parseInt(m[4], 10) !== expectedResult) problems.push(`op=${op} a=${a} b=${b}: result should be ${expectedResult} but was ${m[4]}`)
      if (m[5] !== expectedCarry) problems.push(`op=${op} a=${a} b=${b}: carry should be ${expectedCarry} but was ${m[5]}`)
      if (m[6] !== expectedZero) problems.push(`op=${op} a=${a} b=${b}: zero should be ${expectedZero} but was ${m[6]}`)
    })
    return problems
  },
   multiplier(lines, p) {
    const rows = matches(lines, /^a=\s*(\d+)\s+b=\s*(\d+)\s+product=\s*(\d+)$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m) => {
      const a = parseInt(m[1], 10)
      const b = parseInt(m[2], 10)
      const expected = a * b
      if (parseInt(m[3], 10) !== expected) problems.push(`a=${a} b=${b}: product should be ${expected} but was ${m[3]}`)
    })
    return problems
  },

  divider(lines, p) {
    const rows = matches(lines, /^a=\s*(\d+)\s+b=\s*(\d+)\s+quotient=\s*(\d+)\s+remainder=\s*(\d+)\s+div_by_zero=([01])$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m) => {
      const a = parseInt(m[1], 10)
      const b = parseInt(m[2], 10)
      const expectedQ = b === 0 ? 0 : Math.floor(a / b)
      const expectedR = b === 0 ? 0 : a % b
      const expectedDbz = b === 0 ? '1' : '0'
      if (parseInt(m[3], 10) !== expectedQ) problems.push(`a=${a} b=${b}: quotient should be ${expectedQ} but was ${m[3]}`)
      if (parseInt(m[4], 10) !== expectedR) problems.push(`a=${a} b=${b}: remainder should be ${expectedR} but was ${m[4]}`)
      if (m[5] !== expectedDbz) problems.push(`a=${a} b=${b}: div_by_zero should be ${expectedDbz} but was ${m[5]}`)
    })
    return problems
  },

  barrel_shifter(lines, p) {
    const rows = matches(lines, /^data=\s*(\d+)\s+shift=\s*(\d+)\s+dir=([01])\s+out=\s*(\d+)$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    const mask = 2 ** p.width - 1
    rows.forEach((m) => {
      const data = parseInt(m[1], 10)
      const shift = parseInt(m[2], 10)
      const dir = m[3]
      const expected = dir === '0' ? (data << shift) & mask : data >> shift
      if (parseInt(m[4], 10) !== expected) problems.push(`data=${data} shift=${shift} dir=${dir}: out should be ${expected} but was ${m[4]}`)
    })
    return problems
  },
   register_file(lines, p) {
    const rows = matches(lines, /^addr=\s*(\d+)\s+data=\s*(\d+)$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    const mask = 2 ** p.width - 1
    const expected = [
      [0, 0],
      [0, 170 & mask],
      [1, 85 & mask],
      [2, 51 & mask],
      [0, 0],
      [3, 0],
    ]
    rows.forEach((m, i) => {
      if (parseInt(m[1], 10) !== expected[i][0]) problems.push(`line ${i + 1}: addr should be ${expected[i][0]} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== expected[i][1]) problems.push(`line ${i + 1}: data should be ${expected[i][1]} but was ${m[2]}`)
    })
    return problems
  },

  ram(lines, p) {
    const rows = matches(lines, /^addr=\s*(\d+)\s+data=\s*(\d+)$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    const mask = 2 ** p.width - 1
    const expected = [
      [0, 170 & mask],
      [1, 85 & mask],
      [0, 0],
      [2, 0],
      [3, 255 & mask],
      [1, 85 & mask],
    ]
    rows.forEach((m, i) => {
      if (parseInt(m[1], 10) !== expected[i][0]) problems.push(`line ${i + 1}: addr should be ${expected[i][0]} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== expected[i][1]) problems.push(`line ${i + 1}: data should be ${expected[i][1]} but was ${m[2]}`)
    })
    return problems
  },

  rom(lines, p) {
    const rows = matches(lines, /^addr=\s*(\d+)\s+data=\s*(\d+)$/)
    if (rows.length !== 6) return [`expected 6 result lines, got ${rows.length}`]
    const problems = []
    const mask = 2 ** p.width - 1
    rows.forEach((m) => {
      const addr = parseInt(m[1], 10)
      const expected = (addr * 17) & mask
      if (parseInt(m[2], 10) !== expected) problems.push(`addr=${addr}: data should be ${expected} but was ${m[2]}`)
    })
    return problems
  },
  uart_rx(lines, p) {
    const rows = matches(lines, /^received byte\s+(\d+)\s+valid=([01])\s+error=([01])$/)
    if (rows.length !== 3) return [`expected 3 result lines, got ${rows.length}`]
    const problems = []
    const expected = [
      [150, '1', '0'],
      [45, '1', '0'],
      [45, '0', '1'],
    ]
    rows.forEach((m, i) => {
      if (parseInt(m[1], 10) !== expected[i][0]) problems.push(`line ${i + 1}: byte should be ${expected[i][0]} but was ${m[1]}`)
      if (m[2] !== expected[i][1]) problems.push(`line ${i + 1}: valid should be ${expected[i][1]} but was ${m[2]}`)
      if (m[3] !== expected[i][2]) problems.push(`line ${i + 1}: error should be ${expected[i][2]} but was ${m[3]}`)
    })
    return problems
  },

  spi_slave(lines, p) {
    const rows = matches(lines, /^received byte\s+(\d+)\s+valid=([01])\s+miso=\s*(\d+)$/)
    if (rows.length !== 2) return [`expected 2 result lines, got ${rows.length}`]
    const problems = []
    const expected = [
      [150, '1', 90],
      [45, '1', 195],
    ]
    rows.forEach((m, i) => {
      if (parseInt(m[1], 10) !== expected[i][0]) problems.push(`line ${i + 1}: byte should be ${expected[i][0]} but was ${m[1]}`)
      if (m[2] !== expected[i][1]) problems.push(`line ${i + 1}: valid should be ${expected[i][1]} but was ${m[2]}`)
      if (parseInt(m[3], 10) !== expected[i][2]) problems.push(`line ${i + 1}: miso should be ${expected[i][2]} but was ${m[3]}`)
    })
    return problems
  },

  i2c_master(lines, p) {
    const rows = matches(lines, /^addr_byte=\s*(\d+)\s+data=\s*(\d+)\s+ack_error=([01])$/)
    const nack = matches(lines, /^nack addr_byte=\s*(\d+)\s+ack_error=([01])$/)
    if (rows.length !== 2) return [`expected 2 transfer lines, got ${rows.length}`]
    if (nack.length !== 1) return [`expected 1 nack line, got ${nack.length}`]
    const problems = []
    const expected = [
      [160, 165, '0'],
      [80, 60, '0'],
    ]
    rows.forEach((m, i) => {
      if (parseInt(m[1], 10) !== expected[i][0]) problems.push(`transfer ${i + 1}: addr_byte should be ${expected[i][0]} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== expected[i][1]) problems.push(`transfer ${i + 1}: data should be ${expected[i][1]} but was ${m[2]}`)
      if (m[3] !== expected[i][2]) problems.push(`transfer ${i + 1}: ack_error should be ${expected[i][2]} but was ${m[3]}`)
    })
    if (parseInt(nack[0][1], 10) !== 160) problems.push(`nack transfer: addr_byte should be 160 but was ${nack[0][1]}`)
    if (nack[0][2] !== '1') problems.push(`nack transfer: ack_error should be 1 but was ${nack[0][2]}`)
    return problems
  },
   i2c_slave(lines, p) {
    const rows = matches(lines, /^ack=\s*([01])\s+byte=\s*(\d+)\s+valid=([01])$/)
    if (rows.length !== 3) return [`expected 3 result lines, got ${rows.length}`]
    const problems = []
    const expected = [
      [p.address === 80 ? 1 : 0, p.address === 80 ? 165 : 0, p.address === 80 ? 1 : 0],
     [p.address === 40 ? 1 : 0, p.address === 80 ? 165 : 0, 0],
      [p.address === 80 ? 1 : 0, p.address === 80 ? 60 : 255, p.address === 80 ? 1 : 0],
    ]
    rows.forEach((m, i) => {
      if (parseInt(m[1], 10) !== expected[i][0]) problems.push(`line ${i + 1}: ack should be ${expected[i][0]} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== expected[i][1]) problems.push(`line ${i + 1}: byte should be ${expected[i][1]} but was ${m[2]}`)
      if (m[3] !== String(expected[i][2])) problems.push(`line ${i + 1}: valid should be ${expected[i][2]} but was ${m[3]}`)
    })
    return problems
  },

  timer(lines, p) {
    const rows = matches(lines, /^count=\s*(\d+)\s+timeout=([01])$/)
    if (rows.length !== 28) return [`expected 28 result lines, got ${rows.length}`]
    const problems = []
    const frozen = 25 % p.period
    rows.forEach((m, i) => {
      let expectedCount
      let expectedTimeout
      if (i < 25) {
        expectedCount = (i + 1) % p.period
        expectedTimeout = expectedCount === 0 ? '1' : '0'
      } else {
        expectedCount = frozen
        expectedTimeout = '0'
      }
      if (parseInt(m[1], 10) !== expectedCount) problems.push(`line ${i + 1}: count should be ${expectedCount} but was ${m[1]}`)
      if (m[2] !== expectedTimeout) problems.push(`line ${i + 1}: timeout should be ${expectedTimeout} but was ${m[2]}`)
    })
    return problems
  },

  watchdog(lines, p) {
    const rows = matches(lines, /^count=\s*(\d+)\s+reset_out=([01])$/)
    if (rows.length !== 37) return [`expected 37 result lines, got ${rows.length}`]
    const problems = []
    const T = p.timeout_cycles
    rows.forEach((m, i) => {
      let expectedCount
      let expectedReset
      if (i < 15) {
        expectedCount = (i + 1) % 5 === 0 ? 0 : (i + 1) % 5
        expectedReset = '0'
      } else {
        const j = i - 15 + 1
        expectedCount = j % T
        expectedReset = expectedCount === 0 ? '1' : '0'
      }
      if (parseInt(m[1], 10) !== expectedCount) problems.push(`line ${i + 1}: count should be ${expectedCount} but was ${m[1]}`)
      if (m[2] !== expectedReset) problems.push(`line ${i + 1}: reset_out should be ${expectedReset} but was ${m[2]}`)
    })
    return problems
  },
  mux(lines, p) {
    const rows = matches(lines, /^sel=\s*(\d+)\s+out=\s*(\d+)$/)
    if (rows.length !== p.num_inputs) return [`expected ${p.num_inputs} result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      if (parseInt(m[1], 10) !== i) problems.push(`line ${i + 1}: sel should be ${i} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== (i + 1) * 5) problems.push(`line ${i + 1}: out should be ${(i + 1) * 5} but was ${m[2]}`)
    })
    return problems
  },

  demux(lines, p) {
    const N = p.num_outputs
    const tv = p.width >= 8 ? 100 : (2 ** p.width - 1)
    const rows = lines.map((l) => l.trim()).filter((l) => l.startsWith('sel='))
    if (rows.length !== N) return [`expected ${N} result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((line, i) => {
      const nums = [...line.matchAll(/=\s*(\d+)/g)].map((m) => parseInt(m[1], 10))
      if (nums.length !== N + 1) {
        problems.push(`line ${i + 1}: expected ${N + 1} numbers but got ${nums.length}`)
        return
      }
      if (nums[0] !== i) problems.push(`line ${i + 1}: sel should be ${i} but was ${nums[0]}`)
      for (let k = 0; k < N; k++) {
        const want = k === i ? tv : 0
        if (nums[k + 1] !== want) problems.push(`line ${i + 1}: out${k} should be ${want} but was ${nums[k + 1]}`)
      }
    })
    return problems
  },

  decoder(lines, p) {
    const M = 2 ** p.addr_width
    const rows = matches(lines, /^addr=\s*(\d+)\s+out=\s*(\d+)$/)
    if (rows.length !== M + 1) return [`expected ${M + 1} result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      if (i < M) {
        if (parseInt(m[1], 10) !== i) problems.push(`line ${i + 1}: addr should be ${i} but was ${m[1]}`)
        if (parseInt(m[2], 10) !== 2 ** i) problems.push(`line ${i + 1}: out should be ${2 ** i} but was ${m[2]}`)
      } else if (parseInt(m[2], 10) !== 0) {
        problems.push(`line ${i + 1}: out should be 0 when enable is low but was ${m[2]}`)
      }
    })
    return problems
  },
   encoder(lines, p) {
    const rows = matches(lines, /^data_in=\s*(\d+)\s+addr=\s*(\d+)\s+valid=\s*([01])$/)
    if (rows.length !== p.width + 1) return [`expected ${p.width + 1} result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      if (i < p.width) {
        if (parseInt(m[1], 10) !== 2 ** i) problems.push(`line ${i + 1}: data_in should be ${2 ** i} but was ${m[1]}`)
        if (parseInt(m[2], 10) !== i) problems.push(`line ${i + 1}: addr should be ${i} but was ${m[2]}`)
        if (m[3] !== '1') problems.push(`line ${i + 1}: valid should be 1 but was ${m[3]}`)
      } else {
        if (parseInt(m[1], 10) !== 0) problems.push(`line ${i + 1}: data_in should be 0 but was ${m[1]}`)
        if (parseInt(m[2], 10) !== 0) problems.push(`line ${i + 1}: addr should be 0 but was ${m[2]}`)
        if (m[3] !== '0') problems.push(`line ${i + 1}: valid should be 0 but was ${m[3]}`)
      }
    })
    return problems
  },

  priority_encoder(lines, p) {
    const rows = matches(lines, /^data_in=\s*(\d+)\s+addr=\s*(\d+)\s+valid=\s*([01])$/)
    if (rows.length !== p.width + 1) return [`expected ${p.width + 1} result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      if (i < p.width) {
        const wantIn = (2 ** i) | 1
        if (parseInt(m[1], 10) !== wantIn) problems.push(`line ${i + 1}: data_in should be ${wantIn} but was ${m[1]}`)
        if (parseInt(m[2], 10) !== i) problems.push(`line ${i + 1}: addr should be ${i} but was ${m[2]}`)
        if (m[3] !== '1') problems.push(`line ${i + 1}: valid should be 1 but was ${m[3]}`)
      } else {
        if (parseInt(m[1], 10) !== 0) problems.push(`line ${i + 1}: data_in should be 0 but was ${m[1]}`)
        if (parseInt(m[2], 10) !== 0) problems.push(`line ${i + 1}: addr should be 0 but was ${m[2]}`)
        if (m[3] !== '0') problems.push(`line ${i + 1}: valid should be 0 but was ${m[3]}`)
      }
    })
    return problems
  },

  parity(lines, p) {
    const rows = matches(lines, /^data_in=\s*(\d+)\s+odd=\s*([01])\s+even=\s*([01])$/)
    if (rows.length !== 8) return [`expected 8 result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      const v = parseInt(m[1], 10)
      const ones = v.toString(2).split('').filter((b) => b === '1').length
      const wantOdd = ones % 2
      if (parseInt(m[2], 10) !== wantOdd) problems.push(`line ${i + 1}: odd should be ${wantOdd} but was ${m[2]} (data_in=${v} has ${ones} one-bits)`)
      if (parseInt(m[3], 10) !== 1 - wantOdd) problems.push(`line ${i + 1}: even should be ${1 - wantOdd} but was ${m[3]} (data_in=${v} has ${ones} one-bits)`)
    })
    return problems
  },
   stack(lines, p) {
    const rows = matches(lines, /^level=\s*(\d+)\s+data_out=\s*(\d+)\s+full=\s*([01])\s+empty=\s*([01])$/)
    if (rows.length !== 8) return [`expected 8 result lines, got ${rows.length}`]
    const mask = (1 << p.width) - 1
    const vals = [5, 10, 15, 20].map((v) => v & mask)
    const want = [
      [1, 0, 0, 0], [2, 0, 0, 0], [3, 0, 0, 0], [4, 0, 1, 0],
      [3, vals[3], 0, 0], [2, vals[2], 0, 0], [1, vals[1], 0, 0], [0, vals[0], 0, 1],
    ]
    const names = ['level', 'data_out', 'full', 'empty']
    const problems = []
    rows.forEach((m, i) => {
      for (let k = 0; k < 4; k++) {
        if (parseInt(m[k + 1], 10) !== want[i][k]) problems.push(`line ${i + 1}: ${names[k]} should be ${want[i][k]} but was ${m[k + 1]}`)
      }
    })
    return problems
  },

  dual_port_ram(lines, p) {
    const rows = matches(lines, /^read_addr=\s*(\d+)\s+read_data=\s*(\d+)$/)
    if (rows.length !== 5) return [`expected 5 result lines, got ${rows.length}`]
    const mask = (1 << p.width) - 1
    const vals = [5, 10, 15, 20].map((v) => v & mask)
    const want = [[0, vals[0]], [1, vals[1]], [2, vals[2]], [0, vals[0]], [3, vals[3]]]
    const problems = []
    rows.forEach((m, i) => {
      if (parseInt(m[1], 10) !== want[i][0]) problems.push(`line ${i + 1}: read_addr should be ${want[i][0]} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== want[i][1]) problems.push(`line ${i + 1}: read_data should be ${want[i][1]} but was ${m[2]}`)
    })
    return problems
  },

  crc(lines, p) {
    const rows = matches(lines, /^data_in=\s*(\d+)\s+crc=\s*(\d+)$/)
    if (rows.length !== 8) return [`expected 8 result lines, got ${rows.length}`]
    const mask = (1 << p.width) - 1
    const poly = 7 & mask
    const problems = []
    rows.forEach((m, i) => {
      const v = parseInt(m[1], 10)
      let crc = 0
      for (let j = 0; j < p.width; j++) {
        const bit = (v >> (p.width - 1 - j)) & 1
        const fb = ((crc >> (p.width - 1)) & 1) ^ bit
        crc = (crc << 1) & mask
        if (fb) crc = (crc ^ poly) & mask
      }
      if (parseInt(m[2], 10) !== crc) problems.push(`line ${i + 1}: crc should be ${crc} but was ${m[2]} (data_in=${v})`)
    })
    return problems
  },
   freq_divider(lines, p) {
    const rows = matches(lines, /^count=\s*(\d+)\s+clk_out=\s*([01])$/)
    if (rows.length !== 16) return [`expected 16 result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      const wantCount = (i + 1) % p.divide
      const wantOut = wantCount < Math.floor(p.divide / 2) ? 1 : 0
      if (parseInt(m[1], 10) !== wantCount) problems.push(`line ${i + 1}: count should be ${wantCount} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== wantOut) problems.push(`line ${i + 1}: clk_out should be ${wantOut} but was ${m[2]} (count=${wantCount})`)
    })
    return problems
  },

  pulse_generator(lines, p) {
    const rows = matches(lines, /^pulse=\s*([01])$/)
    if (rows.length !== 12) return [`expected 12 result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      const want = (i % 6) < p.pulse_width ? 1 : 0
      if (parseInt(m[1], 10) !== want) problems.push(`line ${i + 1}: pulse should be ${want} but was ${m[1]}`)
    })
    return problems
  },

  digital_clock(lines, p) {
    const rows = matches(lines, /^hours=\s*(\d+)\s+minutes=\s*(\d+)\s+seconds=\s*(\d+)$/)
    if (rows.length !== 125) return [`expected 125 result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      const total = Math.floor((i + 1) / p.clocks_per_second)
      const wantH = Math.floor(total / 3600) % 24
      const wantM = Math.floor(total / 60) % 60
      const wantS = total % 60
      if (parseInt(m[1], 10) !== wantH) problems.push(`line ${i + 1}: hours should be ${wantH} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== wantM) problems.push(`line ${i + 1}: minutes should be ${wantM} but was ${m[2]}`)
      if (parseInt(m[3], 10) !== wantS) problems.push(`line ${i + 1}: seconds should be ${wantS} but was ${m[3]}`)
    })
    return problems
  },
   pwm_deadtime(lines, p) {
    const rows = matches(lines, /^pwm_h=\s*([01])\s+pwm_l=\s*([01])$/)
    if (rows.length !== 32) return [`expected 32 result lines, got ${rows.length}`]
    const period = 1 << p.width
    const duty = 1 << (p.width - 1)
    const problems = []
    let counter = 0, rawPrev = 0, dtCount = 0, pwmH = 0, pwmL = 0
    rows.forEach((m, i) => {
      const raw = counter < duty ? 1 : 0
      const rise = raw && !rawPrev
      const fall = !raw && rawPrev
      rawPrev = raw
      counter = (counter + 1) % period
      if (rise) { pwmL = 0; dtCount = 1 }
      else if (fall) { pwmH = 0; dtCount = 1 }
      else if (dtCount !== 0) {
        if (dtCount === p.dead_time) { dtCount = 0; if (raw) pwmH = 1; else pwmL = 1 }
        else dtCount++
      }
      if (parseInt(m[1], 10) !== pwmH) problems.push(`line ${i + 1}: pwm_h should be ${pwmH} but was ${m[1]}`)
      if (parseInt(m[2], 10) !== pwmL) problems.push(`line ${i + 1}: pwm_l should be ${pwmL} but was ${m[2]}`)
      if (m[1] === '1' && m[2] === '1') problems.push(`line ${i + 1}: pwm_h and pwm_l are both 1 — shoot-through!`)
    })
    return problems
  },

  seven_seg_mux(lines, p) {
    const rows = matches(lines, /^sel=\s*(\d+)\s+seg=\s*(\d+)$/)
    const want = p.num_digits * p.clocks_per_digit * 2
    if (rows.length !== want) return [`expected ${want} result lines, got ${rows.length}`]
    const GLYPHS = [0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F, 0x77, 0x7C, 0x39, 0x5E, 0x79, 0x71]
    const vals = [2, 5, 1, 0, 3, 7, 9, 4].slice(0, p.num_digits)
    const problems = []
    rows.forEach((m, i) => {
      const idx = Math.floor((i + 1) / p.clocks_per_digit) % p.num_digits
      const wantSel = 1 << idx
      const wantSeg = GLYPHS[vals[idx]]
      if (parseInt(m[1], 10) !== wantSel) problems.push(`line ${i + 1}: sel should be ${wantSel} (digit ${idx}) but was ${m[1]}`)
      if (parseInt(m[2], 10) !== wantSeg) problems.push(`line ${i + 1}: seg should be ${wantSeg} (glyph for ${vals[idx]}) but was ${m[2]}`)
    })
    return problems
  },

  led_driver(lines, p) {
    const rows = matches(lines, /^leds=\s*(\d+)$/)
    const want = (2 * (p.num_leds - 1) + 1) * p.clocks_per_step
    if (rows.length !== want) return [`expected ${want} result lines, got ${rows.length}`]
    const problems = []
    rows.forEach((m, i) => {
      const step = Math.floor((i + 1) / p.clocks_per_step)
      let pos = step % (2 * (p.num_leds - 1))
      if (pos >= p.num_leds) pos = 2 * (p.num_leds - 1) - pos
      const wantLeds = 1 << pos
      if (parseInt(m[1], 10) !== wantLeds) problems.push(`line ${i + 1}: leds should be ${wantLeds} (LED ${pos}) but was ${m[1]}`)
    })
    return problems
  },
}

export function runChecks(templateId, params, lines, waveform) {
  const check = CHECKS[templateId]
  if (!check) return [`no behavior check is defined for template "${templateId}"`]
  return check(lines, params, waveform)
}