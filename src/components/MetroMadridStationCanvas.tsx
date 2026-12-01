import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { rasterizeText } from '../utils/ledFont';
import { ATOCHA_AMBER_GLYPHS } from '../utils/atochaDotFont';

export type MadridStationViewMode = 'countdown' | 'arriving' | 'cycle';
export type MadridStationScreenId = 'countdown' | 'arriving';
export type MadridLedColor = 'red' | 'amber' | 'green';

export interface MetroMadridStationConfig {
  viewMode: MadridStationViewMode;
  firstScreen?: MadridStationScreenId;
  countdownTopLine: string;
  destinationLine: string;
  destinationColor: MadridLedColor;
  countdownBottomLine: string;
  blinkCountdownMinutes: boolean;
  arrivingTopLine: string;
  arrivingMiddleLine1: string;
  arrivingMiddleLine2: string;
  arrivingBottomNotice: string;
  animateArrivingNotice: boolean;
  noticeSpeedColsPerSec: number;
  countdownDurationSec: number;
  arrivingDurationSec?: number;
}

const GRID_COLS = 166;
const GRID_ROWS = 45;
const DOT_STEP = 5.4;
const DOT_RADIUS = 2.02;

const PANEL_X = 28;
const PANEL_Y = 20;
const PANEL_W = 904;
const PANEL_H = 248;

const GRID_ORIGIN_X = PANEL_X + (PANEL_W - GRID_COLS * DOT_STEP) / 2;
const GRID_ORIGIN_Y = PANEL_Y + (PANEL_H - GRID_ROWS * DOT_STEP) / 2;

const COLOR_HEX: Record<MadridLedColor, string> = {
  green: '#82DA24',
  amber: '#EB9B22',
  red: '#EE1B1B',
};

function buildBoldDestinationBitmap(
  text: string,
  charGap = 2
): { grid: boolean[][]; totalCols: number } {
  const upper = text.toUpperCase();
  const rows = 15;
  const grid: boolean[][] = Array.from({ length: rows }, () => []);
  if (!upper) return { grid, totalCols: 0 };

  let cursor = 0;
  for (let i = 0; i < upper.length; i++) {
    const ch = upper[i];
    const fullGlyph = ATOCHA_AMBER_GLYPHS[ch] ?? ATOCHA_AMBER_GLYPHS[' '];
    // Cap rows are 3..17 (15 rows); if accented, include top accent row cleanly
    const hasTopAccent =
      fullGlyph[0]?.includes('#') || fullGlyph[1]?.includes('#');
    const gWidth = fullGlyph[0]?.length ?? 6;

    if (i > 0 && ch !== ' ' && upper[i - 1] !== ' ') {
      for (let g = 0; g < charGap; g++) {
        for (let r = 0; r < rows; r++) grid[r].push(false);
        cursor++;
      }
    }

    for (let c = 0; c < gWidth; c++) {
      for (let r = 0; r < rows; r++) {
        const srcRow = hasTopAccent ? Math.min(17, r + 1) : r + 3;
        grid[r].push((fullGlyph[srcRow]?.[c] ?? '.') === '#');
      }
      cursor++;
    }
  }

  return { grid, totalCols: cursor };
}

export function getMadridStationArrivingDurationSec(
  config: MetroMadridStationConfig
): number {
  if (config.arrivingDurationSec && config.arrivingDurationSec > 0) {
    return Math.max(2, config.arrivingDurationSec);
  }
  const notice = config.arrivingBottomNotice.trim();
  if (!config.animateArrivingNotice || !notice) return 5;
  const bmp = rasterizeText(notice, false);
  const textCols = bmp[0]?.length ?? 0;
  const speed = Math.max(12, config.noticeSpeedColsPerSec || 32);
  const totalCols = GRID_COLS + textCols + 20;
  return Math.max(4, totalCols / speed);
}

export function getMadridStationCycleDurationSec(
  config: MetroMadridStationConfig
): number {
  if (config.viewMode === 'countdown') {
    return config.blinkCountdownMinutes ? 3 : 4;
  }
  if (config.viewMode === 'arriving') {
    return getMadridStationArrivingDurationSec(config);
  }
  const cdSec = Math.max(2, config.countdownDurationSec || 4);
  const arrSec = getMadridStationArrivingDurationSec(config);
  return cdSec + arrSec;
}

export function drawMetroMadridStationToCanvas(
  canvas: HTMLCanvasElement,
  config: MetroMadridStationConfig,
  elapsedSec = 0,
  dpr = 1
) {
  const width = 960;
  const height = 288;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  // Outer pure-black indicator housing
  ctx.fillStyle = '#030304';
  ctx.fillRect(0, 0, width, height);

  // Inner dark matte slate LED face
  ctx.fillStyle = '#252628';
  ctx.beginPath();
  ctx.roundRect(PANEL_X, PANEL_Y, PANEL_W, PANEL_H, 2);
  ctx.fill();

  // Build color grid (null = unlit LED socket)
  const colorGrid: (MadridLedColor | null)[][] = Array.from(
    { length: GRID_ROWS },
    () => Array.from({ length: GRID_COLS }, () => null)
  );

  const stampBitmap = (
    bmp: boolean[][],
    startRow: number,
    startCol: number,
    color: MadridLedColor
  ) => {
    const bmpRows = bmp.length;
    const bmpCols = bmp[0]?.length ?? 0;
    for (let r = 0; r < bmpRows; r++) {
      const gr = startRow + r;
      if (gr < 0 || gr >= GRID_ROWS) continue;
      for (let c = 0; c < bmpCols; c++) {
        const gc = startCol + c;
        if (gc < 0 || gc >= GRID_COLS) continue;
        if (bmp[r][c]) {
          colorGrid[gr][gc] = color;
        }
      }
    }
  };

  const stampCentered5x7 = (
    text: string,
    startRow: number,
    color: MadridLedColor
  ) => {
    const clean = text.trim();
    if (!clean) return;
    const bmp = rasterizeText(clean, false);
    const cols = bmp[0]?.length ?? 0;
    const startCol = Math.floor((GRID_COLS - cols) / 2);
    stampBitmap(bmp, startRow, startCol, color);
  };

  // Determine whether we are showing Screen 1 (countdown) or Screen 2 (arriving)
  const firstScreen: MadridStationScreenId = config.firstScreen ?? 'countdown';
  const cdDuration = Math.max(2, config.countdownDurationSec || 4);
  const arrDuration = getMadridStationArrivingDurationSec(config);
  const totalCycle = getMadridStationCycleDurationSec(config);
  const cyclePos = totalCycle > 0 ? elapsedSec % totalCycle : 0;

  let activeScreen: MadridStationScreenId = 'countdown';
  let arrivingLocalSec = elapsedSec;
  let countdownLocalSec = elapsedSec;

  if (config.viewMode === 'arriving') {
    activeScreen = 'arriving';
    arrivingLocalSec = elapsedSec;
  } else if (config.viewMode === 'countdown') {
    activeScreen = 'countdown';
    countdownLocalSec = elapsedSec;
  } else if (firstScreen === 'arriving') {
    if (cyclePos < arrDuration) {
      activeScreen = 'arriving';
      arrivingLocalSec = cyclePos;
    } else {
      activeScreen = 'countdown';
      countdownLocalSec = cyclePos - arrDuration;
    }
  } else {
    if (cyclePos >= cdDuration) {
      activeScreen = 'arriving';
      arrivingLocalSec = cyclePos - cdDuration;
    } else {
      activeScreen = 'countdown';
      countdownLocalSec = cyclePos;
    }
  }

  if (activeScreen === 'countdown') {
    // Top green line: "ANDEN SENTIDO"
    stampCentered5x7(config.countdownTopLine, 2, 'green');

    // Middle bold destination: "CUATRO CAMINOS"
    const destClean = config.destinationLine.trim();
    if (destClean) {
      let destBmp = buildBoldDestinationBitmap(destClean, 2);
      if (destBmp.totalCols > GRID_COLS - 4) {
        destBmp = buildBoldDestinationBitmap(destClean, 1);
      }
      const startCol = Math.floor((GRID_COLS - destBmp.totalCols) / 2);
      stampBitmap(destBmp.grid, 13, startCol, config.destinationColor);
    }

    // Bottom green line: "PROXIMO TREN EN 05 min"
    const hideBottom =
      config.blinkCountdownMinutes && Math.floor(countdownLocalSec * 2) % 2 === 1;
    if (!hideBottom) {
      stampCentered5x7(config.countdownBottomLine, 35, 'green');
    }
  } else {
    // Screen 2: "PROXIMO TREN" / "VA A EFECTUAR SU" / "ENTRADA EN LA ESTACION" / scrolling red notice
    stampCentered5x7(config.arrivingTopLine, 2, 'green');
    stampCentered5x7(config.arrivingMiddleLine1, 13, 'amber');
    stampCentered5x7(config.arrivingMiddleLine2, 24, 'amber');

    const noticeClean = config.arrivingBottomNotice.trim();
    if (noticeClean) {
      const bmp = rasterizeText(noticeClean, false);
      const textCols = bmp[0]?.length ?? 0;
      if (config.animateArrivingNotice) {
        const speed = Math.max(12, config.noticeSpeedColsPerSec || 32);
        const loopCols = GRID_COLS + textCols + 20;
        // Start with part of the message already visible on entry (like "JEN SALIR ANTES DE ENTRAR")
        const initialCols =
          config.viewMode === 'arriving'
            ? Math.min(GRID_COLS + 48, textCols)
            : 28;
        const scrollCols = Math.floor(
          (initialCols + arrivingLocalSec * speed) % loopCols
        );
        const startCol = GRID_COLS - scrollCols;
        stampBitmap(bmp, 36, startCol, 'red');
      } else {
        const startCol = Math.floor((GRID_COLS - textCols) / 2);
        stampBitmap(bmp, 36, startCol, 'red');
      }
    }
  }

  // 1. Render unlit LED socket grid across the whole slate panel
  ctx.fillStyle = '#1E1F21';
  const socketR = DOT_RADIUS * 0.8;
  ctx.beginPath();
  for (let r = 0; r < GRID_ROWS; r++) {
    const cy = GRID_ORIGIN_Y + r * DOT_STEP + DOT_RADIUS;
    for (let c = 0; c < GRID_COLS; c++) {
      if (!colorGrid[r][c]) {
        const cx = GRID_ORIGIN_X + c * DOT_STEP + DOT_RADIUS;
        ctx.moveTo(cx + socketR, cy);
        ctx.arc(cx, cy, socketR, 0, Math.PI * 2);
      }
    }
  }
  ctx.fill();

  // 2. Render lit LEDs by color (halo + crisp core)
  const colors: MadridLedColor[] = ['green', 'amber', 'red'];
  for (const colKey of colors) {
    const hex = COLOR_HEX[colKey];
    let hasAny = false;
    for (let r = 0; r < GRID_ROWS; r++) {
      if (colorGrid[r].some((v) => v === colKey)) {
        hasAny = true;
        break;
      }
    }
    if (!hasAny) continue;

    // Soft phosphor halo
    ctx.save();
    ctx.fillStyle = hex;
    ctx.globalAlpha = 0.22;
    const haloR = DOT_RADIUS * 1.5;
    ctx.beginPath();
    for (let r = 0; r < GRID_ROWS; r++) {
      const cy = GRID_ORIGIN_Y + r * DOT_STEP + DOT_RADIUS;
      for (let c = 0; c < GRID_COLS; c++) {
        if (colorGrid[r][c] === colKey) {
          const cx = GRID_ORIGIN_X + c * DOT_STEP + DOT_RADIUS;
          ctx.moveTo(cx + haloR, cy);
          ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();

    // Bright LED cores
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let r = 0; r < GRID_ROWS; r++) {
      const cy = GRID_ORIGIN_Y + r * DOT_STEP + DOT_RADIUS;
      for (let c = 0; c < GRID_COLS; c++) {
        if (colorGrid[r][c] === colKey) {
          const cx = GRID_ORIGIN_X + c * DOT_STEP + DOT_RADIUS;
          ctx.moveTo(cx + DOT_RADIUS, cy);
          ctx.arc(cx, cy, DOT_RADIUS, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

// Calidad de exportación: se dibuja al doble de resolución y con más bitrate
const EXPORT_MIN_HEIGHT = 1080; // y como mínimo Full HD de alto
const EXPORT_MIN_WIDTH = 2560; // mínimo ~2K de ancho (superior a HD)
const EXPORT_BITRATE = 24_000_000;

export async function exportMetroMadridStationToPngBlob(
  config: MetroMadridStationConfig,
  elapsedSec = 0
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawMetroMadridStationToCanvas(offscreen, config, elapsedSec, 1.5);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exportMetroMadridStationToMp4(options: {
  config: MetroMadridStationConfig;
  loops: number;
  fps?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops, fps = 30, onProgress } = options;
  const singlePassSec = getMadridStationCycleDurationSec(config);
  const totalDurationSec = Math.max(2, singlePassSec * Math.max(1, loops));
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  const { logicalWidth, logicalHeight } = drawMetroMadridStationToCanvas(
    canvas,
    config,
    0,
    1
  );
  const exportScale = Math.min(6, Math.max(2, Math.ceil(EXPORT_MIN_WIDTH / logicalWidth), Math.ceil(EXPORT_MIN_HEIGHT / logicalHeight)));
  drawMetroMadridStationToCanvas(
    canvas,
    config,
    0,
    exportScale
  );

  const codecCandidates: { webcodecs: string; muxerCodec: 'avc' | 'vp9' }[] = [
    { webcodecs: 'avc1.640033', muxerCodec: 'avc' },
    { webcodecs: 'avc1.42001f', muxerCodec: 'avc' },
    { webcodecs: 'avc1.4d002a', muxerCodec: 'avc' },
    { webcodecs: 'avc1.640028', muxerCodec: 'avc' },
    { webcodecs: 'vp09.00.10.08', muxerCodec: 'vp9' },
  ];

  if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
    let chosenCodec: { webcodecs: string; muxerCodec: 'avc' | 'vp9' } | null =
      null;
    for (const c of codecCandidates) {
      try {
        const res = await VideoEncoder.isConfigSupported({
          codec: c.webcodecs,
          width: canvas.width,
          height: canvas.height,
          bitrate: EXPORT_BITRATE,
          framerate: fps,
        });
        if (res.supported) {
          chosenCodec = c;
          break;
        }
      } catch {
        // continue
      }
    }

    if (chosenCodec) {
      try {
        const target = new ArrayBufferTarget();
        const muxer = new Muxer({
          target,
          video: {
            codec: chosenCodec.muxerCodec,
            width: canvas.width,
            height: canvas.height,
          },
          fastStart: 'in-memory',
        });

        let encodeError: Error | null = null;
        const encoder = new VideoEncoder({
          output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
          error: (err) => {
            encodeError = err instanceof Error ? err : new Error(String(err));
          },
        });

        encoder.configure({
          codec: chosenCodec.webcodecs,
          width: canvas.width,
          height: canvas.height,
          bitrate: EXPORT_BITRATE,
          framerate: fps,
        });

        const frameDurationUs = Math.round(1_000_000 / fps);
        for (let i = 0; i < totalFrames; i++) {
          if (encodeError) throw encodeError;
          drawMetroMadridStationToCanvas(canvas, config, i / fps, exportScale);
          const frame = new VideoFrame(canvas, {
            timestamp: i * frameDurationUs,
            duration: frameDurationUs,
          });
          encoder.encode(frame, { keyFrame: i % fps === 0 });
          frame.close();
          if (encoder.encodeQueueSize > 12) await encoder.flush();
          if (i % 6 === 0 || i === totalFrames - 1) {
            onProgress?.(Math.round(((i + 1) / totalFrames) * 100));
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        await encoder.flush();
        encoder.close();
        if (encodeError) throw encodeError;
        muxer.finalize();
        return {
          blob: new Blob([target.buffer], { type: 'video/mp4' }),
          extension: 'mp4',
          durationSec: totalDurationSec,
        };
      } catch {
        // fall through to MediaRecorder
      }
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
    videoBitsPerSecond: EXPORT_BITRATE,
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
      drawMetroMadridStationToCanvas(canvas, config, elapsedMs / 1000, exportScale);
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

interface MetroMadridStationCanvasProps {
  config: MetroMadridStationConfig;
  elapsedSec: number;
  withFrame?: boolean;
  className?: string;
}

export function MetroMadridStationCanvas({
  config,
  elapsedSec,
  withFrame = true,
  className = '',
}: MetroMadridStationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawMetroMadridStationToCanvas(canvas, config, elapsedSec, dpr);
  }, [config, elapsedSec]);

  if (withFrame) {
    return (
      <div
        className={`rounded-[22px] bg-gradient-to-b from-[#171719] to-[#080809] p-3.5 sm:p-5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)] ring-1 ring-neutral-800 ${className}`}
      >
        <div className="overflow-hidden rounded-lg ring-1 ring-neutral-900 bg-[#030304]">
          <canvas
            ref={canvasRef}
            className="block w-full h-auto"
            aria-label="Indicador LED de estación de Metro de Madrid"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-lg border border-neutral-900 bg-[#030304] ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Indicador LED de estación de Metro de Madrid"
      />
    </div>
  );
}
