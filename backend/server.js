import express from 'express'
import cors from 'cors'
import Database from 'better-sqlite3'
import multer from 'multer'
import { execFile } from 'child_process'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { parseVCD } from './parse_vcd.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = 5000

app.use(cors())
app.use(express.json())

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`),
})

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB cap — generous for GDS/netlist files
})

app.use('/renders', express.static('renders'))

const db = new Database('chiptwin.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    render_filename TEXT,
    metadata_json TEXT,
    verilog_code TEXT,
    synth_stats TEXT,
    testbench_code TEXT,
    timing_report TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`)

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

// Wraps execFile errors so "tool not found" (ENOENT) becomes a clear message
// instead of a raw Node error, for any tool call in this file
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
    db.prepare('DELETE FROM project_files WHERE project_id = ?').run(req.params.id)
    db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id)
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

      execFile(pythonExe, ['render_gds.py', filePath, renderPath], (error, stdout, stderr) => {
        if (error) {
          const details = friendlyToolError(error, stderr, stdout, 'KLayout (Python)')
          // File uploaded fine, but not a valid/renderable GDS — tell the user plainly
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
          try {
            db.prepare(
              'UPDATE projects SET render_filename = ?, metadata_json = ? WHERE id = ?'
            ).run(renderFilename, JSON.stringify(metadata), projectId)
          } catch (e) {
            return res.status(500).json({ error: 'Failed to save render result', details: e.message })
          }
          res.json({ success: true, render_filename: renderFilename, metadata })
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
      `synth -top ${top_module}`,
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
      // non-fatal, continue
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

// Global error handler — catches anything not already handled above,
// so the client always gets JSON, never a raw HTML stack trace
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err)
  res.status(500).json({ error: 'An unexpected server error occurred', details: err.message })
})

app.listen(PORT, () => {
  console.log(`ChipTwin backend running on http://localhost:${PORT}`)
})