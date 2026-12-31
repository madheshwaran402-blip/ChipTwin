# ChipTwin — 3-minute demo script

## 0:00–0:30 — What it is

"ChipTwin is one workspace for digital chip design. You write RTL, simulate it,
synthesise it, run it through place-and-route to GDSII, check timing and signoff —
and then you test that verified chip in a virtual system, with a switch, an LED and
a display, driven by the real simulation. No hardware, no paid tools."

Show: the Showcase page (`/showcase`).

## 0:30–1:15 — RTL to layout

Open the counter_4bit project. Show RTL + testbench, run Simulate RTL, show the
waveform. Then show synthesis cell stats, then the GDSII layout — pan, zoom,
toggle a layer, click a shape.

Say: "Every number traces to a tool report. The evidence bundle for this design
is in docs/evidence/counter_4bit/, with the signoff PDF and the RUN-NOTES."

## 1:15–2:15 — Virtual system, cause and effect

Open System Builder, load "Button counter with display", click Create project.
Open the project, go to Virtual Lab, press the virtual button once.

Show: the display goes from 0 to 1. Press again, it goes to 2.

Then load "Sensor alarm sends a byte over SPI". Set the sensor below 40: nothing
happens. Set it above 40: busy goes high, cs_n goes low, the byte goes out on MOSI.

## 2:15–2:45 — The proof

Show the signoff PDF and the RUN-NOTES.md. Read out one line: "button_counter
system: 123 cells, 0.415 mW, DRC 0, LVS clean."

## 2:45–3:00 — Honest limits

"Design Studio uses templates, not free-form AI. The lab is simulation-driven.
No FPGA or ESP32 deployment yet. The Virtual System Designer is GPIO-first next."

## If something fails live

Say the exact stage and the exact error. Show the last passing artifact
(the GDSII, the PDF, or the screenshots in the evidence folder). Run the RTL
and virtual-system part live — that part does not need OpenLane.
Never fake a run.