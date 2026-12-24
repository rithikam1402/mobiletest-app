// ColourCalm — WebAssembly Bridge
// Loads wasm/colourcalm.wasm for colouring & weekly stats computations,
// with a clean JS fallback when WASM is unavailable (e.g. file://).

let wasmExports = null;
let wasmActive = false;

export async function loadWasmEngine() {
  if (wasmExports) return { active: wasmActive, exports: wasmExports };

  try {
    const response = await fetch("wasm/colourcalm.wasm");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = await response.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, {});
    wasmExports = instance.exports;
    wasmActive = typeof wasmExports.colourcalm_version === "function";
    return { active: wasmActive, exports: wasmExports };
  } catch {
    wasmActive = false;
    wasmExports = null;
    return { active: false, exports: null };
  }
}

export function isWasmActive() {
  return wasmActive;
}

export function computeCoveragePercent(filledRegions, totalRegions) {
  if (wasmExports?.compute_coverage_percent) {
    return wasmExports.compute_coverage_percent(filledRegions, totalRegions);
  }
  if (totalRegions <= 0) return 0;
  return Math.max(0, Math.min(100, Math.floor((filledRegions * 100) / totalRegions)));
}

export function computeWeeklyStats(daysArray) {
  const padded = Array.from({ length: 7 }, (_, i) => Number(daysArray[i] || 0));
  if (wasmExports?.compute_weekly_total && wasmExports?.compute_weekly_avg_x10 && wasmExports?.compute_streak) {
    const total = wasmExports.compute_weekly_total(...padded);
    const avg = wasmExports.compute_weekly_avg_x10(...padded) / 10;
    const streak = wasmExports.compute_streak(...padded);
    return { total, avg, streak, engine: "C++ WebAssembly" };
  }
  const total = padded.reduce((a, b) => a + b, 0);
  const avg = Math.round((total / 7) * 10) / 10;
  let streak = 0;
  for (let i = padded.length - 1; i >= 0; i--) {
    if (padded[i] > 0) streak++;
    else break;
  }
  return { total, avg, streak, engine: "JS Fallback" };
}

export function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const full = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

export function floodFillImageData(imageData, startX, startY, hexColor, tolerance = 34) {
  const { width, height, data } = imageData;
  if (startX < 0 || startX >= width || startY < 0 || startY >= height) return 0;

  const { r: newR, g: newG, b: newB } = hexToRgb(hexColor);
  const startIdx = (startY * width + startX) * 4;
  const tr = data[startIdx];
  const tg = data[startIdx + 1];
  const tb = data[startIdx + 2];

  if (tr === newR && tg === newG && tb === newB) return 0;
  if (tr < 75 && tg < 75 && tb < 75) return 0;

  const tolSq = tolerance * tolerance * 3;
  const visited = new Uint8Array(width * height);
  const stack = [startY * width + startX];
  let filled = 0;

  while (stack.length > 0) {
    const pos = stack.pop();
    if (visited[pos]) continue;
    visited[pos] = 1;

    const p = pos * 4;
    const dr = data[p] - tr;
    const dg = data[p + 1] - tg;
    const db = data[p + 2] - tb;
    if (dr * dr + dg * dg + db * db > tolSq) continue;

    data[p] = newR;
    data[p + 1] = newG;
    data[p + 2] = newB;
    data[p + 3] = 255;
    filled++;

    const x = pos % width;
    const y = (pos - x) / width;
    if (x > 0 && !visited[pos - 1]) stack.push(pos - 1);
    if (x + 1 < width && !visited[pos + 1]) stack.push(pos + 1);
    if (y > 0 && !visited[pos - width]) stack.push(pos - width);
    if (y + 1 < height && !visited[pos + width]) stack.push(pos + width);
  }

  return filled;
}
