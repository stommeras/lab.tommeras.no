import { expect, test } from 'bun:test';
import { brush, dunes, H, projectorColor, SEA_LEVEL, slumpMaxChange, strokeAfter, W } from './sandbox';

const sum = (heights: Float32Array) => heights.reduce((total, h) => total + h, 0);

test('a pile slumps without losing sand', () => {
  const heights = new Float32Array(W * H);
  brush(heights, W / 2, H / 2, 6, 1);
  const before = sum(heights);
  const peak = Math.max(...heights);
  const scratch = new Float32Array(W * H);
  for (let i = 0; i < 200; i++) slumpMaxChange(heights, scratch);
  expect(sum(heights)).toBeCloseTo(before, 2);
  expect(Math.max(...heights)).toBeLessThan(peak);
});

test('new dunes hold still, and a dug pit settles', () => {
  const scratch = new Float32Array(W * H);
  for (let s = 0; s < 2; s++) {
    const heights = dunes();
    expect(slumpMaxChange(heights, scratch)).toBe(0);
    brush(heights, W / 2, H / 2, 12, -0.5);
    const PASSES_IN_8_SECONDS = 2 * 60 * 8;
    let passes = 0;
    while (passes < PASSES_IN_8_SECONDS && slumpMaxChange(heights, scratch) > 1e-4) passes++;
    expect(passes).toBeLessThan(PASSES_IN_8_SECONDS);
  }
});

test('a fast strokeAfter digs an even furrow without gaps', () => {
  const heights = new Float32Array(W * H).fill(0.5);
  strokeAfter(heights, { x: 20, y: 75 }, { x: 220, y: 75 }, 12, -0.025);
  const depths = Array.from({ length: 160 }, (_, k) => 0.5 - heights[75 * W + 40 + k]!);
  expect(Math.min(...depths)).toBeGreaterThan(0.9 * Math.max(...depths));
});

test('a brush keeps heights between 0 and 1', () => {
  const heights = dunes(() => 0.5);
  brush(heights, 10, 10, 8, -5);
  brush(heights, 50, 50, 8, 5);
  expect(Math.min(...heights)).toBe(0);
  expect(Math.max(...heights)).toBe(1);
});

test('the projector paints water below sea level and white on the tops', () => {
  const [r, , b] = projectorColor(SEA_LEVEL - 0.1);
  expect(b).toBeGreaterThan(r);
  expect(projectorColor(1)).toEqual([255, 255, 255]);
  expect(projectorColor(-1)).toEqual(projectorColor(0));
});
