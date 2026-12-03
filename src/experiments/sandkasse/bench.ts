import { box, mix, type BenchObject, type Cuboid } from '../../lib/bench';

// A wooden box of sand with a lake, a hill and a snowy top, in the projector's colors
const W = 22;
const D = 16;
const wood = mix('var(--peach)', 'var(--muted)', 70);

// Height in voxels above the floor of the box: a hill toward the back right, a hollow at the front left
const sand = (x: number, y: number) =>
  Math.round(
    2 + 4 * Math.exp(-((x - 15) ** 2 + (y - 5) ** 2) / 18) - 2 * Math.exp(-((x - 6) ** 2 + (y - 11) ** 2) / 14),
  );
// The water's surface in voxels, just below the flat sand, so only the hollow holds water
const WATER = 1;
const color = (z: number) =>
  z < 3 ? mix('var(--peach)', 'var(--white)', 60) : z < 4 ? 'var(--mint)' : z < 6 ? 'var(--peach)' : 'var(--white)';

const parts: Cuboid[] = [box([0, 0, 0], [W + 2, D + 2, 4], wood), box([1, 1, 1], [W, D, 3], 'none')];
for (let x = 0; x < W; x++)
  for (let y = 0; y < D; y++) {
    const h = Math.max(1, sand(x, y));
    parts.push(box([x + 1, y + 1, 1], [1, 1, h], color(h)));
    if (h < WATER + 1) parts.push(box([x + 1, y + 1, 1 + h], [1, 1, WATER + 1 - h], 'var(--lavender)'));
  }

export default { parts } satisfies BenchObject;
