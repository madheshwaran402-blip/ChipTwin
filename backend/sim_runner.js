// Runs Icarus Verilog on a design and testbench in a temporary folder and returns the output lines
// and the parsed waveform. Failures come back as { ok: false, stage, message }.

import { execFile } from 'child_process'
import { promisify } from 'util'
import fs from 'fs'
import path from 'path'
import { parseVCD } from './parse_vcd.js'

const run = promisify(execFile)

function shortMessage(e) {
  const text = [e && e.stderr, e && e.stdout, e && e.message]
    .map((x) => (x ? String(x).trim() : ''))
    .find((x) => x !== '')
  return text ? text.split(/\r?\n/).slice(0, 4).join('\n') : 'failed'
}

export async function runSimulation({ iverilogExe, vvpExe, verilog, testbench, baseDir = 'sim-runs', tag = 'run' }) {
  fs.mkdirSync(baseDir, { recursive: true })
  const dir = path.join(baseDir, `${tag}_${Date.now()}_${Math.floor(Math.random() * 1e6)}`)
  fs.mkdirSync(dir, { recursive: true })

  try {
    fs.writeFileSync(path.join(dir, 'design.v'), verilog)
    fs.writeFileSync(path.join(dir, 'testbench.v'), testbench)

    try {
      await run(iverilogExe, ['-o', 'sim.out', 'design.v', 'testbench.v'], { cwd: dir, windowsHide: true })
    } catch (e) {
      return { ok: false, stage: 'compile', message: shortMessage(e) }
    }

    let stdout
    try {
      stdout = (await run(vvpExe, ['sim.out'], { cwd: dir, windowsHide: true })).stdout
    } catch (e) {
      return { ok: false, stage: 'run', message: shortMessage(e) }
    }

    const lines = String(stdout)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l !== '')

    let waveform = null
    const vcdPath = path.join(dir, 'wave.vcd')
    if (fs.existsSync(vcdPath)) {
      try {
        waveform = parseVCD(vcdPath)
      } catch (e) {
        waveform = null
      }
    }
    return { ok: true, lines, waveform }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}