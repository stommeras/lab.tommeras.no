import { box, cylinder, mix, type BenchObject, type Cuboid } from '../../lib/bench';

// A full breakfast on a plate, and a mug of tea
const food = (hue: number, chroma: number, lightness = 65) =>
  `light-dark(oklch(${lightness}% ${chroma} ${hue}), oklch(${lightness + 12}% ${chroma} ${hue}))`;
const plate = mix('var(--lavender)', 'var(--white)', 20);
const eggWhite = 'var(--white)';
const yolk = food(85, 0.16, 75);
const bacon = food(15, 0.12, 55);
const fat = food(40, 0.06, 80);
const sausage = food(45, 0.09, 45);
const tomato = food(28, 0.18, 55);
const beans = food(55, 0.15, 62);
const tea = food(55, 0.08, 40);
const mug = 'var(--mint)';

const parts: Cuboid[] = [
  ...cylinder([10, 10], 10, 0, 1, plate),
  ...cylinder([10, 10], 10, 1, 1, plate),
  ...cylinder([10, 10], 8.5, 1, 1, 'none'),
  // A fried egg
  ...cylinder([6, 7], 3.4, 1, 1, eggWhite),
  ...cylinder([6, 7], 1.5, 2, 1, yolk),
  // Two rashers of bacon, wavy, with a stripe of fat
  ...[4, 7].flatMap((y) =>
    [0, 1, 2].flatMap((i) => [
      box([10 + 2 * i, y, 1 + (i % 2)], [2, 1, 1], bacon),
      box([10 + 2 * i, y + 1, 1 + (i % 2)], [2, 1, 1], fat),
    ]),
  ),
  // Sausages
  box([11, 10, 1], [6, 2, 2], sausage),
  box([12, 12, 1], [5, 2, 2], sausage),
  // Grilled tomato halves
  ...cylinder([5, 13], 1.8, 1, 2, tomato),
  ...cylinder([8, 15], 1.8, 1, 2, tomato),
  // Beans
  ...cylinder([12, 16], 2, 1, 1, beans),
  // The mug, with tea in it and a handle
  ...cylinder([24, 6], 3, 0, 6, mug),
  ...cylinder([24, 6], 2, 5, 1, tea),
  box([27, 5, 2], [1, 2, 3], mug),
];

export default { parts } satisfies BenchObject;
