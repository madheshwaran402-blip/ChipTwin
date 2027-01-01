# ChipTwin — Day 89 test log (28 tests)

- Date:
- Machine:
- ChipTwin version: 2.3.3
- Tool versions (from System Check): Yosys, Icarus Verilog, OpenSTA, KLayout, OpenLane
- `npm test` result: 75/75 (log: `docs/test-logs/day89-npm-test.log`)
- Synthesis note: Yosys runs with `-noabc` (ABC crashes with return code -2). Netlist is valid, less optimised.
- Temperature boundary note: Threshold Alarm is sensor > 40, strictly greater. 40°C is OFF, 41–42°C is ON. Test 22 is corrected to that.

## Core flow (12)

| # | Test | Expected | Result | Log / screenshot |
|---|---|---|---|---|
| 1 | Create a project, list it, open it, delete it | No crash; bad input shows a readable error | NOT RUN | |
| 2 | Import counter_4bit RTL + testbench | RTL + testbench load correctly | NOT RUN | |
| 3 | RTL simulation (Icarus) | Passes, VCD generated | NOT RUN | |
| 4 | Waveform viewer opens the VCD | Signal selectable, time navigation works | NOT RUN | |
| 5 | Yosys synthesis (`-noabc`) | Netlist + cell stats produced | NOT RUN | |
| 6 | Gate-level simulation on the netlist | Runs on the same testbench | NOT RUN | |
| 7 | RTL vs gate-level outputs match | Same outputs for the same testbench (waveform comparison, NOT formal equivalence) | NOT RUN | |
| 8 | OpenLane run produces GDSII | GDSII generated and imported | NOT RUN | |
| 9 | GDSII viewer | Pan, zoom, layer toggle, shape click shows layer + coordinates | NOT RUN | |
| 10 | OpenSTA run | WNS / TNS + critical path shown | NOT RUN | |
| 11 | DRC / LVS / power reports parse | PASS / FAIL / NOT AVAILABLE shown correctly, never a pass inferred from a missing report | NOT RUN | |
| 12 | PDF signoff report exports | Every number traces to a source report | NOT RUN | |

## Virtual System MVP (8)

| # | Test | Expected | Result | Log / screenshot |
|---|---|---|---|---|
| 13 | Import a verified design, list its top ports | Ports listed correctly (clk, reset, noisy_in, clean_out for the debouncer) | NOT RUN | |
| 14 | Map switch → GPIO input, LED → GPIO output; save + reload | Mapping saved, still there after reload | NOT RUN | |
| 15 | Switch OFF → LED OFF; switch ON → LED ON | Event log records both changes | NOT RUN | |
| 16 | LED does not change when an unconnected signal changes | LED stays the same | NOT RUN | |
| 17 | Wrong-width mapping is rejected | Clear error (e.g. 4-bit output as a 1-bit LED) | NOT RUN | |
| 18 | Unmapped port is flagged | Clear error, not silently ignored | NOT RUN | |
| 19 | Event log timestamps match the waveform times | Same signal, same value, same time in log and waveform | NOT RUN | |
| 20 | Two runs of the same scenario give the same event log | Repeatability — same switch flips, same log | NOT RUN | |

## Temperature demo (5)

| # | Test | Expected | Result | Log / screenshot |
|---|---|---|---|---|
| 21 | Sensor 35°C | LED OFF, alarm OFF | NOT RUN | |
| 22 | Sensor 40°C (boundary, corrected) | LED OFF — alarm is sensor > 40, strictly greater | NOT RUN | |
| 23 | Sensor 42°C | LED ON, alarm ON, no crash | NOT RUN | |
| 24 | Sensor back to 36°C | LED OFF, alarm OFF | NOT RUN | |
| 25 | SPI preset: sensor 100 | SPI transfer starts — busy 1, cs_n 0 (sensor 10 → busy 0, cs_n 1) | NOT RUN | |

## Robustness (3)

| # | Test | Expected | Result | Log / screenshot |
|---|---|---|---|---|
| 26 | Re-run counter_4bit from RUN-NOTES.md | Same results, no guessing from memory | NOT RUN | |
| 27 | Database backup + restore | Backup the DB, restore it, no project history lost | NOT RUN | |
| 28 | Deliberately broken RTL fails | Readable error, correct stage named, no silent pass | NOT RUN | |

## Summary

- Passed: __ / 28
- Failed: __ / 28
- Failures fixed (what broke, what the fix was):
- Claims removed (if any test could not be fixed, what claim was removed):