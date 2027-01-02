// ChipTwin template self-test.
// Generates every Design Studio template (default parameters plus some different ones),
// simulates it with Icarus Verilog and checks real behavior. It also breaks each template
// on purpose (mutation tests) and confirms the checks notice.
// Run with:  npm test   (from the backend folder)

import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { TEMPLATES, generateDesign } from './design_templates.js'
import { parseVCD } from './parse_vcd.js'
import { commonChecks, runChecks } from './template_checks.js'
import { parsePorts } from './parse_ports.js'
import { parseValue, buildVectorTestbench, evaluateVectors } from './vector_test.js'
import { runCheck } from './doctor.js'
import { isAllowedOrigin, isAllowedHost } from './security.js'
import { composeSystem, resolveBlocks } from './system_builder.js'
import { PRESETS } from './system_presets.js'
import { runSystemChecks } from './system_checks.js'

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
    edge_detector: [{ rising: 0 }],
      clock_divider: [{ divide: 2 }],
  updown_counter: [{ width: 2 }],
  comparator: [{ width: 2 }],
    fifo: [
    { width: 2, depth: 3 },
    { width: 4, depth: 5 },
  ],
   spi_master: [{ clocks_per_half: 1 }],
   adder: [{ width: 4 }],
  subtractor: [{ width: 4 }],
  alu: [{ width: 4 }],
   multiplier: [{ width: 4 }],
  divider: [{ width: 4 }],
  barrel_shifter: [{ width: 4 }],
   register_file: [{ width: 4 }],
  ram: [{ width: 4 }],
  rom: [{ width: 4 }],
   uart_rx: [{ clocks_per_bit: 4 }],
  spi_slave: [{ lsb_first: 1 }],
  i2c_master: [{ clocks_per_half: 2 }],
  i2c_slave: [{ address: 40 }],
  timer: [{ width: 4, period: 5 }],
  watchdog: [{ width: 4, timeout_cycles: 10 }],
  mux: [{ width: 4, num_inputs: 2 }],
  demux: [{ width: 4, num_outputs: 2 }],
  decoder: [{ addr_width: 1 }],
   encoder: [{ width: 4 }],
  priority_encoder: [{ width: 4 }],
  parity: [{ width: 4 }],
  stack: [{ width: 4 }],
  dual_port_ram: [{ width: 4 }],
  crc: [{ width: 4 }],
   freq_divider: [{ divide: 2 }],
  pulse_generator: [{ pulse_width: 2 }],
  digital_clock: [{ clocks_per_second: 2 }],
  pwm_deadtime: [{ width: 2, dead_time: 1 }],
  seven_seg_mux: [{ num_digits: 2 }],
  led_driver: [{ num_leds: 4, clocks_per_step: 2 }],
}

// One deliberate bug per template. The checks MUST fail on the broken version.
const MUTATIONS = {
  counter: {
    describe: 'counter adds 2 instead of 1',
    apply: (v) => v.replace("count <= count + 1'b1;", "count <= count + 2'd2;"),
  },
  threshold_alarm: {
    describe: '> changed to >=',
    apply: (v) => v.replace('sensor_value > THRESHOLD', 'sensor_value >= THRESHOLD'),
  },
  pwm: {
    describe: '< changed to <=',
    apply: (v) => v.replace('counter < duty', 'counter <= duty'),
  },
  traffic_light: {
    describe: 'green lasts one cycle too long',
    apply: (v) => v.replace('counter == GREEN_T - 1', 'counter == GREEN_T'),
  },
  shift_register: {
    describe: 'shifts the wrong way',
    apply: (v, p) => v.replace(/\{data\[\d+:0\], serial_in\}/, `{serial_in, data[${p.width - 1}:1]}`),
  },
  debouncer: {
    describe: 'output follows the input immediately',
    apply: (v) => v.replace('counter == STABLE_CYCLES - 1', 'counter == 0'),
  },
  seven_seg: {
    describe: 'the glyph for 0 is wrong',
    apply: (v) => v.replace("4'd0: seg <= 7'b0111111;", "4'd0: seg <= 7'b0111110;"),
  },
  uart_tx: {
    describe: 'data bits are inverted',
    apply: (v) => v.replace('tx <= shift[bit_index];', 'tx <= ~shift[bit_index];'),
  },
    edge_detector: {
    describe: 'pulse follows the input level instead of the edge',
    apply: (v) => v.replace('pulse <= signal_in & ~previous;', 'pulse <= signal_in;'),
  },
    clock_divider: {
    describe: 'tick comes one clock too late',
    apply: (v) => v.replace('count == DIVIDE_BY - 1', 'count == DIVIDE_BY'),
  },
  updown_counter: {
    describe: 'counting down adds instead of subtracts',
    apply: (v) => v.replace("count <= count - 1'b1;", "count <= count + 1'b1;"),
  },
  comparator: {
    describe: 'greater is true when the values are equal',
    apply: (v) => v.replace('greater <= (a > b);', 'greater <= (a >= b);'),
  },
    fifo: {
    describe: 'the full flag rises one entry early',
    apply: (v) => v.replace('assign full = (level == DEPTH);', 'assign full = (level == DEPTH - 1);'),
  },
  spi_master: {
    describe: 'data bits are inverted',
    apply: (v) =>
      v
        .replace('mosi <= data_in[7];', 'mosi <= ~data_in[7];')
        .replace('mosi <= shift[6 - bit_index];', 'mosi <= ~shift[6 - bit_index];'),
  },
  adder: {
    describe: 'adds by subtracting instead',
    apply: (v) => v.replace('a + b', 'a - b'),
  },
  subtractor: {
    describe: 'subtracts by adding instead',
    apply: (v) => v.replace('a - b', 'a + b'),
  },
  alu: {
    describe: 'AND gives OR instead',
    apply: (v) => v.replace('result = a & b', 'result = a | b'),
  },
   multiplier: {
    describe: 'multiplies by adding instead',
    apply: (v) => v.replace('a * b', 'a + b'),
  },
  divider: {
    describe: 'quotient is the remainder instead',
    apply: (v) => v.replace('a / b', 'a % b'),
  },
  barrel_shifter: {
    describe: 'left shift goes right instead',
    apply: (v) => v.replace('data_in << shift_amt', 'data_in >> shift_amt'),
  },
  register_file: {
    describe: 'written data is inverted',
    apply: (v) => v.replace('regs[write_addr] <= write_data;', 'regs[write_addr] <= ~write_data;'),
  },
  ram: {
    describe: 'written data is inverted',
    apply: (v) => v.replace('mem[addr] <= write_data;', 'mem[addr] <= ~write_data;'),
  },
  rom: {
    describe: 'ROM contents are wrong (times 16 instead of 17)',
    apply: (v) => v.replace('rom[i] = i * 17;', 'rom[i] = i * 16;'),
  },
   uart_rx: {
    describe: 'data bits are received reversed',
    apply: (v) => v.replace('shift[bit_index] <= rx;', 'shift[7 - bit_index] <= rx;'),
  },
  spi_slave: {
    describe: 'samples MOSI on the wrong clock edge',
    apply: (v) => v.replace('sclk == 1\'b1 && sclk_prev == 1\'b0', 'sclk == 1\'b0 && sclk_prev == 1\'b1'),
  },
  i2c_master: {
    describe: 'sends a read instead of a write',
    apply: (v) => v.replace("{addr, 1'b0}", "{addr, 1'b1}"),
  },
  i2c_slave: {
    describe: 'address match is inverted',
    apply: (v) => v.replace('addr_byte[7:1] == ADDRESS', 'addr_byte[7:1] != ADDRESS'),
  },
  timer: {
    describe: 'timeout comes one count late',
    apply: (v) => v.replace('count == PERIOD - 1', 'count == PERIOD'),
  },
   watchdog: {
    describe: 'watchdog fires one count late',
    apply: (v) => v.replace('count == TIMEOUT_CYCLES - 1', 'count == TIMEOUT_CYCLES'),
  },
   mux: {
    describe: 'select 0 gives input 1 instead',
    apply: (v) => v.replace('2\'d0: out = in0;', '2\'d0: out = in1;'),
  },
  demux: {
    describe: 'select 0 sends the data to output 1 instead',
    apply: (v) => v.replace('2\'d0: out0 = data_in;', '2\'d0: out1 = data_in;'),
  },
  decoder: {
    describe: 'address 0 lights up output 1 instead',
    apply: (v) => v.replace('2\'d0: out[0] = 1\'b1;', '2\'d0: out[1] = 1\'b1;'),
  },
  encoder: {
    describe: 'input bit 1 encodes to address 0 instead',
    apply: (v) => v.replace("8'b00000010: addr = 3'd1;", "8'b00000010: addr = 3'd0;"),
  },
  priority_encoder: {
    describe: 'the highest input bit encodes to the wrong address',
    apply: (v) => v.replace("addr = 3'd7; valid = 1'b1;", "addr = 3'd6; valid = 1'b1;"),
  },
  parity: {
    describe: 'odd parity is inverted',
    apply: (v) => v.replace('assign odd = ^data_in;', 'assign odd = ~^data_in;'),
  },
   stack: {
    describe: 'written data is inverted',
    apply: (v) => v.replace('mem[ptr] <= data_in;', 'mem[ptr] <= ~data_in;'),
  },
  dual_port_ram: {
    describe: 'written data is inverted',
    apply: (v) => v.replace('mem[write_addr] <= write_data;', 'mem[write_addr] <= ~write_data;'),
  },
  crc: {
    describe: 'the CRC polynomial is wrong',
    apply: (v) => v.replace("crc_tmp ^ 8'd7;", "crc_tmp ^ 8'd6;"),
  },
  freq_divider: {
    describe: 'the output clock has the wrong duty cycle',
    apply: (v) => v.replace('count < 4 / 2', 'count < 4 / 4'),
  },
  pulse_generator: {
    describe: 'the pulse is one clock too long',
    apply: (v) => v.replace('counter == 4 - 1', 'counter == 4'),
  },
  digital_clock: {
    describe: 'the minute rolls over one second early',
    apply: (v) => v.replace('seconds == 59', 'seconds == 58'),
  },
   pwm_deadtime: {
    describe: 'the dead-time is one clock too long',
    apply: (v) => v.replace('dt_count == 2', 'dt_count == 3'),
  },
  seven_seg_mux: {
    describe: 'the glyph for 2 is wrong',
    apply: (v) => v.replace("4'd2: seg = 7'b1011011;", "4'd2: seg = 7'b1011010;"),
  },
  led_driver: {
    describe: 'the chaser does not turn around at the top end',
    apply: (v) => v.replace("dir <= 1'b1;", "dir <= 1'b0;"),
  },
}

function simulate(verilogCode, testbenchCode) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chiptwin-selftest-'))
  try {
    fs.writeFileSync(path.join(dir, 'design.v'), verilogCode)
    fs.writeFileSync(path.join(dir, 'testbench.v'), testbenchCode)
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

function errorText(e) {
  const stderr = e.stderr ? e.stderr.toString().trim() : ''
  return stderr || e.message
}

// 1. Every template, default and alternate parameters: the real behavior must be correct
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
        problems = commonChecks(design.verilog_code, design.spec)
        const { lines, waveform } = simulate(design.verilog_code, design.testbench_code)
        problems.push(...runChecks(t.id, params, lines, waveform))
      }
    } catch (e) {
      problems = [`simulation failed: ${errorText(e)}`]
    }
    report(label, problems)
  })
}

// 2. Mutation tests: deliberately break each design and confirm the checks catch it
for (const t of TEMPLATES) {
  const mutation = MUTATIONS[t.id]
  if (!mutation) {
    report(`mutation caught: ${t.id}`, ['no mutation defined for this template (add one to selftest.js)'])
    continue
  }

  const defaults = {}
  t.params.forEach((p) => {
    defaults[p.key] = p.default
  })

  let problems = []
  try {
    const design = generateDesign(t.id, defaults)
    const broken = mutation.apply(design.verilog_code, defaults)
    if (broken === design.verilog_code) {
      problems = ['the mutation did not change the Verilog (the template text has probably changed)']
    } else {
      let found = null
      try {
        const { lines, waveform } = simulate(broken, design.testbench_code)
        found = runChecks(t.id, defaults, lines, waveform)
      } catch (e) {
        problems = [`the deliberately broken Verilog did not simulate: ${errorText(e)}`]
      }
      if (found !== null && found.length === 0) {
        problems = ['the checks did NOT notice the deliberate bug']
      }
    }
  } catch (e) {
    problems = [errorText(e)]
  }
  report(`mutation caught: ${t.id} (${mutation.describe})`, problems)
}

// 3. Vector tester (the engine behind the Test Vectors tab)
const ALU_V = `module alu_8bit (
    input  [7:0] a,
    input  [7:0] b,
    input  [1:0] op,
    output reg [7:0] result
);
    always @(*) begin
        case (op)
            2'b00: result = a + b;
            2'b01: result = a - b;
            2'b10: result = a & b;
            2'b11: result = a | b;
        endcase
    end
endmodule
`

function runVectors(verilog, top, vectors, settle) {
  const ports = parsePorts(verilog, top)
  const built = buildVectorTestbench(top, ports, vectors, settle)
  if (built.errors.length > 0) return { errors: built.errors }
  const { lines } = simulate(verilog, built.testbench)
  return evaluateVectors(built.expected, lines)
}

const aluVectors = [
  { inputs: { a: '25', b: '10', op: '0' }, expected: { result: '35' } },
  { inputs: { op: '1' }, expected: { result: '15' } }, // a and b kept from the row above
  { inputs: { op: '2' }, expected: { result: '8' } },
  { inputs: { op: '3' }, expected: { result: '27' } },
  { inputs: { a: '10', b: '25', op: '1' }, expected: { result: '241' } }, // 10 - 25 wraps to 241
  { inputs: { a: '200', b: '100', op: '0' }, expected: { result: '0x2C' } }, // 300 wraps to 44
]

function vectorTest(label, fn) {
  let problems
  try {
    problems = fn()
  } catch (e) {
    problems = [errorText(e)]
  }
  report(label, problems)
}

vectorTest('vector tester: value parsing', () => {
  const ok =
    parseValue('25', 8).bits === '00011001' &&
    parseValue('0b101', 3).bits === '101' &&
    parseValue('0x1F', 5).bits === '11111' &&
    parseValue('0x1F', 4).error !== undefined &&
    parseValue('abc', 8).error !== undefined &&
    parseValue('', 8).error !== undefined
  return ok ? [] : ['parseValue gave an unexpected result']
})

vectorTest('vector tester: ALU rows (kept values, wrap-around)', () => {
  const r = runVectors(ALU_V, 'alu_8bit', aluVectors, 3)
  if (r.errors) return ['unexpected input errors']
  return r.checkedCount === 6 && r.passedCount === 6 ? [] : [`${r.passedCount}/${r.checkedCount} rows passed`]
})

vectorTest('vector tester: a wrong expected value is reported as a failure', () => {
  const wrong = aluVectors.map((v, i) => (i === 2 ? { ...v, expected: { result: '9' } } : v))
  const r = runVectors(ALU_V, 'alu_8bit', wrong, 3)
  if (r.errors) return ['unexpected input errors']
  const failed = r.results.filter((x) => x.checked && !x.passed).map((x) => x.index)
  return JSON.stringify(failed) === '[2]' ? [] : [`rows reported as failed: ${JSON.stringify(failed)}, expected [2]`]
})

vectorTest('vector tester: a counter keeps its state between rows', () => {
  const counter = generateDesign('counter', { width: 4 })
  const r = runVectors(
    counter.verilog_code,
    'counter_nbit',
    [
      { inputs: { enable: '1' }, expected: { count: '3' } },
      { inputs: {}, expected: { count: '6' } },
    ],
    3
  )
  if (r.errors) return ['unexpected input errors']
  return r.passedCount === 2 ? [] : [`${r.passedCount}/2 rows passed`]
})

vectorTest('vector tester: invalid values are rejected', () => {
  const built = buildVectorTestbench(
    'alu_8bit',
    parsePorts(ALU_V, 'alu_8bit'),
    [{ inputs: { a: '300', b: 'abc' }, expected: {} }],
    3
  )
  return built.errors.length === 2 && !built.testbench
    ? []
    : [`expected 2 errors and no testbench, got ${built.errors.length}`]
})
// 4. Doctor helper: a failure is reported with a hint instead of crashing
const missingTool = await runCheck(
  'missing tool',
  async () => {
    throw Object.assign(new Error('spawn failed'), { code: 'ENOENT' })
  },
  'install it'
)
report(
  'doctor: a missing tool is reported as a failed check with a hint',
  missingTool.ok === false && missingTool.detail === 'not found' && missingTool.hint === 'install it'
    ? []
    : [`unexpected result: ${JSON.stringify(missingTool)}`]
)

const workingTool = await runCheck('working tool', async () => 'version 1.0', 'unused')
report(
  'doctor: a working tool is reported as ok',
  workingTool.ok === true && workingTool.detail === 'version 1.0'
    ? []
    : [`unexpected result: ${JSON.stringify(workingTool)}`]
)
// 5. Database layer (Node's built-in SQLite)
{
  let problems = []
  try {
    const { DatabaseSync } = await import('node:sqlite')
    const db = new DatabaseSync(':memory:')
    db.exec(
      'CREATE TABLE projects (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP)'
    )
    db.exec('ALTER TABLE projects ADD COLUMN notes TEXT')

    const cols = db.prepare('PRAGMA table_info(projects)').all().map((c) => c.name)
    if (!cols.includes('notes')) problems.push('a column added with ALTER TABLE is not listed by PRAGMA table_info')

    const info = db.prepare('INSERT INTO projects (name, notes) VALUES (?, ?)').run('ALU', null)
    if (!(Number(info.lastInsertRowid) >= 1)) problems.push('lastInsertRowid is missing after an insert')

    const id = String(info.lastInsertRowid) // route parameters arrive as strings
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id)
    if (!row || row.name !== 'ALU') problems.push('looking a row up by a string id failed')
    if (db.prepare('SELECT * FROM projects WHERE id = ?').get('999') !== undefined) {
      problems.push('a missing row should come back as undefined')
    }

    const n = db.prepare('SELECT COUNT(*) AS n FROM projects WHERE substr(name, 1, ?) = ?').get(3, 'ALU').n
    if (Number(n) !== 1) problems.push(`the substr/count query returned ${n}, expected 1`)

    const changes = db.prepare('UPDATE projects SET name = ? WHERE id = ?').run('ALU2', id).changes
    if (Number(changes) !== 1) problems.push('UPDATE did not report one changed row')

    db.close()
  } catch (e) {
    problems = [`built-in SQLite problem: ${e.message} (needs Node.js 22.13 or newer)`]
  }
  report('database: built-in node:sqlite supports the calls the server uses', problems)
}
// 6. Local-only security rules
{
  const problems = []
  const goodOrigins = ['http://localhost:5173', 'http://127.0.0.1:5174', 'http://localhost']
  const badOrigins = [
    'https://evil.example',
    'http://localhost.evil.example',
    'http://127.0.0.1.evil.example:5173',
    'http://192.168.1.20:5173',
    'null',
  ]
  goodOrigins.forEach((o) => {
    if (!isAllowedOrigin(o)) problems.push(`origin ${o} should be allowed`)
  })
  badOrigins.forEach((o) => {
    if (isAllowedOrigin(o)) problems.push(`origin ${o} should be blocked`)
  })
  if (!isAllowedOrigin(undefined)) problems.push('a request with no Origin header should be allowed')

  ;['localhost:5000', '127.0.0.1:5000', '[::1]:5000', 'localhost'].forEach((h) => {
    if (!isAllowedHost(h)) problems.push(`host ${h} should be allowed`)
  })
  ;['evil.example:5000', 'localhost.evil.example:5000', '192.168.1.20:5000', undefined].forEach((h) => {
    if (isAllowedHost(h)) problems.push(`host ${String(h)} should be blocked`)
  })

  report('security: only local hosts and localhost pages are allowed', problems)
}
// 7. System Builder
const counterToSegment = {
  blocks: [
    { id: 'b1', template: 'counter', params: { width: 4 } },
    { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
  ],
  connections: [{ from: 'b1.count', to: 'b2.digit' }],
}

vectorTest('system builder: a counter drives a 7-segment driver', () => {
  const sys = composeSystem(counterToSegment)
  if (sys.error) return [sys.error]
  const problems = []

  const first = sys.verilog_code.match(/module\s+(\w+)/)
  if (!first || first[1] !== 'system_top') {
    problems.push(`the first module in the file is "${first ? first[1] : 'none'}", expected system_top`)
  }

  const ports = parsePorts(sys.verilog_code, 'system_top')
  const fromVerilog = ports.map((p) => `${p.direction}:${p.name}:${p.width}`).sort()
  const fromSpec = [
    ...sys.spec.inputs.map((p) => `input:${p.name}:${p.width}`),
    ...sys.spec.outputs.map((p) => `output:${p.name}:${p.width}`),
  ].sort()
  const expected = ['input:b1_enable:1', 'input:clk:1', 'input:reset:1', 'output:b2_seg:7']
  if (JSON.stringify(fromVerilog) !== JSON.stringify(expected)) {
    problems.push(`system pins are [${fromVerilog.join(', ')}], expected [${expected.join(', ')}]`)
  }
  if (JSON.stringify(fromSpec) !== JSON.stringify(expected)) {
    problems.push(`specification pins are [${fromSpec.join(', ')}], expected [${expected.join(', ')}]`)
  }

  // The segments lag the count by one clock: after 3 clocks the display shows glyph 2, after 6 glyph 5
  const built = buildVectorTestbench(
    'system_top',
    ports,
    [
      { inputs: { b1_enable: '1' }, expected: { b2_seg: '0b1011011' } },
      { inputs: {}, expected: { b2_seg: '0b1101101' } },
    ],
    3
  )
  if (built.errors.length > 0) return [...problems, 'vector setup failed']
  const run = simulate(sys.verilog_code, built.testbench)
  const result = evaluateVectors(built.expected, run.lines)
  if (result.passedCount !== 2) {
    problems.push(`${result.passedCount}/2 vector rows passed (got ${JSON.stringify(result.results.map((r) => r.outputs))})`)
  }

  // The generated smoke-test testbench must compile and print something
  const smoke = simulate(sys.verilog_code, sys.testbench_code)
  if (smoke.lines.length === 0) problems.push('the generated testbench printed nothing')

  return problems
})

vectorTest('system builder: the same template twice gets separate modules', () => {
  const sys = composeSystem({
    blocks: [
      { id: 'a1', template: 'counter', params: { width: 4 } },
      { id: 'a2', template: 'counter', params: { width: 2 } },
    ],
    connections: [],
  })
  if (sys.error) return [sys.error]
  const names = [...sys.verilog_code.matchAll(/^module\s+(\w+)/gm)].map((m) => m[1])
  if (names.length !== 3 || new Set(names).size !== 3) {
    return [`expected 3 distinct modules, got [${names.join(', ')}]`]
  }
  simulate(sys.verilog_code, sys.testbench_code) // must compile and run
  return []
})

vectorTest('system builder: invalid systems are rejected with a reason', () => {
  const base = counterToSegment.blocks
  const cases = [
    [
      'width mismatch',
      {
        blocks: [
          { id: 'b1', template: 'counter', params: { width: 2 } },
          { id: 'b2', template: 'seven_seg', params: {} },
        ],
        connections: [{ from: 'b1.count', to: 'b2.digit' }],
      },
      'bit',
    ],
    [
      'input driven twice',
      {
        blocks: [...base, { id: 'b3', template: 'counter', params: { width: 4 } }],
        connections: [
          { from: 'b1.count', to: 'b2.digit' },
          { from: 'b3.count', to: 'b2.digit' },
        ],
      },
      'already driven',
    ],
    ['unknown port', { blocks: base, connections: [{ from: 'b1.nope', to: 'b2.digit' }] }, 'no port'],
    ['starts at an input', { blocks: base, connections: [{ from: 'b1.enable', to: 'b2.digit' }] }, 'output'],
    ['drives the clock', { blocks: base, connections: [{ from: 'b1.count', to: 'b2.clk' }] }, 'automatically'],
    ['bad block id', { blocks: [{ id: 'B 1', template: 'counter', params: {} }], connections: [] }, 'ids'],
  ]
  const problems = []
  cases.forEach(([label, request, needle]) => {
    const r = composeSystem(request)
    if (!r.error) problems.push(`${label}: should have been rejected`)
    else if (!r.error.toLowerCase().includes(needle)) {
      problems.push(`${label}: the message "${r.error}" should mention "${needle}"`)
    }
  })
  return problems
})
vectorTest('system builder: a button press counts exactly once (debouncer, edge detector, counter, display)', () => {
  const sys = composeSystem({
    blocks: [
      { id: 'b1', template: 'debouncer', params: { stable: 3 } },
      { id: 'b2', template: 'edge_detector', params: { rising: 1 } },
      { id: 'b3', template: 'counter', params: { width: 4 } },
      { id: 'b4', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [
      { from: 'b1.clean_out', to: 'b2.signal_in' },
      { from: 'b2.pulse', to: 'b3.enable' },
      { from: 'b3.count', to: 'b4.digit' },
    ],
  })
  if (sys.error) return [sys.error]

  const ports = parsePorts(sys.verilog_code, 'system_top')
  // Holding the button for 10 clocks must count once; releasing must not count; a second press makes 2.
  // Glyph for 1 is 0b0000110, glyph for 2 is 0b1011011.
  const built = buildVectorTestbench(
    'system_top',
    ports,
    [
      { inputs: { b1_noisy_in: '1' }, expected: { b4_seg: '0b0000110' } },
      { inputs: { b1_noisy_in: '0' }, expected: { b4_seg: '0b0000110' } },
      { inputs: { b1_noisy_in: '1' }, expected: { b4_seg: '0b1011011' } },
    ],
    10
  )
  if (built.errors.length > 0) return ['vector setup failed']
  const run = simulate(sys.verilog_code, built.testbench)
  const result = evaluateVectors(built.expected, run.lines)
  return result.passedCount === 3
    ? []
    : [`${result.passedCount}/3 rows passed (got ${JSON.stringify(result.results.map((r) => r.outputs))})`]
})
vectorTest('system presets: every preset builds and passes its own test vectors', () => {
  const problems = []
  PRESETS.forEach((preset) => {
    const sys = composeSystem({ blocks: preset.blocks, connections: preset.connections, pin_names: preset.pin_names })
    if (sys.error) {
      problems.push(`${preset.id}: ${sys.error}`)
      return
    }
    const ports = parsePorts(sys.verilog_code, sys.top_module)
    const built = buildVectorTestbench(sys.top_module, ports, preset.vectors, preset.settle_cycles)
    if (built.errors.length > 0) {
      problems.push(`${preset.id}: ${built.errors.map((e) => e.message).join('; ')}`)
      return
    }
    const run = simulate(sys.verilog_code, built.testbench)
    const result = evaluateVectors(built.expected, run.lines)
    if (result.checkedCount !== preset.vectors.length || result.passedCount !== result.checkedCount) {
      problems.push(
        `${preset.id}: ${result.passedCount}/${result.checkedCount} rows passed (got ${JSON.stringify(result.results.map((r) => r.outputs))})`
      )
    }
  })
  return problems
})

vectorTest('system checks: every preset passes the structure and sanity checks', () => {
  const problems = []
  PRESETS.forEach((preset) => {
    const sys = composeSystem({ blocks: preset.blocks, connections: preset.connections })
    if (sys.error) {
      problems.push(`${preset.id}: ${sys.error}`)
      return
    }
    const run = simulate(sys.verilog_code, sys.testbench_code)
    const checks = runSystemChecks({ verilogCode: sys.verilog_code, spec: sys.spec, waveform: run.waveform })
    checks.problems.forEach((p) => problems.push(`${preset.id}: ${p}`))
  })
  return problems
})

vectorTest('system checks: an unknown value after reset is reported', () => {
  const sys = composeSystem({ ...counterToSegment, expose_all: true })
  if (sys.error) return [sys.error]
  // Remove the counter's reset value: its count stays unknown (x) forever
  const broken = sys.verilog_code.replace("count <= 4'd0;", 'count <= count;')
  if (broken === sys.verilog_code) return ['the mutation did not change the Verilog']
  const run = simulate(broken, sys.testbench_code)
  const checks = runSystemChecks({ verilogCode: broken, spec: sys.spec, waveform: run.waveform })
  return checks.problems.some((p) => p.includes('b1_count') && p.includes('unknown'))
    ? []
    : [`expected an "unknown" problem for b1_count, got [${checks.problems.join('; ')}]`]
})
vectorTest('custom blocks: project ids are resolved into Verilog snapshots', () => {
  const projects = { 7: { name: 'ALU', verilog_code: ALU_V } }
  const resolved = resolveBlocks(
    [
      { id: 'b1', project_id: 7 },
      { id: 'b2', template: 'counter', params: { width: 4 } },
    ],
    (id) => projects[id]
  )
  if (resolved.error) return [resolved.error]

  const sys = composeSystem({ blocks: resolved.blocks, connections: [] })
  if (sys.error) return [sys.error]

  const problems = []
  const stored = sys.spec.system.blocks[0]
  if (stored.template !== 'custom' || stored.label !== 'ALU' || !stored.custom.verilog_code.includes('alu_8bit')) {
    problems.push('the saved block should keep the project name and a copy of its Verilog')
  }
  if (!sys.spec.title.includes('ALU')) problems.push('the system title should name the project')
  return problems
})

vectorTest('custom blocks: a project that does not exist is reported', () => {
  const resolved = resolveBlocks([{ id: 'b1', project_id: 99 }], () => undefined)
  return resolved.error && resolved.error.includes('99') ? [] : ['expected an error naming project 99']
})
vectorTest('pin names: renamed pins flow into the Verilog, the spec and the connections', () => {
  const sys = composeSystem({
    ...counterToSegment,
    expose_all: true,
    pin_names: { b1_enable: 'enable', b1_count: 'count_value', b2_seg: 'segments' },
  })
  if (sys.error) return [sys.error]

  const problems = []
  const ports = parsePorts(sys.verilog_code, sys.top_module)
  const pins = ports.map((p) => `${p.direction}:${p.name}:${p.width}`).sort()
  const expected = ['input:clk:1', 'input:reset:1', 'input:enable:1', 'output:count_value:4', 'output:segments:7'].sort()
  if (JSON.stringify(pins) !== JSON.stringify(expected)) {
    problems.push(`system pins are [${pins.join(', ')}], expected [${expected.join(', ')}]`)
  }
  // The display must be fed from the renamed counter output
  if (!sys.verilog_code.includes('.digit(count_value)')) {
    problems.push('the display input should be connected to the renamed pin count_value')
  }
  const stored = JSON.stringify(sys.spec.system.pin_names)
  if (stored !== JSON.stringify({ b1_enable: 'enable', b1_count: 'count_value', b2_seg: 'segments' })) {
    problems.push(`the saved pin names are ${stored}`)
  }

  // And the renamed pins are the ones that vectors use
  const built = buildVectorTestbench(
    sys.top_module,
    ports,
    [
      { inputs: { enable: '1' }, expected: { segments: '0b1011011', count_value: '3' } },
      { inputs: {}, expected: { segments: '0b1101101', count_value: '6' } },
    ],
    3
  )
  if (built.errors.length > 0) return [...problems, 'vector setup failed']
  const run = simulate(sys.verilog_code, built.testbench)
  const result = evaluateVectors(built.expected, run.lines)
  if (result.passedCount !== 2) {
    problems.push(`${result.passedCount}/2 vector rows passed (got ${JSON.stringify(result.results.map((r) => r.outputs))})`)
  }
  return problems
})

vectorTest('pin names: invalid names are rejected with a reason', () => {
  const cases = [
    ['reserved name clk', { b1_enable: 'clk' }, 'reserved'],
    ['Verilog keyword', { b1_enable: 'input' }, 'reserved'],
    ['starts with a digit', { b1_enable: '9lives' }, 'valid pin name'],
    ['used twice', { b1_enable: 'x', b2_seg: 'x' }, 'used twice'],
    ['clashes with an internal wire', { b2_seg: 'b1_count' }, 'already used'],
    ['renaming clk', { clk: 'c' }, 'keep their names'],
  ]
  const problems = []
  cases.forEach(([label, pinNames, needle]) => {
    const r = composeSystem({ ...counterToSegment, pin_names: pinNames })
    if (!r.error) problems.push(`${label}: should have been rejected`)
    else if (!r.error.toLowerCase().includes(needle)) {
      problems.push(`${label}: the message "${r.error}" should mention "${needle}"`)
    }
  })
  return problems
})
// Custom blocks (your own Verilog used as a block)
const REG_AR = `module reg_ar (
    input  clk,
    input  rst_n,
    input  d,
    output reg q
);
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            q <= 1'b0;
        else
            q <= d;
    end
endmodule
`

const SHARED_V = `module adder_shared (
    input clk,
    input [7:0] x, y,
    output reg [8:0] sum
);
    always @(posedge clk) sum <= x + y;
endmodule
`

vectorTest('custom blocks: a hand-written ALU works as a block next to a template block', () => {
  const sys = composeSystem({
    blocks: [
      { id: 'b1', template: 'shift_register', params: { width: 8 } },
      { id: 'b2', template: 'custom', custom: { name: 'ALU', verilog_code: ALU_V } },
    ],
    connections: [{ from: 'b1.data', to: 'b2.a' }],
  })
  if (sys.error) return [sys.error]

  const ports = parsePorts(sys.verilog_code, sys.top_module)
  const pins = ports.map((p) => `${p.direction}:${p.name}:${p.width}`).sort()
  const expected = [
    'input:b1_serial_in:1',
    'input:b1_shift_en:1',
    'input:b2_b:8',
    'input:b2_op:2',
    'input:clk:1',
    'input:reset:1',
    'output:b2_result:8',
  ].sort()
  if (JSON.stringify(pins) !== JSON.stringify(expected)) {
    return [`system pins are [${pins.join(', ')}], expected [${expected.join(', ')}]`]
  }

  // The shift register holds 0, so the ALU's "a" input is 0: 0+25, 0-25 (wraps to 231), 0|25
  const built = buildVectorTestbench(
    sys.top_module,
    ports,
    [
      { inputs: { b2_b: '25', b2_op: '0' }, expected: { b2_result: '25' } },
      { inputs: { b2_op: '1' }, expected: { b2_result: '231' } },
      { inputs: { b2_op: '3' }, expected: { b2_result: '25' } },
    ],
    3
  )
  if (built.errors.length > 0) return ['vector setup failed']
  const run = simulate(sys.verilog_code, built.testbench)
  const result = evaluateVectors(built.expected, run.lines)
  return result.passedCount === 3
    ? []
    : [`${result.passedCount}/3 rows passed (got ${JSON.stringify(result.results.map((r) => r.outputs))})`]
})

vectorTest('custom blocks: a whole system can be a block, and copies get unique module names', () => {
  const inner = composeSystem(counterToSegment)
  if (inner.error) return [inner.error]
  const outer = composeSystem({
    blocks: [
      { id: 'c1', template: 'custom', custom: { name: 'counter display', verilog_code: inner.verilog_code } },
      { id: 'c2', template: 'custom', custom: { name: 'counter display', verilog_code: inner.verilog_code } },
    ],
    connections: [],
  })
  if (outer.error) return [outer.error]

  // the outer top, plus two copies of (system_top + counter + seven_seg) = 7 distinct modules
  const names = [...outer.verilog_code.matchAll(/^module\s+(\w+)/gm)].map((m) => m[1])
  if (names.length !== 7 || new Set(names).size !== 7) {
    return [`expected 7 distinct modules, got [${names.join(', ')}]`]
  }
  simulate(outer.verilog_code, outer.testbench_code) // must compile and run
  return []
})

vectorTest('custom blocks: an active-low reset is wired to the shared reset', () => {
  const sys = composeSystem({
    blocks: [{ id: 'r1', template: 'custom', custom: { name: 'register', verilog_code: REG_AR } }],
    connections: [],
  })
  if (sys.error) return [sys.error]

  const ports = parsePorts(sys.verilog_code, sys.top_module)
  const pins = ports.map((p) => `${p.direction}:${p.name}`).sort()
  const expected = ['input:clk', 'input:r1_d', 'input:reset', 'output:r1_q'].sort()
  if (JSON.stringify(pins) !== JSON.stringify(expected)) {
    return [`system pins are [${pins.join(', ')}], expected [${expected.join(', ')}]`]
  }
  if (!sys.verilog_code.includes('.rst_n(~reset)')) return ['the active-low reset should be driven by ~reset']

  const built = buildVectorTestbench(
    sys.top_module,
    ports,
    [
      { inputs: { r1_d: '1' }, expected: { r1_q: '1' } },
      { inputs: { r1_d: '0' }, expected: { r1_q: '0' } },
    ],
    3
  )
  if (built.errors.length > 0) return ['vector setup failed']
  const run = simulate(sys.verilog_code, built.testbench)
  const result = evaluateVectors(built.expected, run.lines)
  return result.passedCount === 2 ? [] : [`${result.passedCount}/2 rows passed`]
})

vectorTest('custom blocks: shared port declarations such as "input [7:0] x, y" are understood', () => {
  const sys = composeSystem({
    blocks: [{ id: 'b1', template: 'custom', custom: { name: 'adder', verilog_code: SHARED_V } }],
    connections: [],
  })
  if (sys.error) return [sys.error]

  const ports = parsePorts(sys.verilog_code, sys.top_module)
  const pins = ports.map((p) => `${p.direction}:${p.name}:${p.width}`).sort()
  const expected = ['input:b1_x:8', 'input:b1_y:8', 'input:clk:1', 'output:b1_sum:9'].sort()
  if (JSON.stringify(pins) !== JSON.stringify(expected)) {
    return [`system pins are [${pins.join(', ')}], expected [${expected.join(', ')}]`]
  }

  const built = buildVectorTestbench(
    sys.top_module,
    ports,
    [{ inputs: { b1_x: '100', b1_y: '200' }, expected: { b1_sum: '300' } }],
    3
  )
  if (built.errors.length > 0) return ['vector setup failed']
  const run = simulate(sys.verilog_code, built.testbench)
  const result = evaluateVectors(built.expected, run.lines)
  return result.passedCount === 1 ? [] : [`got ${JSON.stringify(result.results.map((r) => r.outputs))}`]
})

vectorTest('custom blocks: unusable Verilog is rejected with a reason', () => {
  const cases = [
    ['no module', 'assign a = b;', 'module'],
    ['parameter header', 'module p #(parameter N = 8) (input clk, output q);\nendmodule\n', 'ports'],
    ['parametric width', 'module w (input clk, input [N-1:0] d, output q);\nendmodule\n', 'port'],
    ['non-ANSI header', 'module n (clk, q);\n  input clk;\n  output q;\nendmodule\n', 'port'],
  ]
  const problems = []
  cases.forEach(([label, verilog, needle]) => {
    const r = composeSystem({
      blocks: [{ id: 'x1', template: 'custom', custom: { name: 'bad', verilog_code: verilog } }],
      connections: [],
    })
    if (!r.error) problems.push(`${label}: should have been rejected`)
    else if (!r.error.toLowerCase().includes(needle)) {
      problems.push(`${label}: the message "${r.error}" should mention "${needle}"`)
    }
  })
  return problems
})
vectorTest('system builder: a clock divider makes a counter run slowly', () => {
  const sys = composeSystem({
    blocks: [
      { id: 'b1', template: 'clock_divider', params: { divide: 4 } },
      { id: 'b2', template: 'counter', params: { width: 4 } },
      { id: 'b3', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [
      { from: 'b1.tick', to: 'b2.enable' },
      { from: 'b2.count', to: 'b3.digit' },
    ],
  })
  if (sys.error) return [sys.error]

  const ports = parsePorts(sys.verilog_code, sys.top_module)
  // One tick every 4 clocks, and the display lags the count by a clock: after 7 clocks the display shows 1,
  // after 14 clocks it shows 3, after 21 clocks it shows 4
  const built = buildVectorTestbench(
    sys.top_module,
    ports,
    [
      { inputs: {}, expected: { b3_seg: '0b0000110' } },
      { inputs: {}, expected: { b3_seg: '0b1001111' } },
      { inputs: {}, expected: { b3_seg: '0b1100110' } },
    ],
    7
  )
  if (built.errors.length > 0) return ['vector setup failed']
  const run = simulate(sys.verilog_code, built.testbench)
  const result = evaluateVectors(built.expected, run.lines)
  return result.passedCount === 3
    ? []
    : [`${result.passedCount}/3 rows passed (got ${JSON.stringify(result.results.map((r) => r.outputs))})`]
})
vectorTest('system builder: a counter feeds a FIFO that is filled and then drained', () => {
  const sys = composeSystem({
    blocks: [
      { id: 'b1', template: 'counter', params: { width: 4 } },
      { id: 'b2', template: 'fifo', params: { width: 4, depth: 4 } },
    ],
    connections: [{ from: 'b1.count', to: 'b2.data_in' }],
  })
  if (sys.error) return [sys.error]

  const ports = parsePorts(sys.verilog_code, sys.top_module)
  // Row 1: counting while writing for 3 clocks stores 0, 1, 2 (level 3).
  // Row 2: reading for 3 clocks takes them out in order; the last value read is 2 and the queue is empty.
  const built = buildVectorTestbench(
    sys.top_module,
    ports,
    [
      { inputs: { b1_enable: '1', b2_write_en: '1' }, expected: { b2_level: '3', b2_full: '0', b2_empty: '0' } },
      { inputs: { b2_write_en: '0', b2_read_en: '1' }, expected: { b2_level: '0', b2_empty: '1', b2_data_out: '2' } },
    ],
    3
  )
  if (built.errors.length > 0) return [`vector setup failed: ${built.errors.map((e) => e.message).join('; ')}`]
  const run = simulate(sys.verilog_code, built.testbench)
  const result = evaluateVectors(built.expected, run.lines)
  return result.passedCount === 2
    ? []
    : [`${result.passedCount}/2 rows passed (got ${JSON.stringify(result.results.map((r) => r.outputs))})`]
})
// 8. Input validation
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