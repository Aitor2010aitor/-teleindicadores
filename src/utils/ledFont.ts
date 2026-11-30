export type ArrowDirection = 'down' | 'up' | 'left' | 'right';
export type ArrowPlacement = 'both' | 'left' | 'right' | 'none';

/**
 * Each glyph is an array of 7 strings (rows 0..6),
 * where '#' is a lit LED and '.' is an unlit LED.
 * All rows within a single glyph must have the same character length.
 */
const GLYPHS: Record<string, string[]> = {
  // Uppercase A-Z (5x7 Metro LED Matrix, matching P. HORTA reference)
  A: [
    '.###.',
    '#...#',
    '#...#',
    '#####',
    '#...#',
    '#...#',
    '#...#',
  ],
  B: [
    '####.',
    '#...#',
    '#...#',
    '####.',
    '#...#',
    '#...#',
    '####.',
  ],
  C: [
    '.###.',
    '#...#',
    '#....',
    '#....',
    '#....',
    '#...#',
    '.###.',
  ],
  D: [
    '####.',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '####.',
  ],
  E: [
    '#####',
    '#....',
    '#....',
    '####.',
    '#....',
    '#....',
    '#####',
  ],
  F: [
    '#####',
    '#....',
    '#....',
    '####.',
    '#....',
    '#....',
    '#....',
  ],
  G: [
    '.###.',
    '#...#',
    '#....',
    '#.###',
    '#...#',
    '#...#',
    '.###.',
  ],
  H: [
    '#...#',
    '#...#',
    '#...#',
    '#####',
    '#...#',
    '#...#',
    '#...#',
  ],
  I: [
    '###',
    '.#.',
    '.#.',
    '.#.',
    '.#.',
    '.#.',
    '###',
  ],
  J: [
    '..###',
    '....#',
    '....#',
    '....#',
    '#...#',
    '#...#',
    '.###.',
  ],
  K: [
    '#...#',
    '#..#.',
    '#.#..',
    '##...',
    '#.#..',
    '#..#.',
    '#...#',
  ],
  L: [
    '#....',
    '#....',
    '#....',
    '#....',
    '#....',
    '#....',
    '#####',
  ],
  M: [
    '#...#',
    '##.##',
    '#.#.#',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
  ],
  N: [
    '#...#',
    '##..#',
    '#.#.#',
    '#..##',
    '#...#',
    '#...#',
    '#...#',
  ],
  O: [
    '.###.',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],
  P: [
    '####.',
    '#...#',
    '#...#',
    '####.',
    '#....',
    '#....',
    '#....',
  ],
  Q: [
    '.###.',
    '#...#',
    '#...#',
    '#...#',
    '#.#.#',
    '#..#.',
    '.##.#',
  ],
  R: [
    '####.',
    '#...#',
    '#...#',
    '####.',
    '#.#..',
    '#..#.',
    '#...#',
  ],
  S: [
    '.####',
    '#....',
    '#....',
    '.###.',
    '....#',
    '....#',
    '####.',
  ],
  T: [
    '#####',
    '..#..',
    '..#..',
    '..#..',
    '..#..',
    '..#..',
    '..#..',
  ],
  U: [
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],
  V: [
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '.#.#.',
    '.#.#.',
    '..#..',
  ],
  W: [
    '#...#',
    '#...#',
    '#...#',
    '#.#.#',
    '#.#.#',
    '##.##',
    '#...#',
  ],
  X: [
    '#...#',
    '#...#',
    '.#.#.',
    '..#..',
    '.#.#.',
    '#...#',
    '#...#',
  ],
  Y: [
    '#...#',
    '#...#',
    '.#.#.',
    '..#..',
    '..#..',
    '..#..',
    '..#..',
  ],
  Z: [
    '#####',
    '....#',
    '...#.',
    '..#..',
    '.#...',
    '#....',
    '#####',
  ],

  // Accented & special uppercase letters (Spanish, Catalan, French, Portuguese)
  Ñ: [
    '.##.#',
    '.....',
    '#...#',
    '##..#',
    '#.#.#',
    '#..##',
    '#...#',
  ],
  Ç: [
    '.###.',
    '#...#',
    '#....',
    '#....',
    '#...#',
    '.###.',
    '..#..',
  ],
  Á: [
    '..#..',
    '.#...',
    '.###.',
    '#...#',
    '#####',
    '#...#',
    '#...#',
  ],
  À: [
    '.#...',
    '..#..',
    '.###.',
    '#...#',
    '#####',
    '#...#',
    '#...#',
  ],
  É: [
    '..#..',
    '#####',
    '#....',
    '####.',
    '#....',
    '#....',
    '#####',
  ],
  È: [
    '.#...',
    '#####',
    '#....',
    '####.',
    '#....',
    '#....',
    '#####',
  ],
  Í: [
    '..#',
    '###',
    '.#.',
    '.#.',
    '.#.',
    '.#.',
    '###',
  ],
  Ï: [
    '#.#',
    '...',
    '###',
    '.#.',
    '.#.',
    '.#.',
    '###',
  ],
  Ó: [
    '..#..',
    '.###.',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],
  Ò: [
    '.#...',
    '.###.',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],
  Ú: [
    '..#..',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],
  Ü: [
    '.#.#.',
    '.....',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],

  // Lowercase a-z (5x7)
  a: [
    '.....',
    '.....',
    '.###.',
    '....#',
    '.####',
    '#...#',
    '.####',
  ],
  b: [
    '#....',
    '#....',
    '####.',
    '#...#',
    '#...#',
    '#...#',
    '####.',
  ],
  c: [
    '.....',
    '.....',
    '.###.',
    '#...#',
    '#....',
    '#...#',
    '.###.',
  ],
  d: [
    '....#',
    '....#',
    '.####',
    '#...#',
    '#...#',
    '#...#',
    '.####',
  ],
  e: [
    '.....',
    '.....',
    '.###.',
    '#...#',
    '#####',
    '#....',
    '.###.',
  ],
  f: [
    '..##.',
    '.#..#',
    '.#...',
    '###..',
    '.#...',
    '.#...',
    '.#...',
  ],
  g: [
    '.....',
    '.####',
    '#...#',
    '#...#',
    '.####',
    '....#',
    '.###.',
  ],
  h: [
    '#....',
    '#....',
    '####.',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
  ],
  i: [
    '.#.',
    '...',
    '##.',
    '.#.',
    '.#.',
    '.#.',
    '###',
  ],
  j: [
    '...#',
    '....',
    '..##',
    '...#',
    '...#',
    '#..#',
    '.##.',
  ],
  k: [
    '#....',
    '#....',
    '#..#.',
    '#.#..',
    '##...',
    '#.#..',
    '#..#.',
  ],
  l: [
    '##.',
    '.#.',
    '.#.',
    '.#.',
    '.#.',
    '.#.',
    '###',
  ],
  m: [
    '.....',
    '.....',
    '##.#.',
    '#.#.#',
    '#.#.#',
    '#...#',
    '#...#',
  ],
  n: [
    '.....',
    '.....',
    '####.',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
  ],
  o: [
    '.....',
    '.....',
    '.###.',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],
  p: [
    '.....',
    '####.',
    '#...#',
    '#...#',
    '####.',
    '#....',
    '#....',
  ],
  q: [
    '.....',
    '.####',
    '#...#',
    '#...#',
    '.####',
    '....#',
    '....#',
  ],
  r: [
    '.....',
    '.....',
    '#.###',
    '##...',
    '#....',
    '#....',
    '#....',
  ],
  s: [
    '.....',
    '.....',
    '.####',
    '#....',
    '.###.',
    '....#',
    '####.',
  ],
  t: [
    '.#...',
    '.#...',
    '####.',
    '.#...',
    '.#...',
    '.#..#',
    '..##.',
  ],
  u: [
    '.....',
    '.....',
    '#...#',
    '#...#',
    '#...#',
    '#..##',
    '.##.#',
  ],
  v: [
    '.....',
    '.....',
    '#...#',
    '#...#',
    '#...#',
    '.#.#.',
    '..#..',
  ],
  w: [
    '.....',
    '.....',
    '#...#',
    '#...#',
    '#.#.#',
    '#.#.#',
    '.#.#.',
  ],
  x: [
    '.....',
    '.....',
    '#...#',
    '.#.#.',
    '..#..',
    '.#.#.',
    '#...#',
  ],
  y: [
    '.....',
    '#...#',
    '#...#',
    '.####',
    '....#',
    '...#.',
    '.##..',
  ],
  z: [
    '.....',
    '.....',
    '#####',
    '...#.',
    '..#..',
    '.#...',
    '#####',
  ],
  ñ: [
    '.###.',
    '.....',
    '####.',
    '#...#',
    '#...#',
    '#...#',
    '#...#',
  ],
  ç: [
    '.....',
    '.###.',
    '#...#',
    '#....',
    '#...#',
    '.###.',
    '..#..',
  ],
  á: [
    '...#.',
    '..#..',
    '.###.',
    '....#',
    '.####',
    '#...#',
    '.####',
  ],
  à: [
    '.#...',
    '..#..',
    '.###.',
    '....#',
    '.####',
    '#...#',
    '.####',
  ],
  é: [
    '...#.',
    '..#..',
    '.###.',
    '#...#',
    '#####',
    '#....',
    '.###.',
  ],
  è: [
    '.#...',
    '..#..',
    '.###.',
    '#...#',
    '#####',
    '#....',
    '.###.',
  ],
  í: [
    '..#',
    '.#.',
    '##.',
    '.#.',
    '.#.',
    '.#.',
    '###',
  ],
  ï: [
    '#.#',
    '...',
    '##.',
    '.#.',
    '.#.',
    '.#.',
    '###',
  ],
  ó: [
    '...#.',
    '..#..',
    '.###.',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],
  ò: [
    '.#...',
    '..#..',
    '.###.',
    '#...#',
    '#...#',
    '#...#',
    '.###.',
  ],
  ú: [
    '...#.',
    '..#..',
    '#...#',
    '#...#',
    '#...#',
    '#..##',
    '.##.#',
  ],
  ü: [
    '.#.#.',
    '.....',
    '#...#',
    '#...#',
    '#...#',
    '#..##',
    '.##.#',
  ],

  // Digits 0-9
  '0': [
    '.###.',
    '#...#',
    '#..##',
    '#.#.#',
    '##..#',
    '#...#',
    '.###.',
  ],
  '1': [
    '..#..',
    '.##..',
    '..#..',
    '..#..',
    '..#..',
    '..#..',
    '.###.',
  ],
  '2': [
    '.###.',
    '#...#',
    '....#',
    '..##.',
    '.#...',
    '#....',
    '#####',
  ],
  '3': [
    '####.',
    '....#',
    '....#',
    '.###.',
    '....#',
    '....#',
    '####.',
  ],
  '4': [
    '...#.',
    '..##.',
    '.#.#.',
    '#..#.',
    '#####',
    '...#.',
    '...#.',
  ],
  '5': [
    '#####',
    '#....',
    '####.',
    '....#',
    '....#',
    '#...#',
    '.###.',
  ],
  '6': [
    '..##.',
    '.#...',
    '#....',
    '####.',
    '#...#',
    '#...#',
    '.###.',
  ],
  '7': [
    '#####',
    '....#',
    '...#.',
    '..#..',
    '.#...',
    '.#...',
    '.#...',
  ],
  '8': [
    '.###.',
    '#...#',
    '#...#',
    '.###.',
    '#...#',
    '#...#',
    '.###.',
  ],
  '9': [
    '.###.',
    '#...#',
    '#...#',
    '.####',
    '....#',
    '...#.',
    '.##..',
  ],

  // Punctuation & symbols
  ' ': [
    '..',
    '..',
    '..',
    '..',
    '..',
    '..',
    '..',
  ],
  '.': [
    '...',
    '...',
    '...',
    '...',
    '...',
    '...',
    '.#.',
  ],
  ',': [
    '...',
    '...',
    '...',
    '...',
    '...',
    '.#.',
    '#..',
  ],
  ':': [
    '.',
    '.',
    '#',
    '.',
    '#',
    '.',
    '.',
  ],
  ';': [
    '..',
    '..',
    '.#',
    '..',
    '..',
    '.#',
    '#.',
  ],
  '-': [
    '...',
    '...',
    '...',
    '###',
    '...',
    '...',
    '...',
  ],
  '_': [
    '....',
    '....',
    '....',
    '....',
    '....',
    '....',
    '####',
  ],
  '/': [
    '....#',
    '...#.',
    '...#.',
    '..#..',
    '.#...',
    '.#...',
    '#....',
  ],
  '(': [
    '..#',
    '.#.',
    '#..',
    '#..',
    '#..',
    '.#.',
    '..#',
  ],
  ')': [
    '#..',
    '.#.',
    '..#',
    '..#',
    '..#',
    '.#.',
    '#..',
  ],
  '!': [
    '#',
    '#',
    '#',
    '#',
    '#',
    '.',
    '#',
  ],
  '?': [
    '.###.',
    '#...#',
    '....#',
    '..##.',
    '..#..',
    '.....',
    '..#..',
  ],
  "'": [
    '#',
    '#',
    '.',
    '.',
    '.',
    '.',
    '.',
  ],
  '"': [
    '#.#',
    '#.#',
    '...',
    '...',
    '...',
    '...',
    '...',
  ],
  '+': [
    '.....',
    '..#..',
    '..#..',
    '#####',
    '..#..',
    '..#..',
    '.....',
  ],
  '&': [
    '.##..',
    '#..#.',
    '#.#..',
    '.#...',
    '#.#.#',
    '#..#.',
    '.##.#',
  ],
  '·': [
    '...',
    '...',
    '...',
    '.#.',
    '...',
    '...',
    '...',
  ],
  '°': [
    '.#.',
    '#.#',
    '.#.',
    '...',
    '...',
    '...',
    '...',
  ],
  'ª': [
    '.##.',
    '...#',
    '.###',
    '#..#',
    '.###',
    '....',
    '....',
  ],
  'º': [
    '.#.',
    '#.#',
    '.#.',
    '...',
    '###',
    '...',
    '...',
  ],
};

export const ARROW_GLYPHS: Record<ArrowDirection, string[]> = {
  down: [
    '..##..',
    '..##..',
    '..##..',
    '#.##.#',
    '######',
    '.####.',
    '..##..',
  ],
  up: [
    '..##..',
    '.####.',
    '######',
    '#.##.#',
    '..##..',
    '..##..',
    '..##..',
  ],
  left: [
    '..#...',
    '.##...',
    '###...',
    '######',
    '###...',
    '.##...',
    '..#...',
  ],
  right: [
    '...#..',
    '...##.',
    '...###',
    '######',
    '...###',
    '...##.',
    '...#..',
  ],
};

export const MATRIX_ROWS = 7;

export function getGlyph(char: string): string[] {
  if (GLYPHS[char]) return GLYPHS[char];
  const upper = char.toUpperCase();
  if (GLYPHS[upper]) return GLYPHS[upper];
  // Fallback: strip accents if an unsupported accented glyph appears
  const normalized = char.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (GLYPHS[normalized]) return GLYPHS[normalized];
  if (GLYPHS[normalized.toUpperCase()]) return GLYPHS[normalized.toUpperCase()];
  return GLYPHS[' '];
}

/**
 * Converts a string into a 7-row boolean bitmap (array of columns per row).
 */
export function rasterizeText(text: string, uppercase: boolean): boolean[][] {
  const source = uppercase ? text.toUpperCase() : text;
  const rows: boolean[][] = Array.from({ length: MATRIX_ROWS }, () => []);

  const chars = Array.from(source);
  chars.forEach((ch, idx) => {
    const glyph = getGlyph(ch);
    const width = glyph[0].length;
    for (let r = 0; r < MATRIX_ROWS; r++) {
      for (let c = 0; c < width; c++) {
        rows[r].push(glyph[r][c] === '#');
      }
      if (idx < chars.length - 1) {
        rows[r].push(false); // 1-column inter-character gap
      }
    }
  });

  return rows;
}

export type ScrollDirection = 'rtl' | 'ltr';

export interface MatrixBuildOptions {
  text: string;
  uppercase: boolean;
  arrowPlacement: ArrowPlacement;
  arrowDirection: ArrowDirection;
  minColumns: number;
  autoExpand: boolean;
  scrollOffset?: number;
  scrollEnabled?: boolean;
  scrollDirection?: ScrollDirection;
  blinkArrowsOff?: boolean;
}

export interface BuiltMatrix {
  grid: boolean[][];
  columns: number;
  textColumns: number;
  safeWidth: number;
  totalScrollSteps: number;
  overflowing: boolean;
}

const ARROW_EDGE_MARGIN = 2;
const ARROW_WIDTH = 6;
const ARROW_INNER_GAP = 3;
const SCROLL_TRAIL_GAP = 4;

export function getMatrixDimensions(options: {
  text: string;
  uppercase: boolean;
  arrowPlacement: ArrowPlacement;
  minColumns: number;
  autoExpand: boolean;
}) {
  const { text, uppercase, arrowPlacement, minColumns, autoExpand } = options;
  const hasLeftArrow = arrowPlacement === 'both' || arrowPlacement === 'left';
  const hasRightArrow = arrowPlacement === 'both' || arrowPlacement === 'right';

  const textBitmap = rasterizeText(text, uppercase);
  const textWidth = textBitmap[0]?.length ?? 0;

  const leftReserve = hasLeftArrow ? ARROW_EDGE_MARGIN + ARROW_WIDTH + ARROW_INNER_GAP : 2;
  const rightReserve = hasRightArrow ? ARROW_EDGE_MARGIN + ARROW_WIDTH + ARROW_INNER_GAP : 2;
  const requiredCols = leftReserve + textWidth + rightReserve;
  const totalCols = autoExpand ? Math.max(minColumns, requiredCols) : minColumns;

  const safeStartCol = leftReserve;
  const safeEndCol = totalCols - rightReserve;
  const safeWidth = Math.max(1, safeEndCol - safeStartCol);

  // Full pass: starts completely off one edge and exits completely off the opposite edge
  const totalScrollSteps = safeWidth + textWidth + SCROLL_TRAIL_GAP;

  return {
    textBitmap,
    textWidth,
    hasLeftArrow,
    hasRightArrow,
    totalCols,
    safeStartCol,
    safeEndCol,
    safeWidth,
    totalScrollSteps,
  };
}

export function buildLedMatrix(options: MatrixBuildOptions): BuiltMatrix {
  const {
    text,
    uppercase,
    arrowPlacement,
    arrowDirection,
    minColumns,
    autoExpand,
    scrollOffset = 0,
    scrollEnabled = false,
    scrollDirection = 'rtl',
    blinkArrowsOff = false,
  } = options;

  const {
    textBitmap,
    textWidth,
    hasLeftArrow,
    hasRightArrow,
    totalCols,
    safeStartCol,
    safeEndCol,
    safeWidth,
    totalScrollSteps,
  } = getMatrixDimensions({
    text,
    uppercase,
    arrowPlacement,
    minColumns,
    autoExpand,
  });

  const grid: boolean[][] = Array.from({ length: MATRIX_ROWS }, () =>
    Array<boolean>(totalCols).fill(false)
  );

  const overflowing = textWidth > safeWidth;

  if (textWidth > 0) {
    if (scrollEnabled) {
      const step =
        ((Math.floor(scrollOffset) % totalScrollSteps) + totalScrollSteps) %
        totalScrollSteps;

      // rtl: enters from right edge (safeEndCol) and travels left until exiting safeStartCol
      // ltr: enters from left edge (safeStartCol - textWidth) and travels right until exiting safeEndCol
      const textStartX =
        scrollDirection === 'rtl'
          ? safeEndCol - step
          : safeStartCol - textWidth + step;

      for (let x = 0; x < textWidth; x++) {
        const targetX = textStartX + x;
        if (targetX >= safeStartCol && targetX < safeEndCol) {
          for (let r = 0; r < MATRIX_ROWS; r++) {
            grid[r][targetX] = textBitmap[r][x];
          }
        }
      }
    } else if (overflowing) {
      // Static clip from start of safe region
      for (let x = 0; x < safeWidth && x < textWidth; x++) {
        for (let r = 0; r < MATRIX_ROWS; r++) {
          grid[r][safeStartCol + x] = textBitmap[r][x];
        }
      }
    } else {
      // Centered cleanly in the available space between arrows (or whole panel)
      const centeredStart =
        safeStartCol + Math.floor((safeWidth - textWidth) / 2);
      for (let x = 0; x < textWidth; x++) {
        const targetX = centeredStart + x;
        if (targetX >= 0 && targetX < totalCols) {
          for (let r = 0; r < MATRIX_ROWS; r++) {
            grid[r][targetX] = textBitmap[r][x];
          }
        }
      }
    }
  }

  // Stamp arrows on top of margins
  const arrowGlyph = ARROW_GLYPHS[arrowDirection];
  if (!blinkArrowsOff) {
    if (hasLeftArrow) {
      const startX = ARROW_EDGE_MARGIN;
      for (let r = 0; r < MATRIX_ROWS; r++) {
        for (let c = 0; c < ARROW_WIDTH; c++) {
          if (startX + c < totalCols) {
            grid[r][startX + c] = arrowGlyph[r][c] === '#';
          }
        }
      }
    }
    if (hasRightArrow) {
      const startX = totalCols - ARROW_EDGE_MARGIN - ARROW_WIDTH;
      for (let r = 0; r < MATRIX_ROWS; r++) {
        for (let c = 0; c < ARROW_WIDTH; c++) {
          if (startX + c >= 0 && startX + c < totalCols) {
            grid[r][startX + c] = arrowGlyph[r][c] === '#';
          }
        }
      }
    }
  }

  return {
    grid,
    columns: totalCols,
    textColumns: textWidth,
    safeWidth,
    totalScrollSteps,
    overflowing,
  };
}

export type LayerAlign = 'left' | 'center' | 'right';
export type LayerMotion = 'static' | 'scroll-rtl' | 'scroll-ltr';

export interface LedLayerRenderInput {
  text: string;
  align: LayerAlign;
  offsetCols: number;
  motion: LayerMotion;
  speedColsPerSec: number;
  /** Fijo, pero se desliza desde su sitio hasta la posición (offsetCols). */
  animateToPos?: boolean;
  /** De dónde llega al animar: su sitio, la izquierda o la derecha. */
  animFrom?: 'origin' | 'left' | 'right';
  /** Muestra ya la posición final (vídeo parado). */
  settled?: boolean;
  hidden?: boolean;
}

export interface ComposeLayersOptions {
  layers: LedLayerRenderInput[];
  uppercase: boolean;
  arrowPlacement: ArrowPlacement;
  arrowDirection: ArrowDirection;
  minColumns: number;
  autoExpand: boolean;
  elapsedSec?: number;
  blinkArrowsOff?: boolean;
}

export function getLayersScrollDurationSec(options: {
  layers: LedLayerRenderInput[];
  uppercase: boolean;
  arrowPlacement: ArrowPlacement;
  totalCols: number;
}): number {
  const { layers, uppercase, arrowPlacement, totalCols } = options;
  const hasLeftArrow = arrowPlacement === 'both' || arrowPlacement === 'left';
  const hasRightArrow = arrowPlacement === 'both' || arrowPlacement === 'right';
  const safeStartCol = hasLeftArrow ? ARROW_EDGE_MARGIN + ARROW_WIDTH + ARROW_INNER_GAP : 2;
  const safeEndCol =
    totalCols - (hasRightArrow ? ARROW_EDGE_MARGIN + ARROW_WIDTH + ARROW_INNER_GAP : 2);
  const safeWidth = Math.max(1, safeEndCol - safeStartCol);

  let scrollLeftBound = safeStartCol;
  let scrollRightBound = safeEndCol;

  for (const layer of layers) {
    if (layer.motion !== 'static' || !layer.text.trim()) continue;
    const bmp = rasterizeText(layer.text, uppercase);
    const w = bmp[0]?.length ?? 0;
    if (w === 0) continue;
    if (layer.align === 'left') {
      const endX = safeStartCol + layer.offsetCols + w + 2;
      if (endX < safeEndCol - 10) scrollLeftBound = Math.max(scrollLeftBound, endX);
    } else if (layer.align === 'right') {
      const startX = safeEndCol - w + layer.offsetCols - 2;
      if (startX > safeStartCol + 10) scrollRightBound = Math.min(scrollRightBound, startX);
    }
  }

  const scrollSpan =
    scrollRightBound - scrollLeftBound >= 10
      ? scrollRightBound - scrollLeftBound
      : safeWidth;

  let maxDuration = 0;
  for (const layer of layers) {
    if (layer.motion === 'static') continue;
    const bmp = rasterizeText(layer.text, uppercase);
    const w = bmp[0]?.length ?? 0;
    const steps = scrollSpan + w + SCROLL_TRAIL_GAP;
    const spd = Math.max(2, layer.speedColsPerSec || 14);
    maxDuration = Math.max(maxDuration, steps / spd);
  }

  return maxDuration;
}

export function composeLedLayersMatrix(options: ComposeLayersOptions): BuiltMatrix {
  const {
    layers,
    uppercase,
    arrowPlacement,
    arrowDirection,
    minColumns,
    autoExpand,
    elapsedSec = 0,
    blinkArrowsOff = false,
  } = options;

  const hasLeftArrow = arrowPlacement === 'both' || arrowPlacement === 'left';
  const hasRightArrow = arrowPlacement === 'both' || arrowPlacement === 'right';
  const leftReserve = hasLeftArrow ? ARROW_EDGE_MARGIN + ARROW_WIDTH + ARROW_INNER_GAP : 2;
  const rightReserve = hasRightArrow ? ARROW_EDGE_MARGIN + ARROW_WIDTH + ARROW_INNER_GAP : 2;

  // Determine panel width: single static layer can auto-expand if needed; multi-layer respects minColumns unless a single static item exceeds it
  let maxStaticWidth = 0;
  const rasterized = layers.map((layer) => {
    const bmp = rasterizeText(layer.text, uppercase);
    const width = bmp[0]?.length ?? 0;
    if (layer.motion === 'static') {
      maxStaticWidth = Math.max(maxStaticWidth, width);
    }
    return { layer, bmp, width };
  });

  const requiredCols = leftReserve + maxStaticWidth + rightReserve;
  const totalCols = autoExpand ? Math.max(minColumns, requiredCols) : minColumns;

  const safeStartCol = leftReserve;
  const safeEndCol = totalCols - rightReserve;
  const safeWidth = Math.max(1, safeEndCol - safeStartCol);

  const grid: boolean[][] = Array.from({ length: MATRIX_ROWS }, () =>
    Array<boolean>(totalCols).fill(false)
  );

  // Reserve space from static left/right elements so scrolling elements don't overlap them
  let scrollLeftBound = safeStartCol;
  let scrollRightBound = safeEndCol;

  for (const { layer, width } of rasterized) {
    if (layer.motion !== 'static' || width === 0) continue;
    if (layer.align === 'left') {
      const endX = safeStartCol + layer.offsetCols + width + 2;
      if (endX < safeEndCol - 10) {
        scrollLeftBound = Math.max(scrollLeftBound, endX);
      }
    } else if (layer.align === 'right') {
      const startX = safeEndCol - width + layer.offsetCols - 2;
      if (startX > safeStartCol + 10) {
        scrollRightBound = Math.min(scrollRightBound, startX);
      }
    }
  }

  if (scrollRightBound - scrollLeftBound < 10) {
    scrollLeftBound = safeStartCol;
    scrollRightBound = safeEndCol;
  }
  const scrollSafeWidth = scrollRightBound - scrollLeftBound;

  let anyOverflow = false;
  let maxScrollSteps = 0;

  for (const { layer, bmp, width } of rasterized) {
    if (layer.hidden || width === 0) continue;

    if (layer.motion === 'static') {
      if (width > safeWidth) anyOverflow = true;
      let baseX = safeStartCol;
      if (layer.align === 'center') {
        baseX = safeStartCol + Math.floor((safeWidth - width) / 2);
      } else if (layer.align === 'right') {
        baseX = safeEndCol - width;
      }
      const targetX0 = baseX + layer.offsetCols;
      let startX = targetX0;
      if (layer.animateToPos && !layer.settled) {
        const from =
          layer.animFrom === 'right'
            ? safeEndCol
            : layer.animFrom === 'left'
            ? safeStartCol - width
            : baseX;
        const sp = Math.max(1, layer.speedColsPerSec || 30);
        const dist = targetX0 - from;
        const moved = Math.min(Math.abs(dist), Math.floor(elapsedSec * sp));
        startX = from + Math.sign(dist) * moved;
      }

      for (let x = 0; x < width; x++) {
        const targetX = startX + x;
        if (targetX >= safeStartCol && targetX < safeEndCol) {
          for (let r = 0; r < MATRIX_ROWS; r++) {
            if (bmp[r][x]) grid[r][targetX] = true;
          }
        }
      }
    } else {
      const totalSteps = scrollSafeWidth + width + SCROLL_TRAIL_GAP;
      maxScrollSteps = Math.max(maxScrollSteps, totalSteps);
      const speed = Math.max(2, layer.speedColsPerSec || 14);
      const rawStep = Math.floor(elapsedSec * speed);
      const step = ((rawStep % totalSteps) + totalSteps) % totalSteps;

      const textStartX =
        layer.motion === 'scroll-rtl'
          ? scrollRightBound - step + layer.offsetCols
          : scrollLeftBound - width + step + layer.offsetCols;

      for (let x = 0; x < width; x++) {
        const targetX = textStartX + x;
        if (targetX >= scrollLeftBound && targetX < scrollRightBound) {
          for (let r = 0; r < MATRIX_ROWS; r++) {
            if (bmp[r][x]) grid[r][targetX] = true;
          }
        }
      }
    }
  }

  // Stamp arrows cleanly on top of margins
  const arrowGlyph = ARROW_GLYPHS[arrowDirection];
  if (!blinkArrowsOff) {
    if (hasLeftArrow) {
      const startX = ARROW_EDGE_MARGIN;
      for (let r = 0; r < MATRIX_ROWS; r++) {
        for (let c = 0; c < ARROW_WIDTH; c++) {
          if (startX + c < totalCols) {
            grid[r][startX + c] = arrowGlyph[r][c] === '#';
          }
        }
      }
    }
    if (hasRightArrow) {
      const startX = totalCols - ARROW_EDGE_MARGIN - ARROW_WIDTH;
      for (let r = 0; r < MATRIX_ROWS; r++) {
        for (let c = 0; c < ARROW_WIDTH; c++) {
          if (startX + c >= 0 && startX + c < totalCols) {
            grid[r][startX + c] = arrowGlyph[r][c] === '#';
          }
        }
      }
    }
  }

  return {
    grid,
    columns: totalCols,
    textColumns: maxStaticWidth,
    safeWidth,
    totalScrollSteps: maxScrollSteps,
    overflowing: anyOverflow,
  };
}

