# Changelog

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