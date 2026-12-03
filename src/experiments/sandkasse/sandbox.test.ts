import { expect, test } from 'bun:test';
import { brush, dunes, H, projectorColor, SEA_LEVEL, slump, W } from './sandbox';

const sum = (heights: Float32Array) => heights.reduce((total, h) => total + h, 0);

test('a pile slumps without losing sand', () => {
  const heights = new Float32Array(W * H);
  brush(heights, W / 2, H / 2, 6, 1);
  const before = sum(heights);
  const peak = Math.max(...heights);
  const scratch = new Float32Array(W * H);
  for (let i = 0; i < 200; i++) slump(heights, scratch);
  expect(sum(heights)).toBeCloseTo(before, 2);
  expect(Math.max(...heights)).toBeLessThan(peak);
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
