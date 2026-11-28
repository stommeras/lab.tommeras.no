// What the wall dresses up for on a given date, in the visitor's own time zone

// Whole days since 1970, so a week is always 7 and summer time doesn't shift anything
const dayNumber = (year: number, month: number, date: number) => Date.UTC(year, month, date) / 86_400_000;

// First Sunday of Advent is the fourth Sunday before Christmas Day
const firstAdvent = (year: number) => dayNumber(year, 11, 25 - (new Date(year, 11, 25).getDay() || 7) - 21);

// About two days in five, and always on Christmas Eve
const snows = (year: number, month: number, date: number) =>
  (month === 11 && date === 24) || (Math.imul(dayNumber(year, month, date), 2654435761) >>> 0) % 5 < 2;

export function seasonAt(now: Date) {
  const [year, month, date] = [now.getFullYear(), now.getMonth(), now.getDate()];
  const today = dayNumber(year, month, date);
  const advent = firstAdvent(year);
  const minute = now.getHours() * 60 + now.getMinutes();

  const winter = month === 11 || month <= 1;
  const inAdvent = today >= advent && today <= dayNumber(year, 11, 24);
  // The four candles are lit one Sunday after the other, and burn down a voxel for each week they have been lit
  const candles = [0, 1, 2, 3].map((i) =>
    inAdvent && today >= advent + 7 * i ? Math.floor((today - advent - 7 * i) / 7) : -1,
  );

  const flags = {
    // December through February
    vinter: winter,
    snø: winter && snows(year, month, date),
    // From First Sunday of Advent until tjugendedag, 13 January, when the tree goes out
    jul: today >= advent || (month === 0 && date <= 13),
    advent: inAdvent,
    kalender: month === 11 && date <= 26,
    nyttår: (month === 11 && date === 31 && minute >= 23 * 60 + 30) || (month === 0 && date === 1 && minute < 30),
  };
  return {
    active: new Set(Object.entries(flags).flatMap(([name, on]) => (on ? [name] : []))),
    // How many weeks each candle has burned, or -1 when it isn't lit yet
    candles,
    // Doors open on the advent calendar, and days left until Christmas Eve
    doors: month === 11 ? Math.min(date, 24) : 0,
    daysLeft: month === 11 ? 24 - date : 0,
  };
}
