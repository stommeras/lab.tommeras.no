/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { mealAt } from './meals';

const at = (h: number, m = 0) => mealAt(h * 60 + m);

test('a meal starts on its minute', () => {
  expect(at(7)).toEqual({ now: 'frokost', next: 'andre frokost', minutesLeft: 120 });
  expect(at(8, 59)).toEqual({ now: 'frokost', next: 'andre frokost', minutesLeft: 1 });
  expect(at(16, 30)).toEqual({ now: 'ettermiddagste', next: 'middag', minutesLeft: 90 });
});

test('supper wraps past midnight to breakfast', () => {
  expect(at(21)).toEqual({ now: 'kveldsmat', next: 'frokost', minutesLeft: 600 });
  expect(at(23, 59)).toEqual({ now: 'kveldsmat', next: 'frokost', minutesLeft: 421 });
  expect(at(0)).toEqual({ now: 'kveldsmat', next: 'frokost', minutesLeft: 420 });
  expect(at(6, 59)).toEqual({ now: 'kveldsmat', next: 'frokost', minutesLeft: 1 });
});
