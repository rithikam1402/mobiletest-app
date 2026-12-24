// ColourCalm — Entry Point, View Router, Theme Controller & Module Wiring
import { loadWasmEngine } from "./wasm-bridge.js";
import { initStudio } from "./studio.js";
import { initAudioTimer } from "./audio-timer.js";
import { initGallery } from "./gallery.js";
import { initStats } from "./stats.js";
import { resetAllLocalData } from "./storage.js";

const THEME_KEY = "colourcalm_theme";
const VALID_VIEWS = ["studio", "mindful", "gallery", "stats", "settings"];

export function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

export function applyTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", normalized);
  localStorage.setItem(THEME_KEY, normalized);

  const icon = document.querySelector("#theme-toggle .theme-icon");
  if (icon) {
    icon.textContent = normalized === "dark" ? "☀️" : "🌙";
  }
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  showToast(`Switched to ${next === "dark" ? "Twilight Dark" : "Pastel Light"} mode`);
}

export function navigateTo(viewName) {
  const target = VALID_VIEWS.includes(viewName) ? viewName : "studio";

  document.querySelectorAll(".view").forEach((section) => {
    const isTarget = section.id === `view-${target}`;
    section.hidden = !isTarget;
    section.classList.toggle("is-active", isTarget);
  });

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    if (btn.classList.contains("nav-pill") || btn.classList.contains("bottom-nav-item")) {
      btn.classList.toggle("is-active", btn.getAttribute("data-nav") === target);
    }
  });
}

export async function initApp() {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);

  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", () => {
      navigateTo(el.getAttribute("data-nav"));
    });
  });

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

  const settingsThemeBtn = document.getElementById("settings-theme-btn");
  if (settingsThemeBtn) settingsThemeBtn.addEventListener("click", toggleTheme);

  const resetBtn = document.getElementById("settings-reset-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      await resetAllLocalData();
      showToast("Local data cleared — reloading");
      setTimeout(() => location.reload(), 700);
    });
  }

  initStudio();
  initAudioTimer();
  initGallery();
  initStats();
  navigateTo("studio");

  await loadWasmEngine();
  window.dispatchEvent(new CustomEvent("colourcalm:wasm-ready"));
}

document.addEventListener("DOMContentLoaded", initApp);
