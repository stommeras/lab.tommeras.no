import { box, mix, type BenchObject } from '../../lib/bench';

// A stone tablet on a base, with parma and an e tehta carved into its front. The base gives it a footprint big
// enough to hover
const stone = mix('var(--muted)', 'var(--surface)', 55);
const base = mix('var(--muted)', 'var(--surface)', 75);
const ink = 'var(--fg)';
const FRONT = 7;

export default {
  parts: [
    box([0, 0, 0], [22, 15, 3], base),
    box([3, 4, 3], [16, 4, 20], stone),
    // Parma: a stem from below the line and a closed bow on the right
    box([7, FRONT, 6], [1, 1, 12], ink),
    box([8, FRONT, 17], [5, 1, 1], ink),
    box([13, FRONT, 13], [1, 1, 4], ink),
    box([8, FRONT, 12], [5, 1, 1], ink),
    box([10, FRONT, 20], [1, 1, 1], 'var(--pink)'),
    box([11, FRONT, 21], [1, 1, 1], 'var(--pink)'),
  ],
} satisfies BenchObject;
