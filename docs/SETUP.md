# Setting up ChipTwin (Windows)

ChipTwin is a web dashboard that drives real open-source chip-design tools. The dashboard itself only needs Node.js and Python. Each heavier stage needs more tools, so set it up in layers and add the next layer whenever you want that feature.

| Layer | What it unlocks | Needs |
|---|---|---|
| 1. Dashboard | Projects, Design Studio, Test Vectors, layout viewer for GDS files | Git, Node.js, Python |
| 2. Simulation and synthesis | Simulate, Verify, Virtual Lab, Synthesis, gate-level simulation | OSS CAD Suite (Yosys, Icarus Verilog) |
| 3. Timing | Timing Analysis (OpenSTA) | Docker Desktop |
| 4. Full RTL-to-GDSII flow | Run Flow: layout, DRC, LVS, power | WSL2 + Ubuntu, Docker Desktop with WSL integration, OpenLane |

After any layer, run `npm run doctor` in the `backend` folder, or open **System Check** in the app. It lists what works and tells you how to fix what does not. A FAIL for a layer you have not installed yet is expected.

## Layer 1: the dashboard

1. Install Git (git-scm.com), Node.js LTS (nodejs.org) and Python 3 (python.org). In the Python installer, tick **Add python.exe to PATH**.
2. Clone the repository and enter it:
   ```
   git clone <your repository URL>
   cd ChipTwin
   ```
3. Run `setup.bat`. It creates the `eda-env` Python environment, installs KLayout into it, installs the npm packages, creates the data folders and runs the doctor.
4. Run `start.bat`. The dashboard opens at http://localhost:5173.

## Layer 2: simulation and synthesis (OSS CAD Suite)

1. Download the Windows x64 `.tgz` from https://github.com/YosysHQ/oss-cad-suite-build/releases (older releases used an `.exe` installer; current ones are a `.tgz` archive).
2. Extract it so that `C:\oss-cad-suite\bin\yosys.exe` exists:
   ```
   cd C:\
   tar -xzf <downloaded file>.tgz
   ```
3. Add **both** `C:\oss-cad-suite\bin` and `C:\oss-cad-suite\lib` to your user PATH, then restart VS Code and any open terminals.
4. Check with `yosys -V` and `iverilog -V`.

## Layer 3: timing analysis (OpenSTA)

1. Install Docker Desktop with the WSL 2 backend. On a normal PC choose the **AMD64** installer. The ARM64 one fails with "This app can't run on your PC".
2. Pull the image: `docker pull openroad/opensta`

## Layer 4: the full RTL-to-GDSII flow (OpenLane)

1. Install WSL2 with Ubuntu: `wsl --install -d Ubuntu`, then create your Linux user.
2. In Docker Desktop: Settings, Resources, WSL Integration, switch on your Ubuntu distribution.
3. In Ubuntu, let your user run Docker, then close and reopen the Ubuntu terminal:
   ```
   sudo usermod -aG docker $USER
   ```
4. In Ubuntu, install OpenLane (this downloads several GB):
   ```
   sudo apt update && sudo apt install -y git make python3 python3-venv
   cd ~
   git clone --depth=1 https://github.com/The-OpenROAD-Project/OpenLane.git
   cd OpenLane
   make
   make test
   ```
   `make test` should finish with "Basic test passed".

## Problems we actually hit, and the fixes

- **`libffi-8.dll was not found` when running Yosys**: the OSS CAD Suite `lib` folder is missing from PATH. Add both `bin` and `lib`, then restart VS Code.
- **`permission denied ... docker.sock` in Ubuntu**: your user is not in the `docker` group. Run `sudo usermod -aG docker $USER`, then reopen the terminal.
- **`docker could not be found in this WSL 2 distro`**: switch on WSL integration for Ubuntu in Docker Desktop settings.
- **OpenLane says the container manifest was not found**: `flow.tcl` only works inside OpenLane's container. ChipTwin runs it through `make test TEST_DESIGN=<name>`, which does that for you.
- **OpenLane linter says the top module was not found**: the design name and the Verilog module name must match exactly.
- **`can't read "::env(CLOCK_PORT)"`**: OpenLane's timing step needs a clock even for combinational designs. Give the module an unused `clk` input and set the clock port to `clk`.
- **Forgot your Ubuntu password**: in PowerShell run `wsl -u root`, then `passwd <your username>`.
- **`npm install archiver` gives an import error**: the newest release changed its exports. The project pins version 7.