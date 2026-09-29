# ChipTwin

An interactive digital twin platform for chip design — upload or generate a design, then run real synthesis, simulation, timing analysis, and full RTL-to-GDSII signoff, all from a web dashboard. Every result is produced by genuine open-source EDA tools, not mocked or simulated data.

## What it does

- **Layout visualization** — renders real GDSII layouts with an interactive canvas viewer: pan, zoom, per-layer toggling, and click-to-inspect any shape for its exact layer and coordinates (via KLayout)
- **Synthesis** — converts Verilog RTL to a real gate-level netlist and shows cell statistics (via Yosys)
- **Simulation** — runs functional simulation on both the original RTL and the post-synthesis gate-level netlist, with a live digital waveform viewer parsed from real VCD output (via Icarus Verilog)
- **Timing analysis** — computes real WNS/TNS and critical-path timing from actual Liberty and parasitic (SPEF) data (via OpenSTA, containerized)
- **Full signoff** — real DRC, LVS, power breakdown, and design metrics, either uploaded or generated automatically
- **One-click automation** — paste Verilog, click "Run Full OpenLane Flow," and the entire RTL-to-GDSII-to-signoff pipeline runs automatically, with results imported straight into the dashboard (via OpenLane, orchestrated through WSL2/Docker)
- **Virtual hardware lab** — connect any simulated signal to a virtual LED, multi-bit LED bank, oscilloscope, or UART receiver, and watch it respond to real simulation data in real time
- **Project comparison** — side-by-side comparison of area, power, timing, and cell count across two designs
- **PDF signoff reports** — a downloadable, presentable report per project

## Validated on

- A real OpenLane reference design (`spm`)
- A hand-written combinational design (8-bit ALU)
- A hand-written sequential design (4-bit counter)
- A hand-written FSM (traffic light controller)

Each was independently run through the real OpenLane RTL-to-GDSII flow, not just synthesized in isolation.

## Architecture

```mermaid
flowchart TD
    UI["React Dashboard<br/>(Vite + Tailwind)"]
    API["Node.js + Express Backend"]
    DB[("SQLite")]

    UI <-->|REST API| API
    API <--> DB

    API -->|execFile| KLayout["KLayout<br/>(Python)"]
    API -->|execFile| Yosys["Yosys"]
    API -->|execFile| Icarus["Icarus Verilog"]
    API -->|docker run| STA["OpenSTA<br/>(Docker)"]
    API -->|wsl -e bash| OpenLane["OpenLane<br/>(WSL2 + Docker)"]

    OpenLane -->|generates| Results["GDS / Netlist / Liberty<br/>SPEF / DRC / LVS / Power"]
    Results -->|auto-imported| API
```

## Requirements to run

- Node.js, Python (with a `klayout` venv)
- OSS CAD Suite (Yosys, Icarus Verilog)
- Docker Desktop with WSL2 integration enabled
- WSL2 Ubuntu with OpenLane cloned and set up (`make` completed)

See the commit history / build notes for the full environment setup — this took real, non-trivial debugging (PATH issues, DLL dependencies, WSL permissions) and is documented as it was solved.

## Running it

Double-click `start.bat`, or manually:
cd backend && node server.js
cd frontend && npm run dev


## Why "ChipTwin"

Most VLSI students design and simulate at the RTL level but never see their design go through a real physical implementation and signoff flow — commercial EDA tools are expensive and access-gated. ChipTwin makes the real RTL-to-GDSII-to-signoff loop accessible from a browser, using entirely free, open-source tooling (KLayout, Yosys, Icarus Verilog, OpenSTA, OpenLane, sky130 PDK).

ChipTwin does not claim to reconstruct a chip's exact functionality from GDSII geometry alone — a GDS file contains physical layout, not circuit or timing information. What it does provide is a genuine, verified digital twin: real layout, real netlist, real timing, and real signoff, integrated into one workflow.

