# Environment Setup

This documents the real environment ChipTwin was built and tested against, including issues actually hit during setup (kept here rather than a clean fictional "it just works" guide, since these are the exact problems a new user will likely hit too).

## Core toolchain
- Node.js (LTS), npm
- Python 3.x with a dedicated venv (`eda-env`) containing the `klayout` package
- Git

## EDA tools (OSS CAD Suite)
Installed via the `.tgz` release from https://github.com/YosysHQ/oss-cad-suite-build — includes Yosys, Icarus Verilog, and Yosys's simulation primitive library (`simcells.v`).

**Known issue:** the toolchain needs BOTH `C:\oss-cad-suite\bin` and `C:\oss-cad-suite\lib` on PATH — bin alone causes a `libffi-8.dll not found` error, since bundled DLLs live in `lib`.

## OpenSTA
Not bundled in the OSS CAD Suite build used here. Run via the official `openroad/opensta` Docker image instead of a native install.

## OpenLane (for full RTL-to-GDSII flow)
Requires WSL2 + Docker Desktop (with WSL integration enabled in Docker Desktop settings) + Ubuntu, with OpenLane cloned and `make` run successfully inside WSL.

**Known issues hit during setup:**
- Ubuntu WSL user must be added to the `docker` group (`sudo usermod -aG docker $USER`) or every docker command fails with a permission error
- `flow.tcl` only works when run inside the Docker container that `make` wraps around it — running it bare on the WSL host fails with a "container manifest not found" error
- OpenLane's `DESIGN_NAME` (in config.json) must exactly match the Verilog module name, or the linter/STA steps fail
- Pure combinational designs (no clock) still need a dummy, unused clock input port declared, or OpenLane's STA step fails with `can't read "::env(CLOCK_PORT)"`

## Running the full automated flow
The backend calls WSL directly (`execFile('wsl', ['-e', 'bash', '-c', ...])`) to write design files and trigger `make test` inside the OpenLane environment, then automatically copies results back via the WSL `/mnt/e/` path mapping.