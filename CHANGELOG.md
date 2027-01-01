# Changelog

## 2.4.1

- **3 new templates (17 in total)**: Adder, Subtractor, ALU 8-bit — each with generator, spec, testbench, behaviour check and mutation test
- **ALU**: 8 operations on a 3-bit code — add, subtract, AND, OR, XOR, NOT, shift left, shift right — with carry and zero flags
- **Guided wizard**: the 3 new templates are findable by plain words ("add two numbers", "subtract", "alu")
- `npm test` 84/84 (75 + 9: one default + one variant + one mutation per new template)

## 2.4.0

- **Guided idea-to-chip wizard** (`/guided`): type an idea in plain words, ChipTwin maps it to the templates and presets it already has, and guides you through 5 stages to a working project
- **Fail-fast, stage by stage**: Stage 1 rejects an idea with no matching block; Stage 2 rejects an out-of-range parameter and a wrong-width connection at the connection stage; Stage 3 checks the spec (inputs, outputs, behaviour, top module); Stage 4 creates the project and runs a smoke-test simulation — a later stage never runs until the earlier one passes
- **Honest limit**: the wizard maps words to existing blocks — it cannot invent a new chip type from words alone, and it says so at Stage 1
- **Fix (same version)**: the matcher counted stopwords ("and", "that") and prefixes ("reads" matched "read"), so wrong ideas matched — now exact keyword match only, with word variants listed explicitly
- `npm test` 75/75 (no backend change)

## 2.3.3

- **28 test cases, all passing**: `docs/TEST-LOG-DAY89.md` — core flow (12), Virtual System MVP (8), temperature demo (5), robustness (3), each with a log file or screenshot in `docs/test-logs/`
- **Two corrections recorded in the log**: temperature 40°C is OFF (alarm is sensor > 40, strictly greater), and synthesis runs with `-noabc` (ABC crashes with return code -2)
- **Robustness proven**: counter_4bit re-run from RUN-NOTES.md alone, database backup + restore with no history lost, deliberately broken RTL fails with a readable error naming the stage
- `npm test` 75/75

## 2.3.2

- **40°C temperature-chip demo**: Threshold Alarm (8-bit, threshold 40) on the GPIO Board — simulated temperature slider (0–100 °C), alarm LED, event log, waveform
- **GPIO Board: temperature input**: an 8-bit sensor input can now be mapped alongside (or instead of) the 1-bit switch; the switch is now optional, the LED + at least one input is required
- **Boundary tested honestly**: alarm is sensor > 40, strictly greater — 40 °C is OFF, 41–42 °C is ON, and the demo script says so
- **Demo script**: `docs/DEMO-SCRIPT-40C.md`, 3 minutes, rehearsed from the GPIO Board
- `npm test` 75/75 (no backend change)

## 2.3.1

- **GPIO Board (Virtual System Designer MVP)**: a new GPIO Board tab in Virtual Lab — map 1 switch to a 1-bit GPIO input and 1 LED to a 1-bit GPIO output, flip the switch, watch the LED follow the real simulation, with an event log and a waveform below it
- **Mapping checks**: wrong width, wrong direction, clock/reset, and unmapped ports are all rejected with a clear error — never silently guessed
- **Save / reload**: the GPIO mapping is saved with the project (in `pin_map_json` as `gpio_in` / `gpio_out`) and restored when you come back
- Demo chip: Button Debouncer (`button_debouncer`, stable = 4) — switch ON → LED ON after 4 stable clocks
- `npm test` 75/75 (no backend change)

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
- Ready-made example systems (counter with display, sensor alarm over UART, button counter with display) that carry test vectors and are run by the self-test suite
- New Edge Detector block (nine templates in total)
- The dashboard shows the app version

## 1.0.0

- Design Studio, simulation, synthesis, timing, full OpenLane flow, interactive layout viewer
- Virtual Lab: LEDs, 7-segment display, UART decoder, interactive inputs, system playback
- Verify against specification, Test Vectors, self-test suite with mutation tests
- Project dashboard, System Check, PDF report, ZIP export
- Local-only backend, built-in SQLite, no C++ build tools needed