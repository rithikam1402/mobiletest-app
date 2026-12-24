// ColourCalm — C++ WebAssembly Engine
// Computes colouring metrics, colour blending, pixel flood-fill, and weekly relaxation statistics.

#include <cstdint>
#include <cstdlib>

extern "C" {

int colourcalm_version() {
  return 1;
}

int compute_coverage_percent(int filled_regions, int total_regions) {
  if (total_regions <= 0) return 0;
  int pct = (filled_regions * 100) / total_regions;
  if (pct < 0) return 0;
  if (pct > 100) return 100;
  return pct;
}

int blend_channel(int c1, int c2, int alpha_pct) {
  if (alpha_pct <= 0) return c1;
  if (alpha_pct >= 100) return c2;
  return (c1 * (100 - alpha_pct) + c2 * alpha_pct) / 100;
}

int compute_weekly_total(int d0, int d1, int d2, int d3, int d4, int d5, int d6) {
  return d0 + d1 + d2 + d3 + d4 + d5 + d6;
}

int compute_weekly_avg_x10(int d0, int d1, int d2, int d3, int d4, int d5, int d6) {
  int total = d0 + d1 + d2 + d3 + d4 + d5 + d6;
  return (total * 10) / 7;
}

int compute_streak(int d0, int d1, int d2, int d3, int d4, int d5, int d6) {
  int days[7] = {d0, d1, d2, d3, d4, d5, d6};
  int streak = 0;
  for (int i = 6; i >= 0; --i) {
    if (days[i] > 0) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// Scanline-free iterative flood fill over RGBA buffer in linear memory
int flood_fill_rgba(
    uint8_t* rgba,
    int width,
    int height,
    int start_x,
    int start_y,
    uint8_t new_r,
    uint8_t new_g,
    uint8_t new_b,
    int tolerance) {
  if (!rgba || width <= 0 || height <= 0) return 0;
  if (start_x < 0 || start_x >= width || start_y < 0 || start_y >= height) return 0;

  const int idx = (start_y * width + start_x) * 4;
  const uint8_t tr = rgba[idx];
  const uint8_t tg = rgba[idx + 1];
  const uint8_t tb = rgba[idx + 2];

  if (tr == new_r && tg == new_g && tb == new_b) return 0;
  // Do not fill dark outline strokes
  if (tr < 75 && tg < 75 && tb < 75) return 0;

  const int max_pixels = width * height;
  int* stack = static_cast<int*>(std::malloc(max_pixels * sizeof(int)));
  if (!stack) return 0;

  int sp = 0;
  int filled = 0;
  stack[sp++] = start_y * width + start_x;

  while (sp > 0) {
    const int pos = stack[--sp];
    const int p = pos * 4;
    const int dr = static_cast<int>(rgba[p]) - static_cast<int>(tr);
    const int dg = static_cast<int>(rgba[p + 1]) - static_cast<int>(tg);
    const int db = static_cast<int>(rgba[p + 2]) - static_cast<int>(tb);

    if (dr * dr + dg * dg + db * db > tolerance * tolerance * 3) continue;

    rgba[p] = new_r;
    rgba[p + 1] = new_g;
    rgba[p + 2] = new_b;
    rgba[p + 3] = 255;
    filled++;

    const int x = pos % width;
    const int y = pos / width;
    if (x > 0 && sp < max_pixels) stack[sp++] = pos - 1;
    if (x + 1 < width && sp < max_pixels) stack[sp++] = pos + 1;
    if (y > 0 && sp < max_pixels) stack[sp++] = pos - width;
    if (y + 1 < height && sp < max_pixels) stack[sp++] = pos + width;
  }

  std::free(stack);
  return filled;
}

}
