import { useEffect, useRef } from 'react';

export type RenfeSignKind = 'lines' | 'badges' | 'station' | 'split' | 'wayfinding';
export type RenfeSignArrow = 'left' | 'right' | 'up' | 'down' | 'none';
export type RenfeSignAlign = 'left' | 'center' | 'right';
export type RenfeSignFont = 'jakarta' | 'inter' | 'arial';

export interface RenfeStationLineItem {
  id: string;
  lineCode: string;
  destination: string;
  color: string;
}

export interface RenfeBadgeItem {
  id: string;
  code: string;
  bgColor: string;
  textColor: string;
}

export interface RenfeStationSignConfig {
  signKind: RenfeSignKind;
  redSideCaps: boolean;
  // Global customization (colors, dimensions, typography, border, offsets)
  signWidth?: number;
  signHeight?: number;
  customBgColor?: string;
  customBgColor2?: string;
  customTextColor?: string;
  sideCapColor?: string;
  sideCapWidth?: number;
  fontFamily?: RenfeSignFont;
  fontSizeScale?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  textOffsetX?: number;
  textOffsetY?: number;
  // Kind: 'lines' (white panel with stacked colored C-1 / C-2 rows)
  lines: RenfeStationLineItem[];
  linesAlign: RenfeSignAlign;
  linesArrow: RenfeSignArrow;
  // Kind: 'badges' (white panel with rounded line pills + dark destination)
  badges: RenfeBadgeItem[];
  badgesDestination: string;
  badgesArrow: RenfeSignArrow;
  badgesAlign?: RenfeSignAlign;
  // Kind: 'station' (full red panel with station name)
  stationName: string;
  stationSubtitle: string;
  stationAlign?: RenfeSignAlign;
  stationArrow?: RenfeSignArrow;
  // Kind: 'split' (left red station name + right white badge(s) & destination)
  splitStationName: string;
  splitBadges: RenfeBadgeItem[];
  splitDestination: string;
  splitRatioPercent: number;
  splitArrow?: RenfeSignArrow;
  showSplitRightEdge?: boolean;
  splitRightEdgeColor?: string;
  // Kind: 'wayfinding' (dark grey panel with arrow + bold/italic bilingual text)
  wayfindingArrow: RenfeSignArrow;
  wayfindingPrimary: string;
  wayfindingSecondary: string;
  wayfindingAlign: RenfeSignAlign;
  wayfindingSecondaryItalic?: boolean;
}

const DEFAULT_WIDTH = 960;
const DEFAULT_HEIGHT = 156;

const CERCANIAS_RED = '#EE3228';
const CERCANIAS_RED_DARK = '#DD261D';
const SPLIT_BRIGHT_RED = '#EC160C';
const WAYFINDING_GREY_TOP = '#525558';
const WAYFINDING_GREY_BOTTOM = '#45484B';

export const CERCANIAS_LINE_COLOR_PRESETS = [
  { label: 'C1 Azul', color: '#2187E7', text: '#FFFFFF' },
  { label: 'C1 Celeste', color: '#59A9E6', text: '#FFFFFF' },
  { label: 'C2 Amarillo', color: '#E5B73B', text: '#2E2A24' },
  { label: 'C2 Naranja', color: '#F39347', text: '#FFFFFF' },
  { label: 'C3 Morado', color: '#9C3D95', text: '#FFFFFF' },
  { label: 'C4 Añil', color: '#2D3FA0', text: '#FFFFFF' },
  { label: 'C5 Rojo', color: '#E53935', text: '#FFFFFF' },
  { label: 'C6 Verde', color: '#2B9348', text: '#FFFFFF' },
];

function getFontStack(font?: RenfeSignFont): string {
  if (font === 'inter') return '"Inter", Arial, sans-serif';
  if (font === 'arial') return 'Arial, Helvetica, sans-serif';
  return '"Plus Jakarta Sans", Arial, sans-serif';
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawSignArrow(
  ctx: CanvasRenderingContext2D,
  direction: RenfeSignArrow,
  centerX: number,
  centerY: number,
  size: number,
  color: string
) {
  if (direction === 'none') return;

  ctx.save();
  ctx.translate(centerX, centerY);
  if (direction === 'right') ctx.rotate(Math.PI);
  else if (direction === 'up') ctx.rotate(Math.PI / 2);
  else if (direction === 'down') ctx.rotate(-Math.PI / 2);

  const halfLen = size * 0.48;
  const headLen = size * 0.36;
  const headSpread = size * 0.34;

  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(4, size * 0.145);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(halfLen, 0);
  ctx.lineTo(-halfLen + 2, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-halfLen + headLen, -headSpread);
  ctx.lineTo(-halfLen, 0);
  ctx.lineTo(-halfLen + headLen, headSpread);
  ctx.stroke();

  ctx.restore();
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bgColor: string
) {
  drawRoundedRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bgColor;
  ctx.fill();
}

function drawBadgesAndDestinationGroup(options: {
  ctx: CanvasRenderingContext2D;
  badges: RenfeBadgeItem[];
  destination: string;
  destColor: string;
  fontStack: string;
  fontScale: number;
  regionLeft: number;
  regionRight: number;
  centerY: number;
  offsetX?: number;
  baseDestSize: number;
  basePillH: number;
  align?: RenfeSignAlign;
  arrow?: RenfeSignArrow;
}) {
  const {
    ctx,
    badges,
    destination,
    destColor,
    fontStack,
    fontScale,
    regionLeft,
    regionRight,
    centerY,
    offsetX = 0,
    baseDestSize,
    basePillH,
    align = 'center',
    arrow = 'none',
  } = options;

  const cleanBadges = badges.filter((b) => b.code.trim().length > 0);
  const dest = destination.trim();
  const arrowReserve = arrow !== 'none' ? 56 : 0;
  const availW = Math.max(120, regionRight - regionLeft - 44 - arrowReserve);

  let scale = fontScale;
  const measureGroup = (s: number) => {
    const pillH = Math.max(22, Math.round(basePillH * s));
    const pillFontSize = Math.max(14, Math.round(pillH * 0.63));
    const destSize = Math.max(18, Math.round(baseDestSize * s));
    const badgeGap = Math.max(6, Math.round(12 * s));
    const groupGap = cleanBadges.length > 0 && dest ? Math.max(8, Math.round(18 * s)) : 0;

    ctx.font = `800 ${pillFontSize}px ${fontStack}`;
    const pillWidths = cleanBadges.map((b) => {
      const tw = ctx.measureText(b.code.trim()).width;
      return Math.max(Math.round(pillH * 1.55), Math.round(tw + pillH * 0.65));
    });
    const totalBadgesW =
      pillWidths.reduce((acc, w) => acc + w, 0) +
      Math.max(0, cleanBadges.length - 1) * badgeGap;

    ctx.font = `600 ${destSize}px ${fontStack}`;
    const destW = dest ? ctx.measureText(dest).width : 0;

    return {
      pillH,
      pillFontSize,
      destSize,
      badgeGap,
      groupGap,
      pillWidths,
      totalBadgesW,
      destW,
      totalW: totalBadgesW + groupGap + destW,
    };
  };

  let m = measureGroup(scale);
  while (scale > 0.35 && m.totalW > availW) {
    scale -= 0.04;
    m = measureGroup(scale);
  }

  const groupAreaLeft =
    regionLeft + 22 + (arrow === 'left' || arrow === 'up' || arrow === 'down' ? arrowReserve : 0);
  const groupAreaW = regionRight - regionLeft - 44 - arrowReserve;

  const startX =
    align === 'left'
      ? groupAreaLeft + offsetX
      : align === 'right'
      ? groupAreaLeft + Math.max(0, groupAreaW - m.totalW) + offsetX
      : groupAreaLeft + Math.max(0, (groupAreaW - m.totalW) / 2) + offsetX;

  if (arrow !== 'none') {
    const arrowX =
      arrow === 'right' ? regionRight - 44 : regionLeft + 44;
    drawSignArrow(ctx, arrow, arrowX, centerY, 40, destColor);
  }

  let cursorX = startX;
  cleanBadges.forEach((badge, idx) => {
    const pw = m.pillWidths[idx];
    const py = centerY - m.pillH / 2;
    drawRoundedPill(ctx, cursorX, py, pw, m.pillH, badge.bgColor || '#2187E7');

    ctx.fillStyle = badge.textColor || '#FFFFFF';
    ctx.font = `800 ${m.pillFontSize}px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.code.trim(), cursorX + pw / 2, centerY + 1);

    cursorX += pw + m.badgeGap;
  });

  if (dest) {
    if (cleanBadges.length > 0) {
      cursorX += m.groupGap - m.badgeGap;
    }
    ctx.fillStyle = destColor;
    ctx.font = `600 ${m.destSize}px ${fontStack}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(dest, cursorX, centerY + 1);
  }
}

export function drawRenfeStationSignToCanvas(
  canvas: HTMLCanvasElement,
  config: RenfeStationSignConfig,
  dpr = 1,
  withFrame = false
): { logicalWidth: number; logicalHeight: number } {
  const width = Math.max(480, Math.min(1600, Math.round(config.signWidth || DEFAULT_WIDTH)));
  const height = Math.max(100, Math.min(420, Math.round(config.signHeight || DEFAULT_HEIGHT)));

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  const fontStack = getFontStack(config.fontFamily);
  const fontScale = Math.max(0.55, Math.min(1.5, config.fontSizeScale ?? 1));
  const offsetX = config.textOffsetX ?? 0;
  const offsetY = config.textOffsetY ?? 0;
  const radius = Math.max(0, Math.min(32, config.borderRadius ?? 0));

  // Optional corner clipping
  if (radius > 0) {
    drawRoundedRectPath(ctx, 0, 0, width, height, radius);
    ctx.clip();
  }

  const postW = withFrame ? 16 : 0;
  const useSideCaps =
    config.redSideCaps &&
    config.signKind !== 'station' &&
    config.signKind !== 'split';
  const capW = useSideCaps ? Math.max(0, Math.min(48, config.sideCapWidth ?? 14)) : 0;
  const capColor = config.sideCapColor || CERCANIAS_RED;
  const innerLeft = postW + capW;
  const innerRight = width - postW - capW;
  const innerW = Math.max(200, innerRight - innerLeft);

  // 1. Base Panel Background
  if (config.signKind === 'station') {
    if (config.customBgColor) {
      ctx.fillStyle = config.customBgColor;
      ctx.fillRect(postW, 0, width - postW * 2, height);
    } else {
      const redGrad = ctx.createLinearGradient(0, 0, 0, height);
      redGrad.addColorStop(0, CERCANIAS_RED);
      redGrad.addColorStop(1, CERCANIAS_RED_DARK);
      ctx.fillStyle = redGrad;
      ctx.fillRect(postW, 0, width - postW * 2, height);
    }
  } else if (config.signKind === 'split') {
    const splitPct = Math.max(25, Math.min(75, config.splitRatioPercent || 53));
    const splitX = Math.round(postW + ((width - postW * 2) * splitPct) / 100);

    // Left section
    ctx.fillStyle = config.customBgColor || SPLIT_BRIGHT_RED;
    ctx.fillRect(postW, 0, splitX - postW, height);

    // Right section
    ctx.fillStyle = config.customBgColor2 || '#FFFFFF';
    ctx.fillRect(splitX, 0, width - postW - splitX, height);

    // Optional right edge accent
    if (config.showSplitRightEdge !== false) {
      ctx.fillStyle = config.splitRightEdgeColor || '#525558';
      ctx.fillRect(width - postW - 5, 0, 5, height);
    }
  } else if (config.signKind === 'wayfinding') {
    if (config.customBgColor) {
      ctx.fillStyle = config.customBgColor;
      ctx.fillRect(postW, 0, width - postW * 2, height);
    } else {
      const greyGrad = ctx.createLinearGradient(0, 0, 0, height);
      greyGrad.addColorStop(0, WAYFINDING_GREY_TOP);
      greyGrad.addColorStop(1, WAYFINDING_GREY_BOTTOM);
      ctx.fillStyle = greyGrad;
      ctx.fillRect(postW, 0, width - postW * 2, height);
    }
  } else {
    if (config.customBgColor) {
      ctx.fillStyle = config.customBgColor;
      ctx.fillRect(postW, 0, width - postW * 2, height);
    } else {
      const whiteGrad = ctx.createLinearGradient(0, 0, 0, height);
      whiteGrad.addColorStop(0, '#FFFFFF');
      whiteGrad.addColorStop(1, '#F6F7F9');
      ctx.fillStyle = whiteGrad;
      ctx.fillRect(postW, 0, width - postW * 2, height);
    }
  }

  // 2. Vertical Side Edge Caps
  if (capW > 0) {
    ctx.fillStyle = capColor;
    ctx.fillRect(postW, 0, capW, height);
    ctx.fillRect(width - postW - capW, 0, capW, height);
  }

  // 3. Optional outer metallic posts
  if (withFrame) {
    const leftPostGrad = ctx.createLinearGradient(0, 0, postW, 0);
    leftPostGrad.addColorStop(0, '#52525B');
    leftPostGrad.addColorStop(0.45, '#A1A1AA');
    leftPostGrad.addColorStop(1, '#3F3F46');
    ctx.fillStyle = leftPostGrad;
    ctx.fillRect(0, 0, postW, height);

    const rightPostGrad = ctx.createLinearGradient(width - postW, 0, width, 0);
    rightPostGrad.addColorStop(0, '#3F3F46');
    rightPostGrad.addColorStop(0.55, '#A1A1AA');
    rightPostGrad.addColorStop(1, '#52525B');
    ctx.fillStyle = rightPostGrad;
    ctx.fillRect(width - postW, 0, postW, height);
  }

  // Height scaling factor so taller signs scale proportionally too
  const heightFactor = Math.max(0.85, Math.min(1.6, height / DEFAULT_HEIGHT));

  // 4. Content by sign kind
  if (config.signKind === 'station') {
    const name = config.stationName.trim() || 'Alfafar-Benetússer';
    const sub = config.stationSubtitle.trim();
    const arrow = config.stationArrow ?? 'none';
    const align = config.stationAlign ?? 'center';
    const textColor = config.customTextColor || '#FFFFFF';
    const arrowReserve = arrow !== 'none' ? 62 : 0;
    const padX = 40;
    const maxTextW = Math.max(120, innerW - padX * 2 - arrowReserve);

    let size = Math.round((sub ? 56 : 68) * fontScale * heightFactor);
    ctx.font = `600 ${size}px ${fontStack}`;
    while (size > 22 && ctx.measureText(name).width > maxTextW) {
      size -= 2;
      ctx.font = `600 ${size}px ${fontStack}`;
    }

    const arrowCenterY = height * 0.5 + offsetY;
    if (arrow !== 'none') {
      const arrowX =
        arrow === 'right' ? innerRight - padX - 20 : innerLeft + padX + 20;
      drawSignArrow(ctx, arrow, arrowX, arrowCenterY, Math.round(42 * heightFactor), textColor);
    }

    ctx.fillStyle = textColor;
    ctx.textBaseline = 'middle';

    const contentLeft =
      innerLeft + padX + (arrow !== 'none' && arrow !== 'right' ? arrowReserve : 0);
    const contentRight =
      innerRight - padX - (arrow === 'right' ? arrowReserve : 0);
    const textAnchorX =
      align === 'left'
        ? contentLeft + offsetX
        : align === 'right'
        ? contentRight + offsetX
        : (contentLeft + contentRight) / 2 + offsetX;

    ctx.textAlign = align;
    if (sub) {
      ctx.fillText(name, textAnchorX, height * 0.42 + offsetY, maxTextW);
      ctx.font = `500 ${Math.round(21 * fontScale * heightFactor)}px ${fontStack}`;
      ctx.fillStyle = config.customTextColor || 'rgba(255,255,255,0.9)';
      ctx.fillText(sub, textAnchorX, height * 0.77 + offsetY, maxTextW);
    } else {
      ctx.fillText(name, textAnchorX, height * 0.51 + offsetY, maxTextW);
    }
  } else if (config.signKind === 'badges') {
    drawBadgesAndDestinationGroup({
      ctx,
      badges: config.badges,
      destination: config.badgesDestination || 'València Nord',
      destColor: config.customTextColor || '#3A3B3E',
      fontStack,
      fontScale: fontScale * heightFactor,
      regionLeft: innerLeft,
      regionRight: innerRight,
      centerY: height / 2 + offsetY,
      offsetX,
      baseDestSize: 54,
      basePillH: 52,
      align: config.badgesAlign || 'center',
      arrow: config.badgesArrow,
    });
  } else if (config.signKind === 'split') {
    const splitPct = Math.max(25, Math.min(75, config.splitRatioPercent || 53));
    const splitX = Math.round(postW + ((width - postW * 2) * splitPct) / 100);
    const rightEdge = width - postW - (config.showSplitRightEdge !== false ? 5 : 0);

    // Left station name
    const station = config.splitStationName.trim() || 'El Romani';
    const leftAvailW = Math.max(120, splitX - postW - 44);
    let stationSize = Math.round(62 * fontScale * heightFactor);
    ctx.font = `600 ${stationSize}px ${fontStack}`;
    while (stationSize > 20 && ctx.measureText(station).width > leftAvailW) {
      stationSize -= 2;
      ctx.font = `600 ${stationSize}px ${fontStack}`;
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      station,
      postW + (splitX - postW) / 2 + offsetX * 0.5,
      height * 0.51 + offsetY,
      leftAvailW
    );

    // Right line capsule(s) + destination
    drawBadgesAndDestinationGroup({
      ctx,
      badges: config.splitBadges,
      destination: config.splitDestination || 'Gandia',
      destColor: config.customTextColor || '#3A3B3E',
      fontStack,
      fontScale: fontScale * heightFactor,
      regionLeft: splitX,
      regionRight: rightEdge,
      centerY: height / 2 + offsetY,
      offsetX: offsetX * 0.5,
      baseDestSize: 52,
      basePillH: 50,
      arrow: config.splitArrow || 'none',
    });
  } else if (config.signKind === 'lines') {
    const validLines = config.lines.filter(
      (item) => item.lineCode.trim() || item.destination.trim()
    );
    const items =
      validLines.length > 0
        ? validLines.slice(0, 4)
        : [{ id: 'fallback', lineCode: 'C-1', destination: 'València Nord', color: '#2187E7' }];

    const arrowZone = config.linesArrow !== 'none' ? 56 : 0;
    const padX = 32;
    const contentLeft =
      innerLeft + padX + (config.linesArrow === 'left' ? arrowZone : 0);
    const contentRight =
      innerRight - padX - (config.linesArrow === 'right' ? arrowZone : 0);
    const availW = Math.max(180, contentRight - contentLeft);

    if (config.linesArrow !== 'none') {
      const arrowX =
        config.linesArrow === 'right' ? innerRight - 46 : innerLeft + 46;
      drawSignArrow(
        ctx,
        config.linesArrow,
        arrowX,
        height / 2 + offsetY,
        Math.round(42 * heightFactor),
        config.customTextColor || '#27272A'
      );
    }

    const baseSize = Math.round(
      (items.length === 1 ? 56 : items.length === 2 ? 42 : items.length === 3 ? 31 : 25) *
        fontScale *
        heightFactor
    );
    const ys =
      items.length === 1
        ? [height * 0.51]
        : items.length === 2
        ? [height * 0.34, height * 0.69]
        : items.length === 3
        ? [height * 0.24, height * 0.51, height * 0.78]
        : [height * 0.19, height * 0.4, height * 0.61, height * 0.82];

    ctx.textBaseline = 'middle';
    items.forEach((row, idx) => {
      const code = row.lineCode.trim();
      const dest = row.destination.trim();
      const color = row.color || '#2187E7';
      const y = ys[idx] + offsetY;

      let fontSize = baseSize;
      const measureTotal = (fs: number) => {
        ctx.font = `800 ${fs}px ${fontStack}`;
        const wCode = code ? ctx.measureText(code).width : 0;
        const gap = code && dest ? fs * 0.34 : 0;
        ctx.font = `500 ${fs}px ${fontStack}`;
        const wDest = dest ? ctx.measureText(dest).width : 0;
        return { wCode, gap, wDest, total: wCode + gap + wDest };
      };

      let metrics = measureTotal(fontSize);
      while (fontSize > 16 && metrics.total > availW) {
        fontSize -= 2;
        metrics = measureTotal(fontSize);
      }

      const startX =
        config.linesAlign === 'left'
          ? contentLeft + offsetX
          : config.linesAlign === 'right'
          ? contentRight - metrics.total + offsetX
          : contentLeft + (availW - metrics.total) / 2 + offsetX;

      ctx.fillStyle = color;
      ctx.textAlign = 'left';

      let cursorX = startX;
      if (code) {
        ctx.font = `800 ${fontSize}px ${fontStack}`;
        ctx.fillText(code, cursorX, y);
        cursorX += metrics.wCode + metrics.gap;
      }
      if (dest) {
        ctx.fillStyle = config.customTextColor || color;
        ctx.font = `500 ${fontSize}px ${fontStack}`;
        ctx.fillText(dest, cursorX, y);
      }
    });
  } else {
    // 'wayfinding' — Dark grey banner with optional arrow + bold upright primary + italic secondary
    const primary = config.wayfindingPrimary.trim() || 'Eixida';
    const secondary = config.wayfindingSecondary.trim();
    const isItalic = config.wayfindingSecondaryItalic !== false;
    const textColor = config.customTextColor || '#FFFFFF';
    const hasArrow = config.wayfindingArrow !== 'none';
    const padX = 36;
    const availW = innerW - padX * 2;
    const arrowSize = Math.round(44 * heightFactor);
    const arrowGap = hasArrow ? 22 : 0;
    const arrowReserve = hasArrow ? arrowSize + arrowGap : 0;

    let fontSize = Math.round(54 * fontScale * heightFactor);
    const secondaryStyle = isItalic ? 'italic 500' : '500';
    const measureWayfinding = (fs: number) => {
      ctx.font = `700 ${fs}px ${fontStack}`;
      const wPrimary = ctx.measureText(primary).width;
      ctx.font = `${secondaryStyle} ${fs}px ${fontStack}`;
      const wSecondary = secondary ? ctx.measureText(secondary).width : 0;
      return { wPrimary, wSecondary, total: wPrimary + wSecondary };
    };

    let metrics = measureWayfinding(fontSize);
    while (fontSize > 20 && metrics.total + arrowReserve > availW) {
      fontSize -= 2;
      metrics = measureWayfinding(fontSize);
    }

    const totalBlockW = arrowReserve + metrics.total;
    const blockStartX =
      config.wayfindingAlign === 'center'
        ? innerLeft + (innerW - totalBlockW) / 2 + offsetX
        : config.wayfindingAlign === 'right'
        ? innerRight - padX - totalBlockW + offsetX
        : innerLeft + padX + offsetX;

    const centerY = height * 0.51 + offsetY;
    let textStartX = blockStartX;

    if (hasArrow) {
      if (config.wayfindingArrow === 'right' && config.wayfindingAlign === 'center') {
        drawSignArrow(
          ctx,
          'right',
          blockStartX + metrics.total + arrowGap + arrowSize / 2,
          centerY,
          arrowSize,
          textColor
        );
      } else if (config.wayfindingArrow === 'right' && config.wayfindingAlign === 'left') {
        drawSignArrow(
          ctx,
          'right',
          innerRight - padX - arrowSize / 2,
          centerY,
          arrowSize,
          textColor
        );
      } else if (config.wayfindingArrow === 'right' && config.wayfindingAlign === 'right') {
        drawSignArrow(
          ctx,
          'right',
          blockStartX + metrics.total + arrowGap + arrowSize / 2,
          centerY,
          arrowSize,
          textColor
        );
      } else {
        drawSignArrow(
          ctx,
          config.wayfindingArrow,
          blockStartX + arrowSize / 2,
          centerY,
          arrowSize,
          textColor
        );
        textStartX = blockStartX + arrowReserve;
      }
    }

    ctx.fillStyle = textColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    ctx.font = `700 ${fontSize}px ${fontStack}`;
    ctx.fillText(primary, textStartX, centerY);

    if (secondary) {
      ctx.font = `${secondaryStyle} ${fontSize}px ${fontStack}`;
      ctx.fillText(secondary, textStartX + metrics.wPrimary, centerY);
    }
  }

  // Optional outer stroke border
  const bw = config.borderWidth ?? 0;
  if (bw > 0) {
    ctx.strokeStyle = config.borderColor || '#18181B';
    ctx.lineWidth = bw;
    if (radius > 0) {
      drawRoundedRectPath(ctx, bw / 2, bw / 2, width - bw, height - bw, Math.max(0, radius - bw / 2));
      ctx.stroke();
    } else {
      ctx.strokeRect(bw / 2, bw / 2, width - bw, height - bw);
    }
  }

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

export async function exportRenfeStationSignToPngBlob(
  config: RenfeStationSignConfig,
  withFrame = false
): Promise<Blob | null> {
  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.allSettled([
      document.fonts.load('500 54px "Plus Jakarta Sans"'),
      document.fonts.load('italic 500 54px "Plus Jakarta Sans"'),
      document.fonts.load('600 68px "Plus Jakarta Sans"'),
      document.fonts.load('700 54px "Plus Jakarta Sans"'),
      document.fonts.load('800 42px "Plus Jakarta Sans"'),
      document.fonts.ready,
    ]);
  }
  const offscreen = document.createElement('canvas');
  drawRenfeStationSignToCanvas(offscreen, config, 2, withFrame);
  return new Promise((resolve) => offscreen.toBlob(resolve, 'image/png'));
}

interface RenfeStationSignCanvasProps {
  config: RenfeStationSignConfig;
  withFrame?: boolean;
  className?: string;
}

export function RenfeStationSignCanvas({
  config,
  withFrame = false,
  className = '',
}: RenfeStationSignCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
    drawRenfeStationSignToCanvas(canvas, config, dpr, withFrame);
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        if (!canvasRef.current) return;
        drawRenfeStationSignToCanvas(canvasRef.current, config, dpr, withFrame);
      });
    }
  }, [config, withFrame]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-auto w-full select-none shadow-[0_12px_30px_-10px_rgba(0,0,0,0.3)] ${className}`}
      aria-label="Cartelería de estación de Renfe Cercanías"
    />
  );
}
