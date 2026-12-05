import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';

export type CercaniasBannerMode =
  | 'destination'
  | 'next-stop'
  | 'at-station'
  | 'cycle'
  | 'custom';

export type CercaniasBilingualMode = 'alternate' | 'trilingual' | 'es' | 'val' | 'en';
export type CercaniasRightCornerMode = 'alternate' | 'temp' | 'clock' | 'custom';
export type CercaniasNextStopLang = 'en' | 'es' | 'val' | 'cycle';
export type CercaniasFontFamily = 'jakarta' | 'inter' | 'arial';

export interface RenfeCercaniasTrainConfig {
  lineCode: string;
  destination: string;
  stops: string[];
  currentStopIndex: number;
  bannerMode: CercaniasBannerMode;
  nextStopLang?: CercaniasNextStopLang;
  showThermometerOnNextStop?: boolean;
  frameFinalStop?: boolean;
  extraFramedStops?: number[];
  customBannerLabel: string;
  customBannerValue: string;
  bilingualMode: CercaniasBilingualMode;
  rightCornerMode: CercaniasRightCornerMode;
  rightCornerCustomText?: string;
  temperatureText: string;
  clockText: string;
  useLiveClock: boolean;
  blinkClockColon: boolean;
  autoPaginateStops: boolean;
  pinnedStopPage: number;
  pageDurationSec: number;
  lcdTint: boolean;
  // Full visual & header customization
  headerLabelOverride?: string;
  headerValueOverride?: string;
  headerBgColor?: string;
  headerLineBgColor?: string;
  headerRightBgColor?: string;
  headerTextColor?: string;
  headerLineTextColor?: string;
  headerDividerColor?: string;
  headerDividerWidth?: number;
  bannerBgColor?: string;
  bannerTextColor?: string;
  thermometerColor?: string;
  bottomBgColor?: string;
  bottomTextColor?: string;
  frameSquareColor?: string;
  fontFamily?: CercaniasFontFamily;
}

const LOGICAL_WIDTH = 800;
const LOGICAL_HEIGHT = 600;

const HEADER_BLUE = '#58A7E5';
const HEADER_DIVIDER = '#1F2937';
const BANNER_MAROON = '#8E2525';
const NEXT_STOP_GREY_BAND = '#9D9D9D';

function getCercaniasFontStack(font?: CercaniasFontFamily): string {
  if (font === 'inter') return '"Inter", Arial, sans-serif';
  if (font === 'arial') return 'Arial, Helvetica, sans-serif';
  return '"Plus Jakarta Sans", Arial, sans-serif';
}

function adjustHexColor(hex: string, delta: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return hex;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const r = clamp(parseInt(full.slice(0, 2), 16) + delta);
  const g = clamp(parseInt(full.slice(2, 4), 16) + delta);
  const b = clamp(parseInt(full.slice(4, 6), 16) + delta);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b
    .toString(16)
    .padStart(2, '0')}`;
}

function getClockDisplay(config: RenfeCercaniasTrainConfig, elapsedSec: number): string {
  const base = config.useLiveClock
    ? (() => {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`;
      })()
    : config.clockText.trim() || '17:35';

  if (!config.blinkClockColon) return base;
  const hideColon = Math.floor(elapsedSec * 2) % 2 === 1;
  return hideColon ? base.replace(':', ' ') : base;
}

function getBilingualVariant(
  config: RenfeCercaniasTrainConfig,
  elapsedSec: number
): 'es' | 'val' | 'en' {
  if (config.bilingualMode === 'es') return 'es';
  if (config.bilingualMode === 'val') return 'val';
  if (config.bilingualMode === 'en') return 'en';
  const stepSec = Math.max(2, config.pageDurationSec || 4);
  if (config.bilingualMode === 'trilingual') {
    return (['es', 'val', 'en'] as const)[Math.floor(elapsedSec / stepSec) % 3];
  }
  return Math.floor(elapsedSec / stepSec) % 2 === 1 ? 'val' : 'es';
}

function resolveNextStopLabel(
  config: RenfeCercaniasTrainConfig,
  elapsedSec: number,
  lang: 'es' | 'val' | 'en'
): string {
  const pref = config.nextStopLang ?? 'en';
  const effectiveLang: 'es' | 'val' | 'en' =
    pref === 'cycle'
      ? (['es', 'val', 'en'] as const)[
          Math.floor(elapsedSec / Math.max(2, config.pageDurationSec || 4)) % 3
        ]
      : pref === 'en' && config.bilingualMode === 'es'
      ? 'es'
      : pref === 'en' && config.bilingualMode === 'val'
      ? 'val'
      : pref === 'en' && config.bilingualMode === 'trilingual'
      ? lang
      : pref;

  if (effectiveLang === 'en') return 'NEXT STOP:';
  if (effectiveLang === 'val') return 'PROPERA PARADA:';
  return 'PROXIMA ESTACION:';
}

function resolveBannerTexts(
  config: RenfeCercaniasTrainConfig,
  elapsedSec: number,
  lang: 'es' | 'val' | 'en'
): {
  activeSlide: 'destination' | 'next-stop' | 'at-station' | 'custom';
  headerLabel: string;
  headerValue: string;
  bannerLabel: string;
  bannerValue: string;
} {
  const stops = config.stops.map((s) => s.trim()).filter(Boolean);
  const clampedIdx =
    stops.length > 0
      ? Math.max(0, Math.min(config.currentStopIndex, stops.length - 1))
      : 0;
  const currentStop = stops[clampedIdx] || config.destination || 'GANDIA';
  const nextStop =
    stops[Math.min(clampedIdx + 1, Math.max(0, stops.length - 1))] ||
    config.destination ||
    'GANDIA';
  const dest = (config.destination.trim() || 'GANDIA').toUpperCase();

  const destLabel =
    lang === 'val'
      ? 'DESTINACIO:'
      : lang === 'en'
      ? 'DESTINATION:'
      : 'DESTINO:';
  const stationLabel =
    lang === 'val'
      ? 'ESTACIO:'
      : lang === 'en'
      ? 'STATION:'
      : 'ESTACION:';

  const customHLabel = config.headerLabelOverride?.trim().toUpperCase();
  const customHVal = config.headerValueOverride?.trim().toUpperCase();
  const applyHeaderOverrides = (res: {
    activeSlide: 'destination' | 'next-stop' | 'at-station' | 'custom';
    headerLabel: string;
    headerValue: string;
    bannerLabel: string;
    bannerValue: string;
  }) => ({
    ...res,
    headerLabel: customHLabel || res.headerLabel,
    headerValue: customHVal || res.headerValue,
  });

  if (config.bannerMode === 'custom') {
    return applyHeaderOverrides({
      activeSlide: 'custom',
      headerLabel: destLabel === 'DESTINATION:' ? 'DESTINO:' : destLabel,
      headerValue: dest,
      bannerLabel: (config.customBannerLabel.trim() || destLabel).toUpperCase(),
      bannerValue: (config.customBannerValue.trim() || dest).toUpperCase(),
    });
  }

  const activeSlide: 'destination' | 'next-stop' | 'at-station' =
    config.bannerMode === 'cycle'
      ? (['destination', 'next-stop', 'at-station'] as const)[
          Math.floor(elapsedSec / Math.max(2, config.pageDurationSec || 4)) % 3
        ]
      : config.bannerMode;

  if (activeSlide === 'next-stop') {
    return applyHeaderOverrides({
      activeSlide,
      // Real Civia screens keep DESTINO: / DESTINACIO: in the top blue bar even when the maroon block shows NEXT STOP:
      headerLabel: lang === 'val' ? 'DESTINACIO:' : 'DESTINO:',
      headerValue: dest,
      bannerLabel: resolveNextStopLabel(config, elapsedSec, lang),
      bannerValue: nextStop.toUpperCase(),
    });
  }

  if (activeSlide === 'at-station') {
    return applyHeaderOverrides({
      activeSlide,
      headerLabel: lang === 'val' ? 'DESTINACIO:' : 'DESTINO:',
      headerValue: dest,
      bannerLabel: stationLabel,
      bannerValue: currentStop.toUpperCase(),
    });
  }

  return applyHeaderOverrides({
    activeSlide,
    headerLabel: destLabel,
    headerValue: dest,
    bannerLabel: destLabel,
    bannerValue: dest,
  });
}

function fitFontText(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: string,
  baseSize: number,
  minSize: number,
  maxWidth: number,
  fontStack = '"Plus Jakarta Sans", Arial, sans-serif'
) {
  let size = baseSize;
  ctx.font = `${weight} ${size}px ${fontStack}`;
  const w = ctx.measureText(text).width;
  if (w > maxWidth && w > 0) {
    size = Math.max(minSize, Math.floor((size * maxWidth) / w));
    ctx.font = `${weight} ${size}px ${fontStack}`;
  }
}

export function getRenfeCercaniasCycleDurationSec(
  config: RenfeCercaniasTrainConfig
): number {
  const stepSec = Math.max(2, config.pageDurationSec || 4);
  const stopsCount = config.stops.map((s) => s.trim()).filter(Boolean).length;
  const totalPages = Math.max(1, Math.ceil(stopsCount / 4));
  const pagesCycle = config.autoPaginateStops && totalPages > 1 ? totalPages * stepSec : stepSec;
  const langCycle =
    config.bilingualMode === 'trilingual'
      ? stepSec * 3
      : config.bilingualMode === 'alternate'
      ? stepSec * 2
      : stepSec;
  const nextStopCycle =
    config.bannerMode === 'next-stop' && config.nextStopLang === 'cycle'
      ? stepSec * 3
      : stepSec;
  const cornerCycle = config.rightCornerMode === 'alternate' ? stepSec * 2 : stepSec;
  const modeCycle = config.bannerMode === 'cycle' ? stepSec * 3 : stepSec;
  return Math.max(pagesCycle, langCycle, nextStopCycle, cornerCycle, modeCycle);
}

export function drawRenfeCercaniasTrainToCanvas(
  canvas: HTMLCanvasElement,
  config: RenfeCercaniasTrainConfig,
  elapsedSec = 0,
  dpr = 1,
  withFrame = false
): { logicalWidth: number; logicalHeight: number } {
  const width = LOGICAL_WIDTH;
  const height = LOGICAL_HEIGHT;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  const fontStack = getCercaniasFontStack(config.fontFamily);
  const stepSec = Math.max(2, config.pageDurationSec || 4);
  const lang = getBilingualVariant(config, elapsedSec);
  const { activeSlide, headerLabel, headerValue, bannerLabel, bannerValue } =
    resolveBannerTexts(config, elapsedSec, lang);

  // 1. Top Header (y: 0..124)
  const headerH = 124;
  const headerBg = config.headerBgColor || HEADER_BLUE;
  const headerText = config.headerTextColor || '#FFFFFF';
  const lineTextColor = config.headerLineTextColor || headerText;
  const dividerW = Math.max(0, Math.min(6, config.headerDividerWidth ?? 2));
  const leftColW = 146;
  const rightColX = 652;

  ctx.fillStyle = headerBg;
  ctx.fillRect(0, 0, width, headerH);

  if (config.headerLineBgColor) {
    ctx.fillStyle = config.headerLineBgColor;
    ctx.fillRect(0, 0, leftColW, headerH);
  }
  if (config.headerRightBgColor) {
    ctx.fillStyle = config.headerRightBgColor;
    ctx.fillRect(rightColX, 0, width - rightColX, headerH);
  }

  // Header dividers
  if (dividerW > 0) {
    ctx.strokeStyle = config.headerDividerColor || HEADER_DIVIDER;
    ctx.lineWidth = dividerW;
    ctx.beginPath();
    ctx.moveTo(leftColW, 0);
    ctx.lineTo(leftColW, headerH);
    ctx.moveTo(rightColX, 0);
    ctx.lineTo(rightColX, headerH);
    ctx.moveTo(0, headerH);
    ctx.lineTo(width, headerH);
    ctx.stroke();
  }

  // Left cell: Line code (e.g. C1)
  const lineCode = (config.lineCode.trim() || 'C1').toUpperCase();
  ctx.fillStyle = lineTextColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitFontText(ctx, lineCode, '800', 38, 22, leftColW - 22, fontStack);
  ctx.fillText(lineCode, leftColW / 2, headerH / 2 + 1);

  // Middle cell: DESTINO / GANDIA
  ctx.fillStyle = headerText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const midMaxW = rightColX - leftColW - 36;
  fitFontText(ctx, headerLabel, '400', 31, 20, midMaxW, fontStack);
  ctx.fillText(headerLabel, leftColW + 20, 44);

  fitFontText(ctx, headerValue, '500', 47, 26, midMaxW, fontStack);
  ctx.fillText(headerValue, leftColW + 20, 102);

  // Right cell: Temperature, Clock or Custom
  const showClock =
    config.rightCornerMode === 'clock'
      ? true
      : config.rightCornerMode === 'temp' || config.rightCornerMode === 'custom'
      ? false
      : Math.floor(elapsedSec / stepSec) % 2 === 1;

  const rightText =
    config.rightCornerMode === 'custom'
      ? config.rightCornerCustomText?.trim() || '17°C'
      : showClock
      ? getClockDisplay(config, elapsedSec)
      : config.temperatureText.trim() || '17°C';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitFontText(ctx, rightText, '400', 38, 22, width - rightColX - 18, fontStack);
  ctx.fillText(rightText, rightColX + (width - rightColX) / 2, headerH / 2 + 1);

  // 2. Middle Maroon Banner (y: 124..394)
  const bannerTop = headerH + (dividerW > 0 ? 1 : 0);
  const bannerBottom = 394;
  ctx.fillStyle = config.bannerBgColor || BANNER_MAROON;
  ctx.fillRect(0, bannerTop, width, bannerBottom - bannerTop);

  ctx.fillStyle = config.bannerTextColor || '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  fitFontText(ctx, bannerLabel, '400', 65, 34, width - 96, fontStack);
  ctx.fillText(bannerLabel, 64, 210);

  fitFontText(ctx, bannerValue, '600', 100, 38, width - 72, fontStack);
  ctx.fillText(bannerValue, 36, 336);

  // 3. Bottom Area (y: 394..600)
  const hideThermometer =
    activeSlide === 'next-stop' && !config.showThermometerOnNextStop;

  if (hideThermometer) {
    // Classic Civia "NEXT STOP" view: horizontal solid grey band + clean white bottom strip
    const bandH = 52;
    ctx.fillStyle = NEXT_STOP_GREY_BAND;
    ctx.fillRect(0, bannerBottom, width, bandH);

    ctx.fillStyle =
      config.bottomBgColor || (config.lcdTint ? '#DCE7F3' : '#FFFFFF');
    ctx.fillRect(0, bannerBottom + bandH, width, height - (bannerBottom + bandH));
  } else {
    ctx.fillStyle =
      config.bottomBgColor || (config.lcdTint ? '#AFC5DC' : '#FFFFFF');
    ctx.fillRect(0, bannerBottom, width, height - bannerBottom);

    ctx.strokeStyle = config.lcdTint ? '#8EA7C2' : '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, bannerBottom);
    ctx.lineTo(width, bannerBottom);
    ctx.stroke();

    const stops = config.stops.map((s) => s.trim().toUpperCase()).filter(Boolean);
    if (stops.length > 0) {
      const totalPages = Math.max(1, Math.ceil(stops.length / 4));
      const pageIndex = config.autoPaginateStops
        ? Math.floor(elapsedSec / stepSec) % totalPages
        : Math.max(0, Math.min(config.pinnedStopPage, totalPages - 1));

      const visibleStops = stops.slice(pageIndex * 4, pageIndex * 4 + 4);
      const slotXs = [122, 310, 498, 686];
      const clampedCurrentIdx = Math.max(
        0,
        Math.min(config.currentStopIndex, stops.length - 1)
      );

      const isFirstPage = pageIndex === 0;
      const isLastPage = pageIndex === totalPages - 1;
      const lastSlotX = slotXs[Math.max(0, visibleStops.length - 1)];

      const barStartX = isFirstPage ? slotXs[0] : 0;
      const barEndX = isLastPage ? lastSlotX : width;
      const barY = 542;
      const barH = 16;

      const thermoBase = config.thermometerColor?.trim();
      const lightShade = thermoBase ? adjustHexColor(thermoBase, 52) : '#FDBA74';
      const midShade = thermoBase ? thermoBase : '#F59E0B';
      const midDarkShade = thermoBase ? adjustHexColor(thermoBase, -14) : '#EA8C00';
      const deepShade = thermoBase ? adjustHexColor(thermoBase, -56) : '#B45309';

      // Horizontal beveled line
      if (barEndX > barStartX) {
        const barGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
        barGrad.addColorStop(0, lightShade);
        barGrad.addColorStop(0.28, midShade);
        barGrad.addColorStop(0.72, midDarkShade);
        barGrad.addColorStop(1, deepShade);
        ctx.fillStyle = barGrad;
        ctx.fillRect(barStartX, barY, barEndX - barStartX, barH);
      }

      const squareFrameColor = config.frameSquareColor || '#000000';
      const stopTextColor = config.bottomTextColor || '#111827';

      // Draw each visible station marker, arrow, and staggered name
      visibleStops.forEach((stopName, i) => {
        const globalIdx = pageIndex * 4 + i;
        const x = slotXs[i];
        const isCurrent = globalIdx === clampedCurrentIdx;
        const isFinalStop = stops.length > 1 && globalIdx === stops.length - 1;
        const isExtraFramed = config.extraFramedStops?.includes(globalIdx) ?? false;
        const hasBlackSquare =
          isCurrent ||
          (config.frameFinalStop !== false && isFinalStop) ||
          isExtraFramed;

        if (hasBlackSquare) {
          // Thick outer square framing inner marker square
          ctx.fillStyle = squareFrameColor;
          ctx.fillRect(x - 22, barY + barH / 2 - 22, 44, 44);

          const sqGrad = ctx.createLinearGradient(0, barY - 8, 0, barY + barH + 8);
          sqGrad.addColorStop(0, lightShade);
          sqGrad.addColorStop(0.45, midShade);
          sqGrad.addColorStop(1, thermoBase ? adjustHexColor(thermoBase, -35) : '#D97706');
          ctx.fillStyle = sqGrad;
          ctx.fillRect(x - 16, barY + barH / 2 - 16, 32, 32);
        } else {
          // Upright station tab sitting on top of the bar
          const tabGrad = ctx.createLinearGradient(x - 11, 0, x + 11, 0);
          tabGrad.addColorStop(0, midShade);
          tabGrad.addColorStop(0.5, thermoBase ? adjustHexColor(thermoBase, 24) : '#FB923C');
          tabGrad.addColorStop(1, thermoBase ? adjustHexColor(thermoBase, -35) : '#D97706');
          ctx.fillStyle = tabGrad;
          ctx.fillRect(x - 11, barY - 22, 22, 22);
        }

        // Downward triangle indicator
        const tipY = hasBlackSquare ? barY - 20 : barY - 30;
        ctx.fillStyle = stopTextColor;
        ctx.beginPath();
        ctx.moveTo(x - 6, tipY - 10);
        ctx.lineTo(x + 6, tipY - 10);
        ctx.lineTo(x, tipY);
        ctx.closePath();
        ctx.fill();

        // Staggered station name (even index low, odd index high)
        const isHighTier = i % 2 === 1;
        const labelY = isHighTier ? 436 : 478;
        ctx.fillStyle = stopTextColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        fitFontText(ctx, stopName, '700', 22, 14, 178, fontStack);
        ctx.fillText(stopName, x, labelY);
      });
    }
  }

  if (withFrame) {
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, width - 8, height - 8);
  }

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

export async function exportRenfeCercaniasToPngBlob(
  config: RenfeCercaniasTrainConfig,
  elapsedSec = 0,
  withFrame = false
): Promise<Blob | null> {
  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.allSettled([
      document.fonts.load('400 38px "Plus Jakarta Sans"'),
      document.fonts.load('600 102px "Plus Jakarta Sans"'),
      document.fonts.load('700 22px "Plus Jakarta Sans"'),
      document.fonts.load('800 38px "Plus Jakarta Sans"'),
      document.fonts.ready,
    ]);
  }
  const offscreen = document.createElement('canvas');
  drawRenfeCercaniasTrainToCanvas(offscreen, config, elapsedSec, 2, withFrame);
  return new Promise((resolve) => offscreen.toBlob(resolve, 'image/png'));
}

export async function exportRenfeCercaniasToMp4(options: {
  config: RenfeCercaniasTrainConfig;
  loops?: number;
  withFrame?: boolean;
  fps?: number;
  onProgress?: (pct: number) => void;
  /** Para vídeos por pantallas: duración total y qué pintar en cada instante. */
  durationSec?: number;
  getFrame?: (t: number) => { config: RenfeCercaniasTrainConfig; elapsed: number };
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops = 1, withFrame = false, fps = 30, onProgress, durationSec, getFrame } = options;
  const drawAt = (cv: HTMLCanvasElement, t: number) => {
    const f = getFrame ? getFrame(t) : { config, elapsed: t };
    drawRenfeCercaniasTrainToCanvas(cv, f.config, f.elapsed, 1, withFrame);
  };

  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.allSettled([
      document.fonts.load('400 38px "Plus Jakarta Sans"'),
      document.fonts.load('600 102px "Plus Jakarta Sans"'),
      document.fonts.load('700 22px "Plus Jakarta Sans"'),
      document.fonts.load('800 38px "Plus Jakarta Sans"'),
      document.fonts.ready,
    ]);
  }

  const cycleDuration = getRenfeCercaniasCycleDurationSec(config);
  const totalDurationSec =
    durationSec ?? Math.max(2, cycleDuration * Math.max(1, loops));
  const width = LOGICAL_WIDTH;
  const height = LOGICAL_HEIGHT;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
    try {
      const totalFrames = Math.max(1, Math.round(totalDurationSec * fps));
      const muxer = new Muxer({
        target: new ArrayBufferTarget(),
        video: { codec: 'avc', width, height },
        fastStart: 'in-memory',
      });

      let encoderError: unknown = null;
      const encoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (err) => {
          encoderError = err;
        },
      });

      encoder.configure({
        codec: 'avc1.4d0028',
        width,
        height,
        bitrate: 4_000_000,
        framerate: fps,
      });

      const frameDurationUs = Math.round(1_000_000 / fps);
      for (let i = 0; i < totalFrames; i++) {
        if (encoderError) throw encoderError;
        drawAt(canvas, i / fps);
        const frame = new VideoFrame(canvas, {
          timestamp: i * frameDurationUs,
          duration: frameDurationUs,
        });
        encoder.encode(frame, { keyFrame: i % fps === 0 });
        frame.close();

        if (onProgress && i % 5 === 0) {
          onProgress(Math.min(99, Math.round(((i + 1) / totalFrames) * 100)));
        }
        if (i % 15 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      await encoder.flush();
      encoder.close();
      muxer.finalize();
      onProgress?.(100);
      return {
        blob: new Blob([muxer.target.buffer], { type: 'video/mp4' }),
        extension: 'mp4',
        durationSec: totalDurationSec,
      };
    } catch {
      // Fallback to MediaRecorder below
    }
  }

  if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
    throw new Error('Tu navegador no soporta la exportación de vídeo.');
  }

  const mimeCandidates = [
    { mime: 'video/mp4;codecs=avc1', ext: 'mp4' as const },
    { mime: 'video/mp4', ext: 'mp4' as const },
    { mime: 'video/webm;codecs=vp9', ext: 'webm' as const },
    { mime: 'video/webm', ext: 'webm' as const },
  ];
  const chosen =
    mimeCandidates.find((c) => MediaRecorder.isTypeSupported(c.mime)) ?? {
      mime: 'video/webm',
      ext: 'webm' as const,
    };

  const stream = canvas.captureStream(fps);
  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream, {
    mimeType: chosen.mime,
    videoBitsPerSecond: 4_000_000,
  });
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };
  const stopped = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: chosen.mime }));
  });

  recorder.start(100);
  const startMs = performance.now();
  const durationMs = totalDurationSec * 1000;

  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      const elapsedMs = now - startMs;
      drawAt(canvas, Math.min(elapsedMs / 1000, totalDurationSec - 0.001));
      onProgress?.(Math.min(99, Math.round((elapsedMs / durationMs) * 100)));
      if (elapsedMs < durationMs) {
        requestAnimationFrame(tick);
      } else {
        onProgress?.(100);
        resolve();
      }
    };
    requestAnimationFrame(tick);
  });

  recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  const blob = await stopped;
  return { blob, extension: chosen.ext, durationSec: totalDurationSec };
}

interface RenfeCercaniasTrainCanvasProps {
  config: RenfeCercaniasTrainConfig;
  elapsedSec?: number;
  withFrame?: boolean;
  className?: string;
}

export function RenfeCercaniasTrainCanvas({
  config,
  elapsedSec = 0,
  withFrame = false,
  className = '',
}: RenfeCercaniasTrainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawRenfeCercaniasTrainToCanvas(canvas, config, elapsedSec, dpr, false);
  }, [config, elapsedSec]);

  if (withFrame) {
    return (
      <div
        className={`rounded-lg bg-neutral-900 p-3 sm:p-4 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.4)] ring-1 ring-neutral-700 ${className}`}
      >
        <div className="overflow-hidden rounded-sm ring-1 ring-neutral-800">
          <canvas
            ref={canvasRef}
            className="block w-full h-auto"
            aria-label="Teleindicador interior de tren Renfe Cercanías"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-lg border border-neutral-300 ${className}`}>
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Teleindicador interior de tren Renfe Cercanías"
      />
    </div>
  );
}
