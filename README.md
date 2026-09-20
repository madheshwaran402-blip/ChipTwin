# ChipTwin

An interactive digital twin platform for chip design — upload GDSII layouts,
netlists, and Liberty timing files, then run real synthesis, simulation,
and static timing analysis, all from a web dashboard.

## What it does
- Renders real GDSII layouts (via KLayout) with extracted metadata
- Synthesizes Verilog RTL to gate-level netlists (via Yosys)
- Runs functional simulation on RTL and post-synthesis netlists (via Icarus Verilog)
- Displays real digital waveforms from simulation
- Runs static timing analysis with real Liberty/SPEF data (via OpenSTA, in Docker)
- Tested end-to-end on real OpenLane-generated silicon (the `spm` reference design)
  plus custom combinational, sequential, and FSM designs

## Requirements to run
- Node.js, Python (with a `klayout` venv), OSS CAD Suite (Yosys/Icarus), Docker Desktop with WSL2
- See `/docs/setup.md` for the full environment setup

## Running it
Double-click `start.bat`, or manually:
```
cd backend && node server.js
cd frontend && npm run dev
```