// System Builder engine: combines blocks into one top-level design.
// A block is either a Design Studio template or your own Verilog (a "custom" block).
// Pure functions (no files, no processes), so selftest.js can test them.

import { generateDesign } from './design_templates.js'
import { parsePorts } from './parse_ports.js'

export const MAX_BLOCKS = 8

const TOP = 'system_top'
const MAX_CUSTOM_CHARS = 200000
const ID_PATTERN = /^[a-z][a-z0-9]{0,11}$/
const PIN_NAME = /^[A-Za-z_][A-Za-z0-9_]{0,30}$/

const RESERVED_WORDS = new Set([
  'input', 'output', 'inout', 'wire', 'reg', 'module', 'endmodule', 'assign', 'always', 'begin', 'end',
  'if', 'else', 'case', 'endcase', 'for', 'while', 'integer', 'parameter', 'posedge', 'negedge', 'initial',
  'function', 'task', 'default', 'tri', 'supply0', 'supply1', 'and', 'or', 'not', 'xor', 'nand', 'nor',
  'buf', 'real', 'time', 'genvar', 'generate', 'endgenerate',
])

const isClockPort = (name) => /^(clk|clock)$/i.test(name)
const isResetPort = (name) => /^(reset|rst)$/i.test(name)
const isResetLowPort = (name) => /^(rst_n|resetn|reset_n|rstn|nrst)$/i.test(name)
const isAutoPort = (name) => isClockPort(name) || isResetPort(name) || isResetLowPort(name)

const range = (width) => (width > 1 ? `[${width - 1}:0] ` : '')
const net = (id, port) => `${id}_${port}`
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')

// NOTE: comments in generated Verilog must never contain the word "module",
// because other parts of ChipTwin find the top module name by searching for it.
function header(lines) {
  return lines.map((l) => `// ${l}`).join('\n') + '\n\n'
}
const safeLabel = (text) => String(text).replace(/module/gi, 'mod').replace(/[^\w .-]/g, '')

function parseEndpoint(text) {
  const m = String(text || '').match(/^([a-z][a-z0-9]*)\.([A-Za-z_]\w*)$/)
  return m ? { id: m[1], port: m[2] } : null
}

// Reads an ANSI-style module header. A port without its own direction keyword
// (as in "input [7:0] x, y") shares the direction and width of the one before it.
function parseHeaderPorts(body) {
  const ports = []
  let current = null
  const items = body
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '')

  for (const item of items) {
    const full = item.match(
      /^(input|output|inout)\s+((?:(?:wire|reg|logic|signed|unsigned)\s+)*)(?:\[\s*(\d+)\s*:\s*(\d+)\s*\]\s*)?([A-Za-z_]\w*)$/
    )
    if (full) {
      const width = full[3] !== undefined ? Math.abs(parseInt(full[3], 10) - parseInt(full[4], 10)) + 1 : 1
      current = { direction: full[1], width }
      ports.push({ direction: full[1], name: full[5], width })
    } else if (current && /^[A-Za-z_]\w*$/.test(item)) {
      ports.push({ direction: current.direction, name: item, width: current.width })
    } else {
      return { badItem: item }
    }
  }
  return { ports }
}

// A block made from a Design Studio template
function loadTemplateBlock(block) {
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
    label: block.template,
    design,
    ports,
    moduleName,
    instance: `u_${block.id}`,
    verilog,
  }
}

// A block made from your own Verilog. Every module in it is renamed with the block id,
// so copies of the same design, or a whole system used as a block, never clash.
function loadCustomBlock(block) {
  const custom = block.custom
  if (!custom || typeof custom.verilog_code !== 'string' || custom.verilog_code.trim() === '') {
    return { error: `${block.id}: a custom block needs Verilog code` }
  }
  if (custom.verilog_code.length > MAX_CUSTOM_CHARS) {
    return { error: `${block.id}: the Verilog is too large to use as a block` }
  }

  const name = String(custom.name || 'custom block').slice(0, 60)
  const original = custom.verilog_code
  const clean = stripComments(original)

  const modules = [...clean.matchAll(/^\s*module\s+(\w+)/gm)].map((m) => m[1])
  if (modules.length === 0) {
    return { error: `${block.id}: no "module" was found in the Verilog of "${name}"` }
  }
  const topName = modules[0]

  const unreadable = `${block.id}: could not read the ports of "${name}". Declare them in the module header, one direction keyword per port, with plain numeric widths and without a #(parameter ...) list.`
  const headerMatch = clean.match(new RegExp(`module\\s+${topName}\\s*\\(([\\s\\S]*?)\\)\\s*;`))
  if (!headerMatch) return { error: unreadable }

  const parsed = parseHeaderPorts(headerMatch[1])
  if (parsed.badItem !== undefined) {
    return {
      error: `${block.id}: could not read the port "${parsed.badItem}" of "${name}". Ports need a direction keyword and plain numeric widths such as [7:0].`,
    }
  }
  if (parsed.ports.length === 0) return { error: unreadable }

  const ports = parsed.ports
  if (ports.some((p) => p.direction === 'inout')) {
    return { error: `${block.id}: "${name}" has an inout port, which the System Builder does not support` }
  }
  const clash = ports.find((p) => modules.includes(p.name))
  if (clash) {
    return { error: `${block.id}: port "${clash.name}" of "${name}" has the same name as a module` }
  }

  let text = original
  modules.forEach((m) => {
    text = text.replace(new RegExp(`\\b${m}\\b`, 'g'), `${m}_${block.id}`)
  })

  return {
    id: block.id,
    template: 'custom',
    label: name,
    custom: { name, verilog_code: original },
    design: { spec: { title: `${name} (your project)`, params: {} } },
    ports,
    moduleName: `${topName}_${block.id}`,
    instance: `u_${block.id}`,
    verilog: text,
  }
}

function loadBlock(block) {
  if (!block || typeof block.id !== 'string' || !ID_PATTERN.test(block.id)) {
    return {
      error: `Block ids must be lowercase letters and digits, starting with a letter (got "${block && block.id}")`,
    }
  }
  return block.template === 'custom' ? loadCustomBlock(block) : loadTemplateBlock(block)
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

// request: { blocks, connections: [{ from: "b1.count", to: "b2.digit" }], expose_all, pin_names }
// A block is { id, template, params } or { id, template: 'custom', custom: { name, verilog_code } }
// pin_names maps a default pin name (like "b1_noisy_in") to a friendly one (like "button")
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
    if (!fromPort) return { error: `${fromBlock.id} (${fromBlock.label}) has no port called "${from.port}"` }
    if (!toPort) return { error: `${toBlock.id} (${toBlock.label}) has no port called "${to.port}"` }

    if (fromPort.direction !== 'output') {
      return { error: `${c.from} is an input; a connection must start at an output` }
    }
    if (toPort.direction !== 'input') {
      return { error: `${c.to} is an output; a connection must end at an input` }
    }
    if (isAutoPort(toPort.name)) {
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
  if (
    blocks.some((b) =>
      b.ports.some((p) => p.direction === 'input' && (isResetPort(p.name) || isResetLowPort(p.name)))
    )
  ) {
    topInputs.push({
      name: 'reset',
      width: 1,
      description: 'Asynchronous reset, active high, shared by all blocks',
    })
  }
  blocks.forEach((b) => {
    b.ports.forEach((p) => {
      if (p.direction !== 'input' || isAutoPort(p.name)) return
      if (driven[`${b.id}.${p.name}`]) return
      topInputs.push({
        name: net(b.id, p.name),
        width: p.width,
        description: `Input ${p.name} of block ${b.id} (${b.label})`,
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
  const wireNames = []
  blocks.forEach((b) =>
    b.ports.filter(isOutput).forEach((p) => {
      if (exposed.has(`${b.id}.${p.name}`)) {
        topOutputs.push({
          name: net(b.id, p.name),
          width: p.width,
          description: `Output ${p.name} of block ${b.id} (${b.label})`,
        })
      } else {
        wireLines.push(`    wire ${range(p.width)}${net(b.id, p.name)};`)
        wireNames.push(net(b.id, p.name))
      }
    })
  )

  // 3b. Optional friendly names for the system's pins (clk and reset always keep their names)
  const requested =
    request && request.pin_names && typeof request.pin_names === 'object' ? request.pin_names : {}
  const isFixed = (name) => name === 'clk' || name === 'reset'
  const renamable = new Set(
    [...topInputs, ...topOutputs].filter((p) => !isFixed(p.name)).map((p) => p.name)
  )
  const internalNames = new Set([...blocks.map((b) => b.instance), ...wireNames])

  const aliases = {}
  for (const [key, value] of Object.entries(requested)) {
    if (typeof value !== 'string' || value.trim() === '') continue
    if (isFixed(key)) return { error: 'clk and reset keep their names' }
    if (!renamable.has(key)) continue // that pin no longer exists, so the name is ignored
    const alias = value.trim()
    if (!PIN_NAME.test(alias)) {
      return {
        error: `"${alias}" is not a valid pin name (use letters, digits and underscores, starting with a letter or underscore)`,
      }
    }
    if (RESERVED_WORDS.has(alias) || isFixed(alias) || alias === TOP) {
      return { error: `"${alias}" cannot be used as a pin name because it is reserved` }
    }
    if (internalNames.has(alias)) {
      return { error: `"${alias}" is already used inside the system, choose another pin name` }
    }
    aliases[key] = alias
  }

  const pinFinal = {} // default pin name -> final pin name
  const usedNames = new Set()
  for (const p of [...topInputs, ...topOutputs]) {
    p.defaultName = p.name
    if (aliases[p.name]) p.name = aliases[p.name]
    if (usedNames.has(p.name)) return { error: `Pin name "${p.name}" is used twice` }
    usedNames.add(p.name)
    pinFinal[p.defaultName] = p.name
  }
  const sig = (id, port) => pinFinal[net(id, port)] || net(id, port)

  // 4. Write the top-level design
  const instances = blocks.map((b) => {
    const connections = b.ports.map((p) => {
      let signal
      if (p.direction === 'input') {
        if (isClockPort(p.name)) signal = 'clk'
        else if (isResetPort(p.name)) signal = 'reset'
        else if (isResetLowPort(p.name)) signal = '~reset'
        else if (driven[`${b.id}.${p.name}`]) {
          const [fromId, fromPort] = driven[`${b.id}.${p.name}`].split('.')
          signal = sig(fromId, fromPort)
        } else signal = sig(b.id, p.name)
      } else {
        signal = sig(b.id, p.name)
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
      `Blocks: ${blocks.map((b) => `${b.id} = ${safeLabel(b.label)}`).join(', ')}`,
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
    title: `System: ${blocks.map((b) => b.label).join(' + ')}`,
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
      blocks: blocks.map((b) =>
        b.custom
          ? { id: b.id, template: 'custom', label: b.label, custom: b.custom, params: {} }
          : { id: b.id, template: b.template, params: b.design.spec.params }
      ),
      connections: links.map((l) => ({ from: l.from, to: l.to })),
      expose_all: exposeAll,
      pin_names: aliases,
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

// Turns { id, project_id } blocks into custom blocks carrying a snapshot of that project's Verilog.
// lookupProject(id) returns { name, verilog_code } or nothing.
export function resolveBlocks(blocksIn, lookupProject) {
  const blocks = []
  for (const b of Array.isArray(blocksIn) ? blocksIn : []) {
    if (b && b.project_id && !b.custom) {
      const row = lookupProject(b.project_id)
      if (!row || !row.verilog_code) {
        return { error: `Project ${b.project_id} was not found or has no Verilog code` }
      }
      blocks.push({
        id: b.id,
        template: 'custom',
        custom: { name: row.name, verilog_code: row.verilog_code },
      })
    } else {
      blocks.push(b)
    }
  }
  return { blocks }
}