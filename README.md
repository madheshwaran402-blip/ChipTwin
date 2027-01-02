# ChipTwin

[![Template self-test](https://github.com/madheshwaran402-blip/ChipTwin/actions/workflows/selftest.yml/badge.svg)](https://github.com/madheshwaran402-blip/ChipTwin/actions/workflows/selftest.yml)

A browser-based environment that takes a chip design from an idea to simulation, synthesis, timing, physical layout and signoff, and lets you try it out against virtual components. Everything is produced by real open-source EDA tools, not mocked data.

**Current state: Day 105 — backend 2.5.5, `npm test` 165/165 passed, 28/28 manual tests passing, 32 presets.**

## Showcase

Open **Showcase / Demo** in the sidebar (`/showcase`) for the 30-second pitch, 3 one-click demos, the proven numbers, and the honest limits. It is the page a visitor, judge, or investor should see first.

## Evidence

The counter_4bit evidence bundle is in `docs/evidence/counter_4bit/` — RUN-NOTES.md with tool versions, date, and every failure, plus the signoff PDF and the export ZIP from a full end-to-end run (RTL, synthesis, gate-level simulation, OpenLane, timing, signoff, layout). The 3-minute demo script is in `docs/DEMO-SCRIPT.md`.

**Synthesis note (Day 86):** Yosys synthesis in ChipTwin runs with `-noabc`. ABC in Yosys 0.69+24 (OSS CAD Suite) crashes with return code -2 when given a real script, even though `yosys-abc.exe` exists and runs with `-c "quit"`. The `-noabc` netlist is valid, just less optimised, and that is recorded in the counter_4bit RUN-NOTES.md.

## GPIO Board (Virtual System Designer MVP, Day 87)

Open any project → **Virtual Lab → GPIO Board**. Map one switch to a 1-bit GPIO input and one LED to a 1-bit GPIO output, flip the switch, and watch the LED follow the real simulation, with an event log and a waveform below it. The mapping is saved with the project and restored when you come back. Wrong width, wrong direction, clock/reset, and unmapped ports are rejected with a clear error — never silently guessed.

Demo chip: Button Debouncer (`button_debouncer`, stable = 4) — switch ON → LED ON after 4 stable clocks. UART, SPI, I2C and 3D are planned, not built.

## 40°C temperature-chip demo (Day 88)

Threshold Alarm (`threshold_alarm`, 8-bit, threshold 40) on the GPIO Board — simulated temperature slider (0–100 °C), alarm LED, event log, waveform. The alarm is sensor **> 40**, strictly greater: 35 °C OFF, **40 °C OFF**, 41–42 °C ON, back to 36 °C OFF. The sensor value is a configured simulated input, not a real sensor. Demo script: `docs/DEMO-SCRIPT-40C.md`.

## 28 test cases (Day 89)

`docs/TEST-LOG-DAY89.md` — 28 tests, all passing, logs in `docs/test-logs/`: core flow (12), Virtual System MVP (8), temperature demo (5), robustness (3). Two corrections recorded in the log: 40°C is OFF (alarm is sensor > 40), and synthesis runs with `-noabc`.

## Guided idea-to-chip wizard (Day 90)

Type an idea in plain words at `/guided`. ChipTwin maps it to the templates and presets it already has and guides you through 5 stages — Idea, Blocks & parameters, Specification, RTL & smoke test, Done — checking each stage before the next unlocks. A wrong parameter or a wrong-width connection is rejected at its own stage, not at the end. If no block matches the idea, the wizard says so at Stage 1. It cannot invent a new chip type from words alone.

## What it does

**Design**

- **Design Studio**: pick a template, set its parameters, review the generated specification, then review and edit the generated Verilog and testbench before a project is created. Each step waits for your confirmation.
- **44 templates** (Day 100 — the template library is complete):
  1. Counter — `counter_nbit`
  2. Sensor Threshold Alarm — `threshold_alarm`
  3. PWM Generator — `pwm_generator`
  4. Traffic Light Controller — `traffic_light_ctrl`
  5. Shift Register — `shift_register`
  6. Button Debouncer — `button_debouncer`
  7. 7-Segment Display Driver — `seven_seg_driver`
  8. UART Transmitter — `uart_tx`
  9. Edge Detector — `edge_detector`
  10. Clock Divider — `clock_divider`
  11. Up/Down Counter — `updown_counter`
  12. Comparator — `comparator`
  13. FIFO Buffer — `fifo_buffer`
  14. SPI Master — `spi_master`
  15. Adder — `adder_nbit`
  16. Subtractor — `subtractor_nbit`
  17. ALU 8-bit — `alu_nbit` (add, subtract, AND, OR, XOR, NOT, shift left, shift right, with carry and zero flags)
  18. Multiplier — `multiplier_nbit`
  19. Divider — `divider_nbit` (quotient, remainder, divide-by-zero flag)
  20. Barrel Shifter — `barrel_shifter`
  21. Register File — `register_file`
  22. RAM — `ram_nbit`
  23. ROM — `rom_nbit` (address i holds i × 17)
  24. UART Receiver — `uart_rx`
  25. SPI Slave — `spi_slave` (MSB-first / LSB-first)
  26. I2C Master — `i2c_master`
  27. I2C Slave — `i2c_slave` (address 80)
  28. Timer — `timer_nbit`
  29. Watchdog — `watchdog`
  30. Mux — `mux_nbit`
  31. Demux — `demux_nbit`
  32. Decoder — `decoder_nbit`
  33. Encoder — `encoder_nbit` (one-hot in, binary address out, valid only when exactly one bit is high)
  34. Priority Encoder — `priority_encoder` (highest set bit wins)
  35. Parity Generator — `parity_nbit` (odd / even check bit)
  36. Stack (LIFO) — `stack_nbit` (push / pop, full and empty flags, level count)
  37. Dual-Port RAM — `dual_port_ram` (separate read and write ports)
  38. CRC Generator — `crc_nbit` (check value for the data)
  39. Frequency Divider — `freq_divider` (slower square-wave clock, 50% duty cycle)
  40. Pulse Generator — `pulse_generator` (one-shot pulse of a set length)
  41. Digital Clock — `digital_clock` (24-hour clock: hours, minutes, seconds)
  42. PWM with Dead-Time — `pwm_deadtime` (complementary outputs, never on at the same time)
  43. Seven-Seg Multiplexing — `seven_seg_mux` (N digits on one set of segments)
  44. LED Driver — `led_driver` (chasing running light)
- **System Builder**: combine template blocks or your own projects into one system, wire outputs to inputs, rename pins, see a block diagram, and create a project from it. Custom blocks use a snapshot of a project's Verilog. Systems can also be used as blocks.
- **System presets**: counter with display, alarm with UART, button counter with display, slow counter with display, comparator, FIFO queue, alarm with SPI, ALU calculator with display, mux display (3 inputs), decoder display, register file display, division calculator, multiplier with display, barrel shifter, encoder, stack (LIFO), parity checker, priority encoder, CRC checker, demultiplexer, RAM, digital clock, adder with display, subtractor with display, dual-port RAM, ROM, timer, watchdog, frequency divider, pulse generator, LED chaser, and seven-segment multiplexing — 32 in total, each with known-good test vectors.

**Verify and implement**

- **Verify against specification** for template projects, and **Verify system** for system projects, with a Test Vectors table for any project.
- **Synthesis** with Yosys, producing a gate-level netlist and cell statistics.
- **Simulation** with Icarus Verilog on both the RTL and the post-synthesis netlist, with a waveform viewer parsed from real VCD output.
- **Timing analysis** with OpenSTA (WNS, TNS, critical path) from real Liberty and SPEF data.
- **One-click full flow**: paste Verilog, run OpenLane (sky130) through WSL2 and Docker, and the layout, DRC, LVS, power and metrics are imported automatically.
- **Interactive layout viewer**: pan, zoom, per-layer toggles, click-to-inspect any shape.
- **System Check** (`npm run doctor` or the System Check page): checks every external tool and prints a fix for each failure.

**Try it against virtual hardware**

- **GPIO Board (Virtual System Designer MVP)**: one switch → one GPIO input, one GPIO output → one LED, plus a simulated temperature sensor → an 8-bit input, event log, waveform, save / reload. See above.
- **Pin Map**: connect a chip's real output pins to LEDs, LED banks, a UART receiver, a SPI Bus decoder or a 7-segment display.
- **System View**: play a simulation back across all connected peripherals together.
- **Interactive**: drive input pins with switches and sliders and watch the outputs respond.
- **Quick Test**: set input values and run the design once.
- **Virtual Lab peripherals**: LED, LED bank, 7-segment display, UART receiver, UART serial-line decoder, SPI Bus decoder, oscilloscope, system playback, interactive inputs.

**Output**

- Side-by-side project comparison (area, power, timing, cell count)
- PDF signoff report
- Export package (ZIP): RTL, testbench, netlist, layout, timing, signoff files, PDF report and the design specification
- Project rename, duplicate and delete (delete also removes the project's files from disk)

## Example systems (System Builder presets)

- Counter + 7-segment display
- Sensor alarm sends a byte over UART
- Button counter with display
- Slow counter with display (clock divider)
- Comparator: equal, greater and less
- FIFO queue: write three, read three
- Sensor alarm sends a byte over SPI
- ALU calculator with 7-segment display
- Mux selects one of three inputs to display
- Decoder output shown on a 7-segment display
- Register file with a 7-segment display
- Division calculator
- Multiplier with 7-segment display
- Barrel shifter
- Encoder
- Stack (LIFO)
- Parity checker
- Priority encoder
- CRC checker
- Demultiplexer
- RAM
- Digital clock
- Adder with 7-segment display
- Subtractor with 7-segment display
- Dual-port RAM
- ROM
- Timer
- Watchdog
- Frequency divider
- Pulse generator
- LED chaser
- Seven-segment multiplexing

Each preset carries test vectors that are known to pass, and `npm test` runs every preset.

## Designs taken through signoff

These designs were taken through the real OpenLane flow with clean DRC and LVS:

| Design | Flow |
| --- | --- |
| spm (reference design) | OpenLane, DRC clean, LVS clean |
| counter_4bit | OpenLane, DRC clean, LVS clean |
| traffic_light_fsm | OpenLane, DRC clean, LVS clean |
| alu_8bit | OpenLane, DRC clean, LVS clean |
| button_counter system (counter + debouncer + edge detector + display) | OpenLane, 123 cells, 0.415 mW, DRC 0, LVS clean |

## Architecture

```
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

- Frontend: React (Vite, port 5173), Tailwind, `react-router-dom`
- Backend: Node.js, Express, ESM modules, port 5000, bound to `127.0.0.1` only
- Database: SQLite through Node's built-in `node:sqlite` (`DatabaseSync`), file `backend/chiptwin.db` (needs Node 22.13 or newer)
- Layout rendering: Python virtual environment `eda-env` with the `klayout` package
- Synthesis and simulation: Yosys, Icarus Verilog (`iverilog`, `vvp`) from the OSS CAD Suite
- Timing: OpenSTA in the Docker image `openroad/opensta`
- Physical flow: OpenLane v1.0.2 with the sky130A PDK, inside WSL2 Ubuntu, run through Docker

## Testing

`backend/selftest.js` generates every Design Studio template (with default and alternate parameters), simulates each one with Icarus Verilog, and checks real behavior: counter sequences, alarm thresholds, state durations, shift contents, debounce timing, 7-segment glyphs, UART bytes, SPI bytes, FIFO fill/drain, and system presets. It also includes mutation tests — a deliberately broken design must be caught. It runs on every push through GitHub Actions.

```
cd backend
npm test
```

**Day 105 result: 165/165 checks passed, plus 28/28 manual tests passing. The template library is complete — 44 templates — and the presets library is growing: 32 presets.**

```
cd backend
npm run doctor
```

Checks the environment and prints a fix for each missing tool.

## Honest limitations

- **Design Studio uses parameterized templates, not free-form AI.** It cannot interpret an arbitrary description; adding a design type means adding one template function.
- **The interactive lab is not a free-running live clock.** Each control change re-runs a short, fixed-length simulation and shows where the outputs settle.
- **Virtual components are behavioral.** There is no analog or electrical simulation of sensors, LEDs or loads.
- **This does not load a design onto an ESP32 or Raspberry Pi.** Only an FPGA can execute arbitrary RTL as hardware, and FPGA deployment is not implemented.
- **ChipTwin does not reconstruct a chip's behavior from a GDSII file alone.** A GDS holds layout geometry; function and timing need the netlist and timing data that come with the design.
- **Setup is Windows-centred**: Node.js, Python with KLayout, the OSS CAD Suite, and WSL2 + Docker Desktop for OpenSTA and OpenLane (see `docs/SETUP.md`).
- **Top module = the first `module <name>` found in the Verilog.** Generated comments never contain the word "module" followed by a name, for this reason.
- **Template checks read the testbench's printed lines** (`$display` formats) and, for serial signals, the parsed VCD waveform. Changing a testbench's print format can break its check.

## Running it

Double-click `start.bat`, or:

```
cd backend && node server.js
cd frontend && npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000 (check http://localhost:5000/api/version)

The database migrates itself on startup, so `chiptwin.db` never needs deleting after an update.

**First-time setup (Windows, PowerShell):**

```
git clone https://github.com/madheshwaran402-blip/ChipTwin.git
cd ChipTwin
.\setup.bat
.\start.bat
```

`setup.bat` creates `eda-env`, installs KLayout, creates the data folders, runs `npm install` in `backend` and `frontend`, then runs the doctor. A FAIL for a layer you have not installed yet is expected. See `docs/SETUP.md` for the layered setup guide and `docs/USER_GUIDE.md` for worked examples.

## Why it exists

Most VLSI students simulate at RTL level but never see a design go through a physical implementation and signoff flow, because commercial EDA tools are expensive and access-gated. ChipTwin makes that loop approachable using free, open-source tools (KLayout, Yosys, Icarus Verilog, OpenSTA, OpenLane, sky130).
