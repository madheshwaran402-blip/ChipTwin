# Changelog

## 2.5.5 — Presets library, day 5

- **5 new presets (32 in total)**: Watchdog, Frequency Divider, Pulse Generator, LED Chaser, Seven-Segment Multiplexing — each with blocks, connections, friendly pin names and test vectors that are known to pass
- **Watchdog**: counts up while not kicked; after 20 clocks without a kick, reset_out pulses for one clock and the count wraps to 0. Settle is 5, so the reset shows up on the fourth vector
- **Frequency Divider**: a real slower clock at input divided by 4 — a square wave, 50% duty cycle. No data inputs, the divider just runs
- **Pulse Generator**: a one-shot — a rising edge on trigger starts a pulse that lasts exactly 4 clocks, then goes low. Holding trigger high does not retrigger it
- **LED Chaser**: a chasing running light — one LED lit at a time, walking across the bank. No data inputs, the chaser just runs
- **Seven-Segment Multiplexing**: four digits sharing one set of segment drivers, cycling through them — digit 0 is 2, digit 1 is 5, digit 2 is 1, digit 3 is 0, packed lowest digit first
- **The preset test now covers 32 presets** in one grouped test, so `npm test` stays 165/165
- `npm test` 165/165

## 2.5.4 — Presets library, day 4

- **5 new presets (27 in total)**: Adder with Display, Subtractor with Display, Dual-Port RAM, ROM, Timer — each with blocks, connections, friendly pin names and test vectors that are known to pass
- **Adder with Display**: add two numbers, show the sum, with the carry flag — 9+9 overflows 4 bits, so the sum wraps to 2 and carry goes high
- **Subtractor with Display**: subtract two numbers, show the difference, with the borrow flag — 2-5 borrows, so the difference wraps to 13 (hex d) and borrow goes high. The display shows hex digits, so d has its own glyph
- **Dual-Port RAM**: write to one address and read from another in the same cycle — the two ports are independent. Settle is 1, because each vector is one operation
- **ROM**: read-only — address i holds i times 17. Purely combinational, no clock, no write
- **Timer**: counts up while enabled; every 10 clocks the timeout pulses for one clock and the count wraps to 0. Settle is 5, so the timeout shows up on every second vector
- **The preset test now covers 27 presets** in one grouped test, so `npm test` stays 165/165
- `npm test` 165/165

## 2.5.3 — Presets library, day 3

- **5 new presets (22 in total)**: Priority Encoder, CRC Checker, Demultiplexer, RAM, Digital Clock — each with blocks, connections, friendly pin names and test vectors that are known to pass
- **Priority Encoder**: highest set bit wins — the address of the highest 1 bit, with a valid flag; what interrupt controllers use
- **CRC Checker**: the check value for a byte — the receiver works out the same value, and if they differ, a bit flipped on the way (polynomial x^8 + x^2 + x + 1)
- **Demultiplexer**: send one input to one of four outputs, the others are 0 — the mux in reverse
- **RAM**: write two values, read them back — the memory you can write and read. Single-port: one address, write when write_en is 1, read when it is 0. Settle is 1, because each vector is one operation
- **Digital Clock**: a 24-hour clock that ticks once per vector — seconds 1, 2, 3, 4, 5. No data inputs, the clock just runs
- **The preset test now covers 22 presets** in one grouped test, so `npm test` stays 165/165
- `npm test` 165/165

## 2.5.2 — Presets library, day 2

- **5 new presets (17 in total)**: Multiplier with Display, Barrel Shifter, Encoder, Stack (LIFO), Parity Checker — each with blocks, connections, friendly pin names and test vectors that are known to pass
- **Multiplier with Display**: multiply two small numbers, show the product on the display — the multiplier as a pocket calculator (width 2, so the 4-bit product fits the display digit)
- **Barrel Shifter**: shift left or right by any amount in one step — direction 0 shifts left, 1 shifts right
- **Encoder**: one-hot in, binary address out, with a valid flag — valid is 1 only when exactly one bit is high
- **Stack (LIFO)**: push two values, pop them back — last pushed is first popped, with full, empty and level flags. Settle is 1, because each vector is one operation: holding push or pop high for more clocks would push or pop several times
- **Parity Checker**: odd is 1 when the data has an odd number of 1 bits, even is its opposite — the check bit that catches a flipped bit in transmission
- **The preset test now covers 17 presets** in one grouped test, so `npm test` stays 165/165
- `npm test` 165/165

## 2.5.1 — Presets library, day 1

- **5 new presets (12 in total)**: ALU Calculator with Display, Mux Display, Decoder Display, Register File Display, Division Calculator — each with blocks, connections, friendly pin names and test vectors that are known to pass
- **ALU Calculator with Display**: add, subtract, AND on the display, with carry and zero flags — the ALU as a pocket calculator
- **Mux Display**: select one of three inputs and show it — the mux as a channel selector; sel=3 is out of range and gives 0. (3 inputs, not 4: a 4-bit mux with 4 inputs is rejected by the mux guard in `generateDesign`, because the mux's own test values 5, 10, 15, 20 only fit up to 15 in 4 bits.)
- **Decoder Display**: the one-hot decoder output (1, 2, 4, 8) shown as a digit; enable low blanks it to 0
- **Register File Display**: write a value to a register, read it back on the display — the register file as a small memory you can see
- **Division Calculator**: quotient, remainder and a divide-by-zero flag — dividing by zero gives 0, 0 and the flag, never an unknown value
- **The preset test now covers 12 presets** in one grouped test, so `npm test` stays 165/165
- `npm test` 165/165

## 2.5.0 — Template library complete

- **3 new templates (44 in total)**: PWM with Dead-Time, Seven-Seg Multiplexing, LED Driver — each with generator, spec, testbench, behaviour check and mutation test
- **PWM with Dead-Time**: the plain PWM grown up for power — two complementary outputs, and when one turns off the other waits a set number of clocks before turning on, so a half-bridge never short-circuits
- **Seven-Seg Multiplexing**: the Seven-Seg grown up for many digits — N digits sharing one set of segment drivers, cycling through them fast enough that the eye sees them all lit
- **LED Driver**: a chasing running light — one LED lit at a time, walking across the bank and back again
- **The template library is complete**: Days 91–100 took ChipTwin from 14 templates to 44 — arithmetic (Adder, Subtractor, ALU, Multiplier, Divider, Barrel Shifter), memory (Register File, RAM, ROM, Stack, Dual-Port RAM), serial (UART RX, SPI Slave, I2C Master, I2C Slave), timing (Timer, Watchdog, Frequency Divider, Pulse Generator, Digital Clock), routing (Mux, Demux, Decoder, Encoder, Priority Encoder), checking (Parity, CRC), and display/drive (PWM with Dead-Time, Seven-Seg Multiplexing, LED Driver)
- **Guided wizard**: the 3 new templates are findable by plain words ("dead-time", "multiplexing", "led")
- `npm test` 165/165 (156 + 9: one default + one variant + one mutation per new template)

## 2.4.9

- **3 new templates (41 in total)**: Frequency Divider, Pulse Generator, Digital Clock — each with generator, spec, testbench, behaviour check and mutation test
- **Frequency Divider**: the Clock Divider's square-wave cousin — a real slower clock at input divided by N, 50% duty cycle for even N, with the count exposed
- **Pulse Generator**: a one-shot — a rising edge on trigger starts a pulse that lasts exactly N clocks, then goes low; holding trigger high does not retrigger it
- **Digital Clock**: a 24-hour clock — every N clocks is one second, seconds roll into minutes, minutes into hours, hours wrap at 23
- **Honest limit**: the digital clock's hour rollover (23 → 0) needs 24 hours of clocks, so the self-test does not exercise it — it follows the same code path as the minute rollover, which is tested twice
- **Guided wizard**: the 3 new templates are findable by plain words ("frequency", "pulse", "digital clock")
- `npm test` 156/156 (147 + 9: one default + one variant + one mutation per new template)

## 2.4.8

- **3 new templates (38 in total)**: Stack, Dual-Port RAM, CRC Generator — each with generator, spec, testbench, behaviour check and mutation test
- **Stack (LIFO)**: the FIFO's opposite — push writes on top, pop reads the top back, last pushed is first popped, with full and empty flags and a level count
- **Dual-Port RAM**: the single-port RAM's bigger brother — separate read and write ports, so a write to one address and a read from another happen in the same cycle
- **CRC Generator**: a check value for the data — the receiver works out the same value, and if they differ, a bit flipped on the way (polynomial x^W + x^2 + x + 1)
- **Guided wizard**: the 3 new templates are findable by plain words ("stack", "dual", "crc")
- `npm test` 147/147 (138 + 9: one default + one variant + one mutation per new template)

## 2.4.7

- **3 new templates (35 in total)**: Encoder, Priority Encoder, Parity Generator — each with generator, spec, testbench, behaviour check and mutation test
- **Encoder**: the opposite of the Decoder — one-hot in, binary address out, valid is 1 only when exactly one bit is high
- **Priority Encoder**: the encoder that takes the highest set bit when several are high at once — what interrupt controllers and keyboards use
- **Parity Generator**: odd is 1 when the data has an odd number of 1 bits, even is its opposite — the check bit that catches a flipped bit in transmission
- **All three are combinational** (no clock, no reset) — the encoding blocks, ready for address decoding, interrupt handling and error detection
- **Guided wizard**: the 3 new templates are findable by plain words ("encoder", "priority", "parity")
- `npm test` 138/138 (129 + 9: one default + one variant + one mutation per new template)

## 2.4.6

- **3 new templates (32 in total)**: Mux, Demux, Decoder — each with generator, spec, testbench, behaviour check and mutation test
- **Mux**: selects one of several inputs — sel picks the input, an out-of-range sel gives 0
- **Demux**: sends one input to one of several outputs — sel picks the output, all others are 0
- **Decoder**: turns an address into a one-hot output — only the bit matching addr is 1, and only while enable is high
- **All three are combinational** (no clock, no reset) — the first routing blocks, ready for register files, memory addressing and bus selection
- **New guard**: a mux is rejected if its test values (5, 10, 15...) would not fit in the chosen width (same kind of guard the timer and watchdog already had)
- **Guided wizard**: the 3 new templates are findable by plain words ("mux", "demux", "decoder")
- **Fixes found by the tests (Day 96)**: Icarus pads printed numbers with spaces to the signal width (8-bit prints `out=  5`), and the mux/decoder checks had no space allowed after `out=`; the demux check counted the digits inside the field names `o0`/`o1`/`o2`/`o3` — both fixed in the checks, the chips were correct
- `npm test` 129/129 (120 + 9: one default + one variant + one mutation per new template)

## 2.4.5

- **3 new templates (29 in total)**: I2C Slave, Timer, Watchdog — each with generator, spec, testbench, behaviour check and mutation test
- **I2C Slave**: answers at one 7-bit address — receives a byte on a write, sends a byte on a read, ACK after each byte; the I2C pair is now complete
- **Timer**: counts up while enabled, timeout pulses for one clock every period clocks, then wraps
- **Watchdog**: counts up; a kick resets the count — if it reaches the timeout without a kick, reset_out pulses for one clock
- **Fixes found by the tests (Day 95)**: the SPI Slave testbench sampled MISO one bit too early (the slave was correct), the I2C Slave check expected data that was never sent in transaction 2 (the slave was correct), and the Watchdog fired one clock late — a real bug, now fixed by comparing against timeout − 1, like the Timer
- **New guard**: timer period and watchdog timeout are rejected if they can never be reached at the chosen counter width (same guard the threshold alarm already had)
- **Guided wizard**: the 3 new templates are findable by plain words ("i2c slave", "timer", "watchdog")
- `npm test` 120/120 (111 + 9: one default + one variant + one mutation per new template)

## 2.4.4

- **3 new templates (26 in total)**: UART Receiver, SPI Slave, I2C Master — each with generator, spec, testbench, behaviour check and mutation test
- **UART Receiver**: the other half of UART TX — start bit, 8 data bits LSB first, stop bit, mid-bit sampling, data_valid and a framing_error flag for bad stop bits
- **SPI Slave**: receives a byte on MOSI and sends a reply byte on MISO at the same time (Mode 0), with selectable MSB-first / LSB-first bit order
- **I2C Master**: writes one byte to a 7-bit address — START, address + write bit, ACK, data byte, ACK, STOP — with done and ack_error flags
- **Guided wizard**: the 3 new templates are findable by plain words ("receive over uart", "spi slave", "i2c")
- `npm test` 111/111 (102 + 9: one default + one variant + one mutation per new template)

## 2.4.3

- **3 new templates (23 in total)**: Register File, RAM, ROM — each with generator, spec, testbench, behaviour check and mutation test
- **Register File**: write one address and read a different address at the same time — what a CPU needs
- **RAM**: single-port memory, one address at a time, write when write_en is 1, read when it is 0
- **ROM**: read-only memory, fixed contents (address i holds i times 17), no clock, no write
- **Guided wizard**: the 3 new templates are findable by plain words ("register file", "ram", "rom")
- `npm test` 102/102 (93 + 9: one default + one variant + one mutation per new template)

## 2.4.2

- **3 new templates (20 in total)**: Multiplier, Divider, Barrel Shifter — each with generator, spec, testbench, behaviour check and mutation test
- **Multiplier**: product is twice as wide as the inputs, so it never overflows
- **Divider**: quotient, remainder, and a divide-by-zero flag — dividing by zero gives 0, 0 and the flag, never an unknown value
- **Barrel Shifter**: shifts left or right by any amount in a single step, direction selected by one input
- **Guided wizard**: the 3 new templates are findable by plain words ("multiply two numbers", "divide", "shift")
- `npm test` 93/93 (84 + 9: one default + one variant + one mutation per new template)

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