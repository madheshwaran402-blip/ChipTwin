import { useNavigate } from 'react-router-dom'

function Showcase() {
  const navigate = useNavigate()

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <h2 className="text-3xl font-bold text-gray-800">ChipTwin</h2>
      <p className="text-lg text-gray-600 mt-2 max-w-3xl">
        One workspace for digital chip design. Write RTL, simulate it, synthesise it,
        run it through place-and-route to GDSII, check timing and signoff — then test
        that verified chip in a virtual system, with a switch, an LED and a display,
        driven by the real simulation. No hardware, no paid tools.
      </p>
      <p className="text-sm text-gray-500 mt-2">
        Every result traces back to the tool report that produced it.
      </p>

      <div className="flex flex-wrap gap-3 mt-6 mb-8">
        <button
          onClick={() => navigate('/system-builder')}
          className="bg-green-600 hover:bg-green-700 text-white py-3 px-5 rounded text-sm font-semibold"
        >
          Try a demo system — no Verilog needed
        </button>
        <button
          onClick={() => navigate('/design')}
          className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-5 rounded text-sm font-semibold"
        >
          Design Studio — start from a template
        </button>
        <a
          href="https://github.com/madheshwaran402-blip/ChipTwin"
          target="_blank"
          rel="noreferrer"
          className="bg-gray-800 hover:bg-gray-900 text-white py-3 px-5 rounded text-sm font-semibold"
        >
          GitHub
        </a>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-800">14</div>
          <div className="text-sm text-gray-500">Design Studio templates</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-800">7</div>
          <div className="text-sm text-gray-500">Ready-made example systems</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-800">75/75</div>
          <div className="text-sm text-gray-500">Self-test checks passed</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-800">0</div>
          <div className="text-sm text-gray-500">DRC errors, button_counter system</div>
        </div>
      </div>

      <h3 className="text-xl font-semibold text-gray-800 mb-3">Try it in 30 seconds</h3>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="font-semibold text-gray-800">1. Button counter with display</div>
          <p className="text-sm text-gray-500 mt-1 mb-4">
            A debouncer cleans a button press, an edge detector makes one pulse,
            a counter counts it, and a 7-segment display shows it. Load it in
            System Builder and press the button.
          </p>
          <button
            onClick={() => navigate('/system-builder')}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm"
          >
            Open in System Builder
          </button>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="font-semibold text-gray-800">2. Sensor alarm over SPI</div>
          <p className="text-sm text-gray-500 mt-1 mb-4">
            Set the sensor above 40 and the alarm starts an SPI transfer.
            Watch busy go high, cs_n go low, and the byte go out on MOSI,
            decoded in the Virtual Lab.
          </p>
          <button
            onClick={() => navigate('/system-builder')}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm"
          >
            Open in System Builder
          </button>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="font-semibold text-gray-800">3. SPI Master, alone</div>
          <p className="text-sm text-gray-500 mt-1 mb-4">
            Mode 0, 8 bits, MSB first. Create it in Design Studio, Simulate RTL,
            then Verify. The check reads 0xA5 then 0x3C from the waveform.
          </p>
          <button
            onClick={() => navigate('/design')}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm"
          >
            Open Design Studio
          </button>
        </div>
      </div>

      <h3 className="text-xl font-semibold text-gray-800 mb-3">Proven, not claimed</h3>
      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-8">
        <p className="text-sm text-gray-600">
          The button_counter system (counter + debouncer + edge detector + display)
          went through the real OpenLane flow: <b>123 cells, 0.415 mW, DRC 0, LVS clean</b>.
          The counter_4bit evidence bundle — RTL, simulation, synthesis, gate-level
          simulation, OpenLane, timing, signoff, layout and PDF report — is in
          <span className="font-mono text-sm"> docs/evidence/counter_4bit/ </span>
          with a RUN-NOTES.md that records the tool versions and every failure.
        </p>
        <p className="text-sm text-gray-600 mt-2">
          The full flow is: RTL → simulation → synthesis → timing → OpenLane (sky130)
          → signoff → virtual system. Free, open-source tools only: Yosys, Icarus
          Verilog, OpenSTA, KLayout, OpenLane.
        </p>
      </div>

      <h3 className="text-xl font-semibold text-gray-800 mb-3">Honest limits</h3>
      <div className="bg-white border border-gray-200 rounded-lg p-5">
        <ul className="text-sm text-gray-600 list-disc pl-5 space-y-1">
          <li>Design Studio uses parameterized templates, not free-form AI.</li>
          <li>The virtual lab is simulation-driven, not a live clock and not real hardware.</li>
          <li>This does not load a design onto an ESP32 or Raspberry Pi, and FPGA deployment is not implemented.</li>
          <li>The Virtual System Designer is GPIO-first — one switch, one LED, event log, save/reload. 3D is planned, not built.</li>
        </ul>
      </div>
    </div>
  )
}

export default Showcase