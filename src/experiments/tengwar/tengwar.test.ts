/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { svg, transliterate, type Sign, type Word } from './tengwar';

// One sign as text: the glyph, then +tehta and = for a bar
const show = (sign: Sign) =>
  'latin' in sign ? sign.latin : sign.glyph + (sign.tehta ? `+${sign.tehta}` : '') + (sign.bar ? '=' : '');
const read = (text: string) => transliterate(text).map((word) => (word === '\n' ? '\n' : word.map(show).join(' ')));

test('a vowel goes over the consonant after it, or a carrier', () => {
  expect(read('gate')).toEqual(['ungwe tinco+a carrier+e']);
  expect(read('bok')).toEqual(['umbar quesse+o']);
});

test('a second vowel in a row gets its own carrier', () => {
  expect(read('sau')).toEqual(['silme carrier+a carrier+u']);
});

test('silme turns upside down when it carries a tehta', () => {
  expect(read('se ost')).toEqual(['silme carrier+e', 'silme-nuquerna+o tinco']);
});

test('rómen before a vowel, óre before a consonant or at the end', () => {
  expect(read('rar ord')).toEqual(['romen ore+a', 'ore+o ando']);
});

test('æ, ø and å have their own tehtar', () => {
  expect(read('blåbærsyltetøy')).toEqual(['umbar lambe umbar+å ore+æ silme lambe+y tinco tinco+e carrier+ø carrier+y']);
});

test('a doubled consonant is one tengwa with a bar under it', () => {
  expect(read('takk')).toEqual(['tinco quesse+a=']);
  expect(read('alle')).toEqual(['lambe+a= carrier+e']);
});

test('digraphs for single sounds', () => {
  expect(read('skjære sjø kjøtt gjest sang')).toEqual([
    'harma romen+æ carrier+e',
    'harma carrier+ø',
    'calma tinco+ø=',
    'anna silme-nuquerna+e tinco',
    'silme nwalme+a',
  ]);
});

test('accents, case, punctuation and line breaks', () => {
  expect(read('Kafé, ÖL!\nja. x 7')).toEqual([
    'quesse formen+a carrier+e pusta',
    'lambe+ø !',
    '\n',
    'anna carrier+a dobbel-pusta',
    'quesse silme',
    '7',
  ]);
});

test('text the mode does not cover is escaped in the SVG', () => {
  expect(svg([{ latin: '<' }])).toContain('&#60;');
});

// The demo draws each path with a dash, and a dash pattern restarts at every subpath
test('every path in the SVG is one subpath', () => {
  const ds = [...svg(transliterate('møte')[0] as Word).matchAll(/ d="([^"]*)"/g)].map((match) => match[1]);
  expect(ds.length).toBeGreaterThan(2);
  for (const d of ds) expect(d.match(/M/g)?.length ?? 0).toBeLessThanOrEqual(1);
});

test('rr before a vowel is rómen, x doubles as two tengwar, nng is a doubled n', () => {
  expect(read('berre xx inngang')).toEqual([
    'umbar romen+e= carrier+e',
    'quesse silme quesse silme',
    'numen+i= ungwe nwalme+a',
  ]);
});

test('decomposed accents, emoji and case outside the mode', () => {
  expect(read('é 😀 Ç')).toEqual(['carrier+e', '😀', 'Ç']);
});
