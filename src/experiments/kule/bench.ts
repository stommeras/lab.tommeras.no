import { cylinder, ellipsoid, mix, type BenchObject, type Vec3 } from '../../lib/bench';

// A globe on a stand, with Fibonacci points painted on its surface so the spirals show
const POINTS = 48;
const RADIUS = 9;
const [cx, cy, cz] = [10, 10, 13];
const golden = Math.PI * (3 - Math.sqrt(5));
const stand = mix('var(--muted)', 'var(--white)', 60);
const globe = 'var(--white)';

const points = Array.from({ length: POINTS }, (_, i) => {
  const z = 1 - (2 * (i + 0.5)) / POINTS;
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(golden * i), r * Math.sin(golden * i), z] as Vec3;
});

// A voxel is a point when the direction to it is within about a voxel of a Fibonacci point
const paint = ([x, y, z]: Vec3) => {
  const [dx, dy, dz] = [x + 0.5 - cx, y + 0.5 - cy, z + 0.5 - cz];
  const length = Math.hypot(dx, dy, dz);
  const near = points.find(([px, py, pz]) => Math.hypot(dx / length - px, dy / length - py, dz / length - pz) < 0.16);
  // From pink at the top to lavender at the bottom, deep enough to show on the light globe in both schemes
  return near ? `oklch(62% 0.16 ${290 + 60 * ((near[2] + 1) / 2)})` : globe;
};

export default {
  parts: [
    ...cylinder([cx, cy], 5, 0, 1, stand),
    ...cylinder([cx, cy], 2, 1, 4, stand),
    ...ellipsoid([cx, cy, cz], RADIUS, paint),
  ],
} satisfies BenchObject;
