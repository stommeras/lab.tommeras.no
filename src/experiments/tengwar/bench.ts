import { box, mix, type BenchObject, type Cuboid } from '../../lib/bench';

// A stone tablet with two tengwar carved into its front: parma and númen. The tehtar above them, three dots for a and
// an accent for e, and the stem that reaches below the line make it read as tengwar and not as Latin letters
const glyphs = [
  ['..o..', '.o.o.', '.....', '#.##.', '##..#', '#...#', '##..#', '#.##.', '#....', '#....'],
  ['....o..', '...o...', '.......', '.##.##.', '#..#..#', '#..#..#', '#..#..#', '#..#..#', '.......', '.......'],
];

const stone = mix('var(--muted)', 'var(--white)', 55);
const base = mix('var(--muted)', 'var(--white)', 75);
// Dark carving on the light stone, in both schemes
const ink = 'light-dark(var(--fg), var(--bg))';
const FRONT = 7;
const GAP = 2;
const TOP = 17;

const carving: Cuboid[] = [];
let x = 4;
for (const glyph of glyphs) {
  glyph.forEach((row, line) =>
    [...row].forEach((cell, dx) => {
      if (cell !== '.') carving.push(box([x + dx, FRONT, TOP - line], [1, 1, 1], cell === 'o' ? 'var(--pink)' : ink));
    }),
  );
  x += glyph[0].length + GAP;
}

export default {
  parts: [box([0, 0, 0], [x + 4 - GAP, 15, 3], base), box([2, 4, 3], [x - GAP, 4, 17], stone), ...carving],
} satisfies BenchObject;
