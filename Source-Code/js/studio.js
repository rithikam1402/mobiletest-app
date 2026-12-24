// ColourCalm — Interactive Colouring Studio & Custom Palettes
import { TEMPLATES } from "./templates.js";
import { loadPrefs, savePrefs, recordActivity, saveArtwork } from "./storage.js";
import { floodFillImageData, computeCoveragePercent, isWasmActive } from "./wasm-bridge.js";
import { showToast } from "./app.js";

const CANVAS_SIZE = 600;
const MAX_UNDO = 18;

export function initStudio() {
  const root = document.getElementById("studio-root");
  if (!root) return;

  root.className = "studio-grid";
  root.innerHTML = `
    <div class="card canvas-card">
      <div class="canvas-toolbar">
        <div class="template-tabs" id="template-tabs" role="tablist" aria-label="Colouring Templates"></div>
        <span class="progress-pill" id="studio-progress">0 regions coloured</span>
      </div>

      <div class="canvas-frame">
        <canvas id="colouring-canvas" width="${CANVAS_SIZE}" height="${CANVAS_SIZE}"></canvas>
      </div>

      <div class="studio-actions">
        <div class="action-group">
          <button id="btn-undo" class="btn btn-soft" type="button">Undo</button>
          <button id="btn-clear" class="btn btn-soft" type="button">Reset Page</button>
        </div>
        <div class="action-group">
          <button id="btn-save-gallery" class="btn btn-primary" type="button">Save to Gallery</button>
        </div>
      </div>
    </div>

    <aside class="palette-sidebar">
      <div class="card">
        <h3>Colour Palettes</h3>
        <label class="muted" for="palette-select">Active Palette</label>
        <select id="palette-select" class="palette-select"></select>
        <div id="swatch-grid" class="swatch-grid" style="margin-top: 0.9rem;"></div>
      </div>

      <div class="card">
        <h3>Custom Colour</h3>
        <p class="muted">Pick any soothing shade and add it to your active palette.</p>
        <div class="custom-color-row">
          <input id="custom-color-input" type="color" value="#CDB4DB" aria-label="Pick custom colour" />
          <button id="btn-add-color" class="btn btn-soft btn-sm" type="button">Add to Palette</button>
        </div>
      </div>

      <div class="card">
        <h3>Compute Engine</h3>
        <p class="muted" id="wasm-status-text">Checking WebAssembly engine...</p>
      </div>
    </aside>
  `;

  const canvas = document.getElementById("colouring-canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const tabsEl = document.getElementById("template-tabs");
  const paletteSelect = document.getElementById("palette-select");
  const swatchGrid = document.getElementById("swatch-grid");
  const progressEl = document.getElementById("studio-progress");
  const customInput = document.getElementById("custom-color-input");
  const wasmStatusEl = document.getElementById("wasm-status-text");

  let activeTemplate = TEMPLATES[0];
  let prefs = loadPrefs();
  let activePaletteId = prefs.customPalettes[0].id;
  let selectedColor = prefs.customPalettes[0].colors[0];
  let undoStack = [];
  let regionsColoured = 0;

  function updateWasmBadge() {
    if (!wasmStatusEl) return;
    wasmStatusEl.textContent = isWasmActive()
      ? "C++ WebAssembly active (colourcalm.wasm)"
      : "JS fallback active (serve over HTTP for .wasm)";
  }

  function updateProgress() {
    const pct = computeCoveragePercent(regionsColoured, 24);
    progressEl.textContent = `${regionsColoured} regions • ${pct}% calm goal`;
  }

  function pushUndo() {
    undoStack.push(ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }

  function renderTemplate(template) {
    activeTemplate = template;
    undoStack = [];
    regionsColoured = 0;
    template.draw(ctx, CANVAS_SIZE);
    updateProgress();
    tabsEl.querySelectorAll(".template-tab").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.id === template.id);
    });
  }

  function renderPalettes() {
    paletteSelect.innerHTML = "";
    prefs.customPalettes.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      opt.selected = p.id === activePaletteId;
      paletteSelect.appendChild(opt);
    });

    const current = prefs.customPalettes.find((p) => p.id === activePaletteId) || prefs.customPalettes[0];
    swatchGrid.innerHTML = "";
    current.colors.forEach((hex) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch-btn" + (hex.toLowerCase() === selectedColor.toLowerCase() ? " is-selected" : "");
      btn.style.backgroundColor = hex;
      btn.title = hex;
      btn.ariaLabel = `Select colour ${hex}`;
      btn.addEventListener("click", () => {
        selectedColor = hex;
        customInput.value = hex;
        renderPalettes();
      });
      swatchGrid.appendChild(btn);
    });
  }

  TEMPLATES.forEach((tpl) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "template-tab";
    btn.dataset.id = tpl.id;
    btn.textContent = tpl.name;
    btn.addEventListener("click", () => renderTemplate(tpl));
    tabsEl.appendChild(btn);
  });

  paletteSelect.addEventListener("change", (e) => {
    activePaletteId = e.target.value;
    const pal = prefs.customPalettes.find((p) => p.id === activePaletteId);
    if (pal && pal.colors.length) selectedColor = pal.colors[0];
    renderPalettes();
  });

  document.getElementById("btn-add-color").addEventListener("click", () => {
    const hex = customInput.value.toUpperCase();
    const pal = prefs.customPalettes.find((p) => p.id === activePaletteId);
    if (pal && !pal.colors.map((c) => c.toUpperCase()).includes(hex)) {
      pal.colors.unshift(hex);
      if (pal.colors.length > 12) pal.colors.pop();
      savePrefs(prefs);
      selectedColor = hex;
      renderPalettes();
      showToast(`Added ${hex} to ${pal.name}`);
    } else {
      selectedColor = hex;
      renderPalettes();
    }
  });

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * CANVAS_SIZE);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * CANVAS_SIZE);
    const img = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    pushUndo();
    const filled = floodFillImageData(img, x, y, selectedColor);
    if (filled > 0) {
      ctx.putImageData(img, 0, 0);
      regionsColoured++;
      updateProgress();
      recordActivity({ regionsColoured: 1 });
    } else {
      undoStack.pop();
    }
  });

  document.getElementById("btn-undo").addEventListener("click", () => {
    const prev = undoStack.pop();
    if (!prev) return;
    ctx.putImageData(prev, 0, 0);
    if (regionsColoured > 0) regionsColoured--;
    updateProgress();
  });

  document.getElementById("btn-clear").addEventListener("click", () => {
    renderTemplate(activeTemplate);
    showToast("Canvas reset");
  });

  document.getElementById("btn-save-gallery").addEventListener("click", async () => {
    const artwork = {
      id: crypto.randomUUID ? crypto.randomUUID() : `art-${Date.now()}`,
      title: `${activeTemplate.name}`,
      templateId: activeTemplate.id,
      imageDataUrl: canvas.toDataURL("image/png"),
      regionsColoured,
      createdAt: new Date().toISOString()
    };
    await saveArtwork(artwork);
    recordActivity({ artworksSaved: 1 });
    window.dispatchEvent(new CustomEvent("colourcalm:gallery-updated"));
    showToast("Artwork saved to your Personal Gallery");
  });

  window.addEventListener("colourcalm:wasm-ready", updateWasmBadge);

  renderTemplate(activeTemplate);
  renderPalettes();
  updateWasmBadge();
}
