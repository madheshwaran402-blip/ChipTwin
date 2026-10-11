# ChipTwin

![Template self-test](https://github.com/<your-username>/ChipTwin/actions/workflows/selftest.yml/badge.svg)

A browser-based environment that takes a chip design from an idea to simulation, synthesis, timing, physical layout and signoff, and lets you try it out against virtual components. Everything is produced by real open-source EDA tools, not mocked data.

## What it does

**Design**
- **Design Studio**: pick a template (counter, sensor threshold alarm, PWM generator, traffic light controller, shift register, button debouncer, 7-segment display driver), set its parameters, review the generated specification, then review and edit the generated Verilog and testbench before a project is created. Each step waits for your confirmation.

**Verify and implement**
- **Synthesis** with Yosys, producing a gate-level netlist and cell statistics
- **Simulation** with Icarus Verilog on both the RTL and the post-synthesis netlist, with a waveform viewer parsed from real VCD output
- **Timing analysis** with OpenSTA (WNS, TNS, critical path) from real Liberty and SPEF data
- **One-click full flow**: paste Verilog, run OpenLane (sky130) through WSL2 and Docker, and the layout, DRC, LVS, power and metrics are imported automatically
- **Interactive layout viewer**: pan, zoom, per-layer toggles, click-to-inspect any shape

**Try it against virtual hardware**
- **Pin Map**: connect a chip's real output pins to LEDs, LED banks, a UART receiver or a 7-segment display
- **System View**: play a simulation back across all connected peripherals together
- **Interactive**: drive input pins with switches and sliders and watch the outputs respond
- **Quick Test**: set input values and run the design once

**Output**
- Side-by-side project comparison (area, power, timing, cell count)
- PDF signoff report
- Export package (ZIP): RTL, testbench, netlist, layout, timing, signoff files, PDF report and the design specification

## Architecture

```mermaid
flowchart TD
    UI["React Dashboard<br/>(Vite + Tailwind)"]
    API["Node.js + Express Backend"]
    DB[("SQLite")]
    TPL["Design Studio<br/>templates"]

    UI <-->|REST API| API
    API <--> DB
    API --> TPL

    API -->|execFile| KLayout["KLayout<br/>(Python)"]
    API -->|execFile| Yosys["Yosys"]
    API -->|execFile| Icarus["Icarus Verilog"]
    API -->|docker run| STA["OpenSTA<br/>(Docker)"]
    API -->|wsl -e bash| OpenLane["OpenLane<br/>(WSL2 + Docker)"]

    OpenLane -->|generates| Results["GDS / Netlist / Liberty<br/>SPEF / DRC / LVS / Power"]
    Results -->|auto-imported| API
```

## Testing

`backend/selftest.js` generates every Design Studio template (with default and alternate parameters), simulates each one with Icarus Verilog, and checks real behavior: counter sequences, alarm thresholds, state durations, shift contents, debounce timing and 7-segment glyphs. It runs on every push through GitHub Actions.

```
cd backend
npm test
```

## Honest limitations

- **Design Studio uses parameterized templates, not free-form AI.** It cannot interpret an arbitrary description; adding a design type means adding one template function.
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
The database migrates itself on startup, so `chiptwin.db` never needs deleting after an update.

## Why it exists

Most VLSI students simulate at RTL level but never see a design go through a physical implementation and signoff flow, because commercial EDA tools are expensive and access-gated. ChipTwin makes that loop approachable using free, open-source tools (KLayout, Yosys, Icarus Verilog, OpenSTA, OpenLane, sky130).