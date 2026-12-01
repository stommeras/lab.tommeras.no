/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { seasonAt } from './season';

test('First Sunday of Advent lights the first candle', () => {
  // 29 November 2026 and 27 November 2022, when Christmas Day was a Sunday
  expect(seasonAt(new Date(2026, 10, 28, 12)).active.has('advent')).toBe(false);
  expect(seasonAt(new Date(2026, 10, 29, 12)).candles).toEqual([0, -1, -1, -1]);
  expect(seasonAt(new Date(2022, 10, 27, 12)).candles).toEqual([0, -1, -1, -1]);
  expect(seasonAt(new Date(2022, 10, 26, 12)).active.has('jul')).toBe(false);
});

test('the candles burn down week by week until Christmas Eve', () => {
  expect(seasonAt(new Date(2026, 11, 13, 12)).candles).toEqual([2, 1, 0, -1]);
  expect(seasonAt(new Date(2026, 11, 24, 12)).candles).toEqual([3, 2, 1, 0]);
  expect(seasonAt(new Date(2026, 11, 25, 12)).candles).toEqual([-1, -1, -1, -1]);
});

test('the calendar, Christmas Eve and tjugendedag', () => {
  const eve = seasonAt(new Date(2026, 11, 24, 18));
  expect([eve.doors, eve.daysLeft]).toEqual([24, 0]);
  expect(eve.active.has('snø')).toBe(true);
  expect(seasonAt(new Date(2026, 11, 1)).doors).toBe(1);
  expect(seasonAt(new Date(2027, 0, 13)).active.has('jul')).toBe(true);
  expect(seasonAt(new Date(2027, 0, 14)).active.has('jul')).toBe(false);
  expect(seasonAt(new Date(2027, 1, 28)).active.has('vinter')).toBe(true);
  expect(seasonAt(new Date(2027, 2, 1)).active.size).toBe(0);
});

test("fireworks around midnight on New Year's Eve", () => {
  expect(seasonAt(new Date(2026, 11, 31, 23, 29)).active.has('nyttår')).toBe(false);
  expect(seasonAt(new Date(2026, 11, 31, 23, 30)).active.has('nyttår')).toBe(true);
  expect(seasonAt(new Date(2027, 0, 1, 0, 29)).active.has('nyttår')).toBe(true);
});
