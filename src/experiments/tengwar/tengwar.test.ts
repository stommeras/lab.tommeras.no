/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { svg, transliterate, type Sign } from './tengwar';

// One sign as text: the glyph, then +tehta and = for a bar
const show = (sign: Sign) =>
  'latin' in sign ? sign.latin : sign.glyph + (sign.tehta ? `+${sign.tehta}` : '') + (sign.bar ? '=' : '');
const read = (text: string) => transliterate(text).map((word) => (word === '\n' ? '\n' : word.map(show).join(' ')));

test('a vowel goes over the consonant before it, or a carrier', () => {
  expect(read('gate')).toEqual(['ungwe+a tinco+e']);
  expect(read('ord')).toEqual(['carrier+o romen ando']);
  expect(read('bok')).toEqual(['umbar+o quesse']);
});

test('a second vowel in a row gets its own carrier', () => {
  expect(read('sau')).toEqual(['silme-nuquerna+a carrier+u']);
});

test('silme turns upside down when it carries a tehta', () => {
  expect(read('se ost')).toEqual(['silme-nuquerna+e', 'carrier+o silme tinco']);
});

test('æ, ø and å have their own tehtar', () => {
  expect(read('blåbærsyltetøy')).toEqual([
    'umbar lambe+å umbar+æ romen silme-nuquerna+y lambe tinco+e tinco+ø carrier+y',
  ]);
});

test('a doubled consonant is one tengwa with a bar under it', () => {
  expect(read('takk')).toEqual(['tinco+a quesse=']);
  expect(read('alle')).toEqual(['carrier+a lambe+e=']);
});

test('digraphs for single sounds', () => {
  expect(read('skjære sjø kjøtt gjest sang')).toEqual([
    'harma+æ romen+e',
    'harma+ø',
    'calma+ø tinco=',
    'anna+e silme tinco',
    'silme-nuquerna+a nwalme',
  ]);
});

test('accents, case, punctuation and line breaks', () => {
  expect(read('Kafé, ÖL!\nx 7')).toEqual([
    'quesse+a formen+e pusta',
    'carrier+ø lambe dobbel-pusta',
    '\n',
    'quesse silme',
    '7',
  ]);
});

test('text the mode does not cover is escaped in the SVG', () => {
  expect(svg([{ latin: '<' }])).toContain('&#60;');
});
