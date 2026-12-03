// The sandbox is a heightmap, one height per cell, from 0 (the bottom of the box) to 1
export const W = 240;
export const H = 150;

// Below this the projector paints water
export const SEA_LEVEL = 0.35;

// The steepest height difference between two neighbor cells that sand holds. Anything steeper slides down
const REPOSE = 0.012;

// Gentle dunes from a few sine waves in random directions
export function dunes(random = Math.random): Float32Array {
  const waves = Array.from({ length: 7 }, () => {
    const angle = random() * 2 * Math.PI;
    // Radians per cell, so wavelengths from about 80 to 300 cells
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
  // Leaves room to dig below the deepest water and to pile above the highest top
  for (let i = 0; i < heights.length; i++) heights[i] = 0.2 + (0.6 * (heights[i]! - min)) / (max - min);
  // Flattens dunes steeper than the sand holds around the middle, so a new sandbox doesn't slump the first time it's touched
  let steepest = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (x + 1 < W) steepest = Math.max(steepest, Math.abs(heights[i]! - heights[i + 1]!) / REPOSE);
      if (y + 1 < H) steepest = Math.max(steepest, Math.abs(heights[i]! - heights[i + W]!) / REPOSE);
      if (x + 1 < W && y + 1 < H)
        steepest = Math.max(steepest, Math.abs(heights[i]! - heights[i + W + 1]!) / (REPOSE * Math.SQRT2));
      if (x > 0 && y + 1 < H)
        steepest = Math.max(steepest, Math.abs(heights[i]! - heights[i + W - 1]!) / (REPOSE * Math.SQRT2));
    }
  const flatten = Math.min(1, 0.9 / steepest);
  for (let i = 0; i < heights.length; i++) heights[i] = 0.5 + (heights[i]! - 0.5) * flatten;
  return heights;
}

// Adds sand around (cx, cy), most in the middle. A negative amount digs. Heights stay between 0 and 1
export function brush(heights: Float32Array, cx: number, cy: number, radius: number, amount: number) {
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(H - 1, Math.ceil(cy + radius)); y++)
    for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(W - 1, Math.ceil(cx + radius)); x++) {
      const d2 = ((x - cx) ** 2 + (y - cy) ** 2) / radius ** 2;
      if (d2 >= 1) continue;
      const i = y * W + x;
      heights[i] = Math.min(1, Math.max(0, heights[i]! + amount * (1 - d2) ** 2));
    }
}

// Brushes along the line from one point to another, with stamps a quarter of the radius apart, so a fast drag leaves an
// even furrow or ridge instead of separate circles. The stamp at `from` is left out, since the previous call made it
export function stroke(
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

// One pass of sand sliding from each cell to its lower neighbors where the slope is steeper than REPOSE. Moves the same
// amount out of one cell as into the other, so the volume stays the same. Returns the largest change to one cell. A sum
// over the whole map stays above any threshold for a long time, from thousands of flows too small to see
export function slump(heights: Float32Array, scratch: Float32Array): number {
  scratch.fill(0);
  // Diagonal neighbors are √2 cells away, so they hold a larger difference. With only four neighbors pits slump into diamonds
  const flow = (i: number, j: number, repose: number) => {
    const d = heights[i]! - heights[j]!;
    const excess = Math.abs(d) - repose;
    // A smaller flow rounds away in float32 at these heights, so it would count as moved forever without moving anything
    if (excess <= 1e-6) return;
    // An eighth, because a cell can lose sand to all eight neighbors in the same pass
    const m = (Math.sign(d) * excess) / 8;
    scratch[i]! -= m;
    scratch[j]! += m;
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (x + 1 < W) flow(i, i + 1, REPOSE);
      if (y + 1 < H) {
        flow(i, i + W, REPOSE);
        if (x + 1 < W) flow(i, i + W + 1, REPOSE * Math.SQRT2);
        if (x > 0) flow(i, i + W - 1, REPOSE * Math.SQRT2);
      }
    }
  let largest = 0;
  for (let i = 0; i < heights.length; i++) {
    heights[i]! += scratch[i]!;
    largest = Math.max(largest, Math.abs(scratch[i]!));
  }
  return largest;
}

// The projector's colors from the bottom of the box to the top, like the height colors on a map
const STOPS: [height: number, rgb: [number, number, number]][] = [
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
  const upper = STOPS.findIndex(([at]) => at >= h);
  if (upper <= 0) return [...STOPS[0]![1]];
  const [h0, c0] = STOPS[upper - 1]!;
  const [h1, c1] = STOPS[upper]!;
  const t = (h - h0) / (h1 - h0);
  return [0, 1, 2].map((k) => c0[k]! + (c1[k]! - c0[k]!) * t) as [number, number, number];
}
