# Build script to compile cpp/colourcalm.cpp to wasm/colourcalm.wasm using Emscripten
# Requires Emscripten SDK (emcc) activated in PATH.
$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$sourceDir = Split-Path -Parent $scriptDir
$outFile = Join-Path $sourceDir "wasm\colourcalm.wasm"

if (-not (Get-Command emcc -ErrorAction SilentlyContinue)) {
    Write-Error "emcc not found. Activate Emscripten SDK (emsdk_env.ps1) and retry."
    exit 1
}

emcc (Join-Path $scriptDir "colourcalm.cpp") `
    -O2 `
    --no-entry `
    -s EXPORTED_FUNCTIONS="['_colourcalm_version']" `
    -s STANDALONE_WASM=1 `
    -o $outFile

Write-Host "Built $outFile successfully."
