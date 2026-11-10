// ChipTwin system doctor.
// Checks every external tool ChipTwin depends on and says how to fix each problem.
// Used by the System Check page and from the command line:  npm run doctor

import { execFile } from 'child_process'
import { promisify } from 'util'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const run = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))

// These must match the tool paths used in server.js
const pythonExe = path.join(here, '..', 'eda-env', 'Scripts', 'python.exe')
const suiteBin = path.join('C:', 'oss-cad-suite', 'bin')
const iverilogExe = path.join(suiteBin, 'iverilog.exe')
const vvpExe = path.join(suiteBin, 'vvp.exe')
const yosysExe = path.join(suiteBin, 'yosys.exe')

const firstLine = (text) => String(text || '').trim().split(/\r?\n/)[0]

// Runs one check. A failure never throws: it comes back as { ok: false, detail, hint }.
export async function runCheck(name, fn, hint) {
  try {
    const detail = await fn()
    return { name, ok: true, detail: detail ? String(detail) : 'OK' }
  } catch (e) {
    let detail
    if (e && e.code === 'ENOENT') {
      detail = 'not found'
    } else {
      const text = [e && e.stderr, e && e.stdout, e && e.message]
        .map((x) => (x ? String(x).trim() : ''))
        .find((x) => x !== '')
      detail = text ? firstLine(text) : 'failed'
    }
    return { name, ok: false, detail: detail.slice(0, 200), hint }
  }
}

async function version(exe, args) {
  const { stdout, stderr } = await run(exe, args, { timeout: 20000, windowsHide: true })
  return firstLine(stdout || stderr)
}

async function inWsl(script) {
  const { stdout } = await run('wsl', ['-e', 'bash', '-c', script], { timeout: 30000, windowsHide: true })
  return firstLine(stdout)
}

const SUITE_HINT =
  'Install the OSS CAD Suite to C:\\oss-cad-suite and add BOTH its bin and lib folders to PATH, then restart VS Code.'

// Shown for checks that cannot run because the Docker engine is down
const DOCKER_DOWN = {
  detail: 'not checked: Docker Desktop is not running',
  hint: 'Start Docker Desktop, wait until it says it is running, then re-run the checks.',
}

// engine: true marks the Docker engine check; needsDocker: true marks checks that depend on it
function buildChecks() {

  return [
        {
      name: 'Node.js',
      hint: 'Install the current LTS release from nodejs.org (ChipTwin needs 22.13 or newer).',
      fn: async () => {
        const [major, minor] = process.versions.node.split('.').map(Number)
        if (major < 22 || (major === 22 && minor < 13)) {
          throw new Error(`version ${process.version} is too old (need 22.13 or newer)`)
        }
        return process.version
      },
    },
    {
      name: 'SQLite (built into Node)',
      hint: 'Needs Node.js 22.13 or newer. Install the current LTS release from nodejs.org.',
      fn: async () => {
        const { DatabaseSync } = await import('node:sqlite')
        const db = new DatabaseSync(':memory:')
        const row = db.prepare('SELECT sqlite_version() AS v').get()
        db.close()
        return `SQLite ${row.v}`
      },
    },
    {
      name: 'Python with KLayout',
      hint: 'Activate the eda-env virtual environment (eda-env\\Scripts\\activate) and run: pip install klayout',
      fn: async () => {
        const { stdout } = await run(
          pythonExe,
          ['-c', 'import klayout.db, klayout.lay; print("KLayout Python package imports fine")'],
          { timeout: 20000, windowsHide: true }
        )
        return firstLine(stdout)
      },
    },
    {
      name: 'Backend Python scripts',
      hint: 'These scripts must sit in the backend folder.',
      fn: async () => {
        const needed = ['render_gds.py', 'inspect_gds.py', 'export_gds_json.py']
        const missing = needed.filter((f) => !fs.existsSync(path.join(here, f)))
        if (missing.length > 0) throw new Error(`missing: ${missing.join(', ')}`)
        return needed.join(', ')
      },
    },
    {
      name: 'Data folders',
      hint: 'Restart the backend; it creates them on startup.',
      fn: async () => {
        const needed = ['uploads', 'renders', 'geometry']
        const missing = needed.filter((f) => !fs.existsSync(path.join(here, f)))
        if (missing.length > 0) throw new Error(`missing: ${missing.join(', ')}`)
        return needed.join(', ')
      },
    },
    { name: 'Icarus Verilog', hint: SUITE_HINT, fn: () => version(iverilogExe, ['-V']) },
    { name: 'Icarus runtime (vvp)', hint: SUITE_HINT, fn: () => version(vvpExe, ['-V']) },
    {
      name: 'Yosys',
      hint: SUITE_HINT + ' (A "libffi" DLL error means the lib folder is missing from PATH.)',
      fn: () => version(yosysExe, ['-V']),
    },
    {
      name: 'Yosys simulation cells',
      hint: 'Needed for gate-level simulation. It comes with the OSS CAD Suite.',
      fn: async () => {
        const p = path.join(path.dirname(yosysExe), '..', 'share', 'yosys', 'simcells.v')
        if (!fs.existsSync(p)) throw new Error(`not found at ${p}`)
        return 'simcells.v found'
      },
    },
    {
      name: 'WSL',
      hint: 'Install WSL2 with Ubuntu: wsl --install -d Ubuntu',
      fn: () => inWsl('echo WSL works'),
    },
    {
      name: 'Docker (Windows side)',
      engine: true,
      hint: 'Start Docker Desktop and wait until it says it is running.',
      fn: async () => {
        const { stdout } = await run('docker', ['version', '--format', '{{.Server.Version}}'], {
          timeout: 20000,
          windowsHide: true,
        })
        return `engine ${firstLine(stdout)}`
      },
    },
    {
      name: 'OpenSTA image',
      needsDocker: true,
      hint: 'Run: docker pull openroad/opensta',
      fn: async () => {
        await run('docker', ['image', 'inspect', 'openroad/opensta', '--format', '{{.Id}}'], {
          timeout: 20000,
          windowsHide: true,
        })
        return 'openroad/opensta present'
      },
    },
    {
      name: 'OpenLane folder in WSL',
      hint: 'Clone OpenLane into your WSL home folder and run make there (see docs/SETUP.md).',
      fn: () =>
        inWsl(
          'test -f ~/OpenLane/flow.tcl && echo "~/OpenLane found" || { echo "~/OpenLane/flow.tcl is missing"; exit 1; }'
        ),
    },
    {
      name: 'Docker inside WSL',
      needsDocker: true,
      hint: 'Docker Desktop, Settings, Resources, WSL integration: enable your Ubuntu distro. Then in Ubuntu run: sudo usermod -aG docker $USER and reopen the terminal.',
      fn: () =>
        inWsl(
          'docker ps >/dev/null 2>&1 && echo "docker works in WSL" || { echo "docker is not usable in WSL"; exit 1; }'
        ),
    },
    {
      name: 'OpenLane Docker image',
      needsDocker: true,
      hint: 'In Ubuntu, from ~/OpenLane, run: make',
      fn: () =>
        inWsl(
          'docker images --format "{{.Repository}}" | grep -q openlane && echo "openlane image present" || { echo "openlane image missing"; exit 1; }'
        ),
    },
    {
      name: 'sky130 PDK',
      hint: 'In Ubuntu, from ~/OpenLane, run: make (it downloads the PDK).',
      fn: () =>
        inWsl(
          'test -d ~/.ciel/sky130A && echo "~/.ciel/sky130A found" || { echo "~/.ciel/sky130A is missing"; exit 1; }'
        ),
    },
    {
      name: 'wslpath (drive-independent imports)',
      hint: 'wslpath ships with WSL. Update WSL with: wsl --update',
      fn: () => inWsl('command -v wslpath'),
    },
  ]
}

export async function runDoctor() {
  const specs = buildChecks()

  // Several checks fail for the same reason when Docker Desktop is off. Check the engine first
  // and report the dependent checks as "not checked" instead of giving misleading fixes.
  const engineSpec = specs.find((s) => s.engine)
  const enginePromise = runCheck(engineSpec.name, engineSpec.fn, engineSpec.hint)

  const results = specs.map((s) => {
    if (s.engine) return enginePromise
    if (s.needsDocker) {
      return enginePromise.then((engine) =>
        engine.ok ? runCheck(s.name, s.fn, s.hint) : { name: s.name, ok: false, skipped: true, ...DOCKER_DOWN }
      )
    }
    return runCheck(s.name, s.fn, s.hint)
  })

  return Promise.all(results)
}

// Command line: npm run doctor
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const results = await runDoctor()
  results.forEach((r) => {
    const tag = r.ok ? 'OK   ' : r.skipped ? 'SKIP ' : 'FAIL '
    console.log(`${tag} ${r.name}: ${r.detail}`)
    if (!r.ok && r.hint) console.log(`       fix: ${r.hint}`)
  })
  const failed = results.filter((r) => !r.ok && !r.skipped).length
  const skipped = results.filter((r) => r.skipped).length
  if (failed === 0 && skipped === 0) {
    console.log(`\nAll ${results.length} checks passed`)
  } else {
    console.log(`\n${failed} failed, ${skipped} not checked, ${results.length - failed - skipped} passed`)
  }
  process.exit(failed === 0 && skipped === 0 ? 0 : 1)
}