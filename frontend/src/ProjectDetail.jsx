import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import WaveformViewer from './WaveformViewer'
import InteractiveLayoutViewer from './InteractiveLayoutViewer'
import VirtualHardwareLab from './VirtualHardwareLab'
import PinMapper from './PinMapper'
import SystemView from './SystemView'
import InteractiveSystem from './InteractiveSystem'
import SpecCard from './SpecCard'
import VerifyPanel from './VerifyPanel'
import VectorTester from './VectorTester'
import { ProjectSystemDiagram } from './SystemDiagram'
import SystemVerifyPanel from './SystemVerifyPanel'
import GpioBoard from './GpioBoard'

const FILE_TYPES = [
  { value: 'gds', label: 'GDSII Layout' },
  { value: 'netlist', label: 'Netlist' },
  { value: 'liberty', label: 'Liberty (.lib)' },
  { value: 'spef', label: 'SPEF (Parasitics)' },
  { value: 'drc', label: 'DRC Report' },
  { value: 'lvs', label: 'LVS Report' },
  { value: 'power', label: 'Power Report' },
  { value: 'metrics', label: 'Metrics CSV' },
  { value: 'other', label: 'Other' },
]

const DEFAULT_VERILOG = `module and_gate (
    input  a,
    input  b,
    output y
);
    assign y = a & b;
endmodule`

const DEFAULT_TESTBENCH = `module testbench;
    reg a, b;
    wire y;

    and_gate uut (.a(a), .b(b), .y(y));

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        a = 0; b = 0; #10;
        $display("a=%b b=%b y=%b", a, b, y);
        a = 0; b = 1; #10;
        $display("a=%b b=%b y=%b", a, b, y);
        a = 1; b = 0; #10;
        $display("a=%b b=%b y=%b", a, b, y);
        a = 1; b = 1; #10;
        $display("a=%b b=%b y=%b", a, b, y);
        $finish;
    end
endmodule`
const TABS = ['Overview', 'Files', 'Synthesis', 'Simulation', 'Timing', 'Signoff', 'Run Flow']


function ProjectDetail() {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('Overview')

  const [project, setProject] = useState(null)
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedType, setSelectedType] = useState('gds')

  const [verilogCode, setVerilogCode] = useState(DEFAULT_VERILOG)
  const [topModule, setTopModule] = useState('and_gate')
  const [synthesizing, setSynthesizing] = useState(false)
  const [synthResult, setSynthResult] = useState(null)
  const [synthError, setSynthError] = useState(null)

  const [testbenchCode, setTestbenchCode] = useState(DEFAULT_TESTBENCH)
  const [simulating, setSimulating] = useState(false)
  const [simResult, setSimResult] = useState(null)
  const [simError, setSimError] = useState(null)

  const [simulatingNetlist, setSimulatingNetlist] = useState(false)
  const [netlistSimResult, setNetlistSimResult] = useState(null)
  const [netlistSimError, setNetlistSimError] = useState(null)

  const [timingTopModule, setTimingTopModule] = useState('spm')
  const [clockPort, setClockPort] = useState('clk')
  const [clockPeriod, setClockPeriod] = useState('10')
  const [runningTiming, setRunningTiming] = useState(false)
  const [timingResult, setTimingResult] = useState(null)
  const [timingError, setTimingError] = useState(null)

  const [runningSignoff, setRunningSignoff] = useState(false)
  const [signoffResult, setSignoffResult] = useState(null)
  const [signoffError, setSignoffError] = useState(null)

  const [flowTopModule, setFlowTopModule] = useState('and_gate')
  const [flowClockPort, setFlowClockPort] = useState('clk')
  const [flowClockPeriod, setFlowClockPeriod] = useState('10')
  const [flowStatus, setFlowStatus] = useState(null)
  const [flowPolling, setFlowPolling] = useState(false)

 const TABS = ['Overview', 'Files', 'Synthesis', 'Simulation', 'Test Vectors', 'Timing', 'Signoff', 'Run Flow', 'Virtual Lab']

    const [pinMap, setPinMap] = useState(null)
  const [mappedPorts, setMappedPorts] = useState([])
  const [labView, setLabView] = useState('system')

  useEffect(() => {
    loadProject()
    loadFiles()
  }, [id])

  function loadProject() {
    setLoading(true)
    fetch(`http://localhost:5000/api/projects/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setProject(data)
                if (data.verilog_code) {
          setVerilogCode(data.verilog_code)
          const m = data.verilog_code.match(/module\s+(\w+)/)
          if (m) {
            setTopModule(m[1])
            setFlowTopModule(m[1])
            setTimingTopModule(m[1])
          }
        }
        if (data.testbench_code) setTestbenchCode(data.testbench_code)
        if (data.signoff_json) setSignoffResult(JSON.parse(data.signoff_json))
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to fetch project:', err)
        setLoading(false)
      })
  }

  function loadFiles() {
    fetch(`http://localhost:5000/api/projects/${id}/files`)
      .then((res) => res.json())
      .then((data) => setFiles(data))
      .catch((err) => console.error('Failed to fetch files:', err))
  }

  function handleFileUpload(e) {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('file_type', selectedType)

    fetch(`http://localhost:5000/api/projects/${id}/files`, { method: 'POST', body: formData })
      .then((res) => res.json())
      .then((data) => {
        setUploading(false)
        if (data.error) {
          alert('Upload failed: ' + data.details)
        } else {
          loadProject()
          loadFiles()
        }
      })
      .catch((err) => {
        setUploading(false)
        console.error('Upload failed:', err)
      })
    e.target.value = ''
  }

  function handleRunFullFlow() {
    fetch(`http://localhost:5000/api/projects/${id}/run-flow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        verilog_code: verilogCode,
        top_module: flowTopModule,
        clock_port: flowClockPort,
        clock_period: flowClockPeriod,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setFlowStatus({ status: 'failed', log: data.error })
        } else {
          setFlowStatus({ status: 'running', log: '' })
          startPolling()
        }
      })
      .catch((err) => setFlowStatus({ status: 'failed', log: String(err) }))
  }

  function startPolling() {
    setFlowPolling(true)
    const interval = setInterval(() => {
      fetch(`http://localhost:5000/api/projects/${id}/flow-status`)
        .then((res) => res.json())
        .then((data) => {
          setFlowStatus(data)
          if (data.status === 'complete' || data.status === 'failed' || data.status === 'import_failed') {
            clearInterval(interval)
            setFlowPolling(false)
            if (data.status === 'complete') {
              loadProject()
              loadFiles()
            }
          }
        })
        .catch(() => {
          clearInterval(interval)
          setFlowPolling(false)
        })
    }, 5000)
  }

  function handleDeleteFile(fileId) {
    fetch(`http://localhost:5000/api/projects/${id}/files/${fileId}`, { method: 'DELETE' })
      .then(() => loadFiles())
      .catch((err) => console.error('Failed to delete file:', err))
  }

  function handleSynthesize() {
    setSynthesizing(true)
    setSynthError(null)
    setSynthResult(null)

    fetch(`http://localhost:5000/api/projects/${id}/synthesize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verilog_code: verilogCode, top_module: topModule }),
    })
      .then((res) => res.json())
      .then((data) => {
        setSynthesizing(false)
        if (data.error) setSynthError(data.details || data.error)
        else setSynthResult(data)
      })
      .catch((err) => {
        setSynthesizing(false)
        setSynthError(String(err))
      })
  }

  function handleSimulate() {
    setSimulating(true)
    setSimError(null)
    setSimResult(null)

    fetch(`http://localhost:5000/api/projects/${id}/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verilog_code: verilogCode, testbench_code: testbenchCode }),
    })
      .then((res) => res.json())
      .then((data) => {
        setSimulating(false)
        if (data.error) setSimError(data.details || data.error)
        else setSimResult(data)
      })
      .catch((err) => {
        setSimulating(false)
        setSimError(String(err))
      })
  }

  function handleSimulateNetlist() {
    setSimulatingNetlist(true)
    setNetlistSimError(null)
    setNetlistSimResult(null)

    fetch(`http://localhost:5000/api/projects/${id}/simulate-netlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testbench_code: testbenchCode, top_module: topModule }),
    })
      .then((res) => res.json())
      .then((data) => {
        setSimulatingNetlist(false)
        if (data.error) setNetlistSimError(data.details || data.error)
        else setNetlistSimResult(data)
      })
      .catch((err) => {
        setSimulatingNetlist(false)
        setNetlistSimError(String(err))
      })
  }

  function handleRunTiming() {
    setRunningTiming(true)
    setTimingError(null)
    setTimingResult(null)

    fetch(`http://localhost:5000/api/projects/${id}/timing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        top_module: timingTopModule,
        clock_port: clockPort,
        clock_period: clockPeriod,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setRunningTiming(false)
        if (data.error) setTimingError(data.details || data.error)
        else setTimingResult(data)
      })
      .catch((err) => {
        setRunningTiming(false)
        setTimingError(String(err))
      })
  }

  function handleRunSignoff() {
    setRunningSignoff(true)
    setSignoffError(null)

    fetch(`http://localhost:5000/api/projects/${id}/signoff`, { method: 'POST' })
      .then((res) => res.json())
      .then((data) => {
        setRunningSignoff(false)
        if (data.error) {
          setSignoffError(data.error)
        } else {
          setSignoffResult(data)
          loadProject() // refresh so the status badge picks up signoff_json
        }
      })
      .catch((err) => {
        setRunningSignoff(false)
        setSignoffError(String(err))
      })
  }

  if (loading) return <div className="flex-1 p-8 text-gray-500">Loading project...</div>
  if (!project || project.error) return <div className="flex-1 p-8 text-red-500">Project not found.</div>

  const meta = project.metadata_json ? JSON.parse(project.metadata_json) : null

  const hasGds = !!project.render_filename
  const hasSynth = !!project.synth_stats
  const hasSim = !!project.testbench_code
  const hasTiming = !!project.timing_report
  const hasSignoff = !!project.signoff_json

  const StatusBadge = ({ done, label }) => (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${done ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-400'}`}>
      <span>{done ? '✅' : '⬜'}</span>
      <span>{label}</span>
    </div>
  )

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <h2 className="text-2xl font-semibold text-gray-800">{project.name}</h2>
      <p className="text-gray-500 mt-2">Project ID: {project.id}</p>
      <p className="text-gray-500">Created: {project.created_at}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
        <StatusBadge done={hasGds} label="Layout Uploaded" />
        <StatusBadge done={hasSynth} label="Synthesized" />
        <StatusBadge done={hasSim} label="Simulated" />
        <StatusBadge done={hasTiming} label="Timing Analyzed" />
        <StatusBadge done={hasSignoff} label="Signoff Checked" />
                <div className="ml-auto flex gap-2">
          <a
            href={`http://localhost:5000/api/projects/${id}/report.pdf`}
            className="bg-gray-800 hover:bg-gray-900 text-white text-sm py-2 px-4 rounded"
          >
            Download PDF Report
          </a>
          <a
            href={`http://localhost:5000/api/projects/${id}/export.zip`}
            className="bg-indigo-700 hover:bg-indigo-800 text-white text-sm py-2 px-4 rounded"
          >
            Export Package (ZIP)
          </a>
        </div>
      </div>

      <div className="mt-6 flex gap-1 border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
              activeTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {activeTab === 'Overview' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
                        {project.spec_json && <SpecCard specJson={project.spec_json} />}
                                    {project.spec_json && <ProjectSystemDiagram specJson={project.spec_json} />}
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 min-h-[300px]">
              {project.geometry_filename ? (
                <InteractiveLayoutViewer
                  geometryUrl={`http://localhost:5000/geometry/${project.geometry_filename}`}
                />
              ) : project.render_filename ? (
                <div className="flex items-center justify-center h-full">
                  <img
                    src={`http://localhost:5000/renders/${project.render_filename}`}
                    alt="GDS Layout"
                    className="max-w-full max-h-[400px]"
                  />
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <span className="text-gray-400">No GDS layout uploaded yet — see Files tab</span>
                </div>
              )}
            </div>
            {meta && (
              <div className="mt-6">
                <h4 className="text-md font-semibold text-gray-700 mb-2">Layout Info</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div><span className="text-gray-500">Cell Name:</span> <span className="font-medium">{meta.cell_name}</span></div>
                  <div><span className="text-gray-500">Size:</span> <span className="font-medium">{meta.width_um} × {meta.height_um} µm</span></div>
                  <div><span className="text-gray-500">Layer Count:</span> <span className="font-medium">{meta.layer_count}</span></div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Files' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 text-sm"
              >
                {FILE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              <label className="inline-block bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded cursor-pointer text-sm">
                {uploading ? 'Uploading...' : 'Upload File'}
                <input type="file" onChange={handleFileUpload} className="hidden" disabled={uploading} />
              </label>
            </div>

            {files.length === 0 ? (
              <p className="text-gray-400 text-sm">No files uploaded yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {files.map((f) => (
                  <div key={f.id} className="flex justify-between items-center text-sm bg-gray-50 rounded px-3 py-2">
                    <div>
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded mr-2 uppercase">
                        {f.file_type}
                      </span>
                      {f.original_name}
                    </div>
                    <button onClick={() => handleDeleteFile(f.id)} className="text-gray-400 hover:text-red-500">✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Synthesis' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <label className="text-sm text-gray-500">Top Module Name</label>
            <input
              type="text"
              value={topModule}
              onChange={(e) => setTopModule(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-3 mt-1 font-mono text-sm"
            />
            <label className="text-sm text-gray-500">Verilog Code</label>
            <textarea
              value={verilogCode}
              onChange={(e) => setVerilogCode(e.target.value)}
              rows={12}
              className="w-full border border-gray-300 rounded px-3 py-2 mt-1 font-mono text-sm bg-gray-50"
            />
            <button
              onClick={handleSynthesize}
              disabled={synthesizing}
              className="mt-3 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
            >
              {synthesizing ? 'Synthesizing...' : 'Synthesize'}
            </button>

            {synthError && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 whitespace-pre-wrap font-mono">
                {synthError}
              </div>
            )}
            {synthResult && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">Synthesis Stats</h4>
                <pre className="bg-gray-900 text-green-400 text-xs rounded p-4 overflow-x-auto whitespace-pre-wrap">
                  {synthResult.stats}
                </pre>
                <h4 className="text-sm font-semibold text-gray-600 mt-4 mb-2">Gate-Level Netlist</h4>
                <pre className="bg-gray-900 text-blue-300 text-xs rounded p-4 overflow-x-auto max-h-96">
                  {synthResult.netlist_code}
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Simulation' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <VerifyPanel
              projectId={id}
              specJson={project.spec_json}
              verilogCode={verilogCode}
              testbenchCode={testbenchCode}
            />
                        <SystemVerifyPanel
              projectId={id}
              specJson={project.spec_json}
              verilogCode={verilogCode}
              testbenchCode={testbenchCode}
            />
            <label className="text-sm text-gray-500">Testbench Code</label>
            <textarea
              value={testbenchCode}
              onChange={(e) => setTestbenchCode(e.target.value)}
              rows={14}
              className="w-full border border-gray-300 rounded px-3 py-2 mt-1 font-mono text-sm bg-gray-50"
            />

            <div className="mt-3 flex gap-2">
              <button
                onClick={handleSimulate}
                disabled={simulating}
                className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
              >
                {simulating ? 'Simulating...' : 'Simulate RTL (Original Code)'}
              </button>
              <button
                onClick={handleSimulateNetlist}
                disabled={simulatingNetlist}
                className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
              >
                {simulatingNetlist ? 'Simulating Netlist...' : 'Simulate Gate-Level Netlist'}
              </button>
            </div>

            {simError && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 whitespace-pre-wrap font-mono">
                {simError}
              </div>
            )}
            {simResult && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">Simulation Output</h4>
                <pre className="bg-gray-900 text-yellow-300 text-xs rounded p-4 overflow-x-auto whitespace-pre-wrap">
                  {simResult.output}
                </pre>
                {simResult.waveform && (
                  <>
                    <h4 className="text-sm font-semibold text-gray-600 mt-4 mb-2">Waveform</h4>
                    <WaveformViewer signals={simResult.waveform} />
                  </>
                )}
              </div>
            )}

            {netlistSimError && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 whitespace-pre-wrap font-mono">
                {netlistSimError}
              </div>
            )}
            {netlistSimResult && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">
                  Gate-Level Simulation Output (netlist: {netlistSimResult.netlist_used})
                </h4>
                <pre className="bg-gray-900 text-indigo-300 text-xs rounded p-4 overflow-x-auto whitespace-pre-wrap">
                  {netlistSimResult.output}
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Timing' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-xs text-gray-400 mb-3">
              Requires a Liberty file and a Netlist file uploaded in the Files tab.
            </p>
            <div className="grid grid-cols-3 gap-3 mb-3">
              <div>
                <label className="text-sm text-gray-500">Top Module</label>
                <input
                  type="text"
                  value={timingTopModule}
                  onChange={(e) => setTimingTopModule(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 mt-1 font-mono text-sm"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">Clock Port</label>
                <input
                  type="text"
                  value={clockPort}
                  onChange={(e) => setClockPort(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 mt-1 font-mono text-sm"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">Clock Period (ns)</label>
                <input
                  type="text"
                  value={clockPeriod}
                  onChange={(e) => setClockPeriod(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 mt-1 font-mono text-sm"
                />
              </div>
            </div>

            <button
              onClick={handleRunTiming}
              disabled={runningTiming}
              className="bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
            >
              {runningTiming ? 'Running Timing Analysis...' : 'Run Timing Analysis'}
            </button>

            <button
                onClick={() => setLabView('interactive')}
                className={`px-3 py-2 text-sm font-medium border-b-2 ${
                  labView === 'interactive' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
                }`}
              >
                Interactive
              </button>

            {timingError && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 whitespace-pre-wrap font-mono">
                {timingError}
              </div>
            )}

            {timingResult && (
              <div className="mt-4">
                <div className="flex gap-4 mb-3">
                  <div className="bg-gray-50 rounded px-4 py-2">
                    <span className="text-xs text-gray-500 block">Worst Negative Slack (WNS)</span>
                    <span className={`text-lg font-semibold ${parseFloat(timingResult.wns) < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {timingResult.wns ?? 'N/A'} ns
                    </span>
                  </div>
                  <div className="bg-gray-50 rounded px-4 py-2">
                    <span className="text-xs text-gray-500 block">Total Negative Slack (TNS)</span>
                    <span className={`text-lg font-semibold ${parseFloat(timingResult.tns) < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {timingResult.tns ?? 'N/A'} ns
                    </span>
                  </div>
                </div>
                <h4 className="text-sm font-semibold text-gray-600 mb-2">Full Timing Report</h4>
                <pre className="bg-gray-900 text-orange-300 text-xs rounded p-4 overflow-x-auto max-h-96 whitespace-pre-wrap">
                  {timingResult.report}
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Signoff' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-xs text-gray-400 mb-3">
              Requires DRC/LVS/Power/Metrics files uploaded in the Files tab (any subset works).
            </p>
            <button
              onClick={handleRunSignoff}
              disabled={runningSignoff}
              className="bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
            >
              {runningSignoff ? 'Checking Signoff...' : 'Run Signoff Check'}
            </button>

            {signoffError && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3">
                {signoffError}
              </div>
            )}

            {signoffResult && (
              <div className="mt-6 grid grid-cols-2 gap-4">
                {signoffResult.drc && (
                  <div className={`rounded-lg p-4 ${signoffResult.drc.violation_count === 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                    <h4 className="text-sm font-semibold text-gray-700 mb-1">DRC</h4>
                    <p className={`text-2xl font-bold ${signoffResult.drc.violation_count === 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {signoffResult.drc.violation_count} violations
                    </p>
                  </div>
                )}

                {signoffResult.lvs && (
                  <div className={`rounded-lg p-4 ${signoffResult.lvs.clean ? 'bg-green-50' : 'bg-red-50'}`}>
                    <h4 className="text-sm font-semibold text-gray-700 mb-1">LVS</h4>
                    <p className={`text-2xl font-bold ${signoffResult.lvs.clean ? 'text-green-600' : 'text-red-600'}`}>
                      {signoffResult.lvs.clean ? 'Clean Match' : `${signoffResult.lvs.total_errors} errors`}
                    </p>
                  </div>
                )}

                {signoffResult.power && (
                  <div className="bg-gray-50 rounded-lg p-4 col-span-2">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Power Breakdown (Typical Corner)</h4>
                    <div className="grid grid-cols-4 gap-3 text-sm">
                      <div><span className="text-gray-500 block text-xs">Internal</span>{(signoffResult.power.internal_w * 1000).toFixed(3)} mW</div>
                      <div><span className="text-gray-500 block text-xs">Switching</span>{(signoffResult.power.switching_w * 1000).toFixed(3)} mW</div>
                      <div><span className="text-gray-500 block text-xs">Leakage</span>{(signoffResult.power.leakage_w * 1000).toFixed(6)} mW</div>
                      <div><span className="text-gray-500 block text-xs font-semibold">Total</span><span className="font-semibold">{(signoffResult.power.total_w * 1000).toFixed(3)} mW</span></div>
                    </div>
                  </div>
                )}

                {signoffResult.metrics && (
                  <div className="bg-gray-50 rounded-lg p-4 col-span-2">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Design Metrics</h4>
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div><span className="text-gray-500 block text-xs">Cell Count</span>{signoffResult.metrics.cell_count}</div>
                      <div><span className="text-gray-500 block text-xs">Die Area</span>{parseFloat(signoffResult.metrics.die_area_mm2).toFixed(5)} mm²</div>
                      <div><span className="text-gray-500 block text-xs">WNS / TNS</span>{signoffResult.metrics.wns_ns} / {signoffResult.metrics.tns_ns} ns</div>
                      <div><span className="text-gray-500 block text-xs">Critical Path</span>{signoffResult.metrics.critical_path_ns} ns</div>
                      <div><span className="text-gray-500 block text-xs">Wire Length</span>{signoffResult.metrics.wire_length} µm</div>
                      <div><span className="text-gray-500 block text-xs">Vias</span>{signoffResult.metrics.vias}</div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
                {activeTab === 'Run Flow' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-xs text-gray-400 mb-4">
              Runs your design through the complete real RTL-to-GDSII flow (synthesis, floorplan, placement,
              routing, DRC, LVS, signoff) via OpenLane, then automatically imports every result into this
              project. Takes 1-5 minutes depending on design complexity.
            </p>

            <div className="grid grid-cols-3 gap-3 mb-3">
              <div>
                <label className="text-sm text-gray-500">Top Module</label>
                <input
                  type="text"
                  value={flowTopModule}
                  onChange={(e) => setFlowTopModule(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 mt-1 font-mono text-sm"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">Clock Port (blank if none)</label>
                <input
                  type="text"
                  value={flowClockPort}
                  onChange={(e) => setFlowClockPort(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 mt-1 font-mono text-sm"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">Clock Period (ns)</label>
                <input
                  type="text"
                  value={flowClockPeriod}
                  onChange={(e) => setFlowClockPeriod(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 mt-1 font-mono text-sm"
                />
              </div>
            </div>

            <button
              onClick={handleRunFullFlow}
              disabled={flowPolling}
              className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded text-sm disabled:opacity-50"
            >
              {flowPolling ? 'Flow Running...' : 'Run Full OpenLane Flow'}
            </button>

            {flowStatus && (
              <div className="mt-4">
                <div className={`inline-block px-3 py-1 rounded text-sm font-medium mb-3 ${
                  flowStatus.status === 'complete' ? 'bg-green-100 text-green-700' :
                  flowStatus.status === 'failed' || flowStatus.status === 'import_failed' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {flowStatus.status}
                </div>
                {flowStatus.importedFiles && (
                  <p className="text-sm text-gray-600 mb-3">
                    Imported: {flowStatus.importedFiles.join(', ')} — check Overview/Signoff/Timing tabs.
                  </p>
                )}
                <pre className="bg-gray-900 text-red-300 text-xs rounded p-4 overflow-x-auto max-h-96 whitespace-pre-wrap">
                  {flowStatus.log}
                </pre>
              </div>
            )}
          </div>
        )}
                {activeTab === 'Test Vectors' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">Test Vectors</h3>
            <p className="text-xs text-gray-400 mb-4">
              Enter input rows and the outputs you expect. ChipTwin runs them all and marks each row PASS or FAIL.
            </p>
            <VectorTester projectId={id} />
          </div>
        )}
                {activeTab === 'Virtual Lab' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">Virtual Hardware Lab</h3>
            <p className="text-xs text-gray-400 mb-4">
              Define your chip's pins, connect them to virtual peripherals, and run the whole system together.
            </p>

            <div className="flex gap-1 mb-4 border-b border-gray-200">
              <button
                onClick={() => setLabView('pins')}
                className={`px-3 py-2 text-sm font-medium border-b-2 ${
                  labView === 'pins' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
                }`}
              >
                Pin Map
              </button>
              <button
                onClick={() => setLabView('system')}
                className={`px-3 py-2 text-sm font-medium border-b-2 ${
                  labView === 'system' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
                }`}
              >
                System View
              </button>
                            <button
                onClick={() => setLabView('interactive')}
                className={`px-3 py-2 text-sm font-medium border-b-2 ${
                  labView === 'interactive' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
                }`}
              >
                Interactive
              </button>
               <button
                onClick={() => setLabView('gpio')}
                className={`px-3 py-2 text-sm font-medium border-b-2 ${
                  labView === 'gpio' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
                }`}
              >
                GPIO Board
              </button>
              <button
                onClick={() => setLabView('single')}
                className={`px-3 py-2 text-sm font-medium border-b-2 ${
                  labView === 'single' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
                }`}
              >
                Single Signal
              </button>
            </div>

            {labView === 'pins' && (
              <PinMapper
                projectId={id}
                onSaved={(map, ports) => {
                  setPinMap(map)
                  setMappedPorts(ports)
                  setLabView('system')
                }}
              />
            )}

                        {labView === 'system' && (
              <SystemView projectId={id} waveform={simResult?.waveform} />
            )}

            {labView === 'interactive' && <InteractiveSystem projectId={id} />}
            {labView === 'gpio' && <GpioBoard projectId={id} />}
            {labView === 'single' && (
              <VirtualHardwareLab waveform={simResult?.waveform} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProjectDetail