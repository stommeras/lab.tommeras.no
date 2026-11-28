// The day's meals in order, as [hour, minute, name]. Each meal lasts until the next one starts, and the last one
// lasts past midnight until breakfast.
export const MEALS = [
  [7, 0, 'frokost'],
  [9, 0, 'andre frokost'],
  [11, 0, 'elevenses'],
  [13, 0, 'lunsj'],
  [16, 0, 'ettermiddagste'],
  [18, 0, 'middag'],
  [21, 0, 'kveldsmat'],
] as const;

const DAY = 24 * 60;

// The meal at a given minute of the day, the next meal, and the minutes until it starts
export function mealAt(minute: number) {
  const starts = MEALS.map(([h, m]) => h * 60 + m);
  let i = starts.findLastIndex((start) => start <= minute);
  if (i === -1) i = MEALS.length - 1;
  const next = (i + 1) % MEALS.length;
  return { now: MEALS[i][2], next: MEALS[next][2], minutesLeft: (starts[next] - minute + DAY) % DAY };
}
