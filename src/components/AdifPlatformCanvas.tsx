import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { getMatrixDimensions } from '../utils/ledFont';

export interface AdifPlatformConfig {
  timeText: string;
  useLiveClock: boolean;
  blinkClockColon: boolean;
  trainText: string;
  destinationText: string;
  stopsText: string;
  scrollStops: boolean;
  stopsSpeedColsPerSec: number;
  platformNumber: string;
  bilingualValencian: boolean;
}

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 344;

const PANEL_BG = '#17181A';
const ADIF_GREEN_STRIP = '#024517';
const LED_BOX_BG = '#08090B';
const LED_AMBER = '#ECA21C';
const LED_UNLIT = 'rgba(110, 82, 34, 0.14)';

function rasterize7Rows(text: string): { bitmap: boolean[][]; width: number } {
  const clean = text.trimEnd();
  if (!clean) {
    return {
      bitmap: Array.from({ length: 7 }, () => []),
      width: 0,
    };
  }
  const { textBitmap, textWidth } = getMatrixDimensions({
    text: clean,
    uppercase: true,
    arrowPlacement: 'none',
    minColumns: 0,
    autoExpand: true,
  });
  return { bitmap: textBitmap, width: textWidth };
}

function getTimeDisplay(config: AdifPlatformConfig, elapsedSec: number): string {
  const raw = config.useLiveClock
    ? (() => {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`;
      })()
    : config.timeText.trim() || '17:35';

  if (!config.blinkClockColon) return raw;
  const match = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return raw;
  const colonVisible = Math.floor(elapsedSec * 2) % 2 === 0;
  return `${match[1]}${colonVisible ? ':' : ' '}${match[2]}`;
}

export function getAdifPlatformStopsCycleCols(config: AdifPlatformConfig): number {
  const { width } = rasterize7Rows(config.stopsText.trim());
  if (width <= 0) return 150;
  return width + 36;
}

export function getAdifPlatformCycleDurationSec(config: AdifPlatformConfig): number {
  if (config.scrollStops && config.stopsText.trim().length > 0) {
    const cycleCols = getAdifPlatformStopsCycleCols(config);
    const speed = Math.max(6, config.stopsSpeedColsPerSec || 18);
    return Math.max(4, cycleCols / speed);
  }
  return config.blinkClockColon ? 3 : 5;
}

function drawBilingualHeader(options: {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  primary: string;
  secondary?: string;
  english: string;
}) {
  const { ctx, x, y, primary, secondary, english } = options;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  let cursorX = x;
  ctx.fillStyle = '#F5F6F7';
  ctx.font = '700 21px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(primary, cursorX, y);
  cursorX += ctx.measureText(primary).width;

  const drawPipe = () => {
    cursorX += 7;
    ctx.fillStyle = '#D0D3D8';
    ctx.fillRect(cursorX, y - 16, 1.8, 17);
    cursorX += 9;
  };

  if (secondary) {
    drawPipe();
    ctx.fillStyle = '#F5F6F7';
    ctx.font = '700 21px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(secondary, cursorX, y);
    cursorX += ctx.measureText(secondary).width;
  }

  drawPipe();
  ctx.fillStyle = '#F5F6F7';
  ctx.font = '700 13px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(english, cursorX, y);
  ctx.restore();
}

function drawLedMatrixBox(options: {
  ctx: CanvasRenderingContext2D;
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
  cols: number;
  step: number;
  dotRadius: number;
  text: string;
  align?: 'left' | 'center';
  startOffsetCol?: number;
  scrollColOffset?: number;
  wrapCycleCols?: number;
}) {
  const {
    ctx,
    boxX,
    boxY,
    boxW,
    boxH,
    cols,
    step,
    dotRadius,
    text,
    align = 'left',
    startOffsetCol = 1,
    scrollColOffset = 0,
    wrapCycleCols = 0,
  } = options;

  // Recessed LED bezel & dark screen
  ctx.save();
  ctx.fillStyle = LED_BOX_BG;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 2);
  ctx.fill();
  ctx.stroke();

  const rows = 7;
  const gridW = (cols - 1) * step + dotRadius * 2;
  const gridH = (rows - 1) * step + dotRadius * 2;
  const originX = boxX + (boxW - gridW) / 2;
  const originY = boxY + (boxH - gridH) / 2;

  const { bitmap, width: textWidth } = rasterize7Rows(text);

  let textStartCol = startOffsetCol;
  if (align === 'center') {
    textStartCol = Math.floor((cols - textWidth) / 2);
  }

  const isLit = (r: number, c: number): boolean => {
    if (textWidth <= 0) return false;
    if (wrapCycleCols > 0) {
      const shifted = c + scrollColOffset - startOffsetCol;
      const mod = ((shifted % wrapCycleCols) + wrapCycleCols) % wrapCycleCols;
      if (mod >= textWidth) return false;
      return bitmap[r]?.[mod] ?? false;
    }
    const srcCol = c - textStartCol;
    if (srcCol < 0 || srcCol >= textWidth) return false;
    return bitmap[r]?.[srcCol] ?? false;
  };

  // Unlit dot grid
  ctx.fillStyle = LED_UNLIT;
  const unlitR = dotRadius * 0.84;
  ctx.beginPath();
  for (let r = 0; r < rows; r++) {
    const cy = originY + r * step + dotRadius;
    for (let c = 0; c < cols; c++) {
      if (!isLit(r, c)) {
        const cx = originX + c * step + dotRadius;
        ctx.moveTo(cx + unlitR, cy);
        ctx.arc(cx, cy, unlitR, 0, Math.PI * 2);
      }
    }
  }
  ctx.fill();

  if (textWidth > 0) {
    // Soft amber LED halo
    ctx.fillStyle = LED_AMBER;
    ctx.globalAlpha = 0.22;
    const haloR = dotRadius * 1.52;
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      const cy = originY + r * step + dotRadius;
      for (let c = 0; c < cols; c++) {
        if (isLit(r, c)) {
          const cx = originX + c * step + dotRadius;
          ctx.moveTo(cx + haloR, cy);
          ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();

    // Bright LED core dots
    ctx.globalAlpha = 1;
    ctx.fillStyle = LED_AMBER;
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      const cy = originY + r * step + dotRadius;
      for (let c = 0; c < cols; c++) {
        if (isLit(r, c)) {
          const cx = originX + c * step + dotRadius;
          ctx.moveTo(cx + dotRadius, cy);
          ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();
  }

  ctx.restore();
}

export function drawAdifPlatformToCanvas(
  canvas: HTMLCanvasElement,
  config: AdifPlatformConfig,
  elapsedSec = 0,
  dpr = 1,
  withFrame = false
) {
  const width = LOGICAL_WIDTH;
  const height = LOGICAL_HEIGHT;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Main dark charcoal Adif chassis
  ctx.fillStyle = PANEL_BG;
  ctx.fillRect(0, 0, width, height);

  // Subtle top-to-bottom housing lighting sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, height);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  // 2. Right vertical Adif dark green stripe
  const stripeX = 858;
  ctx.fillStyle = ADIF_GREEN_STRIP;
  ctx.fillRect(stripeX, 0, width - stripeX, height);

  if (withFrame) {
    ctx.strokeStyle = '#33363B';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, width - 6, height - 6);
  }

  // 3. Top Row: Hora | TIME + Tren | Tren | TRAIN
  drawBilingualHeader({
    ctx,
    x: 56,
    y: 66,
    primary: 'Hora',
    english: 'TIME',
  });

  drawLedMatrixBox({
    ctx,
    boxX: 56,
    boxY: 78,
    boxW: 150,
    boxH: 46,
    cols: 29,
    step: 4.75,
    dotRadius: 1.74,
    text: getTimeDisplay(config, elapsedSec),
    align: 'center',
  });

  drawBilingualHeader({
    ctx,
    x: 224,
    y: 66,
    primary: 'Tren',
    secondary: config.bilingualValencian ? 'Tren' : undefined,
    english: 'TRAIN',
  });

  drawLedMatrixBox({
    ctx,
    boxX: 224,
    boxY: 78,
    boxW: 438,
    boxH: 46,
    cols: 86,
    step: 4.75,
    dotRadius: 1.74,
    text: config.trainText,
    align: 'left',
    startOffsetCol: 4,
  });

  // 4. Middle Row: Destino | Destinació | DESTINATION
  drawBilingualHeader({
    ctx,
    x: 56,
    y: 162,
    primary: 'Destino',
    secondary: config.bilingualValencian ? 'Destinació' : undefined,
    english: 'DESTINATION',
  });

  drawLedMatrixBox({
    ctx,
    boxX: 56,
    boxY: 174,
    boxW: 606,
    boxH: 50,
    cols: 120,
    step: 4.85,
    dotRadius: 1.8,
    text: config.destinationText,
    align: 'left',
    startOffsetCol: 2,
  });

  // 5. Bottom Row: Stops ticker strip
  const stopsText = config.stopsText.trim();
  const stopsCols = 122;
  const stopsCycleCols = getAdifPlatformStopsCycleCols(config);
  const scrollColOffset =
    config.scrollStops && stopsText.length > 0
      ? Math.floor(elapsedSec * Math.max(6, config.stopsSpeedColsPerSec || 18))
      : 0;

  drawLedMatrixBox({
    ctx,
    boxX: 56,
    boxY: 237,
    boxW: 606,
    boxH: 44,
    cols: stopsCols,
    step: 4.75,
    dotRadius: 1.72,
    text: stopsText,
    align: 'left',
    startOffsetCol: 1,
    scrollColOffset,
    wrapCycleCols: config.scrollStops && stopsText.length > 0 ? stopsCycleCols : 0,
  });

  // 6. Right Platform Number section ("Vía / PLATFORM / 4")
  const viaCenterX = 762;
  ctx.save();
  ctx.fillStyle = '#F5F6F7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.font = '700 25px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Vía', viaCenterX, 124);

  ctx.font = '700 14px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('PLATFORM', viaCenterX, 146);

  const platformNum = config.platformNumber.trim() || '—';
  ctx.font =
    platformNum.length > 2
      ? '800 94px "Plus Jakarta Sans", Arial, sans-serif'
      : '800 124px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(platformNum, viaCenterX, 276, 154);
  ctx.restore();

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

export async function exportAdifPlatformToPngBlob(
  config: AdifPlatformConfig,
  elapsedSec = 0,
  withFrame = false
): Promise<Blob | null> {
  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.allSettled([
      document.fonts.load('700 25px "Plus Jakarta Sans"'),
      document.fonts.load('800 124px "Plus Jakarta Sans"'),
      document.fonts.ready,
    ]);
  }
  const offscreen = document.createElement('canvas');
  drawAdifPlatformToCanvas(offscreen, config, elapsedSec, 2, withFrame);
  return new Promise((resolve) => offscreen.toBlob(resolve, 'image/png'));
}

export async function exportAdifPlatformToMp4(options: {
  config: AdifPlatformConfig;
  withFrame?: boolean;
  fps?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; durationSec: number }> {
  const { config, withFrame = false, fps = 30, onProgress } = options;

  if (typeof VideoEncoder === 'undefined') {
    throw new Error('Tu navegador no soporta exportación a MP4 (WebCodecs).');
  }

  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.allSettled([
      document.fonts.load('700 25px "Plus Jakarta Sans"'),
      document.fonts.load('800 124px "Plus Jakarta Sans"'),
      document.fonts.ready,
    ]);
  }

  const durationSec = getAdifPlatformCycleDurationSec(config);
  const totalFrames = Math.max(1, Math.round(durationSec * fps));

  const scale = 1;
  const width = LOGICAL_WIDTH * scale;
  const height = LOGICAL_HEIGHT * scale;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: {
      codec: 'avc',
      width,
      height,
    },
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
    const t = i / fps;
    drawAdifPlatformToCanvas(canvas, config, t, scale, withFrame);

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
  if (onProgress) onProgress(100);

  const buffer = muxer.target.buffer;
  return {
    blob: new Blob([buffer], { type: 'video/mp4' }),
    durationSec,
  };
}

interface AdifPlatformCanvasProps {
  config: AdifPlatformConfig;
  elapsedSec?: number;
  withFrame?: boolean;
  className?: string;
}

export function AdifPlatformCanvas({
  config,
  elapsedSec = 0,
  withFrame = false,
  className = '',
}: AdifPlatformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
    drawAdifPlatformToCanvas(canvas, config, elapsedSec, dpr, withFrame);
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        if (!canvasRef.current) return;
        drawAdifPlatformToCanvas(canvasRef.current, config, elapsedSec, dpr, withFrame);
      });
    }
  }, [config, elapsedSec, withFrame]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-auto w-full select-none ${className}`}
      aria-label={`Teleindicador de andén Adif Vía ${config.platformNumber || ''} destino ${config.destinationText || ''}`}
    />
  );
}
