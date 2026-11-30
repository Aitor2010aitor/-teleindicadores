import { ATOCHA_AMBER_GLYPHS, ATOCHA_GREEN_GLYPHS } from './atochaDotFont';

/**
 * 14-row LED dot-matrix glyph builder for Metrovalencia station boards.
 * Supports uppercase A-Z, digits 0-9, Valencian/Spanish accents, and lowercase a-z
 * for mixed-case notice messages (e.g. "Sense avisos nous de moment.").
 */

const LOWERCASE_14: Record<string, string[]> = {
  a: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.#####.',
    '.....##',
    '.######',
    '##...##',
    '##...##',
    '##..###',
    '.####.#',
    '.......',
    '.......',
    '.......',
  ],
  b: [
    '##.....',
    '##.....',
    '##.....',
    '##.....',
    '######.',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '######.',
    '.......',
    '.......',
    '.......',
  ],
  c: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.#####.',
    '##...##',
    '##.....',
    '##.....',
    '##.....',
    '##...##',
    '.#####.',
    '.......',
    '.......',
    '.......',
  ],
  d: [
    '.....##',
    '.....##',
    '.....##',
    '.....##',
    '.######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '.######',
    '.......',
    '.......',
    '.......',
  ],
  e: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.#####.',
    '##...##',
    '#######',
    '##.....',
    '##.....',
    '##...##',
    '.#####.',
    '.......',
    '.......',
    '.......',
  ],
  f: [
    '..####',
    '.##...',
    '.##...',
    '#####.',
    '.##...',
    '.##...',
    '.##...',
    '.##...',
    '.##...',
    '.##...',
    '.##...',
    '......',
    '......',
    '......',
  ],
  g: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '.######',
    '.....##',
    '.....##',
    '##..##.',
    '.####..',
  ],
  h: [
    '##.....',
    '##.....',
    '##.....',
    '##.....',
    '######.',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '.......',
    '.......',
    '.......',
  ],
  i: [
    '..',
    '##',
    '..',
    '..',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '..',
    '..',
    '..',
  ],
  j: [
    '...##',
    '...##',
    '.....',
    '.....',
    '...##',
    '...##',
    '...##',
    '...##',
    '...##',
    '...##',
    '...##',
    '...##',
    '##.##',
    '.###.',
  ],
  k: [
    '##....',
    '##....',
    '##....',
    '##....',
    '##..##',
    '##.##.',
    '####..',
    '####..',
    '##.##.',
    '##..##',
    '##..##',
    '......',
    '......',
    '......',
  ],
  l: [
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '..',
    '..',
    '..',
  ],
  m: [
    '..........',
    '..........',
    '..........',
    '..........',
    '#########.',
    '##..##..##',
    '##..##..##',
    '##..##..##',
    '##..##..##',
    '##..##..##',
    '##..##..##',
    '..........',
    '..........',
    '..........',
  ],
  n: [
    '.......',
    '.......',
    '.......',
    '.......',
    '######.',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '.......',
    '.......',
    '.......',
  ],
  o: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.#####.',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '.#####.',
    '.......',
    '.......',
    '.......',
  ],
  p: [
    '.......',
    '.......',
    '.......',
    '.......',
    '######.',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '######.',
    '##.....',
    '##.....',
    '##.....',
    '##.....',
  ],
  q: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '.######',
    '.....##',
    '.....##',
    '.....##',
    '.....##',
  ],
  r: [
    '......',
    '......',
    '......',
    '......',
    '##.###',
    '###.##',
    '##....',
    '##....',
    '##....',
    '##....',
    '##....',
    '......',
    '......',
    '......',
  ],
  s: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.#####.',
    '##...##',
    '##.....',
    '.#####.',
    '.....##',
    '##...##',
    '.#####.',
    '.......',
    '.......',
    '.......',
  ],
  t: [
    '.....',
    '.##..',
    '.##..',
    '#####',
    '.##..',
    '.##..',
    '.##..',
    '.##..',
    '.##..',
    '.##..',
    '..###',
    '.....',
    '.....',
    '.....',
  ],
  u: [
    '.......',
    '.......',
    '.......',
    '.......',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##..###',
    '.####.#',
    '.......',
    '.......',
    '.......',
  ],
  v: [
    '.......',
    '.......',
    '.......',
    '.......',
    '##...##',
    '##...##',
    '##...##',
    '.##.##.',
    '.##.##.',
    '..###..',
    '...#...',
    '.......',
    '.......',
    '.......',
  ],
  w: [
    '..........',
    '..........',
    '..........',
    '..........',
    '##......##',
    '##..##..##',
    '##..##..##',
    '##..##..##',
    '.########.',
    '.###..###.',
    '..#....#..',
    '..........',
    '..........',
    '..........',
  ],
  x: [
    '.......',
    '.......',
    '.......',
    '.......',
    '##...##',
    '.##.##.',
    '..###..',
    '..###..',
    '.##.##.',
    '##...##',
    '##...##',
    '.......',
    '.......',
    '.......',
  ],
  y: [
    '.......',
    '.......',
    '.......',
    '.......',
    '##...##',
    '##...##',
    '##...##',
    '.##.##.',
    '..###..',
    '...#...',
    '..##...',
    '.##....',
    '##.....',
    '.......',
  ],
  z: [
    '.......',
    '.......',
    '.......',
    '.......',
    '#######',
    '....##.',
    '...##..',
    '..##...',
    '.##....',
    '##.....',
    '#######',
    '.......',
    '.......',
    '.......',
  ],
};

function withLowerAccent(
  baseKey: string,
  accent: 'acute' | 'grave' | 'diaeresis' | 'tilde'
): string[] {
  const base = LOWERCASE_14[baseKey];
  if (!base) return LOWERCASE_14['a'];
  const w = base[0]?.length ?? 7;
  const mid = Math.floor(w / 2);
  const makeRow = (cols: number[]) => {
    const arr = Array.from({ length: w }, () => '.');
    for (const c of cols) {
      if (c >= 0 && c < w) arr[c] = '#';
    }
    return arr.join('');
  };
  const copy = [...base];
  if (accent === 'acute') {
    copy[1] = makeRow([mid, mid + 1]);
    copy[2] = makeRow([mid - 1, mid]);
  } else if (accent === 'grave') {
    copy[1] = makeRow([mid - 1, mid]);
    copy[2] = makeRow([mid, mid + 1]);
  } else if (accent === 'diaeresis') {
    copy[1] = makeRow([mid - 2, mid - 1, mid + 1, mid + 2]);
    copy[2] = makeRow([mid - 2, mid - 1, mid + 1, mid + 2]);
  } else {
    copy[1] = makeRow([mid - 2, mid - 1, mid + 2]);
    copy[2] = makeRow([mid - 3, mid, mid + 1]);
  }
  return copy;
}

const LOWER_ACCENTS: Record<string, string[]> = {
  á: withLowerAccent('a', 'acute'),
  à: withLowerAccent('a', 'grave'),
  é: withLowerAccent('e', 'acute'),
  è: withLowerAccent('e', 'grave'),
  í: [
    '..##',
    '.##.',
    '....',
    '....',
    '.##.',
    '.##.',
    '.##.',
    '.##.',
    '.##.',
    '.##.',
    '.##.',
    '....',
    '....',
    '....',
  ],
  ó: withLowerAccent('o', 'acute'),
  ò: withLowerAccent('o', 'grave'),
  ú: withLowerAccent('u', 'acute'),
  ü: withLowerAccent('u', 'diaeresis'),
  ñ: withLowerAccent('n', 'tilde'),
  ç: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.#####.',
    '##...##',
    '##.....',
    '##.....',
    '##...##',
    '.#####.',
    '...##..',
    '..##...',
    '.......',
    '.......',
  ],
};

function shiftUpperRowsForNotice(rows: string[]): string[] {
  // ATOCHA_GREEN_GLYPHS has 14 rows: 3 accent rows + 11 cap rows (rows 3..13).
  // Align cap baseline at row 10 so lowercase descenders have room in rows 11..13.
  const blank = '.'.repeat(rows[0]?.length ?? 4);
  return [
    rows[1] ?? blank,
    rows[2] ?? blank,
    rows[3] ?? blank,
    rows[4] ?? blank,
    rows[5] ?? blank,
    rows[6] ?? blank,
    rows[7] ?? blank,
    rows[8] ?? blank,
    rows[9] ?? blank,
    rows[10] ?? blank,
    rows[11] ?? blank,
    rows[12] ?? blank,
    rows[13] ?? blank,
    blank,
  ];
}

export function buildValenciaDotMatrix(
  text: string,
  variant: 'amber18' | 'green14' | 'notice14',
  charGap = 2
): { grid: boolean[][]; totalCols: number; totalRows: number } {
  const totalRows = variant === 'amber18' ? 18 : 14;
  const grid: boolean[][] = Array.from({ length: totalRows }, () => []);

  if (!text) {
    return { grid, totalCols: 0, totalRows };
  }

  const normalized = variant === 'notice14' ? text : text.toUpperCase();

  let cursor = 0;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    let glyph: string[] | undefined;

    if (variant === 'amber18') {
      glyph = ATOCHA_AMBER_GLYPHS[ch] ?? ATOCHA_AMBER_GLYPHS[' '];
    } else if (variant === 'green14') {
      glyph = ATOCHA_GREEN_GLYPHS[ch] ?? ATOCHA_GREEN_GLYPHS[' '];
    } else {
      if (LOWERCASE_14[ch]) {
        glyph = LOWERCASE_14[ch];
      } else if (LOWER_ACCENTS[ch]) {
        glyph = LOWER_ACCENTS[ch];
      } else {
        const up = ch.toUpperCase();
        const baseUpper = ATOCHA_GREEN_GLYPHS[up] ?? ATOCHA_GREEN_GLYPHS[' '];
        glyph =
          ch === '.' || ch === ',' || ch === ':' || ch === ';'
            ? [
                baseUpper[0],
                baseUpper[1],
                baseUpper[2],
                baseUpper[3],
                baseUpper[4],
                baseUpper[5],
                baseUpper[6],
                baseUpper[7],
                baseUpper[8],
                baseUpper[9] ?? '.',
                baseUpper[10] ?? '.',
                '.'.repeat(baseUpper[0]?.length ?? 2),
                '.'.repeat(baseUpper[0]?.length ?? 2),
                '.'.repeat(baseUpper[0]?.length ?? 2),
              ]
            : shiftUpperRowsForNotice(baseUpper);
        if (ch === '.' || ch === ',') {
          const w = baseUpper[0]?.length ?? 2;
          const empty = '.'.repeat(w);
          if (ch === '.') {
            glyph = [
              empty, empty, empty, empty, empty, empty, empty, empty, empty,
              '##', '##', empty, empty, empty,
            ];
          } else {
            glyph = [
              empty, empty, empty, empty, empty, empty, empty, empty, empty,
              '##', '##', '#.', empty, empty,
            ];
          }
        }
      }
    }

    const gWidth = glyph[0]?.length ?? 4;

    if (i > 0 && ch !== ' ' && normalized[i - 1] !== ' ') {
      for (let g = 0; g < charGap; g++) {
        for (let r = 0; r < totalRows; r++) {
          grid[r].push(false);
        }
        cursor++;
      }
    }

    for (let c = 0; c < gWidth; c++) {
      for (let r = 0; r < totalRows; r++) {
        grid[r].push((glyph[r]?.[c] ?? '.') === '#');
      }
      cursor++;
    }
  }

  return { grid, totalCols: cursor, totalRows };
}
