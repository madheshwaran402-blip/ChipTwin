// System Builder engine: combines Design Studio blocks into one top-level design.
// Pure functions (no files, no processes), so selftest.js can test them.

import { generateDesign } from './design_templates.js'
import { parsePorts } from './parse_ports.js'

export const MAX_BLOCKS = 8

const TOP = 'system_top'
const ID_PATTERN = /^[a-z][a-z0-9]{0,11}$/
const isClockPort = (name) => /^(clk|clock)$/i.test(name)
const isResetPort = (name) => /^(reset|rst)$/i.test(name)
const range = (width) => (width > 1 ? `[${width - 1}:0] ` : '')
const net = (id, port) => `${id}_${port}`

// NOTE: comments in generated Verilog must never contain the word "module",
// because other parts of ChipTwin find the top module name by searching for it.
function header(lines) {
  return lines.map((l) => `// ${l}`).join('\n') + '\n\n'
}

function parseEndpoint(text) {
  const m = String(text || '').match(/^([a-z][a-z0-9]*)\.([A-Za-z_]\w*)$/)
  return m ? { id: m[1], port: m[2] } : null
}

// Generates one block from its template and gives its module a unique name
function loadBlock(block) {
  if (!block || typeof block.id !== 'string' || !ID_PATTERN.test(block.id)) {
    return {
      error: `Block ids must be lowercase letters and digits, starting with a letter (got "${block && block.id}")`,
    }
  }

  const design = generateDesign(block.template, block.params || {})
  if (design.error) return { error: `${block.id}: ${design.error}` }

  const ports = parsePorts(design.verilog_code, design.top_module)
  if (ports.length === 0) return { error: `${block.id}: could not read the ports of ${block.template}` }

  const moduleName = `${design.top_module}_${block.id}`
  const verilog = design.verilog_code.replace(
    new RegExp(`module\\s+${design.top_module}\\b`),
    `module ${moduleName}`
  )

  return {
    id: block.id,
    template: block.template,
    design,
    ports,
    moduleName,
    instance: `u_${block.id}`,
    verilog,
  }
}

// A smoke-test testbench: reset, a few idle clocks, then every input set to all ones
function buildSmokeTestbench(topModule, inputs, outputs) {
  const hasClock = inputs.some((p) => p.name === 'clk')
  const hasReset = inputs.some((p) => p.name === 'reset')
  const drivable = inputs.filter((p) => p.name !== 'clk' && p.name !== 'reset')

  const regs = inputs.map((p) => `    reg ${range(p.width)}${p.name};`).join('\n')
  const wires = outputs.map((p) => `    wire ${range(p.width)}${p.name};`).join('\n')
  const connections = [...inputs, ...outputs].map((p) => `.${p.name}(${p.name})`).join(', ')
  const clockGen = hasClock ? '    initial clk = 0;\n    always #5 clk = ~clk;\n' : ''

  const zero = drivable.map((p) => `        ${p.name} = ${p.width}'d0;`).join('\n')
  const ones = drivable.map((p) => `        ${p.name} = {${p.width}{1'b1}};`).join('\n')
  const names = outputs.map((p) => p.name)
  const monitor =
    names.length > 0
      ? `        $monitor("t=%0t ${names.map((n) => `${n}=%h`).join(' ')}", $time, ${names.join(', ')});`
      : ''
  const wait = (n) => (hasClock ? `        repeat (${n}) @(posedge clk);` : `        #${n * 10};`)

  const body = [
    '        $dumpfile("wave.vcd");',
    '        $dumpvars(0, testbench);',
    monitor,
    zero,
    hasReset ? '        reset = 1;' : '',
    '        #12;',
    hasReset ? '        reset = 0;' : '',
    wait(4),
    ones,
    wait(40),
    '        $finish;',
  ]
    .filter((l) => l !== '')
    .join('\n')

  return `module testbench;
${regs}
${wires}

    ${topModule} uut (${connections});

${clockGen}
    initial begin
${body}
    end
endmodule
`
}

// request: { blocks: [{ id, template, params }], connections: [{ from: "b1.count", to: "b2.digit" }], expose_all }
export function composeSystem(request) {
  const blocksIn = request && Array.isArray(request.blocks) ? request.blocks : []
  const connectionsIn = request && Array.isArray(request.connections) ? request.connections : []
  const exposeAll = !!request && request.expose_all === true

  if (blocksIn.length === 0) return { error: 'Add at least one block' }
  if (blocksIn.length > MAX_BLOCKS) return { error: `A system can have at most ${MAX_BLOCKS} blocks` }

  // 1. Generate every block
  const blocks = []
  const seen = new Set()
  for (const b of blocksIn) {
    const loaded = loadBlock(b)
    if (loaded.error) return { error: loaded.error }
    if (seen.has(loaded.id)) return { error: `Block id "${loaded.id}" is used twice` }
    seen.add(loaded.id)
    blocks.push(loaded)
  }
  const byId = Object.fromEntries(blocks.map((b) => [b.id, b]))

  // 2. Check every connection
  const driven = {} // "b2.digit" -> "b1.count"
  const usedOutputs = new Set()
  const links = []
  for (const c of connectionsIn) {
    const from = parseEndpoint(c && c.from)
    const to = parseEndpoint(c && c.to)
    if (!from || !to) {
      return { error: `A connection must look like "b1.count" to "b2.digit" (got ${JSON.stringify(c)})` }
    }
    const fromBlock = byId[from.id]
    const toBlock = byId[to.id]
    if (!fromBlock) return { error: `Unknown block "${from.id}" in ${c.from}` }
    if (!toBlock) return { error: `Unknown block "${to.id}" in ${c.to}` }

    const fromPort = fromBlock.ports.find((p) => p.name === from.port)
    const toPort = toBlock.ports.find((p) => p.name === to.port)
    if (!fromPort) return { error: `${fromBlock.id} (${fromBlock.template}) has no port called "${from.port}"` }
    if (!toPort) return { error: `${toBlock.id} (${toBlock.template}) has no port called "${to.port}"` }

    if (fromPort.direction !== 'output') {
      return { error: `${c.from} is an input; a connection must start at an output` }
    }
    if (toPort.direction !== 'input') {
      return { error: `${c.to} is an output; a connection must end at an input` }
    }
    if (isClockPort(toPort.name) || isResetPort(toPort.name)) {
      return { error: `${c.to} is connected automatically (all blocks share one clock and reset)` }
    }
    if (fromBlock.id === toBlock.id) return { error: `${c.from} cannot drive an input of its own block` }
    if (fromPort.width !== toPort.width) {
      return {
        error: `Width mismatch: ${c.from} is ${fromPort.width} bit(s) but ${c.to} is ${toPort.width} bit(s)`,
      }
    }

    const toKey = `${to.id}.${to.port}`
    const fromKey = `${from.id}.${from.port}`
    if (driven[toKey]) return { error: `${c.to} is already driven by ${driven[toKey]}` }
    driven[toKey] = fromKey
    usedOutputs.add(fromKey)
    links.push({ from: fromKey, to: toKey, width: fromPort.width })
  }

  // 3. Work out the pins of the whole system
  const topInputs = []
  if (blocks.some((b) => b.ports.some((p) => p.direction === 'input' && isClockPort(p.name)))) {
    topInputs.push({ name: 'clk', width: 1, description: 'Clock shared by all blocks' })
  }
  if (blocks.some((b) => b.ports.some((p) => p.direction === 'input' && isResetPort(p.name)))) {
    topInputs.push({
      name: 'reset',
      width: 1,
      description: 'Asynchronous reset, active high, shared by all blocks',
    })
  }
  blocks.forEach((b) => {
    b.ports.forEach((p) => {
      if (p.direction !== 'input' || isClockPort(p.name) || isResetPort(p.name)) return
      if (driven[`${b.id}.${p.name}`]) return
      topInputs.push({
        name: net(b.id, p.name),
        width: p.width,
        description: `Input ${p.name} of block ${b.id} (${b.template})`,
      })
    })
  })

  const isOutput = (p) => p.direction === 'output'
  const exposed = new Set()
  blocks.forEach((b) =>
    b.ports.filter(isOutput).forEach((p) => {
      const key = `${b.id}.${p.name}`
      if (exposeAll || !usedOutputs.has(key)) exposed.add(key)
    })
  )
  if (exposed.size === 0) {
    blocks.forEach((b) => b.ports.filter(isOutput).forEach((p) => exposed.add(`${b.id}.${p.name}`)))
  }

  const topOutputs = []
  const wireLines = []
  blocks.forEach((b) =>
    b.ports.filter(isOutput).forEach((p) => {
      if (exposed.has(`${b.id}.${p.name}`)) {
        topOutputs.push({
          name: net(b.id, p.name),
          width: p.width,
          description: `Output ${p.name} of block ${b.id} (${b.template})`,
        })
      } else {
        wireLines.push(`    wire ${range(p.width)}${net(b.id, p.name)};`)
      }
    })
  )

  // 4. Write the top-level design
  const instances = blocks.map((b) => {
    const connections = b.ports.map((p) => {
      let signal
      if (p.direction === 'input') {
        if (isClockPort(p.name)) signal = 'clk'
        else if (isResetPort(p.name)) signal = 'reset'
        else if (driven[`${b.id}.${p.name}`]) {
          const [fromId, fromPort] = driven[`${b.id}.${p.name}`].split('.')
          signal = net(fromId, fromPort)
        } else signal = net(b.id, p.name)
      } else {
        signal = net(b.id, p.name)
      }
      return `        .${p.name}(${signal})`
    })
    return `    ${b.moduleName} ${b.instance} (\n${connections.join(',\n')}\n    );`
  })

  const portList = [
    ...topInputs.map((p) => `    input  ${range(p.width)}${p.name}`),
    ...topOutputs.map((p) => `    output ${range(p.width)}${p.name}`),
  ].join(',\n')

  const topCode =
    header([
      'ChipTwin generated system',
      `Blocks: ${blocks.map((b) => `${b.id} = ${b.template}`).join(', ')}`,
      ...links.map((l) => `${l.from} drives ${l.to}`),
    ]) +
    `module ${TOP} (\n${portList}\n);\n` +
    (wireLines.length > 0 ? `${wireLines.join('\n')}\n` : '') +
    `\n${instances.join('\n\n')}\nendmodule\n`

  // The top-level design comes first, so the first "module" in the file is the system itself
  const verilog_code = topCode + '\n' + blocks.map((b) => b.verilog).join('\n')

  // 5. Specification
  const spec = {
    kind: 'system',
    top_module: TOP,
    title: `System: ${blocks.map((b) => b.template).join(' + ')}`,
    summary:
      `A system built from ${blocks.length} block${blocks.length === 1 ? '' : 's'}: ` +
      `${blocks.map((b) => `${b.id} (${b.design.spec.title})`).join('; ')}. ` +
      (links.length > 0
        ? `Connections: ${links.map((l) => `${l.from} drives ${l.to}`).join(', ')}. `
        : 'The blocks are not connected to each other. ') +
      'All blocks share one clock and reset.',
    inputs: topInputs.map((p) => ({ name: p.name, width: p.width, description: p.description })),
    outputs: topOutputs.map((p) => ({ name: p.name, width: p.width, description: p.description })),
    behavior: [
      'Each block behaves as described in its own specification.',
      ...links.map((l) => `${l.from} drives ${l.to}.`),
      'Inputs and outputs that are not connected to another block are pins of the system.',
    ],
    system: {
      blocks: blocks.map((b) => ({ id: b.id, template: b.template, params: b.design.spec.params })),
      connections: links.map((l) => ({ from: l.from, to: l.to })),
      expose_all: exposeAll,
    },
  }

  return {
    top_module: TOP,
    spec,
    verilog_code,
    testbench_code: buildSmokeTestbench(TOP, topInputs, topOutputs),
    ports: { inputs: topInputs, outputs: topOutputs },
  }
}