# Implementation Plan — ColourCalm

## 1. Goal (Statement & Outcome)

- **Statement:** ColourCalm is a responsive, offline-first web application built with HTML, CSS, JavaScript, and C++ (WebAssembly) for adults seeking mindful relaxation through interactive mandala colouring, ambient soundscapes, and a mindful-minute timer.
- **Outcome:** Opening the app in a browser (via VS Code Live Server or a local HTTP server) presents a soothing pastel-themed workspace where users can immediately colour interactive mandalas and adult colouring pages with custom palettes, play relaxing background sounds alongside a mindful timer, save/view/delete/share finished artworks in a personal gallery, and track daily activity and weekly relaxation statistics powered by C++/WebAssembly computations.

---

## 2. Views / Screens & Navigation

### Views (one line each)
- **Home / Studio (`#studio`):** Interactive colouring canvas with mandala & adult colouring templates, zoom/undo/clear tools, and customizable pastel/user colour palettes.
- **Mindful Timer & Sounds (`#mindful`):** Mindful-minute countdown/stopwatch timer paired with multi-track relaxing background soundscapes (rain, forest, ocean, chimes) using the Web Audio API.
- **Personal Gallery (`#gallery`):** Offline gallery of saved artworks with full-screen preview modal, PNG download, Web Share / clipboard sharing, and delete actions.
- **Weekly Stats (`#stats`):** Daily activity streak, mindful minutes chart, artworks completed, and weekly relaxation summary computed via the C++ WebAssembly module.
- **Settings / About (`#settings`):** Light/Dark pastel theme toggle, custom palette manager, data export/reset, and keyboard/demo shortcuts.

### Navigation
- **Desktop / Tablet:** Clean top navigation bar with app brand, view tabs (`Studio`, `Mindful`, `Gallery`, `Stats`), and quick theme toggle.
- **Mobile (< 768 px):** Fixed **bottom navigation bar** with 4 primary items (`Studio`, `Mindful`, `Gallery`, `Stats`) plus a header button for `Settings`, ensuring thumb-friendly navigation for mobile demos.

---

## 3. Data Model & Offline-First Persistence

All data is stored locally in the browser with zero backend dependencies:

- **`IndexedDB` (`colourcalm_db`, store: `artworks`):**
  - `id` (string UUID), `title` (string), `templateId` (string), `imageDataUrl` (string PNG), `svgOrRegionState` (JSON), `colorsUsed` (number), `createdAt` (ISO timestamp).
  - Used for artworks because PNG data URLs can exceed `localStorage` 5 MB limits.
- **`localStorage` (`colourcalm_prefs_v1`):**
  - `theme`: `'light' | 'dark'`
  - `customPalettes`: Array of `{ id, name, colors: string[] }`
  - `dailyActivity`: Map of `YYYY-MM-DD -> { mindfulMinutes: number, artworksSaved: number, regionsColoured: number }`
  - `soundSettings`: `{ activeTrack: string | null, volume: number }`

---

## 4. Theme & File Structure

### Theme
- **Pastel Light Mode (default):** Soft lavender-cream background (`#FAF8FF`), warm card surfaces (`#FFFFFF`), muted sage/lilac/peach accents (`#A8DADC`, `#CDB4DB`, `#FFC8DD`), high-contrast slate text (`#2B2D42`), smooth CSS transitions (`250ms ease`).
- **Pastel Dark Mode:** Deep twilight indigo (`#181824`), elevated card surfaces (`#232334`), desaturated pastel accents, soft off-white text (`#EDEBF5`).
- **Typography & Motion:** Clean rounded sans-serif (`Nunito` / system UI fallback), subtle hover/tap micro-animations, and `prefers-reduced-motion` support.

### Folder-by-Folder File Structure (`Source-Code/`)
```text
Source-Code/
├── index.html                  # App shell, semantic views, bottom/top nav, modals
├── README.md                   # Simple instructions to run & build in VS Code
├── css/
│   ├── variables.css           # Pastel light/dark CSS custom properties & typography
│   ├── layout.css              # Responsive grid, top nav, mobile bottom nav
│   ├── components.css          # Cards, buttons, palette swatches, modals, animations
│   └── studio.css              # Canvas workspace, mandala controls, timer & stats styles
├── js/
│   ├── app.js                  # Entry point, view router, theme toggle, event wiring
│   ├── storage.js              # Offline-first IndexedDB + localStorage persistence layer
│   ├── wasm-bridge.js          # Loads colourcalm.wasm with clean JS fallback if needed
│   ├── templates.js            # Procedural/SVG mandala & adult colouring page generators
│   ├── studio.js               # Canvas rendering, flood-fill/region colouring, undo, palette editor
│   ├── audio-timer.js          # Web Audio API ambient sound synthesizer/player + mindful timer
│   ├── gallery.js              # Save, view modal, PNG download, Web Share API, delete
│   └── stats.js                # Daily activity logging & weekly relaxation chart rendering
├── cpp/
│   ├── colourcalm.cpp          # C++ source: flood-fill / colour-blend & weekly stats engine
│   └── build_wasm.ps1          # Emscripten (emcc) build script -> wasm/colourcalm.wasm
├── wasm/
│   └── colourcalm.wasm         # Compiled WebAssembly binary (plus glue if needed)
└── tests/
    └── test_runner.html        # Browser-based unit/integration checks for JS + WASM logic
```

---

## 5. Milestones (M1 – M6)

| Milestone | Scope & Deliverables | Screenshot |
|---|---|---|
| **M1 — App Shell, Pastel Theme & Navigation** | `index.html`, `css/variables.css`, `css/layout.css`, `css/components.css`, `js/app.js`. Responsive layout, top nav + mobile bottom nav, Light/Dark pastel theme toggle, and placeholder views. | `assets/screenshots/01-home-shell.png` |
| **M2 — Interactive Colouring Studio & Palettes** | `js/templates.js`, `js/studio.js`, `css/studio.css`. Multiple mandala & adult colouring designs, interactive click/tap colouring, undo/clear, and customizable colour palettes saved in `localStorage`. | `assets/screenshots/02-colouring-studio.png` |
| **M3 — C++ WebAssembly Engine** | `cpp/colourcalm.cpp`, `cpp/build_wasm.ps1`, `wasm/colourcalm.wasm`, `js/wasm-bridge.js`. C++ WASM functions for pixel/region colouring computations (flood-fill / colour harmony & coverage %) and weekly relaxation statistics. | `assets/screenshots/03-wasm-colouring.png` |
| **M4 — Relaxing Background Sounds & Mindful Timer** | `js/audio-timer.js`. Web Audio API ambient soundscapes (rain, ocean, wind chimes, soft drone) with volume control + mindful-minute timer (presets 1/3/5/10 min, pause/reset, auto-log on completion). | `assets/screenshots/04-mindful-timer.png` |
| **M5 — Personal Gallery (Save, View, Delete, Share)** | `js/storage.js`, `js/gallery.js`. Save canvas artworks to IndexedDB, browse grid, open full-screen view modal, download PNG, share via Web Share API / copy link, and delete items. | `assets/screenshots/05-personal-gallery.png` |
| **M6 — Weekly Statistics, Activity Tracking & VS Code Docs** | `js/stats.js`, `Source-Code/README.md`, `tests/test_runner.html`. Weekly relaxation bar chart, daily streak & activity cards powered by WASM calculations, mobile responsiveness polish, and VS Code run instructions. | `assets/screenshots/06-weekly-stats.png` |

---

## 6. Verification at Each Milestone

*(Note: Because ColourCalm is an HTML/CSS/JS + C++ WebAssembly project rather than Flutter, verification uses web/C++ checks instead of `flutter analyze` / `flutter test`.)*

- **M1:** Serve `Source-Code/` over local HTTP; verify zero console errors, responsive mobile bottom nav (`< 768px`), and Light/Dark theme persistence.
- **M2:** Verify all mandala/colouring templates render, colouring + undo + custom palette creation work, and palettes persist across reload.
- **M3:** Compile `cpp/colourcalm.cpp` to `wasm/colourcalm.wasm` (or verify `wasm-bridge.js` loads `.wasm` cleanly); run `tests/test_runner.html` assertions for WASM colour & stats functions.
- **M4:** Verify Web Audio playback starts cleanly on user interaction, volume/track switching works without clipping, and timer completion increments daily mindful minutes.
- **M5:** Save an artwork from Studio, reload the page, confirm it loads from IndexedDB in Gallery, test view modal, download/share, and delete.
- **M6:** Run full `tests/test_runner.html` suite (all checks passing), verify weekly stats match logged activity, and test mobile + desktop layouts in Chrome.

---

## 7. Risks & Open Questions

1. **Emscripten (`emcc`) availability:** If `emcc` is not installed on this Windows machine, compiling `colourcalm.cpp` directly will need either Emscripten SDK installation or a pre-compiled `.wasm` / `clang --target=wasm32` fallback.
2. **Local HTTP server for `.wasm`:** Browsers block `fetch()` of `.wasm` files over `file://`; users must open the app via VS Code **Live Server** or `python -m http.server` (documented in `Source-Code/README.md`).
3. **Web Audio autoplay policy:** Browsers require a user gesture (click/tap) before starting `AudioContext`, so background sounds will start on explicit Play button click.
4. **Template folder alignment:** `Common-Template/` currently holds `PROMPT.md` and `setup/`; we will place the web app cleanly in `Source-Code/` at the repo root (or confirm your preferred folder layout in Step 3).
