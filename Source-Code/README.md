# ColourCalm — Mindful Colouring & Relaxation Web App

A complete, responsive, offline-first web application built with **HTML, CSS, JavaScript, and C++ (WebAssembly)**.

## Features
- **Soothing Pastel UI:** Light & Twilight Dark modes with smooth transitions and mobile-friendly bottom navigation.
- **Interactive Colouring Studio:** Procedural mandala & adult colouring pages (*Lotus Mandala*, *Sacred Sunburst*, *Botanical Bloom*, *Calm Waves*), flood-fill colouring, undo/reset, and customizable palettes.
- **C++ WebAssembly Engine:** `cpp/colourcalm.cpp` + `wasm/colourcalm.wasm` powers colouring coverage/blending and weekly relaxation statistics.
- **Mindful Timer & Sounds:** Web Audio API synthesized ambient soundscapes (*Soft Rain*, *Ocean Waves*, *Warm Harmonics*, *Wind Chimes*) paired with a mindful-minute timer.
- **Personal Gallery:** Offline-first `IndexedDB` storage with full-screen preview modal, PNG download, Web Share / clipboard sharing, and delete.
- **Weekly Relaxation Stats:** 7-day mindful minutes bar chart, active streak, and daily activity tracking.

## How to Run in VS Code (Recommended)

1. Open the `Source-Code/` folder in **VS Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`) from the VS Code Extensions panel.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Your browser will open `http://127.0.0.1:5500/index.html` with full ES module and `.wasm` support.

### Alternative (Node.js or Python)
From `Source-Code/`:
```powershell
npx --yes serve -l 8080 .
# or
python -m http.server 8080
```
Then open `http://localhost:8080`.

## Rebuilding C++ to WebAssembly (Optional)
A precompiled `wasm/colourcalm.wasm` is already included. To recompile from `cpp/colourcalm.cpp` with Emscripten:
```powershell
.\cpp\build_wasm.ps1
```

## Running Tests
Open `tests/test_runner.html` via Live Server to run the browser test suite.
