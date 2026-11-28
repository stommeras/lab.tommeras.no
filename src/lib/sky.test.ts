/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { moonAt, moonPath, sunAt, sunTimes } from './sky';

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

const clock = (date: Date | null) =>
  date?.toLocaleTimeString('nb-NO', { timeZone: 'Europe/Oslo', hour: '2-digit', minute: '2-digit' });

// From the almanac at timeanddate.com, which the formulas match to within a couple of minutes
test('sunrise and sunset on the solstices in Oslo', () => {
  const minutes = (date: Date | null, hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    const [ch, cm] = clock(date)!.split(':').map(Number);
    return Math.abs(ch * 60 + cm - (h * 60 + m));
  };
  const summer = sunTimes(new Date('2026-06-21T12:00:00+02:00'));
  expect(minutes(summer.rise, '03:54')).toBeLessThanOrEqual(3);
  expect(minutes(summer.set, '22:44')).toBeLessThanOrEqual(3);
  const winter = sunTimes(new Date('2026-12-21T12:00:00+01:00'));
  expect(minutes(winter.rise, '09:18')).toBeLessThanOrEqual(3);
  expect(minutes(winter.set, '15:12')).toBeLessThanOrEqual(3);
});

test('the times are for the solar noon nearest to the date', () => {
  // At 23:00 the noon that day is nearer than the one the next day, so the sun has already set
  const date = new Date('2026-12-21T23:00:00+01:00');
  const { noon, rise, set } = sunTimes(date);
  expect(Math.abs(noon.getTime() - date.getTime())).toBeLessThan(12 * 3_600_000);
  expect(rise!.getTime()).toBeLessThan(noon.getTime());
  expect(set!.getTime()).toBeLessThan(date.getTime());
});

test('no sunrise or sunset in midnight sun and polar night', () => {
  const tromsø = { lat: 69.65, lng: 18.96 };
  expect(sunTimes(new Date('2026-06-21T12:00:00+02:00'), tromsø)).toMatchObject({ rise: null, set: null });
  expect(sunTimes(new Date('2026-12-21T12:00:00+01:00'), tromsø)).toMatchObject({ rise: null, set: null });
  expect(sunAt(new Date('2026-06-21T00:45:00+02:00'), tromsø).altitude).toBeGreaterThan(0);
});
