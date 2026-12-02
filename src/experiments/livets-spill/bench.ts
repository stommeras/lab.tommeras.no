import { box, mix, type BenchObject, type Cuboid } from '../../lib/bench';

// A pulsar and a glider on their way across the board, one voxel per cell
const pulsar = [
  '..###...###..',
  '.............',
  '#....#.#....#',
  '#....#.#....#',
  '#....#.#....#',
  '..###...###..',
  '.............',
  '..###...###..',
  '#....#.#....#',
  '#....#.#....#',
  '#....#.#....#',
  '.............',
  '..###...###..',
];
const glider = ['.#.', '..#', '###'];

const FIELD = 21;
const alive = (pattern: string[], x0: number, y0: number) =>
  pattern.flatMap((row, y) =>
    [...row].flatMap((cell, x) => (cell === '#' ? [box([x0 + x, y0 + y, 2], [1, 1, 1], 'var(--mint)')] : [])),
  );

const parts: Cuboid[] = [
  box([0, 0, 0], [FIELD + 2, FIELD + 2, 2], mix('var(--muted)', 'var(--white)', 30)),
  box([1, 1, 1], [FIELD, FIELD, 1], 'var(--white)'),
  ...alive(glider, 2, 2),
  ...alive(pulsar, 7, 7),
];

export default { parts } satisfies BenchObject;
