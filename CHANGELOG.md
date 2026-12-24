# Changelog

---

## [46454af] - 2026-12-24 10:26:16 IST

- **Progression**: `31f5221` --> `d9217df` --> `46454af`
- **Old Commit Hash**: `31f5221`
- **New Commit Hash**: `46454af`
- **Timestamp (IST)**: `2026-12-24 10:26:16 IST`
- **Commit Message**: `ci(android): add Capacitor config and GitHub Actions APK build workflow`

### Progression Summary
Added Capacitor configuration (`capacitor.config.json`) and a `prepare-www.mjs` build script in `Source-Code/` to package the web app into `www/`.
Created `.github/workflows/build-apk.yml` to build `ColourCalm-debug-apk` (`app-debug.apk`) automatically on GitHub Actions using Ubuntu, Node 22, Java 21, and Gradle.
Added `.gitignore` to exclude `node_modules/`, `www/`, and Android Gradle build artifacts.

### Keylogger Report
The latest keylogger file (`2026-12-24__08-11-25.log`, `1.2KB`) has not grown since the previous checkpoint because `klog.exe` is not built or running.
The user requested converting ColourCalm into an APK and approved Option 1 (Capacitor + GitHub Actions) and the commit via chat.
All 5 configuration and workflow files in this commit were authored and verified by the assistant.

---

## [31f5221] - 2026-12-24 09:16:13 IST

- **Progression**: `(root)` --> `31f5221`
- **Old Commit Hash**: `(none — root commit)`
- **New Commit Hash**: `31f5221`
- **Timestamp (IST)**: `2026-12-24 09:16:13 IST`
- **Commit Message**: `feat(app): implement ColourCalm web app with C++ WebAssembly engine`

### Progression Summary
Added the ColourCalm implementation plan and complete responsive web application in `Source-Code/`.
Implemented the pastel Light/Dark UI, interactive mandala colouring studio with custom palettes, Web Audio ambient sounds, and mindful-minute timer.
Built the C++ WebAssembly module (`colourcalm.cpp` and `colourcalm.wasm`), offline IndexedDB personal gallery, and weekly relaxation statistics.
Included a browser test runner and VS Code Live Server run instructions.

### Keylogger Report
The latest keylogger file (`2026-12-24__08-11-25.log`, `1.2KB`) recorded activity in VS Code (`PROMPT.md - colourcalm2`) at `09:12:05` where the user typed `/commit` and pasted the commit workflow prompt.
Earlier keylogger entries showed the Windows lock screen and quick settings at `09:08–09:09`, with no manual code edits typed directly by the user.
The keylogger is currently not running (`klog.exe` not built), so all 21 staged files were authored and verified by the assistant during the session.

---
