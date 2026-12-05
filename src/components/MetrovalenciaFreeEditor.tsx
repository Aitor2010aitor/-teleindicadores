import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Eye,
  ImagePlus,
  Move,
  Plane,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Type,
} from 'lucide-react';
import {
  CARTELERIA_SIZE_SPECS,
  METROVALENCIA_LINES,
  SQUARE_PICTOGRAMS,
  drawAirplanePictogram,
  drawLineBadge,
  drawMetrovalenciaCircleLogo,
  drawProhibitionPictogram,
  drawSignArrow,
  drawSquarePictogram,
  drawViaBadge,
  ensureCarteleriaIconsLoaded,
  getCarteleriaDimensions,
  getLoadedLineIcon,
  getLoadedMetroLogo,
  getLoadedAvisoTranvia,
  drawTrainCapacityPlate,
  drawAuthorityPlate,
  drawDoorOutPlate,
  drawAdPanelPlate,
  AD_PANEL_WINDOW,
  resolveFontStack,
  type CarteleriaArrow,
  type CarteleriaFontStyle,
  type CarteleriaSizeSpec,
  type CarteleriaSquarePictogramId,
  type MetrovalenciaCarteleriaConfig,
} from './MetrovalenciaCarteleriaCanvas';

export type FreeElementType =
  | 'logo-m'
  | 'aviso-image'
  | 'plate'
  | 'line-badge'
  | 'via-badge'
  | 'pictogram'
  | 'text'
  | 'arrow'
  | 'plane'
  | 'prohibit'
  | 'rect'
  | 'image';

export interface FreeSignElement {
  id: string;
  type: FreeElementType;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  lineId?: string;
  pictogramId?: CarteleriaSquarePictogramId;
  viaNumber?: string;
  plateKind?: 'train-capacity' | 'authority-notice' | 'door-out-notice' | 'ad-panel';
  text?: string;
  fontSize?: number;
  fontStyle?: CarteleriaFontStyle;
  fontWeight?: '600' | '700' | '800';
  color?: string;
  arrowDir?: Exclude<CarteleriaArrow, 'none'>;
  cornerRadius?: number;
  strokeWidth?: number;
  strokeColor?: string;
  imageSrc?: string;
}

interface MetrovalenciaFreeEditorProps {
  sourceConfig: MetrovalenciaCarteleriaConfig;
  onSuccessMessage?: (msg: string) => void;
  onErrorMessage?: (msg: string) => void;
  onPreviewImage?: (blob: Blob, title: string, subtitle?: string) => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildElementsFromCarteleriaConfig(
  config: MetrovalenciaCarteleriaConfig
): {
  sizeId: CarteleriaSizeSpec['id'];
  bgColor: string;
  elements: FreeSignElement[];
} {
  const dims = getCarteleriaDimensions(config);
  const matchingSpec =
    config.sizeVariant &&
    config.sizeVariant !== 'auto' &&
    config.sizeVariant !== 'custom'
      ? CARTELERIA_SIZE_SPECS.find((s) => s.id === config.sizeVariant)
      : undefined;
  const sizeId: CarteleriaSizeSpec['id'] =
    matchingSpec?.id ??
    (config.signType === 'pictogram'
      ? '180x180'
      : config.signType === 'vertical-notice'
      ? '300x707'
      : config.signType === 'via-vertical'
      ? '300x560'
      : config.signType === 'train-capacity'
      ? '740x200'
      : config.signType === 'authority-notice'
      ? '1000x300'
      : config.signType === 'door-out-notice'
      ? '300x420'
      : config.signType === 'ad-panel'
      ? '1200x860'
      : config.signType === 'round'
      ? 'd600'
      : config.signType === 'warning'
      ? '600x300'
      : config.signType === 'prohibit'
      ? '500x300'
      : '1960x250');

  const signType = config.signType ?? 'station';
  const isYellow = signType === 'exit' || config.panelTheme === 'yellow';
  const isDark = !isYellow && config.panelTheme === 'dark';
  const bgColor =
    signType === 'warning' || signType === 'prohibit' || signType === 'round'
      ? '#FFFFFF'
      : isYellow
      ? '#F5C400'
      : isDark
      ? '#191B1F'
      : '#FFFFFF';
  const fgColor = isDark ? '#F3F4F6' : '#111315';

  const elements: FreeSignElement[] = [];
  const cy = dims.height / 2;

  if (signType === 'round') {
    if (config.showLogo && !(config.viaNumber ?? '').trim()) {
      elements.push({
        id: makeId('logo'),
        type: 'logo-m',
        label: 'Medallón «m»',
        x: dims.width / 2,
        y: cy,
        width: Math.round(dims.width * 0.87),
        height: Math.round(dims.height * 0.87),
        rotation: 0,
      });
    } else {
      elements.push({
        id: makeId('disc'),
        type: 'rect',
        label: 'Disco gris',
        x: dims.width / 2,
        y: cy,
        width: Math.round(dims.width * 0.87),
        height: Math.round(dims.height * 0.87),
        rotation: 0,
        color: '#9BA2AB',
        cornerRadius: 999,
      });
      elements.push({
        id: makeId('txt'),
        type: 'text',
        label: 'Etiqueta Vía',
        x: dims.width / 2,
        y: cy - Math.round(dims.height * 0.21),
        width: Math.round(dims.width * 0.6),
        height: 46,
        rotation: 0,
        text: config.subtitleText.trim() || 'Vía   Way',
        fontSize: Math.round(38 * (dims.width / 440)),
        fontStyle: config.fontStyle ?? 'original',
        fontWeight: '700',
        color: '#FFFFFF',
      });
      elements.push({
        id: makeId('txt'),
        type: 'text',
        label: 'Número de vía',
        x: dims.width / 2,
        y: cy + Math.round(dims.height * 0.1),
        width: Math.round(dims.width * 0.6),
        height: Math.round(dims.height * 0.48),
        rotation: 0,
        text: (config.viaNumber ?? '').trim() || '1',
        fontSize: Math.round(210 * (dims.width / 440)),
        fontStyle: config.fontStyle ?? 'original',
        fontWeight: '800',
        color: '#FFFFFF',
      });
    }
    return { sizeId, bgColor, elements };
  }

  if (signType === 'warning') {
    elements.push({
      id: makeId('frame'),
      type: 'rect',
      label: 'Marco rojo FGV',
      x: dims.width / 2,
      y: cy,
      width: dims.width - 44,
      height: dims.height - 44,
      rotation: 0,
      color: 'transparent',
      strokeColor: '#C4161C',
      strokeWidth: 14,
      cornerRadius: 24,
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      label: 'Título aviso',
      x: dims.width / 2,
      y: cy - 38,
      width: dims.width - 120,
      height: 140,
      rotation: 0,
      text: (config.destinationText.trim() || 'ATENCIÓ AL TREN').toUpperCase(),
      fontSize: 82,
      fontStyle: config.fontStyle ?? 'original',
      fontWeight: '800',
      color: '#C4161C',
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      label: 'Subtítulo aviso',
      x: dims.width / 2,
      y: cy + 92,
      width: dims.width - 120,
      height: 44,
      rotation: 0,
      text: (
        config.subtitleText.trim() || 'PAS ADSCRIT AL SERVICI FERROVIARI'
      ).toUpperCase(),
      fontSize: 26,
      fontStyle: config.fontStyle ?? 'original',
      fontWeight: '700',
      color: '#111315',
    });
    return { sizeId, bgColor, elements };
  }

  if (signType === 'prohibit') {
    elements.push({
      id: makeId('proh'),
      type: 'prohibit',
      label: 'Prohibición peatón',
      x: Math.round(dims.width * 0.27),
      y: cy,
      width: 260,
      height: 260,
      rotation: 0,
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      label: 'Texto valenciano',
      x: Math.round(dims.width * 0.7),
      y: cy - 72,
      width: 340,
      height: 64,
      rotation: 0,
      text: config.destinationText.trim() || 'Prohibit el pas',
      fontSize: 48,
      fontStyle: config.fontStyle ?? 'original',
      fontWeight: '700',
      color: '#111315',
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      label: 'Texto castellano',
      x: Math.round(dims.width * 0.7),
      y: cy + 72,
      width: 340,
      height: 64,
      rotation: 0,
      text: config.subtitleText.trim() || 'Prohibido el paso',
      fontSize: 46,
      fontStyle: config.fontStyle ?? 'original',
      fontWeight: '700',
      color: '#374151',
    });
    return { sizeId, bgColor, elements };
  }

  if (signType === 'via-vertical') {
    elements.push({
      id: makeId('via'),
      type: 'via-badge',
      label: `Vía ${(config.viaNumber ?? '').trim() || '1'}`,
      x: dims.width / 2,
      y: dims.height / 2,
      width: dims.width,
      height: dims.height,
      rotation: 0,
      viaNumber: (config.viaNumber ?? '').trim() || '1',
    });
    return { sizeId, bgColor, elements };
  }

  if (signType === 'train-capacity' || signType === 'authority-notice' || signType === 'door-out-notice' || signType === 'ad-panel') {
    elements.push({
      id: makeId('plate'),
      type: 'plate',
      label: signType === 'ad-panel' ? 'Placa de publicidad' : signType === 'train-capacity' ? 'Aforo del tren' : signType === 'door-out-notice' ? 'Puerta fuera de servicio' : 'Aviso Agente de la Autoridad',
      x: dims.width / 2,
      y: dims.height / 2,
      width: dims.width,
      height: dims.height,
      rotation: 0,
      plateKind: signType,
    });
    return { sizeId, bgColor, elements };
  }

  if (signType === 'vertical-notice') {
    elements.push({
      id: makeId('aviso'),
      type: 'aviso-image',
      label: 'Panel de avisos del tranvía',
      x: dims.width / 2,
      y: dims.height / 2,
      width: dims.width,
      height: dims.height,
      rotation: 0,
    });
    return { sizeId, bgColor, elements };
  }

  if (signType === 'pictogram') {
    const items =
      config.pictograms && config.pictograms.length > 0
        ? config.pictograms
        : (['pmr'] as CarteleriaSquarePictogramId[]);
    const itemSize = items.length === 1 ? Math.round(dims.width * 0.9) : 210;
    const gap = 28;
    const totalW = items.length * itemSize + (items.length - 1) * gap;
    let px = (dims.width - totalW) / 2;
    for (const picId of items) {
      const def =
        SQUARE_PICTOGRAMS.find((p) => p.id === picId) ?? SQUARE_PICTOGRAMS[0];
      elements.push({
        id: makeId('pic'),
        type: 'pictogram',
        label: def.label,
        x: px + itemSize / 2,
        y: cy,
        width: itemSize,
        height: itemSize,
        rotation: 0,
        pictogramId: picId,
      });
      px += itemSize + gap;
    }
    return { sizeId, bgColor, elements };
  }

  // Horizontal sign import
  const sy = dims.height / 220;
  let cursorX = Math.round(54 * sy);
  let rightLimitX = dims.width - Math.round(48 * sy);

  const leftArr =
    config.arrowPosition === 'left'
      ? config.arrow
      : config.arrowPosition === 'both'
      ? config.leftArrow ?? config.arrow
      : 'none';
  const rightArr =
    config.arrowPosition === 'right'
      ? config.arrow
      : config.arrowPosition === 'both'
      ? config.rightArrow ?? config.arrow
      : 'none';

  if (leftArr !== 'none') {
    const s = Math.round(84 * sy);
    elements.push({
      id: makeId('arr'),
      type: 'arrow',
      label: 'Flecha izq.',
      x: cursorX + s * 0.45,
      y: cy,
      width: s,
      height: s,
      rotation: 0,
      arrowDir: leftArr,
      color: fgColor,
    });
    cursorX += s + Math.round(30 * sy);
  }

  if (config.showLogo) {
    const d = Math.round(156 * sy);
    elements.push({
      id: makeId('logo'),
      type: 'logo-m',
      label: 'Logo «m»',
      x: cursorX + d / 2,
      y: cy,
      width: d,
      height: d,
      rotation: 0,
    });
    cursorX += d + Math.round(32 * sy);
  }

  const viaNum = (config.viaNumber ?? '').trim();
  const viaPos = config.viaPosition ?? 'left';
  if (viaNum && viaPos === 'left') {
    const vw = Math.round(166 * sy);
    const vh = Math.round(122 * sy);
    elements.push({
      id: makeId('via'),
      type: 'via-badge',
      label: `Vía ${viaNum}`,
      x: cursorX + vw / 2,
      y: cy,
      width: vw,
      height: vh,
      rotation: 0,
      viaNumber: viaNum,
    });
    cursorX += vw + Math.round(28 * sy);
  }

  if (config.showPlane) {
    const ps = Math.round(112 * sy);
    elements.push({
      id: makeId('plane'),
      type: 'plane',
      label: 'Avión Aeroport',
      x: cursorX + ps / 2,
      y: cy,
      width: ps,
      height: ps,
      rotation: 0,
      color: fgColor,
    });
    cursorX += ps + Math.round(26 * sy);
  }

  for (const id of config.lines) {
    const bs = Math.round(150 * sy);
    elements.push({
      id: makeId('line'),
      type: 'line-badge',
      label: `Línia ${id}`,
      x: cursorX + bs / 2,
      y: cy,
      width: bs,
      height: bs,
      rotation: 0,
      lineId: id,
    });
    cursorX += bs + Math.round(18 * sy);
  }

  for (const picId of config.pictograms ?? []) {
    const ps = Math.round(142 * sy);
    const def =
      SQUARE_PICTOGRAMS.find((p) => p.id === picId) ?? SQUARE_PICTOGRAMS[0];
    elements.push({
      id: makeId('pic'),
      type: 'pictogram',
      label: def.label,
      x: cursorX + ps / 2,
      y: cy,
      width: ps,
      height: ps,
      rotation: 0,
      pictogramId: picId,
    });
    cursorX += ps + Math.round(16 * sy);
  }

  if (rightArr !== 'none') {
    const s = Math.round(84 * sy);
    elements.push({
      id: makeId('arr'),
      type: 'arrow',
      label: 'Flecha der.',
      x: rightLimitX - s * 0.5,
      y: cy,
      width: s,
      height: s,
      rotation: 0,
      arrowDir: rightArr,
      color: fgColor,
    });
    rightLimitX -= s + Math.round(30 * sy);
  }

  if (viaNum && viaPos === 'right') {
    const vw = Math.round(166 * sy);
    const vh = Math.round(122 * sy);
    elements.push({
      id: makeId('via'),
      type: 'via-badge',
      label: `Vía ${viaNum}`,
      x: rightLimitX - vw / 2,
      y: cy,
      width: vw,
      height: vh,
      rotation: 0,
      viaNumber: viaNum,
    });
    rightLimitX -= vw + Math.round(28 * sy);
  }

  const availW = Math.max(220, rightLimitX - cursorX);
  const sub = config.subtitleText.trim();
  const mainText = config.destinationText.trim() || 'La Pobla de Farnals';
  const mainFs = Math.round((sub ? 104 : 152) * sy);

  elements.push({
    id: makeId('txt'),
    type: 'text',
    label: mainText,
    x: cursorX + availW / 2,
    y: sub ? cy - Math.round(26 * sy) : cy + Math.round(4 * sy),
    width: availW,
    height: Math.round(mainFs * 1.15),
    rotation: 0,
    text: mainText,
    fontSize: mainFs,
    fontStyle: config.fontStyle ?? 'original',
    fontWeight: '700',
    color: fgColor,
  });

  if (sub) {
    elements.push({
      id: makeId('txt'),
      type: 'text',
      label: 'Subtítulo',
      x: cursorX + availW / 2,
      y: cy + Math.round(54 * sy),
      width: availW,
      height: Math.round(48 * sy),
      rotation: 0,
      text: sub,
      fontSize: Math.round(36 * sy),
      fontStyle: config.fontStyle ?? 'original',
      fontWeight: '700',
      color: isDark ? '#B5BAC4' : '#4B5563',
    });
  }

  return { sizeId, bgColor, elements };
}

// Caché de imágenes subidas por el usuario (clave: data URL)
const userImageCache = new Map<string, HTMLImageElement>();
let userImageListener: (() => void) | null = null;

function getUserImage(src: string): HTMLImageElement | null {
  let img = userImageCache.get(src);
  if (!img) {
    img = new Image();
    img.onload = () => userImageListener?.();
    img.src = src;
    userImageCache.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/** Rectángulo blanco (coordenadas del lienzo) de la placa de publicidad, si la hay. */
function getAdPanelWindowRect(el: FreeSignElement) {
  const left = el.x - el.width / 2;
  const top = el.y - el.height / 2;
  const sx = el.width / 1200;
  const sy = el.height / 860;
  return {
    x: left + AD_PANEL_WINDOW.x * sx,
    y: top + AD_PANEL_WINDOW.y * sy,
    w: AD_PANEL_WINDOW.w * sx,
    h: AD_PANEL_WINDOW.h * sy,
  };
}

function drawFreeElement(
  ctx: CanvasRenderingContext2D,
  el: FreeSignElement,
  bgColor: string
) {
  ctx.save();
  ctx.translate(el.x, el.y);
  if (el.rotation) {
    ctx.rotate((el.rotation * Math.PI) / 180);
  }

  if (el.type === 'rect') {
    const w = el.width;
    const h = el.height;
    const r = Math.min(el.cornerRadius ?? 0, w / 2, h / 2);
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, r);
    if (el.color && el.color !== 'transparent') {
      ctx.fillStyle = el.color;
      ctx.fill();
    }
    if (el.strokeColor && (el.strokeWidth ?? 0) > 0) {
      ctx.strokeStyle = el.strokeColor;
      ctx.lineWidth = el.strokeWidth ?? 4;
      ctx.stroke();
    }
  } else if (el.type === 'plate') {
    if (el.plateKind === 'train-capacity') {
      drawTrainCapacityPlate(ctx, -el.width / 2, -el.height / 2, el.width, el.height);
    } else if (el.plateKind === 'ad-panel') {
      drawAdPanelPlate(ctx, -el.width / 2, -el.height / 2, el.width, el.height);
    } else if (el.plateKind === 'door-out-notice') {
      drawDoorOutPlate(ctx, -el.width / 2, -el.height / 2, el.width, el.height);
    } else {
      drawAuthorityPlate(ctx, -el.width / 2, -el.height / 2, el.width, el.height);
    }
  } else if (el.type === 'image') {
    const img = el.imageSrc ? getUserImage(el.imageSrc) : null;
    if (img) {
      ctx.drawImage(img, -el.width / 2, -el.height / 2, el.width, el.height);
    } else {
      ctx.fillStyle = '#E5E7EB';
      ctx.fillRect(-el.width / 2, -el.height / 2, el.width, el.height);
    }
  } else if (el.type === 'aviso-image') {
    const av = getLoadedAvisoTranvia();
    if (av) {
      ctx.drawImage(av, -el.width / 2, -el.height / 2, el.width, el.height);
    } else {
      ctx.fillStyle = '#44586A';
      ctx.fillRect(-el.width / 2, -el.height / 2, el.width, el.height);
    }
  } else if (el.type === 'logo-m') {
    const r = Math.min(el.width, el.height) / 2;
    const logoImg = getLoadedMetroLogo();
    if (logoImg) {
      ctx.drawImage(logoImg, -r, -r, r * 2, r * 2);
    } else {
      drawMetrovalenciaCircleLogo(ctx, 0, 0, r, bgColor === '#191B1F' ? '#F3F4F6' : '#FFFFFF');
    }
  } else if (el.type === 'line-badge') {
    const s = Math.min(el.width, el.height);
    const id = el.lineId ?? '3';
    const cached = getLoadedLineIcon(id);
    if (cached) {
      ctx.drawImage(cached, -s / 2, -s / 2, s, s);
    } else {
      const def = METROVALENCIA_LINES.find((l) => l.id === id) ?? METROVALENCIA_LINES[2];
      drawLineBadge(ctx, -s / 2, -s / 2, s, def.label, def.color, def.textColor);
    }
  } else if (el.type === 'via-badge') {
    const { family } = resolveFontStack(el.fontStyle ?? 'original');
    drawViaBadge(
      ctx,
      -el.width / 2,
      -el.height / 2,
      el.width,
      el.height,
      el.viaNumber ?? '1',
      family
    );
  } else if (el.type === 'arrow') {
    const s = Math.min(el.width, el.height);
    drawSignArrow(ctx, 0, 0, s, el.arrowDir ?? 'right', el.color ?? '#111315');
  } else if (el.type === 'plane') {
    const s = Math.min(el.width, el.height);
    drawAirplanePictogram(ctx, 0, 0, s, el.color ?? '#111315');
  } else if (el.type === 'prohibit') {
    const r = Math.min(el.width, el.height) / 2;
    drawProhibitionPictogram(ctx, 0, 0, r);
  } else if (el.type === 'pictogram') {
    const s = Math.min(el.width, el.height);
    drawSquarePictogram(ctx, -s / 2, -s / 2, s, el.pictogramId ?? 'pmr');
  } else if (el.type === 'text') {
    const { weight, family } = resolveFontStack(el.fontStyle ?? 'original');
    const fs = el.fontSize ?? 120;
    const w = el.fontWeight ?? weight;
    ctx.fillStyle = el.color ?? '#111315';
    ctx.font = `${w} ${fs}px ${family}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(el.text || 'Texto', 0, 0, Math.max(80, el.width));
  }

  ctx.restore();
}

export function MetrovalenciaFreeEditor({
  sourceConfig,
  onSuccessMessage,
  onErrorMessage,
  onPreviewImage,
}: MetrovalenciaFreeEditorProps) {
  const initial = useMemo(
    () => buildElementsFromCarteleriaConfig(sourceConfig),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [sizeId, setSizeId] = useState<CarteleriaSizeSpec['id']>(initial.sizeId);
  const [bgColor, setBgColor] = useState<string>(initial.bgColor);
  const [elements, setElements] = useState<FreeSignElement[]>(initial.elements);
  const [selectedId, setSelectedId] = useState<string | null>(
    initial.elements[initial.elements.length - 1]?.id ?? null
  );
  const [snapGuides, setSnapGuides] = useState<{ x: boolean; y: boolean }>({
    x: false,
    y: false,
  });
  const [iconsReadyTick, setIconsReadyTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{
    mode: 'move' | 'resize';
    elementId: string;
    startLx: number;
    startLy: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    origFontSize?: number;
  } | null>(null);

  const activeSizeSpec = useMemo(
    () =>
      CARTELERIA_SIZE_SPECS.find((s) => s.id === sizeId) ??
      CARTELERIA_SIZE_SPECS.find((s) => s.id === '1960x250')!,
    [sizeId]
  );
  const canvasW = activeSizeSpec.canvasWidth;
  const canvasH = activeSizeSpec.canvasHeight;

  const selectedElement = useMemo(
    () => elements.find((el) => el.id === selectedId) ?? null,
    [elements, selectedId]
  );

  // Load icons & fonts whenever line elements change
  useEffect(() => {
    const lineIds = elements
      .filter((e) => e.type === 'line-badge' && e.lineId)
      .map((e) => e.lineId as string);
    let cancelled = false;
    ensureCarteleriaIconsLoaded(lineIds, true).then(() => {
      if (!cancelled) setIconsReadyTick((t) => t + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [elements]);

  const drawScene = useCallback(
    (
      targetCanvas: HTMLCanvasElement,
      includeOverlay: boolean,
      dpr: number
    ) => {
      const targetW = Math.round(canvasW * dpr);
      const targetH = Math.round(canvasH * dpr);
      if (targetCanvas.width !== targetW) targetCanvas.width = targetW;
      if (targetCanvas.height !== targetH) targetCanvas.height = targetH;

      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, canvasW, canvasH);

      // Background plaque
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvasW, canvasH);
      ctx.strokeStyle = bgColor === '#191B1F' ? '#343840' : '#D5D9E0';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, canvasW - 2, canvasH - 2);

      // Draw all layers. Lo que va encima de una placa de publicidad
      // solo se ve dentro de su zona blanca (el marco negro lo tapa).
      let clipped = false;
      for (const el of elements) {
        drawFreeElement(ctx, el, bgColor);
        if (el.type === 'plate' && el.plateKind === 'ad-panel' && !el.rotation) {
          if (clipped) ctx.restore();
          const r = getAdPanelWindowRect(el);
          ctx.save();
          ctx.beginPath();
          ctx.rect(r.x, r.y, r.w, r.h);
          ctx.clip();
          clipped = true;
        }
      }
      if (clipped) ctx.restore();

      if (includeOverlay) {
        // Snap center guides while dragging
        if (snapGuides.x || snapGuides.y) {
          ctx.save();
          ctx.strokeStyle = '#0EA5E9';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 5]);
          if (snapGuides.x) {
            ctx.beginPath();
            ctx.moveTo(canvasW / 2, 0);
            ctx.lineTo(canvasW / 2, canvasH);
            ctx.stroke();
          }
          if (snapGuides.y) {
            ctx.beginPath();
            ctx.moveTo(0, canvasH / 2);
            ctx.lineTo(canvasW, canvasH / 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Selected bounding box & resize handle
        if (selectedElement) {
          ctx.save();
          ctx.translate(selectedElement.x, selectedElement.y);
          if (selectedElement.rotation) {
            ctx.rotate((selectedElement.rotation * Math.PI) / 180);
          }
          const hw = selectedElement.width / 2;
          const hh = selectedElement.height / 2;
          ctx.strokeStyle = '#C4161C';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(-hw - 4, -hh - 4, selectedElement.width + 8, selectedElement.height + 8);
          ctx.setLineDash([]);

          // Corner handle (bottom-right)
          const handleR = Math.max(8, Math.min(13, canvasH * 0.04));
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#C4161C';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(hw + 4, hh + 4, handleR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
    },
    [bgColor, canvasH, canvasW, elements, selectedElement, snapGuides]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
    drawScene(canvas, true, dpr);
  }, [drawScene, iconsReadyTick]);

  const toLogicalCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { lx: 0, ly: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      lx: ((clientX - rect.left) / rect.width) * canvasW,
      ly: ((clientY - rect.top) / rect.height) * canvasH,
    };
  };

  const toElementLocal = (el: FreeSignElement, lx: number, ly: number) => {
    const dx = lx - el.x;
    const dy = ly - el.y;
    const rad = (-el.rotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return {
      rx: dx * cos - dy * sin,
      ry: dx * sin + dy * cos,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { lx, ly } = toLogicalCoords(e.clientX, e.clientY);

    // Check resize handle of currently selected element first
    if (selectedElement) {
      const { rx, ry } = toElementLocal(selectedElement, lx, ly);
      const handleX = selectedElement.width / 2 + 4;
      const handleY = selectedElement.height / 2 + 4;
      const hitDist = Math.max(22, canvasH * 0.09);
      if (Math.hypot(rx - handleX, ry - handleY) <= hitDist) {
        dragStateRef.current = {
          mode: 'resize',
          elementId: selectedElement.id,
          startLx: lx,
          startLy: ly,
          origX: selectedElement.x,
          origY: selectedElement.y,
          origW: selectedElement.width,
          origH: selectedElement.height,
          origFontSize: selectedElement.fontSize,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    // Hit test top-most element
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      const { rx, ry } = toElementLocal(el, lx, ly);
      const pad = 10;
      if (
        Math.abs(rx) <= el.width / 2 + pad &&
        Math.abs(ry) <= el.height / 2 + pad
      ) {
        setSelectedId(el.id);
        dragStateRef.current = {
          mode: 'move',
          elementId: el.id,
          startLx: lx,
          startLy: ly,
          origX: el.x,
          origY: el.y,
          origW: el.width,
          origH: el.height,
          origFontSize: el.fontSize,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    setSelectedId(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const { lx, ly } = toLogicalCoords(e.clientX, e.clientY);

    if (drag.mode === 'move') {
      let nx = drag.origX + (lx - drag.startLx);
      let ny = drag.origY + (ly - drag.startLy);
      const snapThreshold = 10;
      const snapX = Math.abs(nx - canvasW / 2) <= snapThreshold;
      const snapY = Math.abs(ny - canvasH / 2) <= snapThreshold;
      if (snapX) nx = canvasW / 2;
      if (snapY) ny = canvasH / 2;
      setSnapGuides({ x: snapX, y: snapY });
      setElements((prev) =>
        prev.map((el) =>
          el.id === drag.elementId
            ? { ...el, x: Math.round(nx), y: Math.round(ny) }
            : el
        )
      );
    } else if (drag.mode === 'resize') {
      const dx = lx - drag.startLx;
      const dy = ly - drag.startLy;
      const factor = Math.max(
        0.25,
        Math.min(
          4,
          Math.max(
            (drag.origW + dx * 2) / Math.max(24, drag.origW),
            (drag.origH + dy * 2) / Math.max(24, drag.origH)
          )
        )
      );
      setElements((prev) =>
        prev.map((el) => {
          if (el.id !== drag.elementId) return el;
          const nextW = Math.max(28, Math.round(drag.origW * factor));
          const nextH = Math.max(24, Math.round(drag.origH * factor));
          const nextFs = drag.origFontSize
            ? Math.max(18, Math.round(drag.origFontSize * factor))
            : el.fontSize;
          return {
            ...el,
            width: nextW,
            height: nextH,
            fontSize: nextFs,
          };
        })
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current) {
      dragStateRef.current = null;
      setSnapGuides({ x: false, y: false });
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
  };

  const updateSelected = (patch: Partial<FreeSignElement>) => {
    if (!selectedId) return;
    setElements((prev) =>
      prev.map((el) => (el.id === selectedId ? { ...el, ...patch } : el))
    );
  };

  useEffect(() => {
    userImageListener = () => setIconsReadyTick((t) => t + 1);
    return () => {
      userImageListener = null;
    };
  }, []);

  const imageInputRef = useRef<HTMLInputElement | null>(null);

  /** Rectángulo de referencia para encajar imágenes: zona blanca de la placa o todo el lienzo. */
  const getFitArea = () => {
    const panel = elements.find((e) => e.type === 'plate' && e.plateKind === 'ad-panel');
    return panel ? getAdPanelWindowRect(panel) : { x: 0, y: 0, w: canvasW, h: canvasH };
  };

  const handleImageFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onload = () => {
        userImageCache.set(src, img);
        const area = getFitArea();
        const scale = Math.min(area.w / img.naturalWidth, area.h / img.naturalHeight);
        addElement({
          id: makeId('img'),
          type: 'image',
          label: file.name || 'Imagen',
          x: Math.round(area.x + area.w / 2),
          y: Math.round(area.y + area.h / 2),
          width: Math.round(img.naturalWidth * scale),
          height: Math.round(img.naturalHeight * scale),
          rotation: 0,
          imageSrc: src,
        });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const fitSelectedImage = (mode: 'contain' | 'cover') => {
    if (!selectedElement) return;
    const area = getFitArea();
    const ratio = selectedElement.width / Math.max(1, selectedElement.height);
    const areaRatio = area.w / area.h;
    const byWidth = mode === 'contain' ? ratio >= areaRatio : ratio < areaRatio;
    const w = byWidth ? area.w : area.h * ratio;
    const h = byWidth ? area.w / ratio : area.h;
    updateSelected({
      x: Math.round(area.x + area.w / 2),
      y: Math.round(area.y + area.h / 2),
      width: Math.round(w),
      height: Math.round(h),
      rotation: 0,
    });
  };

  const addElement = (el: FreeSignElement) => {
    setElements((prev) => [...prev, el]);
    setSelectedId(el.id);
  };

  const handleAddLineBadge = (lineId: string) => {
    const s = Math.round(Math.min(150, canvasH * 0.68));
    addElement({
      id: makeId('line'),
      type: 'line-badge',
      label: `Línia ${lineId}`,
      x: Math.round(canvasW / 2),
      y: Math.round(canvasH / 2),
      width: s,
      height: s,
      rotation: 0,
      lineId,
    });
  };

  const handleAddText = () => {
    const fs = Math.round(Math.min(130, canvasH * 0.45));
    addElement({
      id: makeId('txt'),
      type: 'text',
      label: 'Texto libre',
      x: Math.round(canvasW / 2),
      y: Math.round(canvasH / 2),
      width: Math.round(canvasW * 0.45),
      height: Math.round(fs * 1.15),
      rotation: 0,
      text: 'Nova Estació',
      fontSize: fs,
      fontStyle: 'original',
      fontWeight: '700',
      color: bgColor === '#191B1F' ? '#F3F4F6' : '#111315',
    });
  };

  const handleAddLogo = () => {
    const d = Math.round(Math.min(160, canvasH * 0.7));
    addElement({
      id: makeId('logo'),
      type: 'logo-m',
      label: 'Logo «m»',
      x: Math.round(canvasW * 0.14),
      y: Math.round(canvasH / 2),
      width: d,
      height: d,
      rotation: 0,
    });
  };

  const handleAddVia = (num: string, vertical = false) => {
    const vh = Math.round(Math.min(130, canvasH * 0.56));
    const vw = vertical ? Math.round(vh * 0.62) : Math.round(vh * 1.36);
    addElement({
      id: makeId('via'),
      type: 'via-badge',
      label: `Vía ${num}`,
      x: Math.round(canvasW / 2),
      y: Math.round(canvasH / 2),
      width: vw,
      height: vh,
      rotation: 0,
      viaNumber: num,
    });
  };

  const handleAddArrow = (dir: Exclude<CarteleriaArrow, 'none'>) => {
    const s = Math.round(Math.min(96, canvasH * 0.42));
    addElement({
      id: makeId('arr'),
      type: 'arrow',
      label: `Flecha ${dir}`,
      x: Math.round(canvasW * 0.88),
      y: Math.round(canvasH / 2),
      width: s,
      height: s,
      rotation: 0,
      arrowDir: dir,
      color: bgColor === '#191B1F' ? '#F3F4F6' : '#111315',
    });
  };

  const handleAddPlane = () => {
    const s = Math.round(Math.min(112, canvasH * 0.5));
    addElement({
      id: makeId('plane'),
      type: 'plane',
      label: 'Avión',
      x: Math.round(canvasW / 2),
      y: Math.round(canvasH / 2),
      width: s,
      height: s,
      rotation: 0,
      color: bgColor === '#191B1F' ? '#F3F4F6' : '#111315',
    });
  };

  const handleAddProhibit = () => {
    const s = Math.round(Math.min(220, canvasH * 0.62));
    addElement({
      id: makeId('proh'),
      type: 'prohibit',
      label: 'Prohibit el pas',
      x: Math.round(canvasW / 2),
      y: Math.round(canvasH / 2),
      width: s,
      height: s,
      rotation: 0,
    });
  };

  const handleAddPictogram = (picId: CarteleriaSquarePictogramId) => {
    const s = Math.round(Math.min(180, canvasH * 0.72));
    const def =
      SQUARE_PICTOGRAMS.find((p) => p.id === picId) ?? SQUARE_PICTOGRAMS[0];
    addElement({
      id: makeId('pic'),
      type: 'pictogram',
      label: def.label,
      x: Math.round(canvasW / 2),
      y: Math.round(canvasH / 2),
      width: s,
      height: s,
      rotation: 0,
      pictogramId: picId,
    });
  };

  const handleAddRect = () => {
    addElement({
      id: makeId('rect'),
      type: 'rect',
      label: 'Banda / Recuadro',
      x: Math.round(canvasW / 2),
      y: Math.round(canvasH / 2),
      width: Math.round(canvasW * 0.25),
      height: Math.round(canvasH * 0.72),
      rotation: 0,
      color: '#F5C400',
      cornerRadius: 12,
    });
  };

  const handleImportCurrent = () => {
    const imported = buildElementsFromCarteleriaConfig(sourceConfig);
    setSizeId(imported.sizeId);
    setBgColor(imported.bgColor);
    setElements(imported.elements);
    setSelectedId(imported.elements[imported.elements.length - 1]?.id ?? null);
  };

  const moveLayer = (id: string, delta: -1 | 1) => {
    setElements((prev) => {
      const idx = prev.findIndex((e) => e.id === id);
      if (idx < 0) return prev;
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const duplicateSelected = () => {
    if (!selectedElement) return;
    addElement({
      ...selectedElement,
      id: makeId('dup'),
      x: Math.min(canvasW - 20, selectedElement.x + 28),
      y: Math.min(canvasH - 20, selectedElement.y + 18),
    });
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setElements((prev) => prev.filter((e) => e.id !== selectedId));
    setSelectedId(null);
  };

  const exportFreeCanvasBlob = async (): Promise<Blob | null> => {
    const lineIds = elements
      .filter((e) => e.type === 'line-badge' && e.lineId)
      .map((e) => e.lineId as string);
    await ensureCarteleriaIconsLoaded(lineIds, true);
    const offscreen = document.createElement('canvas');
    drawScene(offscreen, false, 1.5);
    return new Promise((resolve) => {
      offscreen.toBlob((blob) => resolve(blob), 'image/png');
    });
  };

  const handleDownloadPng = async () => {
    try {
      const blob = await exportFreeCanvasBlob();
      if (!blob) throw new Error('No se pudo exportar el lienzo.');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `metroled-estudio-libre-${sizeId}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      onErrorMessage?.(
        err instanceof Error ? err.message : 'Error al descargar PNG.'
      );
    }
  };

  const handleCopyPng = async () => {
    try {
      const blob = await exportFreeCanvasBlob();
      if (!blob) throw new Error('No se pudo copiar la imagen.');
      if (navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        onSuccessMessage?.('Diseño libre copiado al portapapeles.');
      } else {
        onErrorMessage?.('El navegador no permite copiar imágenes directamente.');
      }
    } catch (err) {
      onErrorMessage?.(
        err instanceof Error ? err.message : 'Error al copiar PNG.'
      );
    }
  };

  const handlePreviewLarge = async () => {
    try {
      const blob = await exportFreeCanvasBlob();
      if (!blob) throw new Error('No se pudo generar la vista previa.');
      onPreviewImage?.(
        blob,
        `Estudio libre · ${activeSizeSpec.dimensionsMm}`,
        `${canvasW} × ${canvasH} px`
      );
    } catch (err) {
      onErrorMessage?.(
        err instanceof Error ? err.message : 'Error al abrir la vista previa.'
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <label
              htmlFor="free-size-select"
              className="sr-only"
            >
              Formato del lienzo
            </label>
            <select
              id="free-size-select"
              value={sizeId}
              onChange={(e) =>
                setSizeId(e.target.value as CarteleriaSizeSpec['id'])
              }
              className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-900 focus:border-[#C4161C] focus:outline-none"
            >
              {CARTELERIA_SIZE_SPECS.map((spec) => (
                <option key={spec.id} value={spec.id}>
                  {spec.label}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-[11px]">
            {(
              [
                { color: '#FFFFFF', label: 'Blanco' },
                { color: '#F5C400', label: 'Amarillo' },
                { color: '#191B1F', label: 'Oscuro' },
                { color: '#C4161C', label: 'Rojo' },
              ] as const
            ).map((bg) => (
              <button
                key={bg.color}
                type="button"
                onClick={() => setBgColor(bg.color)}
                className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                  bgColor === bg.color
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {bg.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleImportCurrent}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Importar cartel guiado</span>
          </button>
          {onPreviewImage && (
            <button
              type="button"
              onClick={handlePreviewLarge}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap shrink-0"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ver en grande</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyPng}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap shrink-0"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copiar PNG</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Descargar PNG</span>
          </button>
        </div>
      </div>

      {/* Interactive Drag & Resize Canvas */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-100/70 p-4 sm:p-6">
        <div className="mx-auto flex flex-col items-center">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`block h-auto touch-none select-none cursor-grab active:cursor-grabbing ${
              activeSizeSpec.kind === 'round' || activeSizeSpec.kind === 'square' || activeSizeSpec.kind === 'vertical'
                ? 'w-full max-w-[360px]'
                : activeSizeSpec.kind === 'compact'
                ? 'w-full max-w-[560px]'
                : 'w-full max-w-[980px]'
            }`}
            aria-label="Lienzo libre estilo Canva de Metrovalencia"
          />
          <p className="mt-2.5 text-[11px] text-neutral-500 font-mono-tabular">
            Arrastra cualquier elemento para moverlo · Tira del punto rojo para redimensionar · {activeSizeSpec.dimensionsMm} ({canvasW} × {canvasH} px)
          </p>
        </div>
      </div>

      {/* Add Elements Library */}
      <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Añadir elementos al lienzo
          </span>
          <span className="text-[11px] text-neutral-500">
            Haz clic para insertar y muévelo libremente
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleImageFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 whitespace-nowrap shrink-0"
          >
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Insertar imagen</span>
          </button>
          <button
            type="button"
            onClick={handleAddText}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap shrink-0"
          >
            <Type className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Texto</span>
          </button>
          <button
            type="button"
            onClick={handleAddLogo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#C4161C] hover:bg-red-50 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Logo «m»</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddVia('1')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-300 bg-[#F2C314]/20 px-2.5 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-[#F2C314]/35 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Vía 1</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddVia('2')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-300 bg-[#F2C314]/20 px-2.5 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-[#F2C314]/35 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Vía 2</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddVia('2', true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-300 bg-[#F2C314]/20 px-2.5 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-[#F2C314]/35 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Vía vertical</span>
          </button>
          <button
            type="button"
            onClick={handleAddPlane}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap shrink-0"
          >
            <Plane className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Avión</span>
          </button>
          <button
            type="button"
            onClick={handleAddProhibit}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Prohibición</span>
          </button>
          <button
            type="button"
            onClick={handleAddRect}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap shrink-0"
          >
            <Square className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Banda / Caja</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-neutral-200/80">
          <span className="text-[11px] font-medium text-neutral-500 mr-1">
            Líneas:
          </span>
          {METROVALENCIA_LINES.map((line) => (
            <button
              key={line.id}
              type="button"
              onClick={() => handleAddLineBadge(line.id)}
              title={`Añadir ${line.name}`}
              aria-label={`Añadir ${line.name}`}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded overflow-hidden border border-neutral-200 bg-white hover:scale-105 transition-transform"
            >
              <img
                src={`${import.meta.env.BASE_URL}${line.iconAsset}`}
                alt={line.name}
                className="h-full w-full object-contain"
              />
            </button>
          ))}

          <span className="text-[11px] font-medium text-neutral-500 ml-2 mr-1">
            Pictogramas FGV:
          </span>
          {SQUARE_PICTOGRAMS.map((pic) => (
            <button
              key={pic.id}
              type="button"
              onClick={() => handleAddPictogram(pic.id)}
              title={`Añadir ${pic.label}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-neutral-200 bg-white px-2 py-1 text-[11px] font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap"
            >
              <span
                className="inline-block h-3.5 w-3.5 rounded-[3px]"
                style={{ backgroundColor: pic.bgColor }}
                aria-hidden="true"
              />
              <span>{pic.shortLabel}</span>
            </button>
          ))}

          <span className="text-[11px] font-medium text-neutral-500 ml-2 mr-1">
            Flechas:
          </span>
          {(
            [
              { id: 'left', label: '←' },
              { id: 'right', label: '→' },
              { id: 'up', label: '↑' },
              { id: 'down', label: '↓' },
              { id: 'up-left', label: '↖' },
              { id: 'up-right', label: '↗' },
              { id: 'down-left', label: '↙' },
              { id: 'down-right', label: '↘' },
            ] as { id: Exclude<CarteleriaArrow, 'none'>; label: string }[]
          ).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => handleAddArrow(a.id)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-neutral-200 bg-white text-xs font-bold text-neutral-800 hover:bg-neutral-100"
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inspector + Layers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {selectedElement
                ? `Propiedades · ${selectedElement.label}`
                : 'Propiedades del elemento'}
            </h3>
            {selectedElement && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    updateSelected({
                      x: Math.round(canvasW / 2),
                    })
                  }
                  className="cursor-pointer rounded border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  Centrar H
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSelected({
                      y: Math.round(canvasH / 2),
                    })
                  }
                  className="cursor-pointer rounded border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  Centrar V
                </button>
                <button
                  type="button"
                  onClick={duplicateSelected}
                  className="cursor-pointer rounded border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  Duplicar
                </button>
                <button
                  type="button"
                  onClick={deleteSelected}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Quitar</span>
                </button>
              </div>
            )}
          </div>

          {!selectedElement ? (
            <p className="py-6 text-center text-xs text-neutral-500">
              Selecciona cualquier elemento en el lienzo o en la lista de capas para editar su texto, tamaño, color o posición.
            </p>
          ) : (
            <div className="space-y-3">
              {selectedElement.type === 'text' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="free-el-text"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Texto
                    </label>
                    <input
                      id="free-el-text"
                      type="text"
                      value={selectedElement.text ?? ''}
                      onChange={(e) =>
                        updateSelected({
                          text: e.target.value,
                          label: e.target.value || 'Texto libre',
                        })
                      }
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-900 focus:border-[#C4161C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-1">
                      Tipografía
                    </span>
                    <div className="inline-flex w-full rounded-md border border-neutral-200 bg-white p-0.5">
                      {(
                        [
                          { id: 'original', label: 'Original' },
                          { id: 'inter', label: 'Inter' },
                          { id: 'jakarta', label: 'Jakarta' },
                          { id: 'opensans', label: 'Open Sans' },
                        ] as { id: CarteleriaFontStyle; label: string }[]
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => updateSelected({ fontStyle: f.id })}
                          className={`flex-1 cursor-pointer rounded py-1 text-[11px] font-medium transition-colors ${
                            (selectedElement.fontStyle ?? 'original') === f.id
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-600'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {selectedElement.type === 'image' && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fitSelectedImage('contain')}
                    className="cursor-pointer rounded border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    Encajar en lo blanco
                  </button>
                  <button
                    type="button"
                    onClick={() => fitSelectedImage('cover')}
                    className="cursor-pointer rounded border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    Rellenar todo lo blanco
                  </button>
                </div>
              )}

              {selectedElement.type === 'via-badge' && (
                <div>
                  <label
                    htmlFor="free-via-num"
                    className="block text-xs font-medium text-neutral-700 mb-1"
                  >
                    Número de vía
                  </label>
                  <input
                    id="free-via-num"
                    type="text"
                    maxLength={4}
                    value={selectedElement.viaNumber ?? '1'}
                    onChange={(e) =>
                      updateSelected({
                        viaNumber: e.target.value,
                        label: `Vía ${e.target.value || '1'}`,
                      })
                    }
                    className="w-32 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-900 focus:border-[#C4161C] focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="free-size-range"
                    className="block text-xs font-medium text-neutral-700 mb-1"
                  >
                    {selectedElement.type === 'text' ? 'Tamaño texto' : 'Escala / Tamaño'}
                  </label>
                  <input
                    id="free-size-range"
                    type="range"
                    min={selectedElement.type === 'text' ? 20 : 32}
                    max={selectedElement.type === 'text' ? 240 : selectedElement.type === 'image' ? canvasW * 3 : Math.max(400, canvasW)}
                    value={
                      selectedElement.type === 'text'
                        ? selectedElement.fontSize ?? 120
                        : selectedElement.width
                    }
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (selectedElement.type === 'text') {
                        updateSelected({
                          fontSize: val,
                          height: Math.round(val * 1.15),
                        });
                      } else {
                        const ratio =
                          selectedElement.height / Math.max(1, selectedElement.width);
                        updateSelected({
                          width: val,
                          height:
                            selectedElement.type === 'rect'
                              ? selectedElement.height
                              : Math.round(val * ratio),
                        });
                      }
                    }}
                    className="w-full accent-[#C4161C] cursor-pointer"
                  />
                </div>

                <div>
                  <label
                    htmlFor="free-rot-range"
                    className="block text-xs font-medium text-neutral-700 mb-1 font-mono-tabular"
                  >
                    Rotación ({selectedElement.rotation}°)
                  </label>
                  <input
                    id="free-rot-range"
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={selectedElement.rotation}
                    onChange={(e) =>
                      updateSelected({ rotation: Number(e.target.value) })
                    }
                    className="w-full accent-neutral-900 cursor-pointer"
                  />
                </div>

                {(selectedElement.type === 'text' ||
                  selectedElement.type === 'arrow' ||
                  selectedElement.type === 'plane' ||
                  selectedElement.type === 'rect') && (
                  <div>
                    <label
                      htmlFor="free-color-input"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="free-color-input"
                        type="color"
                        value={
                          selectedElement.color &&
                          selectedElement.color !== 'transparent'
                            ? selectedElement.color
                            : '#111315'
                        }
                        onChange={(e) =>
                          updateSelected({ color: e.target.value })
                        }
                        className="h-8 w-10 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-xs text-neutral-600">
                        {(selectedElement.color || '#111315').toUpperCase()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Layers List */}
        <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-2.5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Capas ({elements.length})
            </h3>
            <span className="text-[11px] text-neutral-500">
              Arriba = delante
            </span>
          </div>
          {elements.length === 0 ? (
            <p className="py-5 text-center text-xs text-neutral-500">
              El lienzo está vacío. Añade elementos desde la barra superior.
            </p>
          ) : (
            <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
              {[...elements].reverse().map((el) => {
                const active = el.id === selectedId;
                return (
                  <div
                    key={el.id}
                    className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                      active
                        ? 'border-neutral-900 bg-white text-neutral-900 font-semibold'
                        : 'border-neutral-200 bg-white/70 text-neutral-700 hover:bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(el.id)}
                      className="flex flex-1 items-center gap-2 text-left truncate cursor-pointer"
                    >
                      <Move className="h-3 w-3 shrink-0 text-neutral-400" aria-hidden="true" />
                      <span className="truncate">{el.label}</span>
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveLayer(el.id, 1)}
                        title="Traer adelante"
                        aria-label="Traer adelante"
                        className="cursor-pointer rounded p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                      >
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLayer(el.id, -1)}
                        title="Enviar atrás"
                        aria-label="Enviar atrás"
                        className="cursor-pointer rounded p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                      >
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setElements((prev) =>
                            prev.filter((item) => item.id !== el.id)
                          );
                          if (selectedId === el.id) setSelectedId(null);
                        }}
                        title="Eliminar capa"
                        aria-label="Eliminar capa"
                        className="cursor-pointer rounded p-1 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
