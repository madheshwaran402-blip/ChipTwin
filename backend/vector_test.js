// Pure helpers behind the Test Vectors tab. They never touch files or processes,
// so selftest.js can use them too.

const isClockName = (n) => /clk|clock/i.test(n)
const isResetHigh = (n) => /^(reset|rst)$/i.test(n)
const isResetLow = (n) => /^(rst_n|resetn|reset_n|rstn|nrst)$/i.test(n)

export function isDrivableInput(port) {
  return (
    port.direction === 'input' &&
    !isClockName(port.name) &&
    !isResetHigh(port.name) &&
    !isResetLow(port.name)
  )
}

// Accepts decimal ("25"), binary ("0b11001") or hex ("0x19").
// Returns { bits } (exactly `width` bits) or { error }.
export function parseValue(text, width) {
  const s = String(text ?? '').trim().toLowerCase()
  if (s === '') return { error: 'empty value' }

  let n
  if (/^0b[01]+$/.test(s) || /^0x[0-9a-f]+$/.test(s) || /^[0-9]+$/.test(s)) {
    n = BigInt(s)
  } else {
    return { error: `"${text}" is not a number (use 25, 0b11001 or 0x19)` }
  }

  const max = (1n << BigInt(width)) - 1n
  if (n > max) {
    return { error: `${text} does not fit in ${width} bit${width > 1 ? 's' : ''} (max ${max})` }
  }
  return { bits: n.toString(2).padStart(width, '0') }
}

// Builds one testbench that applies every row in order and prints a "VEC <n> name=bits ..." line.
export function buildVectorTestbench(topModule, ports, vectors, settleCycles) {
  const inputs = ports.filter((p) => p.direction === 'input')
  const outputs = ports.filter((p) => p.direction === 'output')
  if (outputs.length === 0) {
    return { errors: [{ vector: null, field: null, message: 'This design has no output ports to check' }] }
  }

  const drivable = inputs.filter(isDrivableInput)
  const clocks = inputs.filter((p) => isClockName(p.name))
  const resets = inputs.filter((p) => isResetHigh(p.name) || isResetLow(p.name))

  const errors = []
  const expectedList = []

  const steps = vectors.map((vec, i) => {
    const assigns = []
    drivable.forEach((p) => {
      const raw = vec.inputs ? vec.inputs[p.name] : undefined
      if (raw === undefined || String(raw).trim() === '') return // blank = keep the previous value
      const r = parseValue(raw, p.width)
      if (r.error) errors.push({ vector: i, field: p.name, message: r.error })
      else assigns.push(`        ${p.name} = ${p.width}'b${r.bits};`)
    })

    const expected = {}
    outputs.forEach((p) => {
      const raw = vec.expected ? vec.expected[p.name] : undefined
      if (raw === undefined || String(raw).trim() === '') return // blank = do not check
      const r = parseValue(raw, p.width)
      if (r.error) errors.push({ vector: i, field: p.name, message: r.error })
      else expected[p.name] = r.bits
    })
    expectedList.push(expected)
    return assigns
  })

  if (errors.length > 0) return { errors }

  const range = (p) => (p.width > 1 ? `[${p.width - 1}:0] ` : '')
  const regDecls = inputs.map((p) => `    reg ${range(p)}${p.name};`).join('\n')
  const wireDecls = outputs.map((p) => `    wire ${range(p)}${p.name};`).join('\n')
  const connections = ports.map((p) => `.${p.name}(${p.name})`).join(', ')
  const clockGen = clocks
    .map((p) => `    initial ${p.name} = 0;\n    always #5 ${p.name} = ~${p.name};`)
    .join('\n')

  const initLines = [
    ...drivable.map((p) => `        ${p.name} = ${p.width}'d0;`),
    ...resets.map((p) => `        ${p.name} = ${p.width}'d${isResetHigh(p.name) ? 1 : 0};`),
  ].join('\n')
  const releaseLines = resets
    .map((p) => `        ${p.name} = ${p.width}'d${isResetHigh(p.name) ? 0 : 1};`)
    .join('\n')

  const wait =
    clocks.length > 0
      ? `        repeat (${settleCycles}) @(posedge ${clocks[0].name}); #1;`
      : '        #10;'
  const displayFormat = outputs.map((p) => `${p.name}=%b`).join(' ')
  const displayArgs = outputs.map((p) => p.name).join(', ')

  const body = steps
    .map((assigns, i) =>
      [
        `        // vector ${i}`,
        ...assigns,
        wait,
        `        $display("VEC ${i} ${displayFormat}", ${displayArgs});`,
      ].join('\n')
    )
    .join('\n\n')

  const testbench = `module vector_tb;
${regDecls}
${wireDecls}

    ${topModule} uut (${connections});

${clockGen}

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, vector_tb);

${initLines}
        #12;
${releaseLines}

${body}

        $finish;
    end
endmodule
`

  return { errors: [], testbench, expected: expectedList, outputs }
}

// Compares what the simulation printed with the expected values, row by row
export function evaluateVectors(expectedList, lines) {
  const seen = {}
  lines.forEach((line) => {
    const m = line.match(/^VEC (\d+) (.+)$/)
    if (!m) return
    const values = {}
    m[2]
      .trim()
      .split(/\s+/)
      .forEach((tok) => {
        const kv = tok.match(/^(\w+)=([01xzXZ]+)$/)
        if (kv) values[kv[1]] = kv[2].toLowerCase()
      })
    seen[parseInt(m[1], 10)] = values
  })

  const results = expectedList.map((expected, i) => {
    const actual = seen[i] || null
    const checked = Object.keys(expected).length > 0
    const mismatches = Object.keys(expected).filter((name) => !actual || actual[name] !== expected[name])
    return {
      index: i,
      outputs: actual || {},
      expected,
      checked,
      ran: actual !== null,
      mismatches,
      passed: actual !== null && mismatches.length === 0,
    }
  })

  return {
    results,
    checkedCount: results.filter((r) => r.checked).length,
    passedCount: results.filter((r) => r.checked && r.passed).length,
  }
}