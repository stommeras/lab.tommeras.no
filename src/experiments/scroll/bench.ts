import { box, ellipsoid, mix, type BenchObject, type Cuboid } from '../../lib/bench';

// A computer mouse with a pink scroll wheel. The body is the top half of an ellipsoid, with a seam between the buttons.
const shell = mix('var(--muted)', 'var(--white)', 35);
const parts: Cuboid[] = [
  ...ellipsoid([10, 6, 0], [10, 6, 6], ([x, y]) =>
    y === 5 && x < 9 ? mix('var(--muted)', 'var(--white)', 70) : shell,
  ).filter((part) => part.at[2] >= 0),
  box([3, 5, 3], [4, 2, 5], 'none'),
  box([3, 5, 3], [4, 2, 4], 'var(--pink)'),
];

export default { parts } satisfies BenchObject;
