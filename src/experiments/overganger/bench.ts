import { box, mix, type BenchObject } from '../../lib/bench';

// Two pages with an arrow between them. The title is a small line on the first page and grows into the heading on
// the second, the way the transition moves it
const paper = 'light-dark(var(--surface), var(--fg))';
const text = mix('var(--muted)', 'var(--bg)', 50);
const title = mix('var(--lavender)', 'var(--bg)', 70);
const arrow = 'var(--pink)';
const SECOND = 17;

export default {
  parts: [
    box([0, 0, 0], [10, 12, 1], paper),
    ...[2, 4, 6, 8, 10].map((y) => box([2, y, 1], [y % 4 ? 6 : 4, 1, 1], y === 6 ? title : text)),
    box([11, 5, 0], [3, 2, 1], arrow),
    ...[0, 1, 2].map((i) => box([14 + i, 3 + i, 0], [1, 6 - 2 * i, 1], arrow)),
    box([SECOND, 0, 0], [10, 12, 1], paper),
    box([SECOND + 2, 2, 1], [6, 2, 1], title),
    ...[6, 8, 10].map((y) => box([SECOND + 2, y, 1], [y === 10 ? 4 : 6, 1, 1], text)),
  ],
} satisfies BenchObject;
