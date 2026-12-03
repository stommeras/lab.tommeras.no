export const W = 240;
export const H = 150;

export const SEA_LEVEL = 0.35;

const REPOSE_STEP = 0.012;
const LOWEST_DUNE = 0.2;
const HIGHEST_DUNE_GAP = 0.2;
const FLOAT32_NOISE = 1e-6;
const NEIGHBORS = 8;

export function dunes(random = Math.random): Float32Array {
  const waves = Array.from({ length: 7 }, () => {
    const angle = random() * 2 * Math.PI;
    const frequency = 0.02 + random() * 0.06;
    return {
      kx: Math.cos(angle) * frequency,
      ky: Math.sin(angle) * frequency,
      phase: random() * 2 * Math.PI,
      amplitude: 0.5 + random() * 0.5,
    };
  });
  const heights = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      heights[y * W + x] = waves.reduce((sum, w) => sum + w.amplitude * Math.sin(w.kx * x + w.ky * y + w.phase), 0);
  let min = Infinity;
  let max = -Infinity;
  for (const h of heights) {
    min = Math.min(min, h);
    max = Math.max(max, h);
  }
  for (let i = 0; i < heights.length; i++)
    heights[i] = LOWEST_DUNE + ((1 - LOWEST_DUNE - HIGHEST_DUNE_GAP) * (heights[i]! - min)) / (max - min);
  flattenToRepose(heights);
  return heights;
}

function flattenToRepose(heights: Float32Array) {
  let steepest = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (x + 1 < W) steepest = Math.max(steepest, Math.abs(heights[i]! - heights[i + 1]!) / REPOSE_STEP);
      if (y + 1 < H) steepest = Math.max(steepest, Math.abs(heights[i]! - heights[i + W]!) / REPOSE_STEP);
      if (x + 1 < W && y + 1 < H)
        steepest = Math.max(steepest, Math.abs(heights[i]! - heights[i + W + 1]!) / (REPOSE_STEP * Math.SQRT2));
      if (x > 0 && y + 1 < H)
        steepest = Math.max(steepest, Math.abs(heights[i]! - heights[i + W - 1]!) / (REPOSE_STEP * Math.SQRT2));
    }
  const flatten = Math.min(1, 0.9 / steepest);
  for (let i = 0; i < heights.length; i++) heights[i] = 0.5 + (heights[i]! - 0.5) * flatten;
}

export function brush(heights: Float32Array, cx: number, cy: number, radius: number, amount: number) {
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(H - 1, Math.ceil(cy + radius)); y++)
    for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(W - 1, Math.ceil(cx + radius)); x++) {
      const d2 = ((x - cx) ** 2 + (y - cy) ** 2) / radius ** 2;
      if (d2 >= 1) continue;
      const i = y * W + x;
      heights[i] = Math.min(1, Math.max(0, heights[i]! + amount * (1 - d2) ** 2));
    }
}

export function strokeAfter(
  heights: Float32Array,
  from: { x: number; y: number },
  to: { x: number; y: number },
  radius: number,
  amount: number,
) {
  const stamps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (radius / 4));
  for (let s = 1; s <= stamps; s++)
    brush(heights, from.x + ((to.x - from.x) * s) / stamps, from.y + ((to.y - from.y) * s) / stamps, radius, amount);
}

export function slumpMaxChange(heights: Float32Array, scratch: Float32Array): number {
  scratch.fill(0);
  const flow = (i: number, j: number, repose: number) => {
    const d = heights[i]! - heights[j]!;
    const excess = Math.abs(d) - repose;
    if (excess <= FLOAT32_NOISE) return;
    const m = (Math.sign(d) * excess) / NEIGHBORS;
    scratch[i]! -= m;
    scratch[j]! += m;
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (x + 1 < W) flow(i, i + 1, REPOSE_STEP);
      if (y + 1 < H) {
        flow(i, i + W, REPOSE_STEP);
        if (x + 1 < W) flow(i, i + W + 1, REPOSE_STEP * Math.SQRT2);
        if (x > 0) flow(i, i + W - 1, REPOSE_STEP * Math.SQRT2);
      }
    }
  let largest = 0;
  for (let i = 0; i < heights.length; i++) {
    heights[i]! += scratch[i]!;
    largest = Math.max(largest, Math.abs(scratch[i]!));
  }
  return largest;
}

const PROJECTOR_STOPS: [height: number, rgb: [number, number, number]][] = [
  [0, [20, 40, 120]],
  [SEA_LEVEL - 0.08, [30, 100, 200]],
  [SEA_LEVEL, [90, 200, 230]],
  [SEA_LEVEL + 0.01, [230, 220, 130]],
  [0.45, [80, 180, 70]],
  [0.6, [30, 120, 50]],
  [0.72, [170, 120, 60]],
  [0.85, [120, 90, 70]],
  [0.95, [250, 250, 250]],
  [1, [255, 255, 255]],
];

export function projectorColor(height: number): [number, number, number] {
  const h = Math.min(1, Math.max(0, height));
  const upper = PROJECTOR_STOPS.findIndex(([at]) => at >= h);
  if (upper <= 0) return [...PROJECTOR_STOPS[0]![1]];
  const [h0, c0] = PROJECTOR_STOPS[upper - 1]!;
  const [h1, c1] = PROJECTOR_STOPS[upper]!;
  const t = (h - h0) / (h1 - h0);
  return [0, 1, 2].map((k) => c0[k]! + (c1[k]! - c0[k]!) * t) as [number, number, number];
}
