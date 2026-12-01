// Norwegian to Tengwar in a general-use mode: consonants are tengwar, vowels are tehtar written over the consonant
// after them, or over a short carrier when there is none. The note in index.md explains the choices.

export type Tehta = 'a' | 'e' | 'i' | 'o' | 'u' | 'y' | 'æ' | 'ø' | 'å';

// The primary tengwar as [series, grade]. Series 0 and 1 have their bows on the right, open and closed. Series 2 and
// 3 have them on the left. Grades 1 and 2 have a stem below the line, 3 and 4 a stem above it, 5 and 6 a short one.
// Grades 2, 4 and 5 have two bows, the others one.
const PRIMARY = {
  tinco: [0, 1],
  parma: [1, 1],
  calma: [2, 1],
  quesse: [3, 1],
  ando: [0, 2],
  umbar: [1, 2],
  ungwe: [3, 2],
  formen: [1, 3],
  harma: [2, 3],
  ampa: [1, 4],
  numen: [0, 5],
  malta: [1, 5],
  nwalme: [3, 5],
  ore: [0, 6],
  vala: [1, 6],
  anna: [2, 6],
} as const satisfies Record<string, [number, number]>;

// The rest have shapes of their own, drawn in a box 8 wide with the line at y = 10
const OTHER = {
  romen:
    'M0,1.6 C0.8,-0.4 3.4,0 3.6,2.2 C3.9,5 1.2,6.4 1.8,8.8 C2.3,10.8 5.2,10.4 5.6,8.2 C6,6 3.6,3.6 6.4,1.1 C7.1,0.5 8,0.7 8,1.7',
  lambe: 'M8.4,1.9 C8,0.4 6,0 3.4,0.5 L0.4,0.5 M3.4,0.5 C0.6,1.6 0,4.6 0.5,6.6 C1.2,9.6 5,10.6 8,8.8',
  silme: 'M5.2,0.4 C3.2,0 2.2,1.8 3.3,2.8 C1.2,4 0.6,6 1,7.6 C1.6,10 4.6,10.6 6.2,9.2 C7.4,8 6.6,6.2 5,6.6',
  hyarmen: 'M0.8,0 C3,0.4 4,2.8 5,5.4 L7.6,10 M4.8,5 L0.6,10',
  carrier: 'M1.2,2.4 L1.2,10',
} as const;

const SILME_NUQUERNA = OTHER.silme.replace(
  /(-?[\d.]+),(-?[\d.]+)/g,
  (_, x, y) => `${(8 - +x).toFixed(1)},${(10 - +y).toFixed(1)}`,
);

export type Glyph = keyof typeof PRIMARY | keyof typeof OTHER | 'silme-nuquerna' | 'pusta' | 'dobbel-pusta';

// A tengwa with an optional tehta over it and bar under it, or a character the mode doesn't cover, shown as is
export type Tengwa = { glyph: Glyph; tehta?: Tehta; bar?: true };
export type Sign = Tengwa | { latin: string };
export type Word = Sign[];

const LETTERS: Record<string, Glyph[]> = {
  skj: ['harma'],
  sj: ['harma'],
  kj: ['calma'],
  tj: ['calma'],
  gj: ['anna'],
  hj: ['anna'],
  ng: ['nwalme'],
  b: ['umbar'],
  c: ['quesse'],
  d: ['ando'],
  f: ['formen'],
  g: ['ungwe'],
  h: ['hyarmen'],
  j: ['anna'],
  k: ['quesse'],
  l: ['lambe'],
  m: ['malta'],
  n: ['numen'],
  p: ['parma'],
  q: ['quesse'],
  r: ['romen'],
  s: ['silme'],
  t: ['tinco'],
  v: ['ampa'],
  w: ['vala'],
  x: ['quesse', 'silme'],
  z: ['silme'],
};
const DIGRAPHS = Object.keys(LETTERS).filter((key) => key.length > 1);

const VOWELS: Record<string, Tehta> = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', y: 'y', æ: 'æ', ø: 'ø', å: 'å' };
const ACCENTED: Record<string, string> = {
  é: 'e',
  è: 'e',
  ê: 'e',
  ó: 'o',
  ò: 'o',
  ô: 'o',
  à: 'a',
  á: 'a',
  ä: 'æ',
  ö: 'ø',
  ü: 'y',
};

// Returns one word per run of letters. A line break is its own entry, so the visitor's lines stay
export function transliterate(text: string): (Word | '\n')[] {
  const words: (Word | '\n')[] = [];
  // NFC turns a letter typed as base plus combining accent into one character, so é maps to e
  for (const line of text.normalize('NFC').split('\n')) {
    if (words.length) words.push('\n');
    for (const chunk of line.split(/\s+/).filter(Boolean)) words.push(word(chunk));
  }
  return words;
}

function word(chunk: string): Word {
  const signs: Word = [];
  // A vowel waits for the consonant after it. If none comes, it goes on a carrier
  let pending: Tehta | undefined;
  let previous = '';
  const flush = () => {
    if (pending) signs.push({ glyph: 'carrier', tehta: pending });
    pending = undefined;
  };
  // Lowercased one character at a time, so a character the mode doesn't cover keeps its case
  const letter = (at: number) => {
    const char = chunk.charAt(at).toLowerCase();
    return ACCENTED[char] ?? char;
  };

  for (let i = 0; i < chunk.length;) {
    const char = letter(i);
    // The n in nng doubles the n before it, as in inngang, instead of starting ng
    const consonant =
      DIGRAPHS.find((d) => !(d === 'ng' && previous === 'n') && chunk.slice(i, i + d.length).toLowerCase() === d) ??
      (LETTERS[char] ? char : undefined);
    if (consonant) {
      i += consonant.length;
      const last = signs.at(-1);
      // A doubled consonant is one tengwa with a bar under it. x is two tengwar, so xx stays four
      if (
        consonant === previous &&
        LETTERS[consonant].length === 1 &&
        !pending &&
        last &&
        'glyph' in last &&
        !last.bar
      ) {
        last.bar = true;
        // The first r of rr saw an r after it and became óre. Before a vowel the pair is rómen
        if (consonant === 'r' && VOWELS[letter(i)]) last.glyph = 'romen';
        continue;
      }
      // Rómen before a vowel, óre before a consonant or at the end
      const glyphs = consonant === 'r' && !VOWELS[letter(i)] ? (['ore'] as const) : LETTERS[consonant];
      const [first, ...rest] = glyphs.map((glyph): Tengwa => ({ glyph }));
      if (pending) {
        first.tehta = pending;
        // Silme turns upside down to make room for the tehta
        if (first.glyph === 'silme') first.glyph = 'silme-nuquerna';
        pending = undefined;
      }
      signs.push(first, ...rest);
      previous = consonant;
      continue;
    }
    // A whole code point, so an emoji isn't split into two halves of a surrogate pair
    const raw = String.fromCodePoint(chunk.codePointAt(i)!);
    i += raw.length;
    previous = char;
    flush();
    if (VOWELS[char]) pending = VOWELS[char];
    else if (char === ',') signs.push({ glyph: 'pusta' });
    else if (char === '.') signs.push({ glyph: 'dobbel-pusta' });
    else signs.push({ latin: raw });
  }
  flush();
  return signs;
}

// Drawing. Each glyph is stroked paths and filled dots in units where the line is y = 10, the bows sit in 0 to 10,
// stems reach 8 above or below that, and tehtar go above y = -2.

type Point = [number, number];
export interface Shape {
  d: string;
  dots: Point[];
  width: number;
  // Where a tehta goes
  center: number;
}

const BOW = 7;
const DOUBLE_BOW = 5.5;

function bow(left: number, width: number, closed: boolean) {
  const x = (share: number) => (left + width * share).toFixed(1);
  const end = closed ? `${left},9.6` : `${x(0.45)},8.4`;
  return `M${left},0.6 C${x(0.55)},-0.6 ${x(1)},0.8 ${x(1)},4.8 C${x(1)},8.8 ${x(0.5)},10.6 ${end}`;
}

function primary([series, grade]: readonly [number, number]): Shape {
  const double = grade === 2 || grade === 4 || grade === 5;
  const width = double ? 2 * DOUBLE_BOW : BOW;
  let bows = double
    ? bow(0, DOUBLE_BOW, series % 2 === 1) + bow(DOUBLE_BOW - 0.3, DOUBLE_BOW, series % 2 === 1)
    : bow(0, BOW, series % 2 === 1);
  // Series 2 is series 0 turned half a turn, so the open end is at the top. Series 3 is series 1 in a mirror
  if (series >= 2)
    bows = bows.replace(
      /(-?[\d.]+),(-?[\d.]+)/g,
      (_, x, y) => `${(width - +x).toFixed(1)},${series === 2 ? (10 - +y).toFixed(1) : y}`,
    );
  const stemX = series >= 2 ? width : 0;
  const [top, bottom] = grade <= 2 ? [0.6, 18] : grade <= 4 ? [-8, 9.6] : [0.6, 9.6];
  return { d: `M${stemX},${top} L${stemX},${bottom} ${bows}`, dots: [], width, center: width / 2 };
}

export function shape(glyph: Glyph): Shape {
  if (glyph in PRIMARY) return primary(PRIMARY[glyph as keyof typeof PRIMARY]);
  if (glyph === 'pusta') return { d: '', dots: [[1, 6]], width: 2, center: 1 };
  if (glyph === 'dobbel-pusta')
    return {
      d: '',
      dots: [
        [1, 3],
        [1, 8],
      ],
      width: 2,
      center: 1,
    };
  if (glyph === 'carrier') return { d: OTHER.carrier, dots: [], width: 2.4, center: 1.2 };
  const d = glyph === 'silme-nuquerna' ? SILME_NUQUERNA : OTHER[glyph as keyof typeof OTHER];
  return { d, dots: [], width: 8, center: 4 };
}

// A tehta centered over x
export function tehtaShape(tehta: Tehta, x: number): Pick<Shape, 'd' | 'dots'> {
  const acute = (dx: number) => `M${x + dx - 1.2},-2.4 L${x + dx + 1.2},-6`;
  // side 1 bulges to the right, -1 to the left like a c
  const curl = (dx: number, side: 1 | -1) =>
    `M${x + dx - side * 0.6},-6.4 C${x + dx + side * 2},-6.2 ${x + dx + side * 1.6},-3 ${x + dx - side * 0.6},-2.6`;
  switch (tehta) {
    case 'a':
      return {
        d: '',
        dots: [
          [x - 1.6, -3],
          [x + 1.6, -3],
          [x, -5.8],
        ],
      };
    case 'e':
      return { d: acute(0), dots: [] };
    case 'i':
      return { d: '', dots: [[x, -4]] };
    case 'o':
      return { d: curl(0, -1), dots: [] };
    case 'u':
      return { d: curl(0, 1), dots: [] };
    case 'y':
      return {
        d: '',
        dots: [
          [x - 1.4, -4],
          [x + 1.4, -4],
        ],
      };
    case 'æ':
      return { d: acute(-1.2) + acute(1.4), dots: [] };
    case 'ø':
      return { d: curl(-1.4, -1) + curl(1.4, -1), dots: [] };
    case 'å':
      return { d: `M${x - 2},-2.6 L${x},-5.8 L${x + 2},-2.6`, dots: [] };
  }
}

const GAP = 2.2;
const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
// One path per subpath, because a dash pattern restarts at every subpath and the demo draws strokes with a dash
const paths = (d: string) => d.split(/(?=M)/).map((part) => `<path d="${part}"/>`).join('');
const circles = (dots: Point[]) => dots.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y}" r="0.8"/>`).join('');

// One word as an inline SVG. Tehtar get their own class so CSS can color them
export function svg(word: Word): string {
  let x = 0;
  let body = '';
  for (const sign of word) {
    if ('latin' in sign) {
      body += `<text x="${x}" y="10" font-size="12">${escape(sign.latin)}</text>`;
      x += 7 + GAP;
      continue;
    }
    const glyph = shape(sign.glyph);
    body += `<g transform="translate(${x.toFixed(1)} 0)">${paths(glyph.d)}${circles(glyph.dots)}`;
    if (sign.bar) body += `<path d="M0,13 L${glyph.width},13"/>`;
    if (sign.tehta) {
      const tehta = tehtaShape(sign.tehta, glyph.center);
      body += `<g class="tehta">${paths(tehta.d)}${circles(tehta.dots)}</g>`;
    }
    body += '</g>';
    x += glyph.width + GAP;
  }
  const width = Math.max(x - GAP, 1) + 2;
  return `<svg viewBox="-1 -10 ${width.toFixed(1)} 30" width="${(width / 10).toFixed(2)}em" height="3em" aria-hidden="true">${body}</svg>`;
}
