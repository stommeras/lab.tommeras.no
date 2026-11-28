import { cylinder, mix, type BenchObject } from '../../lib/bench';

// A plate with a cup of tea
export default {
  parts: [
    ...cylinder([8, 8], 8, 0, 1, mix('var(--surface)', 'var(--muted)', 80)),
    ...cylinder([8, 8], 3, 1, 4, 'var(--peach)'),
  ],
} satisfies BenchObject;
