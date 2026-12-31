import express from 'express'
import cors from 'cors'
import { DatabaseSync } from 'node:sqlite'
import multer from 'multer'
import { execFile } from 'child_process'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { parseVCD } from './parse_vcd.js'
import { parseDRC, parseLVS, parsePower, parseMetrics } from './parse_signoff.js'
import { generateReportPDF, buildReportPDF } from './generate_report.js'
import archiver from 'archiver'
import { PassThrough } from 'stream'
import { parsePorts } from './parse_ports.js'
import { TEMPLATES, generateDesign } from './design_templates.js'
import { runChecks, commonChecks } from './template_checks.js'
import { buildVectorTestbench, evaluateVectors } from './vector_test.js'
import { runDoctor } from './doctor.js'
import { HOST, corsOptions, localOnlyGuard } from './security.js'
import { composeSystem, resolveBlocks } from './system_builder.js'
import { PRESETS } from './system_presets.js'
import { runSimulation } from './sim_runner.js'
import { runSystemChecks } from './system_checks.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = 5000

app.use(cors(corsOptions))
app.use(localOnlyGuard)
app.use(express.json())

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`),
})

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB cap
})

app.use('/renders', express.static('renders'))
app.use('/geometry', express.static('geometry'))

const db = new DatabaseSync('chiptwin.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`)

// Safe schema migrations: add any missing column instead of deleting chiptwin.db.
// To add a new column in the future, add one line to PROJECT_COLUMNS and restart the backend.
function ensureColumn(table, column, type) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all()
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`)
    console.log(`Migration: added ${table}.${column}`)
  }
}

const PROJECT_COLUMNS = [
  ['render_filename', 'TEXT'],
  ['geometry_filename', 'TEXT'],
  ['metadata_json', 'TEXT'],
  ['verilog_code', 'TEXT'],
  ['synth_stats', 'TEXT'],
  ['testbench_code', 'TEXT'],
  ['timing_report', 'TEXT'],
  ['signoff_json', 'TEXT'],
  ['pin_map_json', 'TEXT'],
  ['spec_json', 'TEXT'],
    ['vectors_json', 'TEXT'],
]
PROJECT_COLUMNS.forEach(([column, type]) => ensureColumn('projects', column, type))

db.exec(`
  CREATE TABLE IF NOT EXISTS project_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    file_type TEXT NOT NULL,
    original_name TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    uploaded_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`)

const pythonExe = path.join(__dirname, '..', 'eda-env', 'Scripts', 'python.exe')
const iverilogExe = path.join('C:', 'oss-cad-suite', 'bin', 'iverilog.exe')
const vvpExe = path.join('C:', 'oss-cad-suite', 'bin', 'vvp.exe')
const yosysExe = path.join('C:', 'oss-cad-suite', 'bin', 'yosys.exe')

if (!fs.existsSync('synth-runs')) fs.mkdirSync('synth-runs')
if (!fs.existsSync('sim-runs')) fs.mkdirSync('sim-runs')
if (!fs.existsSync('timing-runs')) fs.mkdirSync('timing-runs')
if (!fs.existsSync('geometry')) fs.mkdirSync('geometry')
  if (!fs.existsSync('uploads')) fs.mkdirSync('uploads')
if (!fs.existsSync('renders')) fs.mkdirSync('renders')

// Wraps execFile errors so "tool not found" (ENOENT) becomes a clear message
function friendlyToolError(error, stderr, stdout, toolName) {
  if (error && error.code === 'ENOENT') {
    return `${toolName} was not found on this machine. Check that it's installed and the path in server.js is correct.`
  }
  return stderr || stdout || (error ? error.message : 'Unknown error')
}

// ---------- PROJECTS ----------

app.get('/api/projects', (req, res, next) => {
  try {
    res.json(db.prepare('SELECT * FROM projects ORDER BY id DESC').all())
  } catch (e) {
    next(e)
  }
})

app.get('/api/projects/:id', (req, res, next) => {
  try {
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id)
    if (!project) return res.status(404).json({ error: 'Project not found' })
    res.json(project)
  } catch (e) {
    next(e)
  }
})

app.post('/api/projects', (req, res, next) => {
  try {
    const { name } = req.body
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Project name is required' })
    }
    const result = db.prepare('INSERT INTO projects (name) VALUES (?)').run(name.trim())
    res.status(201).json(db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid))
  } catch (e) {
    next(e)
  }
})

app.delete('/api/projects/:id', (req, res, next) => {
  try {
    const files = db
      .prepare('SELECT stored_name FROM project_files WHERE project_id = ?')
      .all(req.params.id)
    const project = db
      .prepare('SELECT render_filename, geometry_filename FROM projects WHERE id = ?')
      .get(req.params.id)

    db.prepare('DELETE FROM project_files WHERE project_id = ?').run(req.params.id)
    db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id)

    // Remove the project's files from disk too (best effort, never blocks the delete)
    const remove = (p) => fs.rm(p, { force: true }, () => {})
    files.forEach((f) => remove(path.join('uploads', f.stored_name)))
    if (project && project.render_filename) remove(path.join('renders', project.render_filename))
    if (project && project.geometry_filename) remove(path.join('geometry', project.geometry_filename))

    res.status(204).send()
  } catch (e) {
    next(e)
  }
})

// ---------- FILES ----------

app.get('/api/projects/:id/files', (req, res, next) => {
  try {
    res.json(db.prepare('SELECT * FROM project_files WHERE project_id = ? ORDER BY id DESC').all(req.params.id))
  } catch (e) {
    next(e)
  }
})

app.post('/api/projects/:id/files', (req, res) => {
  upload.single('file')(req, res, (uploadErr) => {
    if (uploadErr) {
      if (uploadErr.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File is too large (200MB max)' })
      }
      return res.status(400).json({ error: 'File upload failed', details: uploadErr.message })
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file was received' })
    }

    const projectId = req.params.id
    const fileType = req.body.file_type || 'other'
    const filePath = req.file.path

    try {
      db.prepare(
        'INSERT INTO project_files (project_id, file_type, original_name, stored_name) VALUES (?, ?, ?, ?)'
      ).run(projectId, fileType, req.file.originalname, req.file.filename)
    } catch (e) {
      return res.status(500).json({ error: 'Failed to save file record', details: e.message })
    }

    if (fileType === 'gds') {
      const renderFilename = `render_${projectId}_${Date.now()}.png`
      const renderPath = path.join('renders', renderFilename)
      const geometryFilename = `geometry_${projectId}_${Date.now()}.json`
      const geometryPath = path.join('geometry', geometryFilename)

      execFile(pythonExe, ['render_gds.py', filePath, renderPath], (error, stdout, stderr) => {
        if (error) {
          const details = friendlyToolError(error, stderr, stdout, 'KLayout (Python)')
          return res.json({
            success: true,
            warning: `File saved, but could not be rendered as a GDS layout: ${details}`,
          })
        }

        execFile(pythonExe, ['inspect_gds.py', filePath], (err2, stdout2) => {
          let metadata = null
          if (!err2) {
            try {
              metadata = JSON.parse(stdout2)
            } catch (e) {
              metadata = null
            }
          }

          execFile(pythonExe, ['export_gds_json.py', filePath, geometryPath], (err4) => {
            const finalGeometryFilename = err4 ? null : geometryFilename

            try {
              db.prepare(
                'UPDATE projects SET render_filename = ?, metadata_json = ?, geometry_filename = ? WHERE id = ?'
              ).run(renderFilename, JSON.stringify(metadata), finalGeometryFilename, projectId)
            } catch (e) {
              return res.status(500).json({ error: 'Failed to save render result', details: e.message })
            }
            res.json({
              success: true,
              render_filename: renderFilename,
              metadata,
              geometry_filename: finalGeometryFilename,
            })
          })
        })
      })
    } else {
      res.json({ success: true })
    }
  })
})

app.delete('/api/projects/:id/files/:fileId', (req, res, next) => {
  try {
    db.prepare('DELETE FROM project_files WHERE id = ? AND project_id = ?').run(req.params.fileId, req.params.id)
    res.status(204).send()
  } catch (e) {
    next(e)
  }
})

// ---------- SYNTHESIS ----------

app.post('/api/projects/:id/synthesize', (req, res, next) => {
  const projectId = req.params.id
  const { verilog_code, top_module } = req.body

  if (!verilog_code || verilog_code.trim() === '') {
    return res.status(400).json({ error: 'Verilog code cannot be empty' })
  }
  if (!top_module || top_module.trim() === '') {
    return res.status(400).json({ error: 'Top module name is required' })
  }

  let runDir
  try {
    runDir = path.join('synth-runs', `run_${projectId}_${Date.now()}`)
    fs.mkdirSync(runDir)

    const verilogPath = path.join(runDir, 'design.v')
    const scriptPath = path.join(runDir, 'run.ys')

    fs.writeFileSync(verilogPath, verilog_code)

    const script = [
      `read_verilog design.v`,
      `synth -top ${top_module} -noabc`,
      `write_verilog netlist.v`,
      `write_json netlist.json`,
      `stat`,
    ].join('\n')
    fs.writeFileSync(scriptPath, script)
  } catch (e) {
    return next(e)
  }

  execFile(yosysExe, ['run.ys'], { cwd: runDir }, (error, stdout, stderr) => {
    try {
      db.prepare('UPDATE projects SET verilog_code = ? WHERE id = ?').run(verilog_code, projectId)
    } catch (e) {
      // non-fatal
    }

    if (error) {
      const details = friendlyToolError(error, stderr, stdout, 'Yosys')
      return res.status(400).json({
        error: 'Synthesis failed — check your Verilog syntax and top module name',
        details,
      })
    }

    let netlistCode = ''
    try {
      netlistCode = fs.readFileSync(path.join(runDir, 'netlist.v'), 'utf-8')
    } catch (e) {
      netlistCode = ''
    }

    const statMatch = stdout.match(/=== .* ===[\s\S]*?(?=\n\n|\nEnd of script)/)
    const statSummary = statMatch ? statMatch[0] : stdout

    try {
      db.prepare('UPDATE projects SET synth_stats = ? WHERE id = ?').run(statSummary, projectId)
    } catch (e) {
      // non-fatal
    }

    res.json({ success: true, netlist_code: netlistCode, stats: statSummary, full_log: stdout })
  })
})

// ---------- SIMULATION ----------

app.post('/api/projects/:id/simulate', (req, res, next) => {
  const projectId = req.params.id
  const { verilog_code, testbench_code } = req.body

  if (!verilog_code || !testbench_code) {
    return res.status(400).json({ error: 'Design code and testbench code are both required' })
  }

  let runDir
  try {
    runDir = path.join('sim-runs', `run_${projectId}_${Date.now()}`)
    fs.mkdirSync(runDir)
    fs.writeFileSync(path.join(runDir, 'design.v'), verilog_code)
    fs.writeFileSync(path.join(runDir, 'testbench.v'), testbench_code)
  } catch (e) {
    return next(e)
  }

  execFile(
    iverilogExe,
    ['-o', 'sim.out', 'design.v', 'testbench.v'],
    { cwd: runDir },
    (compileError, compileStdout, compileStderr) => {
      try {
        db.prepare('UPDATE projects SET testbench_code = ? WHERE id = ?').run(testbench_code, projectId)
      } catch (e) {
        // non-fatal
      }

      if (compileError) {
        const details = friendlyToolError(compileError, compileStderr, compileStdout, 'Icarus Verilog')
        return res.status(400).json({ error: 'Compilation failed — check your Verilog/testbench syntax', details })
      }

      execFile(vvpExe, ['sim.out'], { cwd: runDir }, (runError, runStdout, runStderr) => {
        if (runError) {
          const details = friendlyToolError(runError, runStderr, runStdout, 'Icarus Verilog (vvp)')
          return res.status(400).json({ error: 'Simulation run failed', details })
        }

        let waveform = null
        const vcdPath = path.join(runDir, 'wave.vcd')
        if (fs.existsSync(vcdPath)) {
          try {
            waveform = parseVCD(vcdPath)
          } catch (e) {
            waveform = null
          }
        }

        res.json({ success: true, output: runStdout, waveform })
      })
    }
  )
})

app.post('/api/projects/:id/simulate-netlist', (req, res, next) => {
  const projectId = req.params.id
  const { testbench_code, top_module } = req.body

  if (!testbench_code || !top_module) {
    return res.status(400).json({ error: 'Testbench code and top module are required' })
  }

  let latestRun = null
  try {
    const runs = fs
      .readdirSync('synth-runs')
      .filter((f) => f.startsWith(`run_${projectId}_`))
      .sort()
    if (runs.length > 0) latestRun = runs[runs.length - 1]
  } catch (e) {
    return next(e)
  }

  if (!latestRun) {
    return res.status(400).json({ error: 'No synthesis run found for this project yet — run Synthesize first' })
  }

  const netlistPath = path.join('synth-runs', latestRun, 'netlist.v')
  if (!fs.existsSync(netlistPath)) {
    return res.status(400).json({ error: 'The netlist from the last synthesis run is missing — try synthesizing again' })
  }

  let runDir
  try {
    runDir = path.join('sim-runs', `gls_${projectId}_${Date.now()}`)
    fs.mkdirSync(runDir)
    fs.writeFileSync(path.join(runDir, 'testbench.v'), testbench_code)
  } catch (e) {
    return next(e)
  }

  const simcellsPath = path.join('C:', 'oss-cad-suite', 'share', 'yosys', 'simcells.v')
  const netlistAbsPath = path.resolve(netlistPath)

  if (!fs.existsSync(simcellsPath)) {
    return res.status(500).json({ error: 'OSS CAD Suite simcells.v not found — check the toolchain installation' })
  }

  execFile(
    iverilogExe,
    ['-o', 'gls.out', netlistAbsPath, simcellsPath, 'testbench.v'],
    { cwd: runDir },
    (compileError, compileStdout, compileStderr) => {
      if (compileError) {
        const details = friendlyToolError(compileError, compileStderr, compileStdout, 'Icarus Verilog')
        return res.status(400).json({ error: 'Gate-level compilation failed', details })
      }

      execFile(vvpExe, ['gls.out'], { cwd: runDir }, (runError, runStdout, runStderr) => {
        if (runError) {
          const details = friendlyToolError(runError, runStderr, runStdout, 'Icarus Verilog (vvp)')
          return res.status(400).json({ error: 'Gate-level simulation failed', details })
        }
        res.json({ success: true, output: runStdout, netlist_used: latestRun })
      })
    }
  )
})

// ---------- TIMING (OpenSTA via Docker) ----------

app.post('/api/projects/:id/timing', (req, res, next) => {
  const projectId = req.params.id
  const { top_module, clock_port, clock_period } = req.body

  if (!top_module || !clock_port || !clock_period) {
    return res.status(400).json({ error: 'top_module, clock_port, and clock_period are all required' })
  }
  if (isNaN(parseFloat(clock_period))) {
    return res.status(400).json({ error: 'Clock period must be a number (in nanoseconds)' })
  }

  let libertyFile, netlistFile
  try {
    libertyFile = db
      .prepare("SELECT * FROM project_files WHERE project_id = ? AND file_type = 'liberty' ORDER BY id DESC LIMIT 1")
      .get(projectId)
    netlistFile = db
      .prepare("SELECT * FROM project_files WHERE project_id = ? AND file_type = 'netlist' ORDER BY id DESC LIMIT 1")
      .get(projectId)
  } catch (e) {
    return next(e)
  }

  if (!libertyFile || !netlistFile) {
    return res.status(400).json({
      error: 'This project needs both a Liberty file and a Netlist file uploaded (Files tab) before running timing analysis',
    })
  }

  let runId, runDir
  try {
    runId = `run_${projectId}_${Date.now()}`
    runDir = path.join('timing-runs', runId)
    fs.mkdirSync(runDir)

    const scriptContent = [
      `read_liberty /workspace/uploads/${libertyFile.stored_name}`,
      `read_verilog /workspace/uploads/${netlistFile.stored_name}`,
      `link_design ${top_module}`,
      `create_clock -name clk -period ${clock_period} [get_ports ${clock_port}]`,
      `report_checks -path_delay max`,
      `report_checks -path_delay min`,
      `report_tns`,
      `report_wns`,
    ].join('\n')

    fs.writeFileSync(path.join(runDir, 'script.tcl'), scriptContent)
  } catch (e) {
    return next(e)
  }

  const backendAbsPath = __dirname

  execFile(
    'docker',
    ['run', '--rm', '-v', `${backendAbsPath}:/workspace`, 'openroad/opensta', `/workspace/timing-runs/${runId}/script.tcl`],
    (error, stdout, stderr) => {
      const fullOutput = stdout + (stderr ? '\n' + stderr : '')

      try {
        db.prepare('UPDATE projects SET timing_report = ? WHERE id = ?').run(fullOutput, projectId)
      } catch (e) {
        // non-fatal
      }

      if (error && error.code === 'ENOENT') {
        return res.status(500).json({
          error: 'Docker was not found — make sure Docker Desktop is running',
          details: fullOutput,
        })
      }

      if (error && !stdout.includes('slack')) {
        return res.status(400).json({
          error: 'Timing analysis failed — check the top module name and clock port name match your netlist',
          details: fullOutput,
        })
      }

      const wnsMatch = fullOutput.match(/wns max ([\-\d.]+)/)
      const tnsMatch = fullOutput.match(/tns max ([\-\d.]+)/)

      res.json({
        success: true,
        report: fullOutput,
        wns: wnsMatch ? wnsMatch[1] : null,
        tns: tnsMatch ? tnsMatch[1] : null,
      })
    }
  )
})

// ---------- SIGNOFF (DRC / LVS / Power / Metrics) ----------

app.post('/api/projects/:id/signoff', (req, res, next) => {
  const projectId = req.params.id

  const drcFile = db
    .prepare("SELECT * FROM project_files WHERE project_id = ? AND file_type = 'drc' ORDER BY id DESC LIMIT 1")
    .get(projectId)
  const lvsFile = db
    .prepare("SELECT * FROM project_files WHERE project_id = ? AND file_type = 'lvs' ORDER BY id DESC LIMIT 1")
    .get(projectId)
  const powerFile = db
    .prepare("SELECT * FROM project_files WHERE project_id = ? AND file_type = 'power' ORDER BY id DESC LIMIT 1")
    .get(projectId)
  const metricsFile = db
    .prepare("SELECT * FROM project_files WHERE project_id = ? AND file_type = 'metrics' ORDER BY id DESC LIMIT 1")
    .get(projectId)

  if (!drcFile && !lvsFile && !powerFile && !metricsFile) {
    return res.status(400).json({
      error: 'No signoff files uploaded yet. Upload DRC, LVS, Power, or Metrics files in the Files tab.',
    })
  }

  const result = {}

  try {
    if (drcFile) {
      const content = fs.readFileSync(path.join('uploads', drcFile.stored_name), 'utf-8')
      result.drc = parseDRC(content)
    }
    if (lvsFile) {
      const content = fs.readFileSync(path.join('uploads', lvsFile.stored_name), 'utf-8')
      result.lvs = parseLVS(content)
    }
    if (powerFile) {
      const content = fs.readFileSync(path.join('uploads', powerFile.stored_name), 'utf-8')
      result.power = parsePower(content)
    }
    if (metricsFile) {
      const content = fs.readFileSync(path.join('uploads', metricsFile.stored_name), 'utf-8')
      result.metrics = parseMetrics(content)
    }
  } catch (e) {
    return next(e)
  }

  try {
    db.prepare('UPDATE projects SET signoff_json = ? WHERE id = ?').run(JSON.stringify(result), projectId)
  } catch (e) {
    // non-fatal
  }

  res.json({ success: true, ...result })
})

// ---------- FULL OPENLANE FLOW AUTOMATION ----------

const activeFlows = {} // projectId -> { status, log, importedFiles }

app.post('/api/projects/:id/run-flow', (req, res) => {
  const projectId = req.params.id
  const { verilog_code, top_module, clock_port, clock_period, die_area } = req.body

  if (!verilog_code || !top_module) {
    return res.status(400).json({ error: 'verilog_code and top_module are required' })
  }

  if (!verilog_code.includes(`module ${top_module}`)) {
    return res.status(400).json({
      error: `The Verilog code must contain a module literally named "${top_module}" to match Top Module — OpenLane requires the design name and top module name to match exactly.`,
    })
  }

  if (activeFlows[projectId] && activeFlows[projectId].status === 'running') {
    return res.status(409).json({ error: 'A flow is already running for this project' })
  }

  activeFlows[projectId] = { status: 'running', log: '', startedAt: Date.now() }

  const configObj = {
    DESIGN_NAME: top_module,
    VERILOG_FILES: 'dir::src/*.v',
    FP_SIZING: 'absolute',
    DIE_AREA: die_area || '0 0 150 150',
  }
  if (clock_port) {
    configObj.CLOCK_PORT = clock_port
    configObj.CLOCK_PERIOD = clock_period ? parseFloat(clock_period) : 10
  }

  const bashScript = `
mkdir -p ~/OpenLane/designs/${top_module}/src
cat > ~/OpenLane/designs/${top_module}/src/${top_module}.v << 'CHIPTWIN_EOF'
${verilog_code}
CHIPTWIN_EOF
cat > ~/OpenLane/designs/${top_module}/config.json << 'CHIPTWIN_EOF'
${JSON.stringify(configObj, null, 4)}
CHIPTWIN_EOF
cd ~/OpenLane
make test TEST_DESIGN=${top_module}
`.trim()

  execFile(
    'wsl',
    ['-e', 'bash', '-c', bashScript],
    { maxBuffer: 1024 * 1024 * 20 },
    (error, stdout, stderr) => {
      activeFlows[projectId].status = error ? 'failed' : 'complete'
      activeFlows[projectId].log = stdout + (stderr ? '\n' + stderr : '')
      activeFlows[projectId].finishedAt = Date.now()

      if (!error) {
        importFlowResults(projectId, top_module)
      }
    }
  )

  res.json({ success: true, message: 'Flow started', top_module })
})

app.get('/api/projects/:id/flow-status', (req, res) => {
  const flow = activeFlows[req.params.id]
  if (!flow) return res.json({ status: 'none' })
  res.json(flow)
})

function importFlowResults(projectId, topModule) {
  activeFlows[projectId].status = 'importing'

  const wslRunPath = `~/OpenLane/designs/${topModule}/runs/openlane_test`
  const winTargetPath = path.join(__dirname, '..', 'openlane-samples', `auto_${topModule}`)

  const importScript = `
DEST="$(wslpath -a '${winTargetPath}')"
mkdir -p "$DEST"
cp ${wslRunPath}/results/final/gds/${topModule}.gds "$DEST/${topModule}.gds" 2>/dev/null
cp ${wslRunPath}/results/final/verilog/gl/${topModule}.v "$DEST/${topModule}_netlist.v" 2>/dev/null
cp ${wslRunPath}/results/final/spef/${topModule}.spef "$DEST/${topModule}.spef" 2>/dev/null
cp ${wslRunPath}/tmp/synthesis/merged.lib "$DEST/${topModule}.lib" 2>/dev/null
cp ${wslRunPath}/reports/signoff/drc.rpt "$DEST/${topModule}.drc.rpt" 2>/dev/null
cp ${wslRunPath}/reports/signoff/*.lvs.rpt "$DEST/${topModule}.lvs.rpt" 2>/dev/null
cp ${wslRunPath}/reports/signoff/31-rcx_sta.power.rpt "$DEST/${topModule}.power.rpt" 2>/dev/null
cp ${wslRunPath}/reports/metrics.csv "$DEST/${topModule}.metrics.csv" 2>/dev/null
echo IMPORT_DONE
`.trim()

  execFile('wsl', ['-e', 'bash', '-c', importScript], (error, stdout, stderr) => {
    if (error) {
      activeFlows[projectId].status = 'import_failed'
      activeFlows[projectId].importError = stderr || stdout
      return
    }

    const fileMap = [
      { file: `${topModule}.gds`, type: 'gds' },
      { file: `${topModule}_netlist.v`, type: 'netlist' },
      { file: `${topModule}.spef`, type: 'spef' },
      { file: `${topModule}.lib`, type: 'liberty' },
      { file: `${topModule}.drc.rpt`, type: 'drc' },
      { file: `${topModule}.lvs.rpt`, type: 'lvs' },
      { file: `${topModule}.power.rpt`, type: 'power' },
      { file: `${topModule}.metrics.csv`, type: 'metrics' },
    ]

    let pending = fileMap.length
    let gdsRendered = false

    fileMap.forEach(({ file, type }) => {
      const srcPath = path.join(winTargetPath, file)
      if (!fs.existsSync(srcPath)) {
        pending--
        if (pending === 0) finishImport()
        return
      }

      const storedName = `${Date.now()}_${file}`
      const destPath = path.join('uploads', storedName)
      fs.copyFileSync(srcPath, destPath)

      db.prepare(
        'INSERT INTO project_files (project_id, file_type, original_name, stored_name) VALUES (?, ?, ?, ?)'
      ).run(projectId, type, file, storedName)

      if (type === 'gds') {
        const renderFilename = `render_${projectId}_${Date.now()}.png`
        const renderPath = path.join('renders', renderFilename)
        const geometryFilename = `geometry_${projectId}_${Date.now()}.json`
        const geometryPath = path.join('geometry', geometryFilename)

        execFile(pythonExe, ['render_gds.py', destPath, renderPath], (err2, out2) => {
          if (!err2) {
            execFile(pythonExe, ['inspect_gds.py', destPath], (err3, out3) => {
              let metadata = null
              if (!err3) {
                try { metadata = JSON.parse(out3) } catch (e) {}
              }
              execFile(pythonExe, ['export_gds_json.py', destPath, geometryPath], (err5) => {
                const finalGeometryFilename = err5 ? null : geometryFilename
                db.prepare(
                  'UPDATE projects SET render_filename = ?, metadata_json = ?, geometry_filename = ? WHERE id = ?'
                ).run(renderFilename, JSON.stringify(metadata), finalGeometryFilename, projectId)
                gdsRendered = true
                pending--
                if (pending === 0) finishImport()
              })
            })
          } else {
            pending--
            if (pending === 0) finishImport()
          }
        })
      } else {
        pending--
        if (pending === 0) finishImport()
      }
    })

    function finishImport() {
      activeFlows[projectId].status = 'complete'
      activeFlows[projectId].importedFiles = fileMap.map((f) => f.file)
    }

    if (fileMap.length === 0) finishImport()
  })
}

// ---------- COMPARISON ----------

app.get('/api/compare', (req, res, next) => {
  const { a, b } = req.query
  if (!a || !b) {
    return res.status(400).json({ error: 'Provide two project IDs as ?a=ID&b=ID' })
  }

  try {
    const projectA = db.prepare('SELECT * FROM projects WHERE id = ?').get(a)
    const projectB = db.prepare('SELECT * FROM projects WHERE id = ?').get(b)

    if (!projectA || !projectB) {
      return res.status(404).json({ error: 'One or both projects not found' })
    }

    function extract(project) {
      const signoff = project.signoff_json ? JSON.parse(project.signoff_json) : {}
      const metrics = signoff.metrics || {}
      return {
        id: project.id,
        name: project.name,
        cell_count: metrics.cell_count ?? null,
        die_area_mm2: metrics.die_area_mm2 ?? null,
        wns_ns: metrics.wns_ns ?? null,
        tns_ns: metrics.tns_ns ?? null,
        critical_path_ns: metrics.critical_path_ns ?? null,
        wire_length: metrics.wire_length ?? null,
        vias: metrics.vias ?? null,
        power_total_mw: signoff.power ? signoff.power.total_w * 1000 : null,
        drc_violations: signoff.drc ? signoff.drc.violation_count : null,
        lvs_clean: signoff.lvs ? signoff.lvs.clean : null,
      }
    }

    res.json({ a: extract(projectA), b: extract(projectB) })
  } catch (e) {
    next(e)
  }
})

// ---------- PDF REPORT ----------

app.get('/api/projects/:id/report.pdf', (req, res, next) => {
  try {
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id)
    if (!project) return res.status(404).json({ error: 'Project not found' })
    generateReportPDF(project, res)
  } catch (e) {
    next(e)
  }
})

// ---------- PIN MAPPING ----------

app.get('/api/projects/:id/pins', (req, res, next) => {
  try {
    const project = db.prepare('SELECT verilog_code FROM projects WHERE id = ?').get(req.params.id)
    if (!project || !project.verilog_code) {
      return res.status(400).json({ error: 'This project has no saved Verilog code yet' })
    }

    const moduleMatch = project.verilog_code.match(/module\s+(\w+)/)
    if (!moduleMatch) {
      return res.status(400).json({ error: 'Could not find a module name in the saved Verilog' })
    }

    const ports = parsePorts(project.verilog_code, moduleMatch[1])
    if (ports.length === 0) {
      return res.status(400).json({ error: 'No ports found — check the Verilog syntax' })
    }

    res.json({ module_name: moduleMatch[1], ports })
  } catch (e) {
    next(e)
  }
})

app.post('/api/projects/:id/pin-map', (req, res, next) => {
  try {
    const { pin_map } = req.body
    if (!pin_map) {
      return res.status(400).json({ error: 'pin_map is required' })
    }
    db.prepare('UPDATE projects SET pin_map_json = ? WHERE id = ?').run(
      JSON.stringify(pin_map),
      req.params.id
    )
    res.json({ success: true })
  } catch (e) {
    next(e)
  }
})

// ---------- QUICK TEST (simulated sensor inputs → auto testbench → run) ----------

app.post('/api/projects/:id/quick-test', (req, res, next) => {
  const projectId = req.params.id
  const { input_values } = req.body // e.g. { clk: "clock", reset: "0", a: "25", op: "00" }

  let project
  try {
    project = db.prepare('SELECT verilog_code FROM projects WHERE id = ?').get(projectId)
  } catch (e) {
    return next(e)
  }

  if (!project || !project.verilog_code) {
    return res.status(400).json({ error: 'No saved Verilog code for this project' })
  }

  const moduleMatch = project.verilog_code.match(/module\s+(\w+)/)
  if (!moduleMatch) {
    return res.status(400).json({ error: 'Could not find module name' })
  }
  const topModule = moduleMatch[1]

  let ports
  try {
    ports = parsePorts(project.verilog_code, topModule)
  } catch (e) {
    return next(e)
  }

  const inputs = ports.filter((p) => p.direction === 'input')
  const outputs = ports.filter((p) => p.direction === 'output')

  if (inputs.length === 0) {
    return res.status(400).json({ error: 'This module has no input ports to drive' })
  }

  // Build a minimal auto-generated testbench: declare regs for inputs, wires for outputs,
  // instantiate the module, set each input to its given value (or toggle it if marked "clock"),
  // hold for a bit, display the outputs.
  const regDecls = inputs
    .map((p) => `    reg ${p.width > 1 ? `[${p.width - 1}:0] ` : ''}${p.name};`)
    .join('\n')
  const wireDecls = outputs
    .map((p) => `    wire ${p.width > 1 ? `[${p.width - 1}:0] ` : ''}${p.name};`)
    .join('\n')
  const portConnections = ports.map((p) => `.${p.name}(${p.name})`).join(', ')

  const clockInputs = inputs.filter((p) => (input_values[p.name] || '').toLowerCase() === 'clock')
  const clockGen = clockInputs
    .map((p) => `    initial ${p.name} = 0;\n    always #5 ${p.name} = ~${p.name};`)
    .join('\n')

  const nonClockInits = inputs
    .filter((p) => !clockInputs.includes(p))
    .map((p) => {
      const val = input_values[p.name] ?? '0'
      return `        ${p.name} = ${p.width}'b${val.padStart(p.width, '0')};`
    })
    .join('\n')

  const outputDisplays = outputs.map((p) => `%s=%b`.replace('%s', p.name)).join(' ')
  const outputArgs = outputs.map((p) => p.name).join(', ')

  const testbenchCode = `
module quicktest_tb;
${regDecls}
${wireDecls}

    ${topModule} uut (${portConnections});

${clockGen}

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, quicktest_tb);

${nonClockInits}
        #20;
        $display("${outputDisplays}", ${outputArgs});
        #10;
        $finish;
    end
endmodule
`.trim()

  let runDir
  try {
    runDir = path.join('sim-runs', `qt_${projectId}_${Date.now()}`)
    fs.mkdirSync(runDir)
    fs.writeFileSync(path.join(runDir, 'design.v'), project.verilog_code)
    fs.writeFileSync(path.join(runDir, 'testbench.v'), testbenchCode)
  } catch (e) {
    return next(e)
  }

  execFile(
    iverilogExe,
    ['-o', 'sim.out', 'design.v', 'testbench.v'],
    { cwd: runDir },
    (compileError, compileStdout, compileStderr) => {
      if (compileError) {
        const details = friendlyToolError(compileError, compileStderr, compileStdout, 'Icarus Verilog')
        return res.status(400).json({ error: 'Quick test compilation failed', details, testbench: testbenchCode })
      }

      execFile(vvpExe, ['sim.out'], { cwd: runDir }, (runError, runStdout, runStderr) => {
        if (runError) {
          const details = friendlyToolError(runError, runStderr, runStdout, 'Icarus Verilog (vvp)')
          return res.status(400).json({ error: 'Quick test run failed', details, testbench: testbenchCode })
        }

        let waveform = null
        const vcdPath = path.join(runDir, 'wave.vcd')
        if (fs.existsSync(vcdPath)) {
          try {
            waveform = parseVCD(vcdPath)
          } catch (e) {
            waveform = null
          }
        }

        res.json({ success: true, output: runStdout, waveform, testbench: testbenchCode })
      })
    }
  )
})

// ---------- EXPORT PACKAGE (ZIP) ----------

app.get('/api/projects/:id/export.zip', (req, res, next) => {
  try {
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id)
    if (!project) return res.status(404).json({ error: 'Project not found' })

    const files = db
      .prepare('SELECT * FROM project_files WHERE project_id = ? ORDER BY id DESC')
      .all(req.params.id)

    res.setHeader('Content-Type', 'application/zip')
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${project.name}_chiptwin_package.zip"`
    )

    const archive = archiver('zip', { zlib: { level: 9 } })
    archive.on('error', (err) => next(err))
    archive.pipe(res)

    const included = []

    // RTL + testbench saved in the project
    if (project.verilog_code) {
      archive.append(project.verilog_code, { name: 'rtl/design.v' })
      included.push('rtl/design.v')
    }
    if (project.testbench_code) {
      archive.append(project.testbench_code, { name: 'tb/testbench.v' })
      included.push('tb/testbench.v')
    }

    // Most recent Yosys netlist produced from the in-app Synthesize button
    try {
      const runs = fs
        .readdirSync('synth-runs')
        .filter((f) => f.startsWith(`run_${project.id}_`))
        .sort()
      if (runs.length > 0) {
        const netlistPath = path.join('synth-runs', runs[runs.length - 1], 'netlist.v')
        if (fs.existsSync(netlistPath)) {
          archive.file(netlistPath, { name: 'netlist/yosys_synth_netlist.v' })
          included.push('netlist/yosys_synth_netlist.v')
        }
      }
    } catch (e) {
      // no synthesis runs yet — skip silently
    }

    // Uploaded / auto-imported OpenLane files: only the most recent file of each known type
    const folderByType = {
      gds: 'layout',
      netlist: 'netlist',
      liberty: 'timing',
      spef: 'timing',
      drc: 'signoff',
      lvs: 'signoff',
      power: 'signoff',
      metrics: 'signoff',
    }
    const seenTypes = new Set()
    files.forEach((f) => {
      const known = folderByType[f.file_type]
      if (known) {
        if (seenTypes.has(f.file_type)) return // files are newest-first, skip older duplicates
        seenTypes.add(f.file_type)
      }
      const folder = known || 'other'
      const filePath = path.join('uploads', f.stored_name)
      if (fs.existsSync(filePath)) {
        archive.file(filePath, { name: `${folder}/${f.original_name}` })
        included.push(`${folder}/${f.original_name}`)
      }
    })

    // Design Studio specification, if this project was created there
    if (project.spec_json) {
      try {
        const spec = JSON.parse(project.spec_json)
        const specLines = [
          `# ${spec.title}`,
          '',
          spec.summary,
          '',
          '## Inputs',
          ...spec.inputs.map((p) => `- \`${p.name}\` [${p.width}-bit]: ${p.description}`),
          '',
          '## Outputs',
          ...spec.outputs.map((p) => `- \`${p.name}\` [${p.width}-bit]: ${p.description}`),
          '',
          '## Behavior',
          ...spec.behavior.map((b) => `- ${b}`),
          '',
        ]
        archive.append(specLines.join('\n'), { name: 'spec/specification.md' })
        included.push('spec/specification.md')
      } catch (e) {
        // malformed spec, skip it
      }
    }

    // PDF report generated on the fly into the zip
    const pdfStream = new PassThrough()
    buildReportPDF(project, pdfStream)
    archive.append(pdfStream, { name: 'reports/signoff_report.pdf' })
    included.push('reports/signoff_report.pdf')

    // Manifest
    const manifest = [
      `ChipTwin Export Package`,
      `Project: ${project.name}`,
      `Exported: ${new Date().toISOString()}`,
      ``,
      `Contents:`,
      ...included.map((n) => `  - ${n}`),
      ``,
      `Notes:`,
      `  - Layout/signoff files come from a real OpenLane (sky130) run, when one was uploaded or run for this project.`,
      `  - This package is a verification artifact bundle. It has NOT been submitted for fabrication.`,
      `  - Missing folders mean that stage was not run/uploaded for this project.`,
    ].join('\n')
    archive.append(manifest, { name: 'README.txt' })

    archive.finalize()
  } catch (e) {
    next(e)
  }
})

// ---------- DESIGN STUDIO ----------

app.get('/api/design/templates', (req, res) => {
  res.json(TEMPLATES)
})

app.post('/api/design/generate', (req, res) => {
  const { template, params } = req.body
  const result = generateDesign(template, params)
  if (result.error) return res.status(400).json({ error: result.error })
  res.json(result)
})

app.post('/api/design/create', (req, res, next) => {
  try {
    const { name, verilog_code, testbench_code, spec, vectors, settle_cycles } = req.body
    if (!name || name.trim() === '' || !verilog_code) {
      return res.status(400).json({ error: 'A project name and Verilog code are required' })
    }

    const vectorsJson =
      Array.isArray(vectors) && vectors.length > 0
        ? JSON.stringify({ vectors, settle_cycles: parseInt(settle_cycles, 10) || 3 })
        : null

    const result = db
      .prepare(
        'INSERT INTO projects (name, verilog_code, testbench_code, spec_json, vectors_json) VALUES (?, ?, ?, ?, ?)'
      )
      .run(name.trim(), verilog_code, testbench_code || null, spec ? JSON.stringify(spec) : null, vectorsJson)

    res.status(201).json(db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid))
  } catch (e) {
    next(e)
  }
})

// ---------- LIVE TEST (interactive virtual inputs) ----------

app.post('/api/projects/:id/live-test', (req, res, next) => {
  const projectId = req.params.id
  const input_values = req.body.input_values || {}

  let project
  try {
    project = db.prepare('SELECT verilog_code FROM projects WHERE id = ?').get(projectId)
  } catch (e) {
    return next(e)
  }
  if (!project || !project.verilog_code) {
    return res.status(400).json({ error: 'No saved Verilog code for this project' })
  }

  const moduleMatch = project.verilog_code.match(/module\s+(\w+)/)
  if (!moduleMatch) {
    return res.status(400).json({ error: 'Could not find a module name in the saved Verilog' })
  }
  const topModule = moduleMatch[1]
  const ports = parsePorts(project.verilog_code, topModule)
  const inputs = ports.filter((p) => p.direction === 'input')
  const outputs = ports.filter((p) => p.direction === 'output')
  if (outputs.length === 0) {
    return res.status(400).json({ error: 'This design has no output ports to observe' })
  }

  const isClock = (n) => /clk|clock/i.test(n)
  const isResetHigh = (n) => /^(reset|rst)$/i.test(n)
  const isResetLow = (n) => /^(rst_n|resetn|reset_n|rstn|nrst)$/i.test(n)

  const toBits = (p, raw) => {
    let bits = String(raw ?? '0').replace(/[^01]/g, '')
    if (bits === '') bits = '0'
    return `${p.width}'b${bits.slice(-p.width).padStart(p.width, '0')}`
  }

  const regDecls = inputs
    .map((p) => `    reg ${p.width > 1 ? `[${p.width - 1}:0] ` : ''}${p.name};`)
    .join('\n')
  const wireDecls = outputs
    .map((p) => `    wire ${p.width > 1 ? `[${p.width - 1}:0] ` : ''}${p.name};`)
    .join('\n')
  const portConnections = ports.map((p) => `.${p.name}(${p.name})`).join(', ')

  const clockGen = inputs
    .filter((p) => isClock(p.name))
    .map((p) => `    initial ${p.name} = 0;\n    always #5 ${p.name} = ~${p.name};`)
    .join('\n')

  // Reset ports get a pulse at the start (released at t=12) unless the user chose "hold".
  const initLines = []
  const releaseLines = []
  inputs
    .filter((p) => !isClock(p.name))
    .forEach((p) => {
      const hold = input_values[p.name] === 'hold'
      if (isResetHigh(p.name)) {
        initLines.push(`        ${p.name} = ${p.width}'d1;`)
        releaseLines.push(`        ${p.name} = ${p.width}'d${hold ? 1 : 0};`)
      } else if (isResetLow(p.name)) {
        initLines.push(`        ${p.name} = ${p.width}'d0;`)
        releaseLines.push(`        ${p.name} = ${p.width}'d${hold ? 0 : 1};`)
      } else {
        initLines.push(`        ${p.name} = ${toBits(p, input_values[p.name])};`)
      }
    })

  const outputDisplays = outputs.map((p) => `${p.name}=%b`).join(' ')
  const outputArgs = outputs.map((p) => p.name).join(', ')

  const testbenchCode = `
module live_tb;
${regDecls}
${wireDecls}

    ${topModule} uut (${portConnections});

${clockGen}

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, live_tb);

${initLines.join('\n')}
        #12;
${releaseLines.join('\n')}
        #60;
        $display("${outputDisplays}", ${outputArgs});
        #10;
        $finish;
    end
endmodule
`.trim()

  let runDir
  try {
    runDir = path.join(
      'sim-runs',
      `live_${projectId}_${Date.now()}_${Math.floor(Math.random() * 1e6)}`
    )
    fs.mkdirSync(runDir)
    fs.writeFileSync(path.join(runDir, 'design.v'), project.verilog_code)
    fs.writeFileSync(path.join(runDir, 'testbench.v'), testbenchCode)
  } catch (e) {
    return next(e)
  }

  execFile(
    iverilogExe,
    ['-o', 'sim.out', 'design.v', 'testbench.v'],
    { cwd: runDir },
    (compileError, compileStdout, compileStderr) => {
      if (compileError) {
        const details = friendlyToolError(compileError, compileStderr, compileStdout, 'Icarus Verilog')
        return res.status(400).json({ error: 'Live test compilation failed', details, testbench: testbenchCode })
      }

      execFile(vvpExe, ['sim.out'], { cwd: runDir }, (runError, runStdout, runStderr) => {
        if (runError) {
          const details = friendlyToolError(runError, runStderr, runStdout, 'Icarus Verilog (vvp)')
          return res.status(400).json({ error: 'Live test run failed', details, testbench: testbenchCode })
        }

        // Pull "name=bits" pairs out of the $display line
        const parsedOutputs = {}
        runStdout.split(/\s+/).forEach((tok) => {
          const m = tok.match(/^(\w+)=([01xzXZ]+)$/)
          if (m) parsedOutputs[m[1]] = m[2].toLowerCase()
        })

        let waveform = null
        const vcdPath = path.join(runDir, 'wave.vcd')
        if (fs.existsSync(vcdPath)) {
          try {
            waveform = parseVCD(vcdPath)
          } catch (e) {
            waveform = null
          }
        }

        res.json({ success: true, outputs: parsedOutputs, waveform })

        // These runs are tiny and happen on every click, so clean them up
        fs.rm(runDir, { recursive: true, force: true }, () => {})
      })
    }
  )
})

// ---------- VERIFY AGAINST SPECIFICATION ----------

app.post('/api/projects/:id/verify', (req, res, next) => {
  let project
  try {
    project = db
      .prepare('SELECT verilog_code, testbench_code, spec_json FROM projects WHERE id = ?')
      .get(req.params.id)
  } catch (e) {
    return next(e)
  }
  if (!project) return res.status(404).json({ error: 'Project not found' })

  let spec = null
  try {
    spec = project.spec_json ? JSON.parse(project.spec_json) : null
  } catch (e) {
    spec = null
  }
  if (!spec || !spec.template || !spec.params || !spec.top_module) {
    return res.status(400).json({
      error:
        'No automatic checks are available for this project. They exist for projects created in Design Studio from Day 67 on.',
    })
  }

  // Verify what is on screen if the browser sent it, otherwise the saved code
  const verilog_code = (req.body && req.body.verilog_code) || project.verilog_code
  const testbench_code = (req.body && req.body.testbench_code) || project.testbench_code
  if (!verilog_code || !testbench_code) {
    return res.status(400).json({ error: 'Both Verilog and testbench code are needed to verify' })
  }

  let runDir
  try {
    runDir = path.join(
      'sim-runs',
      `verify_${req.params.id}_${Date.now()}_${Math.floor(Math.random() * 1e6)}`
    )
    fs.mkdirSync(runDir)
    fs.writeFileSync(path.join(runDir, 'design.v'), verilog_code)
    fs.writeFileSync(path.join(runDir, 'testbench.v'), testbench_code)
  } catch (e) {
    return next(e)
  }

  execFile(
    iverilogExe,
    ['-o', 'sim.out', 'design.v', 'testbench.v'],
    { cwd: runDir },
    (compileError, compileStdout, compileStderr) => {
      if (compileError) {
        const details = friendlyToolError(compileError, compileStderr, compileStdout, 'Icarus Verilog')
        return res.status(400).json({ error: 'Compilation failed, so the checks could not run', details })
      }

      execFile(vvpExe, ['sim.out'], { cwd: runDir }, (runError, runStdout, runStderr) => {
        if (runError) {
          const details = friendlyToolError(runError, runStderr, runStdout, 'Icarus Verilog (vvp)')
          return res.status(400).json({ error: 'Simulation failed, so the checks could not run', details })
        }

        const lines = runStdout
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l !== '')

        let waveform = null
        const vcdPath = path.join(runDir, 'wave.vcd')
        if (fs.existsSync(vcdPath)) {
          try {
            waveform = parseVCD(vcdPath)
          } catch (e) {
            waveform = null
          }
        }

        let problems
        try {
          problems = [
            ...commonChecks(verilog_code, spec),
            ...runChecks(spec.template, spec.params, lines, waveform),
          ]
        } catch (e) {
          problems = [`the checks themselves failed to run: ${e.message}`]
        }

        res.json({
          success: true,
          template: spec.template,
          params: spec.params,
          passed: problems.length === 0,
          problems,
        })

        fs.rm(runDir, { recursive: true, force: true }, () => {})
      })
    }
  )
})

// ---------- TEST VECTORS ----------

app.post('/api/projects/:id/vector-test', (req, res, next) => {
  let project
  try {
    project = db.prepare('SELECT verilog_code FROM projects WHERE id = ?').get(req.params.id)
  } catch (e) {
    return next(e)
  }
  if (!project || !project.verilog_code) {
    return res.status(400).json({ error: 'No saved Verilog code for this project yet' })
  }

  const moduleMatch = project.verilog_code.match(/module\s+(\w+)/)
  if (!moduleMatch) {
    return res.status(400).json({ error: 'Could not find a module name in the saved Verilog' })
  }
  const topModule = moduleMatch[1]
  const ports = parsePorts(project.verilog_code, topModule)
  if (ports.length === 0) {
    return res.status(400).json({ error: 'No ports found, check the Verilog port list' })
  }

  const vectors = req.body && Array.isArray(req.body.vectors) ? req.body.vectors : []
  if (vectors.length === 0 || vectors.length > 200) {
    return res.status(400).json({ error: 'Add between 1 and 200 rows' })
  }
  const settleRaw = req.body ? req.body.settle_cycles : undefined
  const settle = Math.min(50, Math.max(1, parseInt(settleRaw, 10) || 3))

  const built = buildVectorTestbench(topModule, ports, vectors, settle)
  if (built.errors.length > 0) {
    return res.status(400).json({ error: 'Some values are not valid', problems: built.errors })
  }

  // Remember the table so it is still there next time
  try {
    db.prepare('UPDATE projects SET vectors_json = ? WHERE id = ?').run(
      JSON.stringify({ vectors, settle_cycles: settle }),
      req.params.id
    )
  } catch (e) {
    // non-fatal
  }

  let runDir
  try {
    runDir = path.join(
      'sim-runs',
      `vec_${req.params.id}_${Date.now()}_${Math.floor(Math.random() * 1e6)}`
    )
    fs.mkdirSync(runDir)
    fs.writeFileSync(path.join(runDir, 'design.v'), project.verilog_code)
    fs.writeFileSync(path.join(runDir, 'testbench.v'), built.testbench)
  } catch (e) {
    return next(e)
  }

  execFile(
    iverilogExe,
    ['-o', 'sim.out', 'design.v', 'testbench.v'],
    { cwd: runDir },
    (compileError, compileStdout, compileStderr) => {
      if (compileError) {
        const details = friendlyToolError(compileError, compileStderr, compileStdout, 'Icarus Verilog')
        return res.status(400).json({ error: 'Compilation failed', details, testbench: built.testbench })
      }

      execFile(vvpExe, ['sim.out'], { cwd: runDir }, (runError, runStdout, runStderr) => {
        if (runError) {
          const details = friendlyToolError(runError, runStderr, runStdout, 'Icarus Verilog (vvp)')
          return res.status(400).json({ error: 'Simulation failed', details, testbench: built.testbench })
        }

        const lines = runStdout
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l !== '')

        res.json({ success: true, ...evaluateVectors(built.expected, lines) })
        fs.rm(runDir, { recursive: true, force: true }, () => {})
      })
    }
  )
})

// ---------- SYSTEM CHECK ----------

app.get('/api/system-check', async (req, res, next) => {
  try {
    const checks = await runDoctor()
    res.json({ ok: checks.every((c) => c.ok), checks })
  } catch (e) {
    next(e)
  }
})

// ---------- RENAME / DUPLICATE ----------

app.patch('/api/projects/:id', (req, res, next) => {
  try {
    const name = req.body && typeof req.body.name === 'string' ? req.body.name.trim() : ''
    if (!name) return res.status(400).json({ error: 'A project name is required' })

    const result = db.prepare('UPDATE projects SET name = ? WHERE id = ?').run(name, req.params.id)
    if (result.changes === 0) return res.status(404).json({ error: 'Project not found' })

    res.json(db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id))
  } catch (e) {
    next(e)
  }
})

// Copies the design (code, testbench, spec, pin map, test vectors) but not generated results or files
app.post('/api/projects/:id/duplicate', (req, res, next) => {
  try {
    const src = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id)
    if (!src) return res.status(404).json({ error: 'Project not found' })

    const prefix = `${src.name}_COPY`
    const existing = db
      .prepare('SELECT COUNT(*) AS n FROM projects WHERE substr(name, 1, ?) = ?')
      .get(prefix.length, prefix).n
    const name = existing === 0 ? prefix : `${prefix}${existing + 1}`

    const result = db
      .prepare(
        'INSERT INTO projects (name, verilog_code, testbench_code, spec_json, pin_map_json, vectors_json) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(name, src.verilog_code, src.testbench_code, src.spec_json, src.pin_map_json, src.vectors_json)

    res.status(201).json(db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid))
  } catch (e) {
    next(e)
  }
})
// ---------- SYSTEM BUILDER ----------

app.post('/api/system/compose', (req, res) => {
  const body = req.body || {}

  // A block that points at one of your projects gets that project's Verilog (a snapshot taken now)
  const resolved = resolveBlocks(body.blocks, (id) =>
    db.prepare('SELECT name, verilog_code FROM projects WHERE id = ?').get(id)
  )
  if (resolved.error) return res.status(400).json({ error: resolved.error })

  const result = composeSystem({ ...body, blocks: resolved.blocks })
  if (result.error) return res.status(400).json({ error: result.error })
  res.json(result)
})
// ---------- SYSTEM PRESETS AND SYSTEM VERIFY ----------

app.get('/api/system/presets', (req, res) => {
  res.json(PRESETS)
})

app.post('/api/projects/:id/system-verify', async (req, res, next) => {
  try {
    const project = db
      .prepare('SELECT verilog_code, testbench_code, spec_json, vectors_json FROM projects WHERE id = ?')
      .get(req.params.id)
    if (!project) return res.status(404).json({ error: 'Project not found' })

    let spec = null
    try {
      spec = project.spec_json ? JSON.parse(project.spec_json) : null
    } catch (e) {
      spec = null
    }
    if (!spec || spec.kind !== 'system' || !spec.top_module) {
      return res.status(400).json({ error: 'This project was not made in the System Builder' })
    }

    // Check what is on screen if the browser sent it, otherwise the saved code
    const verilogCode = (req.body && req.body.verilog_code) || project.verilog_code
    const testbenchCode = (req.body && req.body.testbench_code) || project.testbench_code
    if (!verilogCode || !testbenchCode) {
      return res.status(400).json({ error: 'Both Verilog and testbench code are needed to verify' })
    }

    // 1. Structure and sanity, from the testbench on screen
    const smoke = await runSimulation({
      iverilogExe,
      vvpExe,
      verilog: verilogCode,
      testbench: testbenchCode,
      tag: `sysverify_${req.params.id}`,
    })
    if (!smoke.ok) {
      return res.status(400).json({
        error:
          smoke.stage === 'compile'
            ? 'Compilation failed, so the checks could not run'
            : 'Simulation failed, so the checks could not run',
        details: smoke.message,
      })
    }

    const checks = runSystemChecks({ verilogCode, spec, waveform: smoke.waveform })
    const problems = [...checks.problems]
    const warnings = [...checks.warnings]

    // 2. Real behavior, from the saved test vectors
    let saved = null
    try {
      saved = project.vectors_json ? JSON.parse(project.vectors_json) : null
    } catch (e) {
      saved = null
    }
    const rows = saved && Array.isArray(saved.vectors) ? saved.vectors : []
    const hasExpected = rows.some(
      (r) => r.expected && Object.values(r.expected).some((v) => String(v).trim() !== '')
    )

    let vectorSummary = null
    if (!hasExpected) {
      warnings.push(
        'No test vectors with expected values are saved. Add some in the Test Vectors tab to check real behavior.'
      )
    } else {
      const ports = parsePorts(verilogCode, spec.top_module)
      const built = buildVectorTestbench(spec.top_module, ports, rows, saved.settle_cycles || 3)
      if (built.errors.length > 0) {
        const text = built.errors
          .map((e) => `${e.vector !== null && e.vector !== undefined ? `row ${e.vector + 1}` : 'design'} ${e.field || ''}: ${e.message}`)
          .join('; ')
        problems.push(`The saved test vectors are not valid: ${text}`)
      } else {
        const run = await runSimulation({
          iverilogExe,
          vvpExe,
          verilog: verilogCode,
          testbench: built.testbench,
          tag: `sysvec_${req.params.id}`,
        })
        if (!run.ok) {
          problems.push(`The saved test vectors could not run: ${run.message}`)
        } else {
          const evaluation = evaluateVectors(built.expected, run.lines)
          vectorSummary = { checked: evaluation.checkedCount, passed: evaluation.passedCount }
          evaluation.results.forEach((r) => {
            if (!r.checked || r.passed) return
            if (!r.ran) {
              problems.push(`Test vector row ${r.index + 1} did not run`)
            } else {
              r.mismatches.forEach((name) =>
                problems.push(
                  `Test vector row ${r.index + 1}: ${name} expected ${r.expected[name]} but was ${r.outputs[name]}`
                )
              )
            }
          })
        }
      }
    }

    res.json({ success: true, passed: problems.length === 0, problems, warnings, vectors: vectorSummary })
  } catch (e) {
    next(e)
  }
})
// ---------- VERSION ----------

const APP_VERSION = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version

app.get('/api/version', (req, res) => {
  res.json({ version: APP_VERSION })
})
// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err)
  res.status(500).json({ error: 'An unexpected server error occurred', details: err.message })
})
app.listen(PORT, HOST, () => {
  console.log(`ChipTwin backend running on http://localhost:${PORT}`)
})