// ColourCalm — Procedural Mandala & Adult Colouring Page Templates
// Each template draws crisp closed black outlines on a white canvas so flood-fill works cleanly.

function drawMandala(ctx, size, petals, rings) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.44;

  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#2B2D42";
  ctx.lineWidth = 2.5;

  // Outer frame rings
  for (let r = 1; r <= rings; r++) {
    const radius = (maxR / rings) * r;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radial petals
  for (let r = 1; r <= rings; r++) {
    const innerR = (maxR / rings) * (r - 1);
    const outerR = (maxR / rings) * r;
    const step = (Math.PI * 2) / petals;
    for (let i = 0; i < petals; i++) {
      const a0 = i * step + (r % 2 === 0 ? step / 2 : 0);
      const a1 = a0 + step;
      const mid = (a0 + a1) / 2;

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a0) * innerR, cy + Math.sin(a0) * innerR);
      ctx.quadraticCurveTo(
        cx + Math.cos(mid) * (outerR * 1.08),
        cy + Math.sin(mid) * (outerR * 1.08),
        cx + Math.cos(a1) * innerR,
        cy + Math.sin(a1) * innerR
      );
      ctx.stroke();

      // Radial divider
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a0) * innerR, cy + Math.sin(a0) * innerR);
      ctx.lineTo(cx + Math.cos(a0) * outerR, cy + Math.sin(a0) * outerR);
      ctx.stroke();
    }
  }

  // Center jewel
  ctx.beginPath();
  ctx.arc(cx, cy, maxR * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSunburst(ctx, size) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.45;
  const rays = 12;

  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#2B2D42";
  ctx.lineWidth = 2.5;

  [0.2, 0.42, 0.68, 0.92, 1.0].forEach((f) => {
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
    ctx.stroke();
  });

  for (let i = 0; i < rays; i++) {
    const a = (i * Math.PI * 2) / rays;
    const next = ((i + 1) * Math.PI * 2) / rays;
    const mid = (a + next) / 2;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * maxR * 0.2, cy + Math.sin(a) * maxR * 0.2);
    ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
    ctx.stroke();

    // Diamond facet inside outer ring
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(mid) * maxR * 0.42, cy + Math.sin(mid) * maxR * 0.42);
    ctx.lineTo(cx + Math.cos(a) * maxR * 0.68, cy + Math.sin(a) * maxR * 0.68);
    ctx.lineTo(cx + Math.cos(mid) * maxR * 0.92, cy + Math.sin(mid) * maxR * 0.92);
    ctx.lineTo(cx + Math.cos(next) * maxR * 0.68, cy + Math.sin(next) * maxR * 0.68);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawBotanical(ctx, size) {
  const cx = size / 2;
  const cy = size / 2;
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#2B2D42";
  ctx.lineWidth = 2.5;

  // Outer botanical wreath
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  const leaves = 10;
  for (let i = 0; i < leaves; i++) {
    const a = (i * Math.PI * 2) / leaves;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.12);
    ctx.quadraticCurveTo(size * 0.14, -size * 0.27, 0, -size * 0.42);
    ctx.quadraticCurveTo(-size * 0.14, -size * 0.27, 0, -size * 0.12);
    ctx.stroke();

    // Inner leaf vein
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.12);
    ctx.lineTo(0, -size * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.12, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWaves(ctx, size) {
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#2B2D42";
  ctx.lineWidth = 2.5;

  const bands = 8;
  for (let b = 1; b < bands; b++) {
    const baseY = (size / bands) * b;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= size; x += 20) {
      const y = baseY + Math.sin((x / size) * Math.PI * 3 + b * 0.7) * 22;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Calm floating pebbles
  const pebbles = [
    [0.25, 0.28, 34],
    [0.72, 0.34, 28],
    [0.48, 0.56, 42],
    [0.28, 0.78, 30],
    [0.76, 0.75, 36]
  ];
  for (const [px, py, r] of pebbles) {
    ctx.beginPath();
    ctx.arc(size * px, size * py, r, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export const TEMPLATES = [
  {
    id: "lotus-mandala",
    name: "Lotus Mandala",
    category: "Mandala",
    draw: (ctx, size) => drawMandala(ctx, size, 8, 4)
  },
  {
    id: "sacred-sunburst",
    name: "Sacred Sunburst",
    category: "Mandala",
    draw: (ctx, size) => drawSunburst(ctx, size)
  },
  {
    id: "botanical-wreath",
    name: "Botanical Bloom",
    category: "Nature",
    draw: (ctx, size) => drawBotanical(ctx, size)
  },
  {
    id: "calm-waves",
    name: "Calm Waves",
    category: "Abstract",
    draw: (ctx, size) => drawWaves(ctx, size)
  }
];
