import { useEffect, useRef } from 'react';

export type CarteleriaArrow =
  | 'none'
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'up-left'
  | 'up-right'
  | 'down-left'
  | 'down-right';

export type CarteleriaPanelTheme = 'white' | 'dark' | 'yellow';
export type CarteleriaWallStyle = 'white' | 'slate' | 'concrete';
export type CarteleriaFontStyle = 'original' | 'inter' | 'jakarta' | 'opensans';
export type CarteleriaSizeVariant =
  | 'auto'
  | '4000x600'
  | '3450x400'
  | '3040x340'
  | '3000x325'
  | '2500x330'
  | '2500x240'
  | '2260x200'
  | '2000x400'
  | '2000x325'
  | '2000x300'
  | '1960x300'
  | '1960x250'
  | '1500x400'
  | '1500x300'
  | '600x300'
  | '500x300'
  | '300x65'
  | '100x20'
  | 'd1200'
  | 'd600'
  | 'd485'
  | 'd348'
  | '180x180'
  | '300x707'
  | '300x560'
  | '740x200'
  | '1000x300'
  | '300x420'
  | '1200x860'
  | 'custom';
export type CarteleriaSignType =
  | 'station'
  | 'via'
  | 'exit'
  | 'transfer'
  | 'warning'
  | 'prohibit'
  | 'round'
  | 'pictogram'
  | 'vertical-notice'
  | 'via-vertical'
  | 'train-capacity'
  | 'authority-notice'
  | 'door-out-notice'
  | 'ad-panel';

export type CarteleriaSquarePictogramId =
  | 'pmr'
  | 'elevator'
  | 'hearing'
  | 'exit-door'
  | 'camera'
  | 'door-signal'
  | 'tram-gap'
  | 'person-ring'
  | 'litter'
  | 'door-out';

export interface SquarePictogramDef {
  id: CarteleriaSquarePictogramId;
  label: string;
  shortLabel: string;
  bgColor: string;
  fgColor: string;
}

export const SQUARE_PICTOGRAMS: SquarePictogramDef[] = [
  {
    id: 'door-out',
    label: 'Puerta fuera de servicio',
    shortLabel: 'Puerta fuera servicio',
    bgColor: '#EAE7CF',
    fgColor: '#111111',
  },
  {
    id: 'litter',
    label: 'Papelera (no tirar basura)',
    shortLabel: 'Papelera',
    bgColor: '#26343B',
    fgColor: '#C2B48C',
  },
  {
    id: 'pmr',
    label: 'Movilidad reducida (PMR)',
    shortLabel: 'PMR',
    bgColor: '#0C4482',
    fgColor: '#FFFFFF',
  },
  {
    id: 'elevator',
    label: 'Ascensor',
    shortLabel: 'Ascensor',
    bgColor: '#F5C400',
    fgColor: '#111315',
  },
  {
    id: 'hearing',
    label: 'Bucle auditivo',
    shortLabel: 'Audición',
    bgColor: '#0C4482',
    fgColor: '#FFFFFF',
  },
  {
    id: 'exit-door',
    label: 'Puerta de salida',
    shortLabel: 'Salida',
    bgColor: '#F5C400',
    fgColor: '#111315',
  },
  {
    id: 'camera',
    label: 'Videovigilancia (cámara)',
    shortLabel: 'Cámara',
    bgColor: '#EFC84A',
    fgColor: '#111111',
  },
  {
    id: 'door-signal',
    label: 'No entrar ni salir con la señal acústica',
    shortLabel: 'Señal acústica',
    bgColor: '#EAE7CF',
    fgColor: '#111111',
  },
  {
    id: 'tram-gap',
    label: 'Atención al hueco tranvía-andén',
    shortLabel: 'Hueco andén',
    bgColor: '#EAE7CF',
    fgColor: '#111111',
  },
  {
    id: 'person-ring',
    label: 'Persona en círculo',
    shortLabel: 'Persona',
    bgColor: '#EAE7CF',
    fgColor: '#111111',
  },
];

export interface MetrovalenciaLineDef {
  id: string;
  label: string;
  color: string;
  textColor: string;
  name: string;
  iconAsset: string;
}

export const METROVALENCIA_LINES: MetrovalenciaLineDef[] = [
  { id: '1', label: '1', color: '#DDA726', textColor: '#FFFFFF', name: 'Línia 1', iconAsset: 'assets/aistudio/image_baf2f887.png' },
  { id: '2', label: '2', color: '#AE2B62', textColor: '#FFFFFF', name: 'Línia 2', iconAsset: 'assets/aistudio/image_1b9fe291.png' },
  { id: '3', label: '3', color: '#C21D1D', textColor: '#FFFFFF', name: 'Línia 3', iconAsset: 'assets/aistudio/image_fd70150a.png' },
  { id: '4', label: '4', color: '#0C4482', textColor: '#FFFFFF', name: 'Línia 4', iconAsset: 'assets/aistudio/image_ee72aff9.png' },
  { id: '5', label: '5', color: '#006B47', textColor: '#FFFFFF', name: 'Línia 5', iconAsset: 'assets/aistudio/image_e53503c6.png' },
  { id: '6', label: '6', color: '#7B5394', textColor: '#FFFFFF', name: 'Línia 6', iconAsset: 'assets/aistudio/image_341ba8a0.png' },
  { id: '7', label: '7', color: '#D87F1E', textColor: '#FFFFFF', name: 'Línia 7', iconAsset: 'assets/aistudio/image_7ed00cc4.png' },
  { id: '8', label: '8', color: '#80C6DF', textColor: '#FFFFFF', name: 'Línia 8', iconAsset: 'assets/aistudio/image_ed2a5c75.png' },
  { id: '9', label: '9', color: '#A6774B', textColor: '#FFFFFF', name: 'Línia 9', iconAsset: 'assets/aistudio/image_d6494978.png' },
  { id: '10', label: '10', color: '#A5C25C', textColor: '#FFFFFF', name: 'Línia 10', iconAsset: 'assets/aistudio/image_96944dcd.png' },
];

const lineIconCache = new Map<string, HTMLImageElement>();
const lineIconPromises = new Map<string, Promise<HTMLImageElement | null>>();

function getLineIconUrl(iconAsset: string): string {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
  return `${base}${iconAsset}`;
}

function loadLineIcon(def: MetrovalenciaLineDef): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  const existing = lineIconCache.get(def.id);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  const inflight = lineIconPromises.get(def.id);
  if (inflight) return inflight;

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => {
      lineIconCache.set(def.id, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = getLineIconUrl(def.iconAsset);
  });
  lineIconPromises.set(def.id, p);
  return p;
}

const METROVALENCIA_LOGO_ASSET = 'assets/aistudio/image_7ad597fa.png';
let metroLogoCache: HTMLImageElement | null = null;
let metroLogoPromise: Promise<HTMLImageElement | null> | null = null;

function loadMetroLogo(): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  if (metroLogoCache && metroLogoCache.complete && metroLogoCache.naturalWidth > 0) {
    return Promise.resolve(metroLogoCache);
  }
  if (metroLogoPromise) return metroLogoPromise;

  metroLogoPromise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => {
      metroLogoCache = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = getLineIconUrl(METROVALENCIA_LOGO_ASSET);
  });
  return metroLogoPromise;
}

let avisoImg: HTMLImageElement | undefined;
let avisoPromise: Promise<HTMLImageElement | null> | null = null;

export function loadAvisoTranvia(): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  if (avisoPromise) return avisoPromise;
  avisoPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      avisoImg = img;
      resolve(img);
    };
    img.onerror = () => {
      avisoPromise = null;
      resolve(null);
    };
    img.src = getLineIconUrl('aviso-tranvia.png');
  });
  return avisoPromise;
}

export function getLoadedAvisoTranvia(): HTMLImageElement | undefined {
  return avisoImg && avisoImg.complete && avisoImg.naturalWidth > 0
    ? avisoImg
    : undefined;
}

export function getLoadedLineIcon(id: string): HTMLImageElement | undefined {
  const img = lineIconCache.get(id);
  return img && img.complete && img.naturalWidth > 0 ? img : undefined;
}

export function getLoadedMetroLogo(): HTMLImageElement | undefined {
  return metroLogoCache && metroLogoCache.complete && metroLogoCache.naturalWidth > 0
    ? metroLogoCache
    : undefined;
}

export async function ensureCarteleriaIconsLoaded(lineIds: string[], includeLogo = true) {
  const tasks: Promise<unknown>[] = lineIds
    .map((id) => METROVALENCIA_LINES.find((l) => l.id === id))
    .filter((d): d is MetrovalenciaLineDef => Boolean(d))
    .map((d) => loadLineIcon(d));
  if (includeLogo || true) {
    tasks.push(loadMetroLogo());
  }
  tasks.push(loadAvisoTranvia());
  if (typeof document !== 'undefined' && document.fonts) {
    tasks.push(
      Promise.allSettled([
        document.fonts.load('700 48px "Arimo"'),
        document.fonts.load('800 48px "Inter"'),
        document.fonts.load('800 48px "Plus Jakarta Sans"'),
        document.fonts.load('800 48px "Open Sans"'),
        document.fonts.ready,
      ])
    );
  }
  await Promise.all(tasks);
}

export interface MetrovalenciaCarteleriaConfig {
  signType?: CarteleriaSignType;
  sizeVariant?: CarteleriaSizeVariant;
  customWidthMm?: number;
  customHeightMm?: number;
  showLogo: boolean;
  showPlane?: boolean;
  pictograms?: CarteleriaSquarePictogramId[];
  viaNumber?: string;
  viaPosition?: 'left' | 'right';
  roundColor?: 'gray' | 'blue';
  lines: string[];
  customBadgeText: string;
  customBadgeColor: string;
  destinationText: string;
  subtitleText: string;
  arrow: CarteleriaArrow;
  arrowPosition: 'left' | 'right' | 'both';
  leftArrow?: CarteleriaArrow;
  rightArrow?: CarteleriaArrow;
  panelTheme: CarteleriaPanelTheme;
  wallStyle: CarteleriaWallStyle;
  fontStyle?: CarteleriaFontStyle;
  rightTagText: string;
}

export interface CarteleriaSizeSpec {
  id: Exclude<CarteleriaSizeVariant, 'auto' | 'custom'>;
  label: string;
  dimensionsMm: string;
  fgvRef: string;
  kind: 'horizontal' | 'compact' | 'round' | 'square' | 'vertical';
  canvasWidth: number;
  canvasHeight: number;
  highlight?: string;
  isCommon?: boolean;
}

export const CARTELERIA_SIZE_SPECS: CarteleriaSizeSpec[] = [
  {
    id: '4000x600',
    label: '4000 × 600 mm · Extra larga y ancha',
    dimensionsMm: '4000 × 600 mm',
    fgvRef: 'Anexo I · El. 19E',
    kind: 'horizontal',
    canvasWidth: 2000,
    canvasHeight: 300,
    highlight: 'Más larga y alta',
  },
  {
    id: '3450x400',
    label: '3450 × 400 mm · Bloque central largo',
    dimensionsMm: '3450 × 400 mm',
    fgvRef: 'Anexo I · El. 10A',
    kind: 'horizontal',
    canvasWidth: 2070,
    canvasHeight: 240,
    highlight: 'Bloque largo',
  },
  {
    id: '3040x340',
    label: '3040 × 340 mm · Bloque central estándar',
    dimensionsMm: '3040 × 340 mm',
    fgvRef: 'Anexo I · El. 10B / Anexo II · 10B',
    kind: 'horizontal',
    canvasWidth: 2060,
    canvasHeight: 230,
  },
  {
    id: '3000x325',
    label: '3000 × 325 mm · Metacrilato largo',
    dimensionsMm: '3000 × 325 mm',
    fgvRef: 'Anexo I · El. 8B',
    kind: 'horizontal',
    canvasWidth: 2040,
    canvasHeight: 220,
  },
  {
    id: '2500x330',
    label: '2500 × 330 mm · Metacrilato estación',
    dimensionsMm: '2500 × 330 mm',
    fgvRef: 'Anexo I · El. 18B',
    kind: 'horizontal',
    canvasWidth: 1820,
    canvasHeight: 240,
  },
  {
    id: '2500x240',
    label: '2500 × 240 mm · Direccional larga',
    dimensionsMm: '2500 × 240 mm',
    fgvRef: 'Anexo I · El. 20A',
    kind: 'horizontal',
    canvasWidth: 2080,
    canvasHeight: 200,
  },
  {
    id: '2260x200',
    label: '2260 × 200 mm · Direccional estrecha',
    dimensionsMm: '2260 × 200 mm',
    fgvRef: 'Anexo I · El. 20B',
    kind: 'horizontal',
    canvasWidth: 2040,
    canvasHeight: 180,
    highlight: 'Más estilizada',
  },
  {
    id: '2000x400',
    label: '2000 × 400 mm · Placa ancha / alta',
    dimensionsMm: '2000 × 400 mm',
    fgvRef: 'Anexo I · El. 18A',
    kind: 'horizontal',
    canvasWidth: 1500,
    canvasHeight: 300,
    highlight: 'Proporción alta',
  },
  {
    id: '2000x325',
    label: '2000 × 325 mm · Metacrilato andén',
    dimensionsMm: '2000 × 325 mm',
    fgvRef: 'Anexo I · El. 8A',
    kind: 'horizontal',
    canvasWidth: 1600,
    canvasHeight: 260,
  },
  {
    id: '2000x300',
    label: '2000 × 300 mm · Superficie / tranvía (común)',
    dimensionsMm: '2000 × 300 mm',
    fgvRef: 'Anexo I · El. 19C / Anexo II · 10D',
    kind: 'horizontal',
    canvasWidth: 1600,
    canvasHeight: 240,
    highlight: 'Común',
    isCommon: true,
  },
  {
    id: '1960x300',
    label: '1960 × 300 mm · Estación estándar / vía (común)',
    dimensionsMm: '1960 × 300 mm',
    fgvRef: 'Anexo I · El. 19A / Anexo II · 10A',
    kind: 'horizontal',
    canvasWidth: 1568,
    canvasHeight: 240,
    highlight: 'Común',
    isCommon: true,
  },
  {
    id: '1960x250',
    label: '1960 × 250 mm · Parada estándar (más común)',
    dimensionsMm: '1960 × 250 mm',
    fgvRef: 'Anexo I · El. 19B',
    kind: 'horizontal',
    canvasWidth: 1620,
    canvasHeight: 220,
    highlight: 'Más común',
    isCommon: true,
  },
  {
    id: '1500x400',
    label: '1500 × 400 mm · Corta y ancha',
    dimensionsMm: '1500 × 400 mm',
    fgvRef: 'Anexo I · El. 9A',
    kind: 'horizontal',
    canvasWidth: 1200,
    canvasHeight: 320,
  },
  {
    id: '1500x300',
    label: '1500 × 300 mm · Estación corta (común)',
    dimensionsMm: '1500 × 300 mm',
    fgvRef: 'Anexo I · El. 19D / Anexo II · 10C',
    kind: 'horizontal',
    canvasWidth: 1350,
    canvasHeight: 270,
    highlight: 'Común',
    isCommon: true,
  },
  {
    id: '600x300',
    label: '600 × 300 mm · Aviso / Chapa 2:1',
    dimensionsMm: '600 × 300 mm',
    fgvRef: 'Anexo I · El. 17A / Anexo II · 10F, 11A',
    kind: 'compact',
    canvasWidth: 800,
    canvasHeight: 400,
    isCommon: true,
  },
  {
    id: '500x300',
    label: '500 × 300 mm · Chapa prohibición',
    dimensionsMm: '500 × 300 mm',
    fgvRef: 'Anexo I · El. 17C',
    kind: 'compact',
    canvasWidth: 750,
    canvasHeight: 450,
    isCommon: true,
  },
  {
    id: '300x65',
    label: '300 × 65 mm · Vinilo corte corto',
    dimensionsMm: '300 × 65 mm',
    fgvRef: 'Anexo I · El. 26B',
    kind: 'horizontal',
    canvasWidth: 1020,
    canvasHeight: 220,
    highlight: 'Vinilo corto',
  },
  {
    id: '100x20',
    label: '100 × 20 mm · Etiqueta más corta',
    dimensionsMm: '100 × 20 mm',
    fgvRef: 'Anexo I · El. 26A',
    kind: 'horizontal',
    canvasWidth: 900,
    canvasHeight: 180,
    highlight: 'La más corta',
  },
  {
    id: 'd1200',
    label: 'Ø 1200 mm · Circular máxima exterior',
    dimensionsMm: 'Ø 1200 mm',
    fgvRef: 'Anexo I · El. 23D / Anexo II · 12D',
    kind: 'round',
    canvasWidth: 600,
    canvasHeight: 600,
    highlight: 'Mayor diámetro',
  },
  {
    id: 'd600',
    label: 'Ø 600 mm · Circular estándar (común)',
    dimensionsMm: 'Ø 600 mm',
    fgvRef: 'Anexo I · El. 23C / Anexo II · 12C',
    kind: 'round',
    canvasWidth: 440,
    canvasHeight: 440,
    isCommon: true,
  },
  {
    id: 'd485',
    label: 'Ø 485 mm · Circular intermedia (común)',
    dimensionsMm: 'Ø 485 mm',
    fgvRef: 'Anexo I · El. 23B / Anexo II · 12B',
    kind: 'round',
    canvasWidth: 400,
    canvasHeight: 400,
    isCommon: true,
  },
  {
    id: 'd348',
    label: 'Ø 348 mm · Circular mínima / corta',
    dimensionsMm: 'Ø 348 mm',
    fgvRef: 'Anexo I · El. 23A / Anexo II · 12A',
    kind: 'round',
    canvasWidth: 348,
    canvasHeight: 348,
    highlight: 'Menor diámetro',
  },
  {
    id: '180x180',
    label: '180 × 180 mm · Pictograma cuadrado FGV',
    dimensionsMm: '180 × 180 mm',
    fgvRef: 'Anexo I · El. 22A',
    kind: 'square',
    canvasWidth: 360,
    canvasHeight: 360,
    highlight: 'Pictograma',
    isCommon: true,
  },
  {
    id: '300x707',
    label: '300 × 707 mm · Panel vertical de avisos (tranvía)',
    dimensionsMm: '300 × 707 mm',
    fgvRef: 'Aviso vertical de puerta / andén',
    kind: 'vertical',
    canvasWidth: 300,
    canvasHeight: 707,
    highlight: 'Vertical',
  },
  {
    id: '740x200',
    label: '740 × 200 mm · Aforo del tren (sentados / total)',
    dimensionsMm: '740 × 200 mm',
    fgvRef: 'Placa interior de aforo',
    kind: 'horizontal',
    canvasWidth: 740,
    canvasHeight: 200,
  },
  {
    id: '1000x300',
    label: '1000 × 300 mm · Aviso Agente de la Autoridad',
    dimensionsMm: '1000 × 300 mm',
    fgvRef: 'Aviso interior trilingüe',
    kind: 'horizontal',
    canvasWidth: 1000,
    canvasHeight: 300,
  },
  {
    id: '300x420',
    label: '300 × 420 mm · Aviso puerta fuera de servicio',
    dimensionsMm: '300 × 420 mm',
    fgvRef: 'Aviso interior de puerta',
    kind: 'vertical',
    canvasWidth: 300,
    canvasHeight: 420,
  },
  {
    id: '1200x860',
    label: '1200 × 860 mm · Placa de publicidad',
    dimensionsMm: '1200 × 860 mm',
    fgvRef: 'Marco publicitario de andén',
    kind: 'horizontal',
    canvasWidth: 1200,
    canvasHeight: 860,
  },
  {
    id: '300x560',
    label: '300 × 560 mm · Placa vertical de vía',
    dimensionsMm: '300 × 560 mm',
    fgvRef: 'Placa vertical «Vía»',
    kind: 'vertical',
    canvasWidth: 300,
    canvasHeight: 560,
    highlight: 'Vertical',
  },
];

function getCustomSizeNumbers(config: MetrovalenciaCarteleriaConfig): {
  wMm: number;
  hMm: number;
} {
  const type = config.signType ?? 'station';
  const defaultW =
    type === 'round' ? 600 : type === 'warning' ? 600 : type === 'prohibit' ? 500 : 1960;
  const defaultH =
    type === 'round' ? 600 : type === 'warning' || type === 'prohibit' ? 300 : 250;
  const rawW = Number(config.customWidthMm);
  const rawH = Number(config.customHeightMm);
  const wMm = Math.round(
    Math.min(5000, Math.max(100, Number.isFinite(rawW) && rawW > 0 ? rawW : defaultW))
  );
  const hMm = Math.round(
    Math.min(2000, Math.max(20, Number.isFinite(rawH) && rawH > 0 ? rawH : defaultH))
  );
  return { wMm, hMm };
}

export function getCarteleriaDimensions(config: MetrovalenciaCarteleriaConfig): {
  width: number;
  height: number;
} {
  const type = config.signType ?? 'station';
  const variant = config.sizeVariant ?? 'auto';
  if (type === 'vertical-notice') return { width: 300, height: 707 };
  if (type === 'via-vertical') return { width: 300, height: 560 };
  if (type === 'train-capacity') return { width: 740, height: 200 };
  if (type === 'door-out-notice') return { width: 300, height: 420 };
  if (type === 'ad-panel') return { width: 1200, height: 860 };
  if (type === 'authority-notice') return { width: 1000, height: 300 };
  if (type === 'pictogram') {
    const count = Math.max(1, config.pictograms?.length ?? 1);
    if (count === 1) {
      return { width: 360, height: 360 };
    }
    return { width: count * 210 + (count - 1) * 28 + 48, height: 258 };
  }
  if (variant === 'custom') {
    const { wMm, hMm } = getCustomSizeNumbers(config);
    if (type === 'round') {
      const px = Math.round(Math.min(640, Math.max(320, wMm * 0.55)));
      return { width: px, height: px };
    }
    const ratio = Math.min(24, Math.max(0.5, wMm / hMm));
    if (type === 'warning' || type === 'prohibit') {
      const targetH = 400;
      const targetW = Math.round(Math.min(1800, Math.max(480, targetH * ratio)));
      return { width: targetW, height: targetH };
    }
    const targetW = ratio >= 10 ? 2040 : ratio >= 6 ? 1760 : 1400;
    const targetH = Math.round(Math.min(520, Math.max(160, targetW / ratio)));
    return { width: targetW, height: targetH };
  }
  if (variant !== 'auto') {
    const spec = CARTELERIA_SIZE_SPECS.find((s) => s.id === variant);
    if (spec) {
      if (type === 'round' && spec.kind === 'round') {
        return { width: spec.canvasWidth, height: spec.canvasHeight };
      }
      if ((type === 'warning' || type === 'prohibit') && spec.kind === 'compact') {
        return { width: spec.canvasWidth, height: spec.canvasHeight };
      }
      if (
        type !== 'round' &&
        type !== 'warning' &&
        type !== 'prohibit' &&
        spec.kind === 'horizontal'
      ) {
        return { width: spec.canvasWidth, height: spec.canvasHeight };
      }
    }
  }
  if (type === 'warning') {
    return { width: 800, height: 400 };
  }
  if (type === 'prohibit') {
    return { width: 750, height: 450 };
  }
  if (type === 'round') {
    return { width: 440, height: 440 };
  }
  return { width: 1620, height: 220 };
}

export function getCarteleriaOfficialSizeLabel(
  config: MetrovalenciaCarteleriaConfig
): string {
  const type = config.signType ?? 'station';
  const variant = config.sizeVariant ?? 'auto';
  if (type === 'vertical-notice') return '300 × 707 mm';
  if (type === 'via-vertical') return '300 × 560 mm';
  if (type === 'train-capacity') return '740 × 200 mm';
  if (type === 'door-out-notice') return '300 × 420 mm';
  if (type === 'ad-panel') return '1200 × 860 mm';
  if (type === 'authority-notice') return '1000 × 300 mm';
  if (type === 'pictogram') {
    const count = Math.max(1, config.pictograms?.length ?? 1);
    return count === 1 ? '180 × 180 mm' : `${count * 180 + (count - 1) * 20} × 180 mm`;
  }
  if (variant === 'custom') {
    const { wMm, hMm } = getCustomSizeNumbers(config);
    return type === 'round' ? `Ø ${wMm} mm` : `${wMm} × ${hMm} mm`;
  }
  if (variant !== 'auto') {
    const spec = CARTELERIA_SIZE_SPECS.find((s) => s.id === variant);
    if (spec) {
      if (
        (type === 'round' && spec.kind === 'round') ||
        ((type === 'warning' || type === 'prohibit') && spec.kind === 'compact') ||
        (type !== 'round' &&
          type !== 'warning' &&
          type !== 'prohibit' &&
          spec.kind === 'horizontal')
      ) {
        return spec.dimensionsMm;
      }
    }
  }
  if (type === 'warning') return '600 × 300 mm';
  if (type === 'prohibit') return '500 × 300 mm';
  if (type === 'round') return 'Ø 600 mm';
  if (type === 'via') return '1960 × 300 mm';
  if (type === 'transfer') return '1500 × 300 mm';
  return '1960 × 250 mm';
}

export function resolveFontStack(fontStyle?: CarteleriaFontStyle): {
  weight: string;
  family: string;
} {
  const weight =
    fontStyle === 'jakarta' || fontStyle === 'opensans' || fontStyle === 'inter'
      ? '800'
      : '700';
  const family =
    fontStyle === 'jakarta'
      ? '"Plus Jakarta Sans", "Inter", Arial, sans-serif'
      : fontStyle === 'opensans'
      ? '"Open Sans", "Plus Jakarta Sans", "Inter", Arial, sans-serif'
      : fontStyle === 'inter'
      ? '"Inter", Arial, sans-serif'
      : '"Helvetica Neue", "Liberation Sans", "Arimo", Arial, sans-serif';
  return { weight, family };
}

export function drawMetrovalenciaCircleLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  cutoutColor: string
) {
  ctx.save();
  ctx.fillStyle = '#C4161C';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const stemW = radius * 0.215;
  const gap = radius * 0.22;
  const x0 = cx - radius * 0.2;
  const topY = cy - radius * 0.21;
  const bottomY = cy + radius * 0.62;
  const archR = (gap + stemW) / 2;
  const archCenterY = topY + archR * 0.88;

  ctx.fillStyle = cutoutColor;
  ctx.fillRect(x0, topY + radius * 0.02, stemW, bottomY - topY);

  const x1 = x0 + stemW + gap;
  ctx.fillRect(x1, archCenterY, stemW, bottomY - archCenterY);
  ctx.beginPath();
  ctx.arc(x0 + stemW + gap / 2, archCenterY, archR + stemW * 0.5, Math.PI, 0, false);
  ctx.arc(x0 + stemW + gap / 2, archCenterY, gap / 2, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();

  const x2 = x1 + stemW + gap;
  ctx.fillRect(x2, archCenterY, stemW, bottomY - archCenterY);
  ctx.beginPath();
  ctx.arc(x1 + stemW + gap / 2, archCenterY, archR + stemW * 0.5, Math.PI, 0, false);
  ctx.arc(x1 + stemW + gap / 2, archCenterY, gap / 2, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawLineBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  label: string,
  bgColor: string,
  fgColor: string
) {
  ctx.save();
  const r = Math.round(size * 0.16);
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, r);
  ctx.fill();

  const clean = label.trim() || '3';
  const fontSize = clean.length >= 3 ? size * 0.54 : clean.length === 2 ? size * 0.65 : size * 0.76;
  ctx.fillStyle = fgColor;
  ctx.font = `800 ${Math.round(fontSize)}px "Plus Jakarta Sans", "Inter", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clean, x + size / 2, y + size / 2 + size * 0.03, size * 0.88);
  ctx.restore();
}

export function drawViaBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  viaNumber: string,
  fontFamily: string
) {
  ctx.save();
  const r = Math.round(h * 0.09);
  ctx.fillStyle = '#F2C314';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  ctx.fillStyle = '#111315';
  ctx.textBaseline = 'middle';

  // Versión vertical: "Vía" arriba y número grande debajo
  if (h > w * 1.1) {
    ctx.textAlign = 'center';
    ctx.font = `300 ${Math.round(w * 0.34)}px ${fontFamily}`;
    ctx.fillText('Vía', x + w / 2, y + h * 0.2, w * 0.84);
    ctx.font = `800 ${Math.round(Math.min(w * 1.05, h * 0.52))}px ${fontFamily}`;
    ctx.fillText(viaNumber.trim() || '1', x + w / 2, y + h * 0.62, w * 0.84);
    ctx.restore();
    return;
  }

  // Official horizontal FGV Via badge (Pág. 23, 24, 25): "Vía / Way" + large number
  ctx.textAlign = 'left';
  ctx.font = `700 ${Math.round(h * 0.27)}px ${fontFamily}`;
  ctx.fillText('Vía', x + w * 0.11, y + h * 0.36, w * 0.38);
  ctx.font = `600 ${Math.round(h * 0.21)}px ${fontFamily}`;
  ctx.fillText('Way', x + w * 0.11, y + h * 0.64, w * 0.38);

  ctx.textAlign = 'center';
  ctx.font = `800 ${Math.round(h * 0.72)}px ${fontFamily}`;
  ctx.fillText(viaNumber.trim() || '1', x + w * 0.72, y + h * 0.54, w * 0.44);
  ctx.restore();
}

export function drawAirplanePictogram(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 100;
  ctx.scale(s, s);
  ctx.fillStyle = color;

  // Classic upward-pointing airport icon (FGV Pág. 15)
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.quadraticCurveTo(8, -44, 8, -32);
  ctx.lineTo(8, -12);
  ctx.lineTo(44, 10);
  ctx.lineTo(44, 22);
  ctx.lineTo(8, 10);
  ctx.lineTo(8, 30);
  ctx.lineTo(20, 39);
  ctx.lineTo(20, 46);
  ctx.lineTo(0, 40);
  ctx.lineTo(-20, 46);
  ctx.lineTo(-20, 39);
  ctx.lineTo(-8, 30);
  ctx.lineTo(-8, 10);
  ctx.lineTo(-44, 22);
  ctx.lineTo(-44, 10);
  ctx.lineTo(-8, -12);
  ctx.lineTo(-8, -32);
  ctx.quadraticCurveTo(-8, -44, 0, -44);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawProhibitionPictogram(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  const r = radius;

  // Clean filled walking pedestrian silhouette (ISO 7010 / FGV Pág. 14 & 23)
  ctx.fillStyle = '#111315';
  // Head
  ctx.beginPath();
  ctx.arc(cx + r * 0.05, cy - r * 0.44, r * 0.125, 0, Math.PI * 2);
  ctx.fill();

  // Torso + striding legs + arms as clean silhouette
  ctx.beginPath();
  // Shoulders & torso
  ctx.moveTo(cx - r * 0.06, cy - r * 0.27);
  ctx.quadraticCurveTo(cx + r * 0.08, cy - r * 0.29, cx + r * 0.15, cy - r * 0.2);
  // Front arm swinging forward-down
  ctx.lineTo(cx + r * 0.28, cy + r * 0.03);
  ctx.lineTo(cx + r * 0.2, cy + r * 0.08);
  ctx.lineTo(cx + r * 0.1, cy - r * 0.09);
  // Hip to front leg
  ctx.lineTo(cx + r * 0.07, cy + r * 0.08);
  ctx.lineTo(cx + r * 0.27, cy + r * 0.52);
  ctx.lineTo(cx + r * 0.16, cy + r * 0.56);
  ctx.lineTo(cx - r * 0.01, cy + r * 0.2);
  // Back leg striding behind
  ctx.lineTo(cx - r * 0.21, cy + r * 0.55);
  ctx.lineTo(cx - r * 0.31, cy + r * 0.5);
  ctx.lineTo(cx - r * 0.11, cy + r * 0.06);
  ctx.lineTo(cx - r * 0.1, cy - r * 0.1);
  // Back arm swinging back
  ctx.lineTo(cx - r * 0.24, cy + r * 0.08);
  ctx.lineTo(cx - r * 0.31, cy + r * 0.02);
  ctx.closePath();
  ctx.fill();

  // White halo behind diagonal bar for crisp legibility
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = r * 0.24;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.62, cy - r * 0.62);
  ctx.lineTo(cx + r * 0.62, cy + r * 0.62);
  ctx.stroke();

  // Crimson prohibition circle + diagonal slash
  ctx.strokeStyle = '#C4161C';
  ctx.lineWidth = r * 0.17;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r * 0.62, cy - r * 0.62);
  ctx.lineTo(cx + r * 0.62, cy + r * 0.62);
  ctx.stroke();

  ctx.restore();
}

export function drawTrainCapacityPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seated = '144',
  total = '606',
  fontFamily = 'Inter, Arial, sans-serif'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 740, h / 200);
  ctx.fillStyle = '#5F4141';
  ctx.fillRect(0, 0, 740, 200);
  const fg = '#C2B48C';
  ctx.fillStyle = fg;
  ctx.strokeStyle = fg;
  // Tren: 5 coches
  const carW = 128;
  const gap = 8;
  const x0 = 28;
  for (let i = 0; i < 5; i++) {
    const cx = x0 + i * (carW + gap);
    ctx.beginPath();
    if (i === 0) {
      ctx.moveTo(cx, 42);
      ctx.quadraticCurveTo(cx + 2, 20, cx + 30, 18);
      ctx.lineTo(cx + carW, 18);
      ctx.lineTo(cx + carW, 46);
      ctx.lineTo(cx, 46);
    } else if (i === 4) {
      ctx.moveTo(cx, 18);
      ctx.lineTo(cx + carW - 28, 16);
      ctx.quadraticCurveTo(cx + carW, 18, cx + carW + 2, 40);
      ctx.lineTo(cx + carW, 46);
      ctx.lineTo(cx, 46);
    } else {
      ctx.roundRect(cx, 18, carW, 28, 3);
    }
    ctx.closePath();
    ctx.fill();
    // Bogies
    ctx.lineWidth = 2.4;
    for (const bx of [cx + 16, cx + 32, cx + carW - 38, cx + carW - 22]) {
      ctx.beginPath();
      ctx.arc(bx, 55, 4.6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Persona sentada
  ctx.save();
  ctx.translate(46, 92);
  ctx.beginPath();
  ctx.arc(22, 16, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(22, 36);
  ctx.lineTo(24, 66);
  ctx.lineTo(60, 70);
  ctx.lineTo(70, 100);
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(14, 44);
  ctx.lineTo(32, 62);
  ctx.stroke();
  // respaldo
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(8, 50);
  ctx.lineTo(10, 72);
  ctx.lineTo(48, 82);
  ctx.stroke();
  ctx.restore();
  // Persona de pie
  ctx.save();
  ctx.translate(430, 88);
  ctx.beginPath();
  ctx.arc(30, 14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(2, 34, 56, 56, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(14, 34, 32, 100, 4);
  ctx.fill();
  ctx.fillStyle = '#5F4141';
  ctx.fillRect(29, 88, 2.4, 46);
  ctx.fillRect(10, 40, 2.4, 40);
  ctx.fillRect(47.6, 40, 2.4, 40);
  ctx.restore();
  ctx.fillStyle = fg;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = `300 84px ${fontFamily}`;
  ctx.fillText(seated, 150, 176, 220);
  ctx.fillText(total, 512, 176, 220);
  ctx.restore();
}

type TextSeg = [string, boolean];

function drawSegLine(
  ctx: CanvasRenderingContext2D,
  segs: TextSeg[],
  x: number,
  y: number,
  size: number,
  fontFamily: string
) {
  let cx = x;
  for (const [t, b] of segs) {
    ctx.font = `${b ? 800 : 500} ${size}px ${fontFamily}`;
    ctx.fillText(t, cx, y);
    cx += ctx.measureText(t).width;
  }
}

let invertedLogo: HTMLCanvasElement | undefined;
let invertedLogoSrc: HTMLImageElement | undefined;

/** Logo de Metrovalencia en negativo (círculo blanco, «m» roja) para fondos rojos. */
function getInvertedMetroLogo(): HTMLCanvasElement | undefined {
  const img = getLoadedMetroLogo();
  if (!img) return undefined;
  if (invertedLogo && invertedLogoSrc === img) return invertedLogo;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return undefined;
  g.drawImage(img, 0, 0, 256, 256);
  const data = g.getImageData(0, 0, 256, 256);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const isRed = d[i] > 150 && d[i + 1] < d[i] * 0.6;
    if (isRed) {
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
    } else {
      d[i] = 213;
      d[i + 1] = 23;
      d[i + 2] = 31;
    }
  }
  g.putImageData(data, 0, 0);
  invertedLogo = c;
  invertedLogoSrc = img;
  return c;
}

export function drawAuthorityPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fontFamily = 'Inter, Arial, sans-serif'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 1000, h / 300);
  ctx.fillStyle = '#EFEDE4';
  ctx.fillRect(0, 0, 1000, 300);
  // Franja roja inferior
  ctx.fillStyle = '#D5171F';
  ctx.fillRect(0, 222, 1000, 78);
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const logo = getInvertedMetroLogo();
  if (logo) {
    ctx.drawImage(logo, 28, 241, 42, 42);
    ctx.font = `italic 700 31px ${fontFamily}`;
    ctx.fillText('etrovalencia', 72, 272);
  } else {
    ctx.font = `italic 700 30px ${fontFamily}`;
    ctx.fillText('metrovalencia', 40, 272);
  }
  ctx.textAlign = 'right';
  ctx.font = `800 17px ${fontFamily}`;
  ctx.fillText('Ferrocarrils de la Generalitat Valenciana', 976, 276);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(584, 266);
  ctx.lineTo(594, 276);
  ctx.lineTo(614, 244);
  ctx.stroke();
  // Icono agente
  ctx.fillStyle = '#D5171F';
  ctx.beginPath();
  ctx.arc(80, 112, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EFEDE4';
  ctx.beginPath();
  ctx.arc(80, 74, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(46, 100, 68, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#D5171F';
  ctx.beginPath();
  ctx.moveTo(76, 100);
  ctx.lineTo(86, 100);
  ctx.lineTo(88, 128);
  ctx.lineTo(81, 134);
  ctx.lineTo(74, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(98, 134, 12, 8);
  ctx.fillStyle = '#1E1E1E';
  ctx.textAlign = 'left';
  const cols: { x: number; lines: TextSeg[][] }[] = [
    {
      x: 150,
      lines: [
        [["La llei atorga la condició ", false], ["d'Agent", true]],
        [["de l'Autoritat", true], [" al personal d'FGV", false]],
        [["que realitza funcions d'inspecció", false]],
        [["i control. L'agressió, intimidació o", false]],
        [["desobediència greu al agents,", false]],
        [["portaran aparellades les sancions", false]],
        [["i penes establides per a cada cas", false]],
        [["en la legislació vigent.", false]],
      ],
    },
    {
      x: 400,
      lines: [
        [["La ley otorga la condición de ", false], ["Agente", true]],
        [["de la Autoridad", true], [" al personal de FGV", false]],
        [["que realiza funciones de inspección", false]],
        [["y control. La agresión, intimidación o", false]],
        [["desobediencia grave a los agentes", false]],
        [["llevarán aparejadas las sanciones", false]],
        [["y penas establecidas para cada caso", false]],
        [["en la legislación vigente.", false]],
      ],
    },
    {
      x: 690,
      lines: [
        [["The law confers the status of", false]],
        [["Authority Agent", true], [" to FGV staff who", false]],
        [["carry out inspection and control", false]],
        [["duties. Assault, intimidation or", false]],
        [["gross disobedience towards the", false]],
        [["agents will entail the sanctions and", false]],
        [["penalties established for each case", false]],
        [["in the current legislation.", false]],
      ],
    },
  ];
  for (const col of cols) {
    col.lines.forEach((segs, i) => {
      drawSegLine(ctx, segs, col.x, 40 + i * 25, 15.5, fontFamily);
    });
  }
  ctx.restore();
}

/** Zona blanca visible de la placa de publicidad, en unidades de la rejilla 1200 × 860. */
export const AD_PANEL_WINDOW = { x: 62, y: 48, w: 1088, h: 734 };

export function drawAdPanelPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fontFamily = 'Inter, Arial, sans-serif'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 1200, h / 860);
  // Marco oscuro
  ctx.fillStyle = '#1A1C17';
  ctx.fillRect(0, 0, 1200, 860);
  // Sombra interior y fondo blanco
  ctx.fillStyle = '#0D0E0B';
  ctx.fillRect(58, 44, 1096, 742);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(AD_PANEL_WINDOW.x, AD_PANEL_WINDOW.y, AD_PANEL_WINDOW.w, AD_PANEL_WINDOW.h);
  // Marca "promedios" abajo a la derecha
  ctx.fillStyle = '#E8E8E2';
  ctx.beginPath();
  ctx.arc(1018, 822, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1A1C17';
  ctx.beginPath();
  ctx.arc(1018, 822, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E8E8E2';
  ctx.font = `600 22px ${fontFamily}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('promedios', 1036, 823);
  ctx.restore();
}

export function drawDoorOutPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fontFamily = 'Inter, Arial, sans-serif'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 300, h / 420);
  ctx.fillStyle = '#7E9591';
  ctx.fillRect(0, 0, 300, 420);
  drawSquarePictogram(ctx, 18, 18, 264, 'door-out');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#EDE9D0';
  ctx.font = `800 25px ${fontFamily}`;
  ctx.fillText('Amb llum roja fixa,', 20, 332, 262);
  ctx.fillText('porta fora de servei.', 20, 362, 262);
  ctx.fillStyle = '#E3E8E0';
  ctx.font = `500 18px ${fontFamily}`;
  ctx.fillText('Con luz roja fija,', 20, 396, 262);
  ctx.fillText('puerta fuera de servicio', 20, 418 - 2, 262);
  ctx.restore();
}

function drawDoorOutPictogram(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  const red = '#C8161D';
  // Sol / luz roja con rayos
  ctx.fillStyle = red;
  ctx.strokeStyle = red;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(16, 17, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.2;
  for (const [x1, y1, x2, y2] of [
    [4, 28, 8, 25],
    [10, 34, 13, 29],
    [18, 36, 19, 31],
    [27, 32, 24, 28],
    [30, 24, 26, 22],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  // Puerta
  ctx.strokeStyle = '#111111';
  ctx.fillStyle = '#111111';
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.strokeRect(34, 40, 14, 34);
  ctx.strokeRect(50, 40, 14, 34);
  ctx.beginPath();
  ctx.roundRect(37, 44, 7, 10, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(53, 44, 7, 10, 3);
  ctx.fill();
  // Prohibido
  ctx.strokeStyle = red;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(50, 56, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(28, 33);
  ctx.lineTo(72, 79);
  ctx.stroke();
}

function drawLitterPictogram(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fg: string
) {
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.fillStyle = fg;
  ctx.strokeStyle = fg;
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'butt';
  // Cabeza
  ctx.beginPath();
  ctx.arc(69, 19, 11, 0, Math.PI * 2);
  ctx.fill();
  // Torso
  ctx.beginPath();
  ctx.roundRect(54, 34, 27, 32, [3, 0, 0, 0]);
  ctx.fill();
  // Hombro y brazo derecho (colgando)
  ctx.beginPath();
  ctx.moveTo(78, 34);
  ctx.lineTo(82, 34);
  ctx.quadraticCurveTo(91, 34, 91, 44);
  ctx.lineTo(91, 66);
  ctx.lineTo(83, 66);
  ctx.lineTo(83, 44);
  ctx.lineTo(78, 44);
  ctx.closePath();
  ctx.fill();
  // Piernas
  ctx.fillRect(54, 64, 11, 28);
  ctx.fillRect(70, 64, 11, 28);
  // Brazo izquierdo extendido, ligeramente inclinado hacia abajo
  ctx.beginPath();
  ctx.moveTo(56, 34);
  ctx.lineTo(56, 46);
  ctx.lineTo(30, 47);
  ctx.lineTo(30, 38);
  ctx.closePath();
  ctx.fill();
  // Papelera (contorno abierto en V con borde)
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(13, 70);
  ctx.lineTo(18, 91);
  ctx.lineTo(40, 91);
  ctx.lineTo(45, 70);
  ctx.stroke();
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(8, 69);
  ctx.lineTo(50, 69);
  ctx.stroke();
  // Papeles cayendo
  for (const [px, py, r, rot] of [
    [17, 44, 5.5, 0.75],
    [27, 55, 5.5, 0.6],
    [18, 61, 4, 0.8],
  ] as [number, number, number, number][]) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.roundRect(-r, -r, r * 2, r * 2, 1);
    ctx.fill();
    ctx.restore();
  }
}

export function drawSquarePictogram(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  id: CarteleriaSquarePictogramId
) {
  const def =
    SQUARE_PICTOGRAMS.find((p) => p.id === id) ?? SQUARE_PICTOGRAMS[0];
  const radius = size * 0.12;

  ctx.save();
  // Rounded square badge
  ctx.fillStyle = def.bgColor;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, radius);
  ctx.fill();

  // Clip inside rounded square for crisp edges
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, radius);
  ctx.clip();

  if (id === 'pmr') {
    ctx.strokeStyle = def.fgColor;
    ctx.fillStyle = def.fgColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Head
    ctx.beginPath();
    ctx.arc(x + size * 0.43, y + size * 0.22, size * 0.072, 0, Math.PI * 2);
    ctx.fill();

    // Torso, seat, bent knee & leg
    ctx.lineWidth = size * 0.088;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.43, y + size * 0.34);
    ctx.lineTo(x + size * 0.43, y + size * 0.56);
    ctx.lineTo(x + size * 0.66, y + size * 0.56);
    ctx.lineTo(x + size * 0.75, y + size * 0.79);
    ctx.lineTo(x + size * 0.82, y + size * 0.77);
    ctx.stroke();

    // Armrest
    ctx.lineWidth = size * 0.075;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.43, y + size * 0.44);
    ctx.lineTo(x + size * 0.59, y + size * 0.44);
    ctx.stroke();

    // Wheel arc
    ctx.lineWidth = size * 0.088;
    ctx.beginPath();
    ctx.arc(
      x + size * 0.44,
      y + size * 0.67,
      size * 0.205,
      Math.PI * 0.08,
      Math.PI * 1.42
    );
    ctx.stroke();
  } else if (id === 'elevator') {
    ctx.strokeStyle = def.fgColor;
    ctx.fillStyle = def.fgColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Up arrow (left)
    const upX = x + size * 0.36;
    ctx.lineWidth = size * 0.062;
    ctx.beginPath();
    ctx.moveTo(upX, y + size * 0.33);
    ctx.lineTo(upX, y + size * 0.14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(upX - size * 0.095, y + size * 0.22);
    ctx.lineTo(upX, y + size * 0.125);
    ctx.lineTo(upX + size * 0.095, y + size * 0.22);
    ctx.stroke();

    // Down arrow (right)
    const dnX = x + size * 0.64;
    ctx.beginPath();
    ctx.moveTo(dnX, y + size * 0.125);
    ctx.lineTo(dnX, y + size * 0.315);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dnX - size * 0.095, y + size * 0.235);
    ctx.lineTo(dnX, y + size * 0.33);
    ctx.lineTo(dnX + size * 0.095, y + size * 0.235);
    ctx.stroke();

    // Cabin frame
    ctx.lineWidth = size * 0.06;
    ctx.lineJoin = 'miter';
    ctx.strokeRect(
      x + size * 0.24,
      y + size * 0.42,
      size * 0.52,
      size * 0.44
    );

    // Two passenger figures inside cabin
    for (const px of [x + size * 0.415, x + size * 0.585]) {
      ctx.beginPath();
      ctx.arc(px, y + size * 0.535, size * 0.042, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.roundRect(
        px - size * 0.055,
        y + size * 0.6,
        size * 0.11,
        size * 0.19,
        size * 0.03
      );
      ctx.fill();
    }
  } else if (id === 'hearing') {
    ctx.strokeStyle = def.fgColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Diagonal white slash
    ctx.lineWidth = size * 0.088;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.14, y + size * 0.88);
    ctx.lineTo(x + size * 0.86, y + size * 0.12);
    ctx.stroke();

    // Outer ear contour
    ctx.lineWidth = size * 0.072;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.32, y + size * 0.41);
    ctx.bezierCurveTo(
      x + size * 0.3,
      y + size * 0.17,
      x + size * 0.72,
      y + size * 0.15,
      x + size * 0.7,
      y + size * 0.43
    );
    ctx.bezierCurveTo(
      x + size * 0.69,
      y + size * 0.57,
      x + size * 0.54,
      y + size * 0.6,
      x + size * 0.53,
      y + size * 0.71
    );
    ctx.bezierCurveTo(
      x + size * 0.52,
      y + size * 0.81,
      x + size * 0.38,
      y + size * 0.83,
      x + size * 0.35,
      y + size * 0.72
    );
    ctx.stroke();

    // Inner ear curve
    ctx.lineWidth = size * 0.055;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.41, y + size * 0.42);
    ctx.bezierCurveTo(
      x + size * 0.42,
      y + size * 0.31,
      x + size * 0.59,
      y + size * 0.31,
      x + size * 0.58,
      y + size * 0.44
    );
    ctx.bezierCurveTo(
      x + size * 0.57,
      y + size * 0.51,
      x + size * 0.49,
      y + size * 0.52,
      x + size * 0.49,
      y + size * 0.58
    );
    ctx.stroke();
  } else if (id === 'door-out') {
    drawDoorOutPictogram(ctx, x, y, size);
  } else if (id === 'litter') {
    drawLitterPictogram(ctx, x, y, size, def.fgColor);
  } else if (id === 'camera') {
    // Cámara de seguridad (vectorial, calcada del original: rejilla 1140×1095)
    ctx.translate(x, y);
    ctx.scale(size / 1140, size / 1095);
    ctx.translate(-65, -65);
    ctx.strokeStyle = def.fgColor;
    ctx.fillStyle = def.fgColor;
    ctx.lineWidth = 28;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const d of [
      'M495 612 L320 418 Q262 410 270 470 L272 585 Q275 610 300 635 L470 825',
      'M322 405 Q345 388 400 384 L585 374',
      'M685 386 L985 628 Q1030 665 1030 700',
      'M310 428 L490 612',
      'M500 625 Q505 600 540 592 L880 562 Q905 562 925 580 L985 630',
      'M495 625 L495 815 L555 885',
      'M495 630 L565 705',
      'M600 690 Q585 705 585 730 L585 905 Q585 935 620 960 L940 925 Q1015 915 1018 880 L1018 710 Q1015 660 960 655 L640 665 Q610 668 600 690 Z',
    ]) {
      ctx.stroke(new Path2D(d));
    }
    ctx.fillRect(582, 118, 100, 360);
    ctx.beginPath();
    ctx.ellipse(632, 488, 72, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(655, 718, 200, 187, 20);
    ctx.fill();
    ctx.strokeStyle = def.bgColor;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(760, 815, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(760, 815, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(905, 716, 34, 156, 3);
    ctx.fill();
  } else if (id === 'door-signal' || id === 'tram-gap') {
    // Calcado del cartel original (rejilla ~610×610)
    const red = '#A8121A';
    ctx.translate(x, y);
    ctx.scale(size / 610, size / 610);
    ctx.fillStyle = def.fgColor;
    ctx.strokeStyle = def.fgColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const ln = (pts: number[][], w: number, color = def.fgColor) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };
    const disc = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    if (id === 'door-signal') {
      ctx.translate(-60, -50);
      // Marco de la puerta
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';
      ctx.strokeStyle = def.fgColor;
      ctx.lineWidth = 12;
      ctx.strokeRect(205, 80, 355, 460);
      ln([[330, 85], [330, 535]], 9);
      ln([[442, 85], [442, 535]], 9);
      ln([[208, 325], [330, 325]], 7);
      ln([[442, 322], [558, 322]], 7);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Ventanas con esquina redondeada
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(218, 112);
      ctx.lineTo(285, 112);
      ctx.quadraticCurveTo(310, 112, 310, 140);
      ctx.lineTo(310, 295);
      ctx.quadraticCurveTo(310, 325, 285, 325);
      ctx.lineTo(218, 325);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(458, 300);
      ctx.lineTo(458, 140);
      ctx.quadraticCurveTo(458, 112, 485, 112);
      ctx.lineTo(550, 112);
      ctx.stroke();
      // Altavoz
      ctx.beginPath();
      ctx.moveTo(85, 138);
      ctx.lineTo(108, 138);
      ctx.lineTo(135, 115);
      ctx.lineTo(135, 190);
      ctx.lineTo(108, 165);
      ctx.lineTo(85, 165);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(140, 152, 24, -0.9, 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(140, 152, 46, -0.9, 0.9);
      ctx.stroke();
      // Persona entrando
      disc(405, 215, 32);
      ln([[330, 308], [415, 278]], 30);
      ln([[470, 262], [440, 395]], 80);
      ln([[440, 395], [405, 512]], 42);
      ln([[485, 380], [548, 505]], 40);
      ln([[505, 255], [572, 285]], 28);
      // Tachado
      ln([[298, 468], [600, 188]], 38, red);
      // Flechas hacia dentro
      ln([[190, 600], [320, 600]], 18, red);
      ctx.fillStyle = red;
      ctx.beginPath();
      ctx.moveTo(310, 574);
      ctx.lineTo(358, 600);
      ctx.lineTo(310, 626);
      ctx.closePath();
      ctx.fill();
      ln([[570, 600], [440, 600]], 18, red);
      ctx.beginPath();
      ctx.moveTo(450, 574);
      ctx.lineTo(402, 600);
      ctx.lineTo(450, 626);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.translate(-20, -20);
      // Carrocería del tranvía (medio tren)
      ctx.fillStyle = def.fgColor;
      ctx.beginPath();
      ctx.moveTo(245, 20);
      ctx.lineTo(295, 20);
      ctx.lineTo(295, 480);
      ctx.quadraticCurveTo(295, 520, 288, 542);
      ctx.quadraticCurveTo(278, 585, 230, 586);
      ctx.lineTo(15, 586);
      ctx.lineTo(15, 312);
      ctx.quadraticCurveTo(215, 310, 238, 235);
      ctx.quadraticCurveTo(245, 215, 245, 170);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(140, 585, 48, 62);
      // Rueda/ventana redonda
      ctx.fillStyle = def.bgColor;
      ctx.beginPath();
      ctx.arc(190, 408, 50, 0, Math.PI * 2);
      ctx.fill();
      // Andén con escalón
      ctx.fillStyle = def.fgColor;
      ctx.fillRect(328, 468, 340, 47);
      ctx.fillRect(395, 465, 270, 190);
      // Persona caminando
      disc(463, 98, 33);
      ln([[462, 190], [448, 300]], 62);
      ln([[448, 300], [443, 462]], 40);
      ln([[470, 350], [525, 425]], 34);
      ln([[430, 235], [395, 285]], 30);
      ln([[522, 215], [522, 290]], 30);
      // Flecha roja y círculo
      ctx.fillStyle = red;
      ctx.fillRect(317, 285, 10, 48);
      ctx.beginPath();
      ctx.moveTo(298, 328);
      ctx.lineTo(346, 328);
      ctx.lineTo(322, 380);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = red;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(318, 478, 70, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id === 'person-ring') {
    // Rejilla 100×100 con margen
    ctx.translate(x, y);
    ctx.scale(size / 100, size / 100);
    ctx.strokeStyle = def.fgColor;
    ctx.fillStyle = def.fgColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const dot = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    const line = (pts: number[][], w: number, color = def.fgColor) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };

    {
      // Persona en círculo
      ctx.strokeStyle = '#6E1D1D';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(50, 50, 38, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      dot(50, 28, 6);
      line([[32, 40], [68, 40]], 5);
      line([[50, 40], [50, 58]], 6);
      line([[50, 56], [38, 76]], 6);
      line([[50, 56], [62, 76]], 6);
    }
  } else {
    // exit-door: open doorway rectangle with exiting right arrow
    ctx.strokeStyle = def.fgColor;
    ctx.lineWidth = size * 0.072;
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';

    const left = x + size * 0.21;
    const right = x + size * 0.72;
    const top = y + size * 0.2;
    const bottom = y + size * 0.8;

    ctx.beginPath();
    ctx.moveTo(right, y + size * 0.34);
    ctx.lineTo(right, top);
    ctx.lineTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.lineTo(right, y + size * 0.66);
    ctx.stroke();

    // Horizontal exiting arrow
    const ay = y + size * 0.5;
    const tipX = x + size * 0.83;
    const head = size * 0.14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + size * 0.44, ay);
    ctx.lineTo(tipX - size * 0.02, ay);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tipX - head, ay - head);
    ctx.lineTo(tipX, ay);
    ctx.lineTo(tipX - head, ay + head);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawSignArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  direction: Exclude<CarteleriaArrow, 'none'>,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);

  let angle = 0;
  if (direction === 'right') angle = 0;
  else if (direction === 'down') angle = Math.PI / 2;
  else if (direction === 'left') angle = Math.PI;
  else if (direction === 'up') angle = -Math.PI / 2;
  else if (direction === 'up-right') angle = -Math.PI / 4;
  else if (direction === 'up-left') angle = (-3 * Math.PI) / 4;
  else if (direction === 'down-right') angle = Math.PI / 4;
  else if (direction === 'down-left') angle = (3 * Math.PI) / 4;

  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(8, size * 0.18);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  const half = size * 0.42;
  const head = size * 0.34;

  ctx.beginPath();
  ctx.moveTo(-half, 0);
  ctx.lineTo(half * 0.84, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(half - head, -head);
  ctx.lineTo(half, 0);
  ctx.lineTo(half - head, head);
  ctx.stroke();

  ctx.restore();
}

function drawFrameSurround(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  padX: number,
  padY: number,
  plaqueW: number,
  plaqueH: number,
  wallStyle: CarteleriaWallStyle
) {
  const wallBg =
    wallStyle === 'concrete'
      ? ['#B8BDC4', '#9CA3AF']
      : wallStyle === 'slate'
      ? ['#26292E', '#181A1E']
      : ['#FFFFFF', '#FFFFFF'];
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, wallBg[0]);
  grad.addColorStop(1, wallBg[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.shadowColor =
    wallStyle === 'white'
      ? 'rgba(15, 23, 42, 0.12)'
      : 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(padX, padY, plaqueW, plaqueH);
  ctx.restore();
}

export function drawMetrovalenciaCarteleriaToCanvas(
  canvas: HTMLCanvasElement,
  config: MetrovalenciaCarteleriaConfig,
  withFrame = true,
  dpr = 1
) {
  const signType: CarteleriaSignType = config.signType ?? 'station';
  const dims = getCarteleriaDimensions(config);
  // Disco azul: solo el círculo, fondo transparente (sin pared ni cuadrado blanco)
  const soloCirculo =
    signType === 'round' &&
    config.roundColor === 'blue' &&
    !(config.showLogo && !(config.viaNumber ?? '').trim());
  if (soloCirculo) withFrame = false;
  const padX = withFrame ? (signType === 'round' ? 28 : 42) : 0;
  const padY = withFrame ? (signType === 'round' ? 28 : 36) : 0;
  const plaqueW = dims.width;
  const plaqueH = dims.height;
  const width = plaqueW + padX * 2;
  const height = plaqueH + padY * 2;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  if (withFrame) {
    drawFrameSurround(
      ctx,
      width,
      height,
      padX,
      padY,
      plaqueW,
      plaqueH,
      config.wallStyle
    );
  }

  const { weight: fontWeight, family: fontFamily } = resolveFontStack(
    config.fontStyle
  );

  // Special plaque 1: ATENCIÓ AL TREN (FGV Pág. 14 / 23)
  if (signType === 'warning') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(padX, padY, plaqueW, plaqueH);

    // Outer subtle border
    ctx.strokeStyle = '#D5D9E0';
    ctx.lineWidth = 2;
    ctx.strokeRect(padX + 1, padY + 1, plaqueW - 2, plaqueH - 2);

    const s = Math.min(plaqueW / 800, plaqueH / 400);

    // Inner FGV rounded crimson border
    ctx.strokeStyle = '#C4161C';
    ctx.lineWidth = Math.max(8, Math.round(14 * s));
    ctx.beginPath();
    ctx.roundRect(
      padX + Math.round(22 * s),
      padY + Math.round(22 * s),
      plaqueW - Math.round(44 * s),
      plaqueH - Math.round(44 * s),
      Math.round(24 * s)
    );
    ctx.stroke();

    const headline = (config.destinationText.trim() || 'ATENCIÓ AL TREN').toUpperCase();
    const sub = (
      config.subtitleText.trim() || 'PAS ADSCRIT AL SERVICI FERROVIARI'
    ).toUpperCase();
    const cx = padX + plaqueW / 2;
    const cyWarn = padY + plaqueH / 2;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Split cleanly: e.g. "ATENCIÓ" / "AL TREN" (1+2 for 3 words, balanced for 4+)
    const words = headline.split(/\s+/);
    if (words.length >= 2 && headline.length > 10) {
      const splitIdx =
        words.length === 3 ? 1 : Math.ceil(words.length / 2);
      const line1 = words.slice(0, splitIdx).join(' ');
      const line2 = words.slice(splitIdx).join(' ');
      ctx.fillStyle = '#C4161C';
      ctx.font = `800 ${Math.round(96 * s)}px ${fontFamily}`;
      ctx.fillText(line1, cx, cyWarn - 88 * s, plaqueW - 110 * s);
      ctx.fillText(line2, cx, cyWarn + 10 * s, plaqueW - 110 * s);
      ctx.fillStyle = '#111315';
      ctx.font = `700 ${Math.round(26 * s)}px ${fontFamily}`;
      ctx.fillText(sub, cx, cyWarn + 112 * s, plaqueW - 110 * s);
    } else {
      ctx.fillStyle = '#C4161C';
      ctx.font = `800 ${Math.round(84 * s)}px ${fontFamily}`;
      ctx.fillText(headline, cx, cyWarn - 38 * s, plaqueW - 110 * s);
      ctx.fillStyle = '#111315';
      ctx.font = `700 ${Math.round(26 * s)}px ${fontFamily}`;
      ctx.fillText(sub, cx, cyWarn + 86 * s, plaqueW - 110 * s);
    }

    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }

  // Special plaque 2: PROHIBIT EL PAS (FGV Pág. 14 / 23)
  if (signType === 'prohibit') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(padX, padY, plaqueW, plaqueH);

    ctx.strokeStyle = '#D5D9E0';
    ctx.lineWidth = 3;
    ctx.strokeRect(padX + 1.5, padY + 1.5, plaqueW - 3, plaqueH - 3);

    const s = Math.min(plaqueW / 750, plaqueH / 450);
    const iconCx = padX + plaqueW * 0.27;
    const iconCy = padY + plaqueH / 2;
    drawProhibitionPictogram(ctx, iconCx, iconCy, Math.round(138 * s));

    const textCx = padX + plaqueW * 0.71;
    const textMaxW = plaqueW * 0.48;
    const valText = config.destinationText.trim() || 'Prohibit el pas';
    const esText = config.subtitleText.trim() || 'Prohibido el paso';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const drawBilingualBlock = (
      text: string,
      centerY: number,
      fontSize: number,
      color: string
    ) => {
      ctx.fillStyle = color;
      ctx.font = `${fontWeight} ${Math.round(fontSize * s)}px ${fontFamily}`;
      const words = text.split(/\s+/);
      if (words.length >= 2 && text.length > 10) {
        const splitIdx = words.length === 3 ? 1 : Math.ceil(words.length / 2);
        const line1 = words.slice(0, splitIdx).join(' ');
        const line2 = words.slice(splitIdx).join(' ');
        const lineOffset = Math.round(fontSize * s * 0.56);
        ctx.fillText(line1, textCx, centerY - lineOffset, textMaxW);
        ctx.fillText(line2, textCx, centerY + lineOffset, textMaxW);
      } else {
        ctx.fillText(text, textCx, centerY, textMaxW);
      }
    };

    const cyProh = padY + plaqueH / 2;
    drawBilingualBlock(valText, cyProh - 90 * s, 50, '#111315');

    ctx.strokeStyle = '#9CA3AF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(textCx - 120 * s, cyProh);
    ctx.lineTo(textCx + 120 * s, cyProh);
    ctx.stroke();

    drawBilingualBlock(esText, cyProh + 90 * s, 48, '#374151');

    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }

  // Special plaque 3: BANDEJA CIRCULAR (Via / Way 1 o [m], FGV Pág. 16 / 24)
  if (signType === 'round') {
    if (!soloCirculo) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(padX, padY, plaqueW, plaqueH);
    }

    const cx = padX + plaqueW / 2;
    const cy = padY + plaqueH / 2;
    const sr = plaqueW / 440;
    const radius = Math.round(192 * sr);

    if (config.showLogo && !(config.viaNumber ?? '').trim()) {
      if (metroLogoCache && metroLogoCache.complete && metroLogoCache.naturalWidth > 0) {
        ctx.drawImage(
          metroLogoCache,
          cx - radius,
          cy - radius,
          radius * 2,
          radius * 2
        );
      } else {
        drawMetrovalenciaCircleLogo(ctx, cx, cy, radius, '#FFFFFF');
      }
    } else {
      // Official FGV gray circular Via / Way disc (Pág. 16 & 24)
      const azul = config.roundColor === 'blue';
      if (azul) {
        // Disco azul con aro blanco (cartel de vía real)
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#C9CED6';
        ctx.lineWidth = Math.max(1, 2 * sr);
        ctx.stroke();
      }
      ctx.fillStyle = azul ? '#8FAED6' : '#9BA2AB';
      ctx.beginPath();
      ctx.arc(cx, cy, azul ? radius * 0.9 : radius, 0, Math.PI * 2);
      ctx.fill();

      const num = (config.viaNumber ?? '').trim() || '1';
      const subLabel = config.subtitleText.trim() || 'Vía   Way';

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(38 * sr)}px ${fontFamily}`;
      ctx.fillText(subLabel, cx, cy - 96 * sr, radius * 1.4);

      ctx.font = `800 ${Math.round(212 * sr)}px ${fontFamily}`;
      ctx.fillText(num, cx, cy + 44 * sr, radius * 1.35);
    }

    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }

  // Panel vertical de avisos del tranvía (imagen original, sin retocar)
  if (signType === 'vertical-notice') {
    const img = getLoadedAvisoTranvia();
    if (img) {
      ctx.drawImage(img, padX, padY, plaqueW, plaqueH);
    } else {
      ctx.fillStyle = '#44586A';
      ctx.fillRect(padX, padY, plaqueW, plaqueH);
    }
    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }

  if (signType === 'train-capacity') {
    drawTrainCapacityPlate(ctx, padX, padY, plaqueW, plaqueH, '144', '606', fontFamily);
    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }
  if (signType === 'ad-panel') {
    drawAdPanelPlate(ctx, padX, padY, plaqueW, plaqueH, fontFamily);
    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }
  if (signType === 'door-out-notice') {
    drawDoorOutPlate(ctx, padX, padY, plaqueW, plaqueH, fontFamily);
    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }
  if (signType === 'authority-notice') {
    drawAuthorityPlate(ctx, padX, padY, plaqueW, plaqueH, fontFamily);
    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }

  // Placa vertical de vía
  if (signType === 'via-vertical') {
    drawViaBadge(
      ctx,
      padX,
      padY,
      plaqueW,
      plaqueH,
      config.viaNumber ?? '',
      fontFamily
    );
    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }

  // Special plaque 4: PICTOGRAMA(S) CUADRADO(S) FGV (180 × 180 mm, Anexo I El. 22A)
  if (signType === 'pictogram') {
    const items: CarteleriaSquarePictogramId[] =
      config.pictograms && config.pictograms.length > 0
        ? config.pictograms
        : ['pmr'];
    if (items.length === 1) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(padX, padY, plaqueW, plaqueH);
      const margin = Math.round(plaqueW * 0.05);
      drawSquarePictogram(
        ctx,
        padX + margin,
        padY + margin,
        plaqueW - margin * 2,
        items[0]
      );
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(padX, padY, plaqueW, plaqueH);
      const itemSize = 210;
      const gap = 28;
      const totalW = items.length * itemSize + (items.length - 1) * gap;
      let startX = padX + (plaqueW - totalW) / 2;
      const startY = padY + (plaqueH - itemSize) / 2;
      for (const picId of items) {
        drawSquarePictogram(ctx, startX, startY, itemSize, picId);
        startX += itemSize + gap;
      }
    }
    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }

  // 2. Standard horizontal plaque surface (station / via / exit / transfer)
  const sy = plaqueH / 220;
  const effectiveTheme: CarteleriaPanelTheme =
    signType === 'exit' ? 'yellow' : config.panelTheme;

  const palette =
    effectiveTheme === 'dark'
      ? {
          bgTop: '#212429',
          bgBottom: '#191B1F',
          border: '#343840',
          text: '#F3F4F6',
          muted: '#B5BAC4',
          logoCutout: '#F3F4F6',
        }
      : effectiveTheme === 'yellow'
      ? {
          bgTop: '#F5C400',
          bgBottom: '#ECC000',
          border: '#C99E00',
          text: '#111315',
          muted: '#2C2610',
          logoCutout: '#FFFFFF',
        }
      : {
          bgTop: '#FFFFFF',
          bgBottom: '#FFFFFF',
          border: '#D5D9E0',
          text: '#111315',
          muted: '#4B5563',
          logoCutout: '#FFFFFF',
        };

  const plaqueGrad = ctx.createLinearGradient(0, padY, 0, padY + plaqueH);
  plaqueGrad.addColorStop(0, palette.bgTop);
  plaqueGrad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = plaqueGrad;
  ctx.fillRect(padX, padY, plaqueW, plaqueH);

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(padX + 1, padY + 1, plaqueW - 2, plaqueH - 2);

  // 3. Layout zones left -> right (proportionally scaled to plaqueH)
  const cy = padY + plaqueH / 2;
  let cursorX = padX + Math.round(54 * sy);
  let rightLimitX = padX + plaqueW - Math.round(48 * sy);

  const effectiveLeftArrow: CarteleriaArrow =
    config.arrowPosition === 'left'
      ? config.arrow
      : config.arrowPosition === 'both'
      ? config.leftArrow ?? config.arrow
      : 'none';
  const effectiveRightArrow: CarteleriaArrow =
    config.arrowPosition === 'right'
      ? config.arrow
      : config.arrowPosition === 'both'
      ? config.rightArrow ?? config.arrow
      : 'none';

  // Optional right-side arrow
  if (effectiveRightArrow !== 'none') {
    const arrowSize = Math.round(84 * sy);
    const arrowCx = rightLimitX - arrowSize * 0.5;
    drawSignArrow(ctx, arrowCx, cy, arrowSize, effectiveRightArrow, palette.text);
    rightLimitX -= arrowSize + Math.round(30 * sy);
  }

  // Optional right-side Via badge
  const viaNum = (config.viaNumber ?? '').trim();
  const viaPos = config.viaPosition ?? 'left';
  if (viaNum && viaPos === 'right') {
    const viaW = Math.round(166 * sy);
    const viaH = Math.round(122 * sy);
    const viaX = rightLimitX - viaW;
    drawViaBadge(ctx, viaX, cy - viaH / 2, viaW, viaH, viaNum, fontFamily);
    rightLimitX = viaX - Math.round(28 * sy);
  }

  // Optional right text tag
  const rightTag = config.rightTagText.trim();
  if (rightTag) {
    ctx.save();
    ctx.font = `700 ${Math.round(34 * sy)}px ${fontFamily}`;
    const tagW = Math.min(Math.round(260 * sy), ctx.measureText(rightTag).width + Math.round(36 * sy));
    const tagH = Math.round(58 * sy);
    const tagX = rightLimitX - tagW;
    const tagY = cy - tagH / 2;
    ctx.strokeStyle = palette.muted;
    ctx.lineWidth = Math.max(2, 2.5 * sy);
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, tagW, tagH, Math.round(10 * sy));
    ctx.stroke();

    ctx.fillStyle = palette.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rightTag, tagX + tagW / 2, cy + 2 * sy, tagW - 22 * sy);
    ctx.restore();
    rightLimitX = tagX - Math.round(28 * sy);
  }

  // Optional left-side arrow
  if (effectiveLeftArrow !== 'none') {
    const arrowSize = Math.round(84 * sy);
    drawSignArrow(
      ctx,
      cursorX + arrowSize * 0.45,
      cy,
      arrowSize,
      effectiveLeftArrow,
      palette.text
    );
    cursorX += arrowSize + Math.round(30 * sy);
  }

  // Metrovalencia circular 'm' logo
  if (config.showLogo) {
    const logoRadius = Math.round(78 * sy);
    if (metroLogoCache && metroLogoCache.complete && metroLogoCache.naturalWidth > 0) {
      ctx.drawImage(
        metroLogoCache,
        cursorX,
        cy - logoRadius,
        logoRadius * 2,
        logoRadius * 2
      );
    } else {
      drawMetrovalenciaCircleLogo(
        ctx,
        cursorX + logoRadius,
        cy,
        logoRadius,
        palette.logoCutout
      );
    }
    cursorX += logoRadius * 2 + Math.round(32 * sy);
  }

  // Optional left-side Via badge
  if (viaNum && viaPos === 'left') {
    const viaW = Math.round(166 * sy);
    const viaH = Math.round(122 * sy);
    drawViaBadge(ctx, cursorX, cy - viaH / 2, viaW, viaH, viaNum, fontFamily);
    cursorX += viaW + Math.round(28 * sy);
  }

  // Optional airplane pictogram (for Aeroport directional signs)
  if (config.showPlane) {
    const planeSize = Math.round(112 * sy);
    drawAirplanePictogram(ctx, cursorX + planeSize * 0.48, cy, planeSize, palette.text);
    cursorX += planeSize + Math.round(26 * sy);
  }

  // Line badges
  const badges: {
    id?: string;
    label: string;
    color: string;
    textColor: string;
  }[] = [];
  for (const id of config.lines) {
    const def = METROVALENCIA_LINES.find((l) => l.id === id);
    if (def) {
      badges.push({
        id: def.id,
        label: def.label,
        color: def.color,
        textColor: def.textColor,
      });
    }
  }
  if (config.customBadgeText.trim()) {
    badges.push({
      label: config.customBadgeText.trim(),
      color: config.customBadgeColor || '#C4161C',
      textColor: '#FFFFFF',
    });
  }

  if (badges.length > 0) {
    const badgeSize = Math.round(150 * sy);
    const badgeGap = Math.round(18 * sy);
    const badgeY = cy - badgeSize / 2;
    for (const b of badges) {
      // Vectorial (nítido a cualquier tamaño); los PNG de 120 px se pixelaban al exportar
      drawLineBadge(ctx, cursorX, badgeY, badgeSize, b.label, b.color, b.textColor);
      cursorX += badgeSize + badgeGap;
    }
    cursorX += Math.round(24 * sy);
  }

  // Optional FGV square pictograms (PMR, Ascensor, Bucle auditivo, Salida)
  const inlinePictograms = config.pictograms ?? [];
  if (inlinePictograms.length > 0) {
    const picSize = Math.round(142 * sy);
    const picGap = Math.round(16 * sy);
    const picY = cy - picSize / 2;
    for (const picId of inlinePictograms) {
      drawSquarePictogram(ctx, cursorX, picY, picSize, picId);
      cursorX += picSize + picGap;
    }
    cursorX += Math.round(20 * sy);
  }

  // 4. Destination / Station Name (+ optional subtitle), centered in the remaining space
  const defaultFallback =
    signType === 'exit'
      ? 'Eixida / Salida'
      : signType === 'transfer'
      ? 'Transbord'
      : 'La Pobla de Farnals';
  const mainText = config.destinationText.trim() || defaultFallback;
  const subText = config.subtitleText.trim();

  // Official FGV Elemento 26 (Pág. 17): centered stacked "Transbord" + arrow below when no badges/logo
  const singleArrowDir =
    effectiveLeftArrow !== 'none'
      ? effectiveLeftArrow
      : effectiveRightArrow !== 'none'
      ? effectiveRightArrow
      : null;
  if (
    signType === 'transfer' &&
    badges.length === 0 &&
    !config.showLogo &&
    !viaNum &&
    !subText &&
    !rightTag &&
    singleArrowDir &&
    config.arrowPosition !== 'both'
  ) {
    ctx.fillStyle = plaqueGrad;
    ctx.fillRect(padX, padY, plaqueW, plaqueH);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(padX + 1, padY + 1, plaqueW - 2, plaqueH - 2);

    const centerX = padX + plaqueW / 2;
    ctx.save();
    ctx.fillStyle = effectiveTheme === 'white' ? '#4B5563' : palette.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${fontWeight} ${Math.round(92 * sy)}px ${fontFamily}`;
    ctx.fillText(mainText, centerX, cy - 42 * sy, plaqueW - 140 * sy);
    ctx.restore();

    drawSignArrow(
      ctx,
      centerX,
      cy + 48 * sy,
      Math.round(78 * sy),
      singleArrowDir,
      palette.text
    );
    ctx.restore();
    return { logicalWidth: width, logicalHeight: height };
  }

  const availW = Math.max(200 * sy, rightLimitX - cursorX);
  const textCenterX = cursorX + availW / 2;

  ctx.save();
  ctx.fillStyle = palette.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let mainFontSize = Math.round((subText ? 104 : 156) * sy);
  ctx.font = `${fontWeight} ${mainFontSize}px ${fontFamily}`;
  const measuredW = ctx.measureText(mainText).width;
  if (measuredW > availW) {
    mainFontSize = Math.max(Math.round(44 * sy), Math.floor((mainFontSize * availW) / measuredW));
    ctx.font = `${fontWeight} ${mainFontSize}px ${fontFamily}`;
  }

  if (subText) {
    ctx.fillText(mainText, textCenterX, cy - 26 * sy, availW);
    ctx.fillStyle = palette.muted;
    ctx.font = `700 ${Math.round(36 * sy)}px ${fontFamily}`;
    ctx.fillText(subText, textCenterX, cy + 54 * sy, availW);
  } else {
    ctx.fillText(mainText, textCenterX, cy + 6 * sy, availW);
  }

  ctx.restore();
  ctx.restore();

  return { logicalWidth: width, logicalHeight: height };
}

export async function exportMetrovalenciaCarteleriaToPngBlob(
  config: MetrovalenciaCarteleriaConfig,
  withFrame = false
): Promise<Blob | null> {
  await ensureCarteleriaIconsLoaded(config.lines, config.showLogo);
  const offscreen = document.createElement('canvas');
  drawMetrovalenciaCarteleriaToCanvas(offscreen, config, withFrame, 3);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

interface MetrovalenciaCarteleriaCanvasProps {
  config: MetrovalenciaCarteleriaConfig;
  withFrame?: boolean;
  className?: string;
}

export function MetrovalenciaCarteleriaCanvas({
  config,
  withFrame = true,
  className = '',
}: MetrovalenciaCarteleriaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
    drawMetrovalenciaCarteleriaToCanvas(canvas, config, withFrame, dpr);

    let cancelled = false;
    ensureCarteleriaIconsLoaded(config.lines, config.showLogo).then(() => {
      if (cancelled || !canvasRef.current) return;
      drawMetrovalenciaCarteleriaToCanvas(canvasRef.current, config, withFrame, dpr);
    });
    return () => {
      cancelled = true;
    };
  }, [config, withFrame]);

  return (
    <div className={className}>
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Cartelería de estación de Metrovalencia"
      />
    </div>
  );
}
