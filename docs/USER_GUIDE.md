# ChipTwin user guide: your first chip

This walks one design from idea to signoff. Allow about 15 minutes, plus a few minutes of waiting for the full flow. It assumes the layers you need are installed (run System Check if unsure).

## 1. Create the design (Design Studio)

Click **Design Studio**. Choose **Sensor Threshold Alarm**, keep 8 bits and a threshold of 40, and click Generate Specification. Read the inputs, outputs and behavior, then Confirm Specification. Review the generated Verilog and testbench (you can edit both), keep the suggested name and click **Confirm & Create Project**.

## 2. Simulate and verify

Open the **Simulation** tab and click **Simulate RTL**. The output shows sensor values with the alarm result, and the waveform viewer sits below. Click the waveform to place a cursor and read every signal at that time. Zoom with the + and - buttons.

Click **Verify**. It simulates the code on screen and checks the behavior against the specification: PASS.

Now break it on purpose. In the **Synthesis** tab change `sensor_value > THRESHOLD` to `sensor_value >= THRESHOLD`. Back in Simulation, click **Verify** again. It fails and says exactly what is wrong, for example that at sensor value 40 the alarm should be 0 but was 1. Change the code back.

## 3. Try it against virtual hardware (Virtual Lab)

- **Interactive**: drag the `sensor_value` slider. The `alarm` LED lights once the value passes 40. (Each change re-runs a short simulation, so this shows where the outputs settle, not a free-running clock.)
- **Pin Map**: connect `alarm` to an LED and save. In **System View**, click Run saved testbench and then Play System to watch the whole simulation across every connected peripheral.

## 4. Test it your own way (Test Vectors)

Open **Test Vectors**. Enter a row with `sensor_value` 40 and expect `alarm` 0, another with 41 expecting 1, then click **Run vectors**. Each row is marked PASS or FAIL, with what the chip actually produced. Values can be decimal, `0b` binary or `0x` hex.

## 5. Make the real layout (Run Flow)

Open **Run Flow**. Set the top module to `threshold_alarm`, the clock port to `clk` and the period to `10`, then click **Run Full OpenLane Flow**. It takes one to five minutes. When it finishes, the results are imported for you:

- **Overview**: the interactive layout (pan, zoom, toggle layers, click a shape).
- **Signoff**: click Run Signoff Check for DRC, LVS, power and design metrics.
- **Timing**: worst slack and the critical path.

## 6. Take it with you

Click **Download PDF Report** for a one-document summary, or **Export Package (ZIP)** for the RTL, testbench, specification, netlist, layout, timing and signoff files in folders. On the dashboard, **Compare** puts two projects side by side (area, power, timing, cell count).

## When something does not work

Open **System Check** (or run `npm run doctor` in the backend folder). It names the missing tool and the fix.

## Part 2: build a system from blocks

1. Click **System Builder** and load **Button counter with display**. The diagram shows a chain: a debouncer cleans up a bouncing button, an edge detector turns "held down" into one pulse, a counter counts the pulses, and a 7-segment driver shows the count.
2. Try breaking it: change the counter's width to 2. A red message explains that its 2-bit output cannot drive the display's 4-bit input. Set it back to 4.
3. Click **Create project**. The Overview tab shows the specification and the block diagram.
4. Open **Simulation** and click **Verify system**. It checks the structure, looks for unknown values after reset, and re-runs the saved test vectors.
5. Open **Test Vectors**. The rows are already there (this example comes with known-good vectors): holding the button for ten clocks counts once, releasing counts nothing, and a second press makes two. Click **Run vectors**.
6. Open **Run Flow** with top module `system_top`, clock port `clk` and period `10`, and run the full OpenLane flow. The finished system gets a real layout, timing and signoff numbers like any other design.
7. Build your own: add blocks, wire them with the dropdowns, and anything you leave unconnected becomes a pin of the whole system.

## Part 3: SPI and the new example systems

### SPI Master (Design Studio)

1. Click **Design Studio** and choose **SPI Master**. Keep `clocks_per_half` at 2 and click Generate Specification.
2. Read the specification: Mode 0, 8 bits, MSB first, SCLK idles low.
3. Create the project, open the **Simulation** tab and click **Simulate RTL**, then **Verify**. It should say PASS — the decoder in the check reads 0xA5 then 0x3C from the waveform.
4. Open **Virtual Lab**, go to **Pin Map**, set `mosi` to **SPI Bus (decoded)** and save. In **System View**, click **Run saved testbench** and then **Play System**. The decoder shows `0xA5` then `0x3C`.

### New example systems (System Builder)

Click **System Builder** and load any of these presets:

- **Slow counter with display (clock divider)** — a clock divider ticks every 4 clocks, the tick enables a counter, and a 7-segment driver shows the count. It counts once per 4 clocks, not once per clock.
- **Comparator: equal, greater and less** — set `a` and `b` in Test Vectors. Try 5 vs 5 (equal), 7 vs 3 (greater), 2 vs 9 (less). The outputs follow one clock later.
- **FIFO queue: write three, read three** — write the value 5 three times, then read three times. The values come out in the same order they went in, `level` counts what is stored, and `empty` goes high when it is drained.
- **Sensor alarm sends a byte over SPI** — set the sensor below 40 and nothing happens. Set it above 40 and the alarm starts an SPI transfer: `busy` goes high, `cs_n` goes low, and the byte goes out on MOSI.

For each preset, click **Create project**, then **Verify system** in the Simulation tab, then **Run vectors** in Test Vectors. The rows are already there and are known to pass.
