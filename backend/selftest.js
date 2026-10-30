// ChipTwin template self-test.
// Generates every Design Studio template (default parameters plus some different ones),
// simulates it with Icarus Verilog, and checks real behavior, not just that it compiles.
// Run with:  npm test   (from the backend folder)

import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { TEMPLATES, generateDesign } from './design_templates.js'
import { parsePorts } from './parse_ports.js'
import { parseVCD } from './parse_vcd.js'

// Use the Windows OSS CAD Suite when present; otherwise expect iverilog/vvp on PATH (CI).
function pickTool(envName, exeName, fallback) {
  if (process.env[envName]) return process.env[envName]
  const winPath = path.join('C:', 'oss-cad-suite', 'bin', exeName)
  return fs.existsSync(winPath) ? winPath : fallback
}
const IVERILOG = pickTool('IVERILOG', 'iverilog.exe', 'iverilog')
const VVP = pickTool('VVP', 'vvp.exe', 'vvp')

// Extra parameter sets, run in addition to each template's defaults
const VARIANTS = {
  counter: [{ width: 2 }],
  threshold_alarm: [{ width: 4, threshold: 5 }],
  pwm: [{ width: 2 }],
  traffic_light: [
    { red: 1, green: 1, yellow: 1 },
    { red: 3, green: 5, yellow: 2 },
  ],
  shift_register: [{ width: 2 }, { width: 16 }],
  debouncer: [{ stable: 2 }],
  seven_seg: [{ hex: 0 }],
    uart_tx: [{ clocks_per_bit: 4 }],
}

function simulate(design) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chiptwin-selftest-'))
  try {
    fs.writeFileSync(path.join(dir, 'design.v'), design.verilog_code)
    fs.writeFileSync(path.join(dir, 'testbench.v'), design.testbench_code)
    execFileSync(IVERILOG, ['-o', 'sim.out', 'design.v', 'testbench.v'], { cwd: dir, stdio: 'pipe' })
    const out = execFileSync(VVP, ['sim.out'], { cwd: dir, stdio: 'pipe' }).toString()
    const lines = out
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l !== '')

    let waveform = null
    const vcdPath = path.join(dir, 'wave.vcd')
    if (fs.existsSync(vcdPath)) waveform = parseVCD(vcdPath)
    return { lines, waveform }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

function matches(lines, re) {
  return lines.map((l) => l.match(re)).filter(Boolean)
}

// Checks that apply to every generated design
function commonChecks(design) {
  const problems = []

  const first = design.verilog_code.match(/module\s+(\w+)/)
  if (!first || first[1] !== design.top_module) {
    problems.push(
      `first "module <name>" in the Verilog is "${first ? first[1] : 'none'}", expected "${design.top_module}" (a comment containing the word "module" would cause this)`
    )
  }

  const ports = parsePorts(design.verilog_code, design.top_module)
    .map((p) => `${p.direction}:${p.name}:${p.width}`)
    .sort()
  const fromSpec = [
    ...design.spec.inputs.map((p) => `input:${p.name}:${p.width}`),
    ...design.spec.outputs.map((p) => `output:${p.name}:${p.width}`),
  ].sort()
  if (JSON.stringify(ports) !== JSON.stringify(fromSpec)) {
    problems.push(`ports in the Verilog [${ports.join(', ')}] do not match the spec [${fromSpec.join(', ')}]`)
  }

  return problems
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

  pwm(lines, p) {
    // This only confirms the testbench ran both duty phases (it does not measure duty cycle)
    const rows = matches(lines, /^duty=\s*(\d+) done$/).map((m) => parseInt(m[1], 10))
    const P = 2 ** p.width
    const expected = [Math.max(1, Math.floor(P / 4)), Math.floor((P * 3) / 4)]
    return JSON.stringify(rows) === JSON.stringify(expected)
      ? []
      : [`expected duty phases ${JSON.stringify(expected)}, got ${JSON.stringify(rows)}`]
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
        problems.push(
          `clean_out rose only ${rise - lastChange} cycles after the input last changed (needs ${p.stable})`
        )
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
}



let failures = 0
let total = 0

function report(label, problems) {
  total++
  if (problems.length === 0) {
    console.log(`PASS  ${label}`)
  } else {
    failures++
    console.log(`FAIL  ${label}`)
    problems.forEach((p) => console.log(`        - ${p}`))
  }
}

for (const t of TEMPLATES) {
  const defaults = {}
  t.params.forEach((p) => {
    defaults[p.key] = p.default
  })
  const paramSets = [defaults, ...(VARIANTS[t.id] || []).map((v) => ({ ...defaults, ...v }))]

  paramSets.forEach((params) => {
    const label = `${t.id} (${Object.entries(params)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')})`
    let problems = []
    try {
      const design = generateDesign(t.id, params)
      if (design.error) {
        problems = [`generator rejected the parameters: ${design.error}`]
      } else {
        problems = commonChecks(design)
                const { lines, waveform } = simulate(design)
        if (CHECKS[t.id]) problems.push(...CHECKS[t.id](lines, params, waveform))
        else problems.push('no behavior check is defined for this template (add one to selftest.js)')
      }
    } catch (e) {
      const stderr = e.stderr ? e.stderr.toString().trim() : ''
      problems = [`simulation failed: ${stderr || e.message}`]
    }
    report(label, problems)
  })
}

// Input validation
report(
  'validation: threshold too high is rejected',
  generateDesign('threshold_alarm', { width: 8, threshold: 255 }).error ? [] : ['should have been rejected']
)
report(
  'validation: out-of-range width is rejected',
  generateDesign('counter', { width: 99 }).error ? [] : ['should have been rejected']
)
report(
  'validation: unknown template is rejected',
  generateDesign('does_not_exist', {}).error ? [] : ['should have been rejected']
)

console.log(`\n${total - failures}/${total} checks passed`)
process.exit(failures === 0 ? 0 : 1)