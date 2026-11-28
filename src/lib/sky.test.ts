/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { moonAt, moonPath, sunAt } from './sky';

// Solar noon in Oslo is around 13:20 in summer time and 12:20 in winter time. At noon the sun stands at
// 90° - 59.91° ± 23.44°, due south
test('the sun at noon on the solstices in Oslo', () => {
  const summer = sunAt(new Date('2026-06-21T13:20:00+02:00'));
  expect(summer.altitude).toBeCloseTo(53.5, 0);
  expect(Math.abs(summer.azimuth)).toBeLessThan(2);

  const winter = sunAt(new Date('2026-12-21T12:20:00+01:00'));
  expect(winter.altitude).toBeCloseTo(6.6, 0);
});

test('the sun around sunrise and at midnight in Oslo', () => {
  // Sunrise on 21 June is at 03:54, when the center of the sun is just under the horizon, in the northeast
  const sunrise = sunAt(new Date('2026-06-21T03:54:00+02:00'));
  expect(sunrise.altitude).toBeGreaterThan(-1.5);
  expect(sunrise.altitude).toBeLessThan(0);
  expect(sunrise.azimuth).toBeLessThan(-130);

  expect(sunAt(new Date('2026-12-21T00:20:00+01:00')).altitude).toBeCloseTo(-53.3, 0);
});

test('the moon phase on known new and full moons', () => {
  // The annular solar eclipse on 17 February 2026 and the total lunar eclipse on 3 March 2026
  const newMoon = moonAt(new Date('2026-02-17T12:01:00Z'));
  expect(newMoon.fraction).toBeLessThan(0.01);
  const full = moonAt(new Date('2026-03-03T11:38:00Z'));
  expect(full.fraction).toBeGreaterThan(0.99);
  expect(full.phase).toBeCloseTo(0.5, 1);

  // A week after new moon it is waxing and about half lit
  const firstQuarter = moonAt(new Date('2026-02-24T12:00:00Z'));
  expect(firstQuarter.phase).toBeGreaterThan(0.2);
  expect(firstQuarter.phase).toBeLessThan(0.3);
  expect(firstQuarter.fraction).toBeCloseTo(0.5, 0);
});

test('the lit part of the moon bulges to the right while it waxes', () => {
  expect(moonPath(0.5, 1)).toBe('M0 -1A1 1 0 0 0 0 1A1 1 0 0 0 0 -1Z');
  expect(moonPath(0.1, 1)).toBe('M0 -1A1 1 0 0 1 0 1A0.809 1 0 0 0 0 -1Z');
  expect(moonPath(0.9, 1)).toBe('M0 -1A1 1 0 0 0 0 1A0.809 1 0 0 1 0 -1Z');
});
