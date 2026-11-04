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

export async function runDoctor() {
  const nodeMajor = parseInt(process.versions.node.split('.')[0], 10)

  const checks = [
    runCheck(
      'Node.js',
      async () => {
        if (nodeMajor < 18) throw new Error(`version ${process.version} is too old (need 18 or newer)`)
        return process.version
      },
      'Install the current LTS release from nodejs.org.'
    ),

    runCheck(
      'Python with KLayout',
      async () => {
        const { stdout } = await run(
          pythonExe,
          ['-c', 'import klayout.db, klayout.lay; print("KLayout Python package imports fine")'],
          { timeout: 20000, windowsHide: true }
        )
        return firstLine(stdout)
      },
      'Activate the eda-env virtual environment (eda-env\\Scripts\\activate) and run: pip install klayout'
    ),

    runCheck(
      'Backend Python scripts',
      async () => {
        const needed = ['render_gds.py', 'inspect_gds.py', 'export_gds_json.py']
        const missing = needed.filter((f) => !fs.existsSync(path.join(here, f)))
        if (missing.length > 0) throw new Error(`missing: ${missing.join(', ')}`)
        return needed.join(', ')
      },
      'These scripts must sit in the backend folder.'
    ),

    runCheck(
      'Data folders',
      async () => {
        const needed = ['uploads', 'renders', 'geometry']
        const missing = needed.filter((f) => !fs.existsSync(path.join(here, f)))
        if (missing.length > 0) throw new Error(`missing: ${missing.join(', ')}`)
        return needed.join(', ')
      },
      'Restart the backend; it creates them on startup.'
    ),

    runCheck('Icarus Verilog', () => version(iverilogExe, ['-V']), SUITE_HINT),
    runCheck('Icarus runtime (vvp)', () => version(vvpExe, ['-V']), SUITE_HINT),
    runCheck(
      'Yosys',
      () => version(yosysExe, ['-V']),
      SUITE_HINT + ' (A "libffi" DLL error means the lib folder is missing from PATH.)'
    ),

    runCheck(
      'Yosys simulation cells',
      async () => {
        const p = path.join(path.dirname(yosysExe), '..', 'share', 'yosys', 'simcells.v')
        if (!fs.existsSync(p)) throw new Error(`not found at ${p}`)
        return 'simcells.v found'
      },
      'Needed for gate-level simulation. It comes with the OSS CAD Suite.'
    ),

    runCheck('WSL', () => inWsl('echo WSL works'), 'Install WSL2 with Ubuntu: wsl --install -d Ubuntu'),

    runCheck(
      'Docker (Windows side)',
      async () => {
        const { stdout } = await run('docker', ['version', '--format', '{{.Server.Version}}'], {
          timeout: 20000,
          windowsHide: true,
        })
        return `engine ${firstLine(stdout)}`
      },
      'Start Docker Desktop and wait until it says it is running.'
    ),

    runCheck(
      'OpenSTA image',
      async () => {
        await run('docker', ['image', 'inspect', 'openroad/opensta', '--format', '{{.Id}}'], {
          timeout: 20000,
          windowsHide: true,
        })
        return 'openroad/opensta present'
      },
      'Run: docker pull openroad/opensta'
    ),

    runCheck(
      'OpenLane folder in WSL',
      () =>
        inWsl(
          'test -f ~/OpenLane/flow.tcl && echo "~/OpenLane found" || { echo "~/OpenLane/flow.tcl is missing"; exit 1; }'
        ),
      'Clone OpenLane into your WSL home folder and run make there (see docs/SETUP.md).'
    ),

    runCheck(
      'Docker inside WSL',
      () =>
        inWsl(
          'docker ps >/dev/null 2>&1 && echo "docker works in WSL" || { echo "docker is not usable in WSL"; exit 1; }'
        ),
      'Docker Desktop, Settings, Resources, WSL integration: enable your Ubuntu distro. Then in Ubuntu run: sudo usermod -aG docker $USER and reopen the terminal.'
    ),

    runCheck(
      'OpenLane Docker image',
      () =>
        inWsl(
          'docker images --format "{{.Repository}}" | grep -q openlane && echo "openlane image present" || { echo "openlane image missing"; exit 1; }'
        ),
      'In Ubuntu, from ~/OpenLane, run: make'
    ),

    runCheck(
      'sky130 PDK',
      () =>
        inWsl(
          'test -d ~/.ciel/sky130A && echo "~/.ciel/sky130A found" || { echo "~/.ciel/sky130A is missing"; exit 1; }'
        ),
      'In Ubuntu, from ~/OpenLane, run: make (it downloads the PDK).'
    ),

    runCheck(
      'wslpath (drive-independent imports)',
      () => inWsl('command -v wslpath'),
      'wslpath ships with WSL. Update WSL with: wsl --update'
    ),
  ]

  return Promise.all(checks)
}

// Command line: npm run doctor
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const results = await runDoctor()
  results.forEach((r) => {
    console.log(`${r.ok ? 'OK   ' : 'FAIL '} ${r.name}: ${r.detail}`)
    if (!r.ok && r.hint) console.log(`       fix: ${r.hint}`)
  })
  const bad = results.filter((r) => !r.ok).length
  console.log(bad === 0 ? `\nAll ${results.length} checks passed` : `\n${bad} of ${results.length} checks need attention`)
  process.exit(bad === 0 ? 0 : 1)
}