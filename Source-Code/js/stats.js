// ColourCalm — Weekly Relaxation Statistics & Daily Activity Tracking
import { getLast7DaysActivity } from "./storage.js";
import { computeWeeklyStats } from "./wasm-bridge.js";

export function initStats() {
  const root = document.getElementById("stats-root");
  if (!root) return;

  function render() {
    const days = getLast7DaysActivity();
    const minuteSeries = days.map((d) => d.mindfulMinutes);
    const weekly = computeWeeklyStats(minuteSeries);

    const totalArtworks = days.reduce((s, d) => s + d.artworksSaved, 0);
    const totalRegions = days.reduce((s, d) => s + d.regionsColoured, 0);
    const maxMins = Math.max(10, ...minuteSeries);

    root.className = "";
    root.innerHTML = `
      <div class="stats-summary-grid">
        <div class="card">
          <div class="muted">Weekly Mindful Minutes</div>
          <div class="stat-value">${weekly.total}m</div>
        </div>
        <div class="card">
          <div class="muted">Daily Average</div>
          <div class="stat-value">${weekly.avg}m</div>
        </div>
        <div class="card">
          <div class="muted">Active Streak</div>
          <div class="stat-value">${weekly.streak}d</div>
        </div>
        <div class="card">
          <div class="muted">Artworks / Regions</div>
          <div class="stat-value">${totalArtworks} / ${totalRegions}</div>
        </div>
      </div>

      <div class="card">
        <div class="canvas-toolbar">
          <div>
            <h3 style="margin-bottom: 0.2rem;">Last 7 Days — Mindful Minutes</h3>
            <span class="muted">Computed by ${weekly.engine}</span>
          </div>
          <span class="badge badge-sky">${weekly.engine}</span>
        </div>

        <div class="chart-bars">
          ${days.map((d) => {
            const hPct = Math.max(6, Math.round((d.mindfulMinutes / maxMins) * 100));
            return `
              <div class="chart-col" title="${d.date}: ${d.mindfulMinutes}m, ${d.regionsColoured} regions">
                <span class="muted" style="font-size: 0.75rem;">${d.mindfulMinutes}m</span>
                <div class="chart-bar" style="height: ${hPct}%;"></div>
                <span class="chart-label">${d.label}</span>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  window.addEventListener("colourcalm:activity-updated", render);
  window.addEventListener("colourcalm:wasm-ready", render);
  render();
}
