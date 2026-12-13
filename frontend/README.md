# ChipTwin

![Template self-test](https://github.com/madheshwaran402-blip/ChipTwin/actions/workflows/selftest.yml/badge.svg)

A browser-based environment that takes a chip from idea to simulation, verification, synthesis, timing, layout and signoff, and lets you build whole systems out of blocks and try them against virtual hardware. Everything is produced by real open-source EDA tools, not mocked data.

## What it does

**Design**
- **Design Studio**: pick one of nine templates (counter, sensor threshold alarm, PWM generator, traffic light controller, shift register, button debouncer, 7-segment display driver, UART transmitter, edge detector), set its parameters, review the generated specification, then review and edit the generated Verilog and testbench. Each step waits for your confirmation.
- **System Builder**: combine blocks into one system. Wire a block's output to another block's input (widths are checked for you), see the system drawn as a block diagram, and create a project from it. Ready-made examples include a button-controlled counter with a 7-segment display (button, debouncer, edge detector, counter, display driver) and a sensor alarm that sends a byte over UART.
- **Project dashboard**: every project as a card with its stage progress and key signoff numbers, plus rename, duplicate (design only, no results) and delete with confirmation.

**Verify and implement**
- **Synthesis** with Yosys, producing a gate-level netlist and cell statistics
- **Simulation** with Icarus Verilog on both the RTL and the post-synthesis netlist, with a waveform viewer (zoom, binary/hex/decimal buses, a cursor that reads every signal)
- **Timing analysis** with OpenSTA (WNS, TNS, critical path) from real Liberty and SPEF data
- **One-click full flow**: paste Verilog, run OpenLane (sky130) through WSL2 and Docker, and the layout, DRC, LVS, power and metrics are imported automatically
- **Interactive layout viewer**: pan, zoom, per-layer toggles, click-to-inspect any shape
- **Verify against specification**: for template designs, one click simulates the code on screen and reports PASS or FAIL
- **Verify system**: for systems, checks the structure, flags unknown (x or z) outputs after reset, and re-runs your saved test vectors
- **Test Vectors**: for any project, enter input rows and expected outputs (decimal, binary or hex), run them as one simulation and see PASS or FAIL per row; a button fills in every input combination for small designs, and another snapshots the current outputs as the expected values

**Try it against virtual hardware**
- **Pin Map**: connect a chip's real output pins to LEDs, LED banks, a UART receiver, a UART serial-line decoder or a 7-segment display
- **System View**: play a simulation back across all connected peripherals together
- **Interactive**: drive input pins with switches and sliders and watch the outputs respond
- **Quick Test**: set input values and run the design once

**Output**
- Side-by-side project comparison (area, power, timing, cell count)
- PDF signoff report
- Export package (ZIP): RTL, testbench, netlist, layout, timing, signoff files, PDF report and the design specification
- **System Check** (and `npm run doctor`): checks every tool ChipTwin depends on and tells you how to fix whatever is missing

## Screenshots

| Dashboard | System Builder |
|---|---|
| ![Dashboard](docs/images/dashboard.png) | ![System Builder](docs/images/system-builder.png) |
| Interactive layout viewer | Virtual Lab: UART decoder |
| ![Layout](docs/images/layout.png) | ![Virtual Lab](docs/images/virtual-lab.png) |

![Waveform viewer](docs/images/waveform.png)

## Architecture

```mermaid
flowchart TD
    UI["React Dashboard<br/>(Vite + Tailwind)"]
    API["Node.js + Express Backend<br/>(local only)"]
    DB[("SQLite<br/>(built into Node)")]
    TPL["Design Studio<br/>templates"]
    SYS["System Builder<br/>engine"]

    UI <-->|REST API| API
    API <--> DB
    API --> TPL
    API --> SYS
    SYS --> TPL

    API -->|execFile| KLayout["KLayout<br/>(Python)"]
    API -->|execFile| Yosys["Yosys"]
    API -->|execFile| Icarus["Icarus Verilog"]
    API -->|docker run| STA["OpenSTA<br/>(Docker)"]
    API -->|wsl -e bash| OpenLane["OpenLane<br/>(WSL2 + Docker)"]

    OpenLane -->|generates| Results["GDS / Netlist / Liberty<br/>SPEF / DRC / LVS / Power"]
    Results -->|auto-imported| API
```

## Quick start

```
git clone https://github.com/madheshwaran402-blip/ChipTwin.git
cd ChipTwin
.\setup.bat
.\start.bat
```
`setup.bat` prepares the Python environment, installs packages and runs a toolchain check. The dashboard works with just Node.js and Python; simulation, timing and the full layout flow each need more tools. Needs Node.js 22.13 or newer; no C++ build tools are required. See `docs/SETUP.md` for the layers and `docs/USER_GUIDE.md` for a worked example.

## Designs taken through signoff

Real OpenLane runs on sky130, all with clean DRC and LVS. Numbers come from each project's Signoff tab.

| Design | Cells | Power | DRC | LVS |
|---|---|---|---|---|
| FILL IN: first design | | | | |
| FILL IN: second design | | | | |
| FILL IN: third design | | | | |
| FILL IN: fourth design | | | | |
| Button counter system (4 blocks) | | | | |

## Testing

`backend/selftest.js` is the self-test suite, run with `npm test` and on every push through GitHub Actions. It generates every Design Studio template (with default and alternate parameters), simulates each one with Icarus Verilog and checks real behavior: counter sequences, alarm thresholds, state durations, shift contents, debounce timing, 7-segment glyphs, a decoded UART frame and edge pulses. It also runs mutation tests (each template's Verilog is deliberately broken and the checks must catch the bug), exercises the Test Vectors engine, builds every System Builder example and runs it against its own test vectors, and checks the local-only security rules.

```
cd backend
npm test
```

## Honest limitations

- **Design Studio uses parameterized templates, not free-form AI.** It cannot interpret an arbitrary description; adding a design type means adding one template function.
- **System Builder connects blocks from the template library.** Hand-written modules cannot be used as blocks yet. All blocks share one clock and reset, and connections must match in width.
- **The interactive lab is not a free-running live clock.** Each control change re-runs a short, fixed-length simulation and shows where the outputs settle.
- **Virtual components are behavioral.** There is no analog or electrical simulation of sensors, LEDs or loads.
- **This does not load a design onto an ESP32 or Raspberry Pi.** Only an FPGA can execute arbitrary RTL as hardware, and FPGA deployment is not implemented.
- **ChipTwin does not reconstruct a chip's behavior from a GDSII file alone.** A GDS holds layout geometry; function and timing need the netlist and timing data that come with the design.
- **Setup is Windows-centred**: Node.js, Python with KLayout, the OSS CAD Suite, and WSL2 + Docker Desktop for OpenSTA and OpenLane (see `docs/SETUP.md`).

## Running it

Double-click `start.bat`, or:
```
cd backend && node server.js
cd frontend && npm run dev
```
The database migrates itself on startup, so `chiptwin.db` never needs deleting after an update. The backend listens on this computer only. If something does not work, run `npm run doctor` in the backend folder or open System Check in the app.

## Why it exists

Most VLSI students simulate at RTL level but never see a design go through a physical implementation and signoff flow, because commercial EDA tools are expensive and access-gated. ChipTwin makes that loop approachable using free, open-source tools (KLayout, Yosys, Icarus Verilog, OpenSTA, OpenLane, sky130).

## License

ChipTwin's own code is released under the MIT License (see `LICENSE`).

## Notices

ChipTwin does not bundle chip-design tools. It runs KLayout, Yosys, Icarus Verilog, OpenSTA, OpenLane and the SkyWater sky130 PDK as separate programs, each under its own open-source license (see each project). The sample files in `openlane-samples/` are outputs of OpenLane's example design.