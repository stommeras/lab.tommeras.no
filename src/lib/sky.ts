// The sun and the moon seen from a place on Earth, after the formulas in SunCalc (github.com/mourner/suncalc), which
// take them from Astronomy Answers. Good to about a degree, which is plenty for a window on the front page.

const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;
const J2000_FROM_1970 = 2451545 - 2440588;
const OBLIQUITY = 23.4397 * RAD;
const SUN_DISTANCE_KM = 149_598_000;

export const OSLO = { lat: 59.91, lng: 10.75 };

// Days since the J2000 epoch, noon on 1 January 2000
const days = (date: Date) => date.valueOf() / DAY_MS - 0.5 - J2000_FROM_1970;

const rightAscension = (l: number, b: number) =>
  Math.atan2(Math.sin(l) * Math.cos(OBLIQUITY) - Math.tan(b) * Math.sin(OBLIQUITY), Math.cos(l));
const declination = (l: number, b: number) =>
  Math.asin(Math.sin(b) * Math.cos(OBLIQUITY) + Math.cos(b) * Math.sin(OBLIQUITY) * Math.sin(l));

// The sun's mean anomaly m and ecliptic longitude l
function sunOrbit(d: number) {
  const m = RAD * (357.5291 + 0.98560028 * d);
  const center = RAD * (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 0.0003 * Math.sin(3 * m));
  return { m, l: m + center + RAD * 102.9372 + Math.PI };
}

function sunCoords(d: number) {
  const { l } = sunOrbit(d);
  return { ra: rightAscension(l, 0), dec: declination(l, 0) };
}

function moonCoords(d: number) {
  const l = RAD * (218.316 + 13.176396 * d);
  const m = RAD * (134.963 + 13.064993 * d);
  const f = RAD * (93.272 + 13.22935 * d);
  const lng = l + RAD * 6.289 * Math.sin(m);
  const lat = RAD * 5.128 * Math.sin(f);
  return { ra: rightAscension(lng, lat), dec: declination(lng, lat), dist: 385001 - 20905 * Math.cos(m) };
}

// In degrees. Altitude is above the horizon, and azimuth runs from south (0) toward west (positive)
function position(date: Date, { lat, lng }: typeof OSLO, { ra, dec }: { ra: number; dec: number }) {
  const phi = RAD * lat;
  const hourAngle = RAD * (280.16 + 360.9856235 * days(date)) + RAD * lng - ra;
  const azimuth = Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi));
  const altitude = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngle));
  return { altitude: altitude / RAD, azimuth: azimuth / RAD };
}

export const sunAt = (date: Date, place = OSLO) => position(date, place, sunCoords(days(date)));

// Sunrise and sunset around the solar noon nearest to date, when the top of the sun touches the horizon, refraction
// included. They are null when the sun stays up all day (midnight sun) or down all day (polar night)
const J0 = 0.0009;
const SUNRISE_ALTITUDE = -0.833 * RAD;
export function sunTimes(date: Date, { lat, lng }: typeof OSLO = OSLO) {
  const phi = RAD * lat;
  const lw = (-RAD * lng) / (2 * Math.PI);
  const cycle = Math.round(days(date) - J0 - lw);
  const { m, l } = sunOrbit(J0 + lw + cycle);
  const dec = declination(l, 0);
  const correction = 0.0053 * Math.sin(m) - 0.0069 * Math.sin(2 * l);
  const noon = J0 + lw + cycle + correction;
  const cosHalfDay = (Math.sin(SUNRISE_ALTITUDE) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  const toDate = (d: number) => new Date((d + 0.5 + J2000_FROM_1970) * DAY_MS);
  if (Math.abs(cosHalfDay) > 1) return { noon: toDate(noon), rise: null, set: null };
  const halfDay = Math.acos(cosHalfDay) / (2 * Math.PI);
  return { noon: toDate(noon), rise: toDate(noon - halfDay), set: toDate(noon + halfDay) };
}

// Phase runs from 0 (new) through 0.5 (full) back to 1, and fraction is how much of the disc is lit
export function moonAt(date: Date, place = OSLO) {
  const d = days(date);
  const sun = sunCoords(d);
  const moon = moonCoords(d);
  const elongation = Math.acos(
    Math.sin(sun.dec) * Math.sin(moon.dec) + Math.cos(sun.dec) * Math.cos(moon.dec) * Math.cos(sun.ra - moon.ra),
  );
  const incidence = Math.atan2(
    SUN_DISTANCE_KM * Math.sin(elongation),
    moon.dist - SUN_DISTANCE_KM * Math.cos(elongation),
  );
  const angle = Math.atan2(
    Math.cos(sun.dec) * Math.sin(sun.ra - moon.ra),
    Math.sin(sun.dec) * Math.cos(moon.dec) - Math.cos(sun.dec) * Math.sin(moon.dec) * Math.cos(sun.ra - moon.ra),
  );
  return {
    ...position(date, place, moon),
    fraction: (1 + Math.cos(incidence)) / 2,
    phase: 0.5 + (0.5 * incidence * Math.sign(angle || 1)) / Math.PI,
  };
}

// SVG path data for the lit part of a moon of radius r around the origin, as seen from the northern hemisphere, where
// a waxing moon is lit on the right
export function moonPath(phase: number, r: number) {
  const waxing = phase < 0.5 ? 1 : 0;
  const terminator = Math.abs(Math.cos(phase * 2 * Math.PI)) * r;
  const crescent = Math.abs(phase - 0.5) > 0.25;
  const f = (n: number) => +n.toFixed(3);
  return `M0 ${-r}A${r} ${r} 0 0 ${waxing} 0 ${r}A${f(terminator)} ${r} 0 0 ${crescent ? 1 - waxing : waxing} 0 ${-r}Z`;
}
