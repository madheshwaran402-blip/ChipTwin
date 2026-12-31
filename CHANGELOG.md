# Changelog

## 2.3.0

- **Showcase / Demo page** (`/showcase`): 30-second pitch, 3 one-click demos, proven numbers, honest limits, GitHub link — the page a visitor, judge or investor sees first
- **counter_4bit evidence bundle**: `docs/evidence/counter_4bit/` with RUN-NOTES.md, the signoff PDF and the export ZIP from a full end-to-end run (RTL, synthesis, gate-level simulation, OpenLane, timing, signoff, layout)
- **3-minute demo script**: `docs/DEMO-SCRIPT.md`, rehearsed from the Showcase page
- `npm test` 75/75

## 2.2.0

- **SPI Master template** (Mode 0, 8 bits, MSB first) with a SPI decoder in the Virtual Lab (Pin Map: SPI Bus (decoded), System View shows each byte as hex and ASCII)
- **New example systems**: Slow counter with display (clock divider), Comparator: equal, greater and less, FIFO queue: write three, read three, Sensor alarm sends a byte over SPI — 7 presets in total, all run by the self-test suite
- **New templates since 2.1.0**: Clock Divider, Up/Down Counter, Comparator, FIFO Buffer, SPI Master — 14 templates in total
- README, user guide and changelog updated for all 14 templates; `npm test` 75/75

## 2.1.0

- **System Builder with custom blocks**: use any of your own projects as a block, with friendly pin renaming
- **Pin renaming**: rename any system pin, presets use friendly pin names
- Version display on the dashboard

## 2.0.0

- **System Builder**: combine template blocks into one system, wire outputs to inputs with width checking, see a block diagram, create a project from it
- **Verify system**: structure check, unknown-value check after reset, and a regression run of the saved test vectors
- Ready-made example systems (counter with display, sensor alarm over UART, button counter) that carry test vectors and are run by the self-test suite
- New Edge Detector block (nine templates in total)
- The dashboard shows the app version

## 1.0.0

- Design Studio, simulation, synthesis, timing, full OpenLane flow, interactive layout viewer
- Virtual Lab: LEDs, 7-segment display, UART decoder, interactive inputs, system playback
- Verify against specification, Test Vectors, self-test suite with mutation tests
- Project dashboard, System Check, PDF report, ZIP export
- Local-only backend, built-in SQLite, no C++ build tools needed