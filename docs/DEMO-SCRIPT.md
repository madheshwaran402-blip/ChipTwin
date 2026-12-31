# ChipTwin — 40°C temperature-chip demo script (3 minutes)

## 0:00–0:30 — What it is

"ChipTwin is one workspace for digital chip design. You write RTL, simulate it,
synthesise it, run it through place-and-route to GDSII, check timing and signoff —
and then you test that verified chip in a virtual system, driven by the real
simulation. No hardware, no paid tools."

Show: the Showcase page (`/showcase`).

## 0:30–1:00 — The chip

Open the TEMP_ALARM_40C project. Show the Threshold Alarm spec: 8-bit sensor,
threshold 40, alarm output. Say: "The alarm is sensor greater than 40 — strictly
greater. 40 itself is OFF. That boundary is tested, not guessed."

Show: Simulation → Verify → PASS.

## 1:00–2:15 — The demo, live

Open Virtual Lab → GPIO Board. The temperature sensor is simulated — a configured
value, not a real sensor.

- Set 35 °C, Apply → LED OFF. "Normal."
- Set 40 °C, Apply → LED OFF. "Boundary — 40 is not greater than 40."
- Set 42 °C, Apply → LED ON. "Above 40 — alarm."
- Set 36 °C, Apply → LED OFF again. "Back to normal."

Show the event log after each step, and the waveform below it. Let the judge
move the slider once and click Apply themselves — they remember what they touched.

Then, in System Builder, show the SPI preset: sensor 100 → busy 1, cs_n 0.
"The alarm starts a real SPI transfer."

## 2:15–2:45 — The proof

Show the signoff PDF and the counter_4bit RUN-NOTES.md. Read out one line:
"button_counter system: 123 cells, 0.415 mW, DRC 0, LVS clean."

## 2:45–3:00 — Honest limits

"The sensor value is simulated, not a real sensor. The lab is simulation-driven.
No FPGA or ESP32 deployment yet. The Virtual System Designer is GPIO-first —
switch, LED, and a simulated temperature input. 3D is planned, not built."

## If something fails live

Say the exact stage and the exact error. Show the last passing artifact
(the GDSII, the PDF, or the screenshots in the evidence folder). Run the RTL
and virtual-system part live — that part does not need OpenLane.
Never fake a run.