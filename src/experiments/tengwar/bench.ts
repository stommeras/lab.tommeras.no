import { box, mix, type BenchObject } from '../../lib/bench';

// A slate with one tengwa carved into it, parma with a tehta over it
const slate = mix('var(--muted)', 'var(--surface)', 55);
const ink = 'var(--fg)';

export default {
  parts: [
    box([0, 0, 0], [12, 4, 16], slate),
    box([3, 3, 3], [1, 1, 9], ink),
    box([4, 3, 10], [3, 1, 1], ink),
    box([7, 3, 7], [1, 1, 3], ink),
    box([4, 3, 6], [3, 1, 1], ink),
    box([5, 3, 13], [1, 1, 1], 'var(--pink)'),
  ],
} satisfies BenchObject;
