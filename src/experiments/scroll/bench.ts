import { box, mix, type BenchObject, type Cuboid } from '../../lib/bench';

// A paper scroll, half unrolled: a thick roll at one end, a thin one at the other, and lines of text between them
const paper = mix('var(--peach)', 'var(--white)', 20);
const rolled = mix('var(--peach)', 'var(--white)', 35);
// --muted is light in dark mode, so the knobs and the text mix toward --bg there to stay darker than the paper
const wood = `light-dark(${mix('var(--peach)', 'var(--muted)', 70)}, ${mix('var(--peach)', 'var(--bg)', 55)})`;
const ink = `light-dark(${mix('var(--muted)', 'var(--white)', 60)}, ${mix('var(--bg)', 'var(--white)', 55)})`;

// A cylinder lying along y, with its circle in the x-z plane around (cx, cz)
function roller(cx: number, cz: number, radius: number, y: number, length: number, color: string) {
  const parts: Cuboid[] = [];
  for (let i = -Math.ceil(radius); i < Math.ceil(radius); i++) {
    const half = Math.round(Math.sqrt(radius ** 2 - (i + 0.5) ** 2));
    if (half > 0) parts.push(box([cx + i, y, cz - half], [1, length, 2 * half], color));
  }
  return parts;
}

// A roller with a wooden knob at each end. Its center height is its own half-height, so it rests on the mat
const scrollEnd = (cx: number, radius: number) => {
  const cz = Math.round(Math.sqrt(radius ** 2 - 0.25));
  return [...roller(cx, cz, radius, 2, 16, rolled), ...roller(cx, cz, 2, 0, 2, wood), ...roller(cx, cz, 2, 18, 2, wood)];
};

const parts: Cuboid[] = [box([7, 2, 0], [21, 16, 1], paper), ...scrollEnd(4, 3.5), ...scrollEnd(30, 2.5)];

// The heading in pink, then lines of text of uneven length
parts.push(box([10, 4, 0], [1, 9, 1], 'var(--pink)'));
[13, 11, 14, 8, 12, 13, 6].forEach((length, row) => parts.push(box([13 + 2 * row, 4, 0], [1, length, 1], ink)));

export default { parts } satisfies BenchObject;
