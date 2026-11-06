@echo off
setlocal

echo ===== ChipTwin setup =====
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install the LTS release from https://nodejs.org then run setup.bat again.
  exit /b 1
)

where python >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Install Python 3 from https://www.python.org and tick Add python.exe to PATH then run setup.bat again.
  exit /b 1
)

if not exist eda-env (
  echo Creating the Python environment...
  python -m venv eda-env
  if errorlevel 1 exit /b 1
)

echo Installing KLayout into the Python environment...
eda-env\Scripts\python.exe -m pip install --upgrade pip
eda-env\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 (
  echo KLayout could not be installed. See the message above.
  exit /b 1
)

echo.
echo Creating data folders...
for %%D in (uploads renders geometry synth-runs sim-runs timing-runs) do (
  if not exist backend\%%D mkdir backend\%%D
)

echo.
echo Installing backend packages...
pushd backend
call npm install
if errorlevel 1 (
  popd
  echo npm install failed in the backend folder.
  exit /b 1
)
popd

echo.
echo Installing frontend packages...
pushd frontend
call npm install
if errorlevel 1 (
  popd
  echo npm install failed in the frontend folder.
  exit /b 1
)
popd

echo.
echo Checking the toolchain...
pushd backend
call npm run doctor
popd

echo.
echo Setup finished.
echo A FAIL above for a layer you have not installed yet can be ignored. The fix is shown under each line and in docs\SETUP.md.
echo Start ChipTwin with start.bat
endlocal