import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { buildValenciaDotMatrix } from '../utils/valenciaDotFont';

export interface ValenciaTrainRow {
  id: string;
  lineNumber: string;
  destination: string;
  timeText: string;
  isArriving: boolean;
}

export interface MetrovalenciaConfig {
  clockText: string;
  useLiveClock: boolean;
  blinkClockColon: boolean;
  headerLabel: string;
  timePosition: 'left' | 'right';
  rows: [ValenciaTrainRow, ValenciaTrainRow];
  noticeText: string;
  animateNotice: boolean;
  noticeSpeedColsPerSec: number;
  footerText: string;
  showFgvLogo: boolean;
}

const LED_RED = '#FF2424';
const LED_AMBER = '#FF9A24';
const GOLD_LABEL = '#C8A324';
const FGV_MUTED = '#A2A2A8';

const WIDE_COLS = 178;
const NOTICE_COLS = 288;

function formatLiveClock(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatValenciaTrainText(row: ValenciaTrainRow): string {
  const rawLine = row.lineNumber.trim().toUpperCase();
  const dest = row.destination.trim().toUpperCase();
  let linePart = '';
  if (rawLine) {
    linePart = /^L\b/i.test(rawLine)
      ? rawLine
      : /^\d+[A-Z]?$/i.test(rawLine)
      ? `L ${rawLine}`
      : rawLine.startsWith('L')
      ? `L ${rawLine.slice(1).trim()}`
      : rawLine;
  }
  if (linePart && dest) {
    return `${linePart}   ${dest}`;
  }
  return linePart || dest;
}

export function getMetrovalenciaCycleDurationSec(
  config: MetrovalenciaConfig
): number {
  const notice = config.noticeText.trim();
  const { totalCols } = buildValenciaDotMatrix(notice, 'notice14', 2);
  if (config.animateNotice && notice.length > 0) {
    const loopCols = NOTICE_COLS + totalCols + 40;
    const speed = Math.max(12, config.noticeSpeedColsPerSec || 36);
    return Math.max(4, loopCols / speed);
  }
  const hasBlinking = config.rows.some((r) => r.isArriving) || config.blinkClockColon;
  return hasBlinking ? 4 : 5;
}

function trimSpaceCols(grid: boolean[][], maxSpaceCols = 3): {
  grid: boolean[][];
  totalCols: number;
} {
  // Compress long consecutive blank runs (spaces) inside compact squares so "4 min" fits cleanly
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (cols === 0) return { grid, totalCols: 0 };

  const out: boolean[][] = Array.from({ length: rows }, () => []);
  let blankRun = 0;

  for (let c = 0; c < cols; c++) {
    let anyLit = false;
    for (let r = 0; r < rows; r++) {
      if (grid[r]?.[c]) {
        anyLit = true;
        break;
      }
    }
    if (!anyLit) {
      blankRun++;
      if (blankRun <= maxSpaceCols) {
        for (let r = 0; r < rows; r++) out[r].push(false);
      }
    } else {
      blankRun = 0;
      for (let r = 0; r < rows; r++) out[r].push(grid[r][c]);
    }
  }

  return { grid: out, totalCols: out[0]?.length ?? 0 };
}

function drawDotMatrixGrid(options: {
  ctx: CanvasRenderingContext2D;
  text: string;
  variant: 'amber18' | 'green14' | 'notice14';
  originX: number;
  originY: number;
  cols: number;
  rows: number;
  step: number;
  dotRadius: number;
  color: string;
  unlitColor: string;
  align?: 'left' | 'center';
  startOffsetCol?: number;
  charGap?: number;
  forceBlank?: boolean;
  suppressColon?: boolean;
  compactSpaces?: boolean;
}) {
  const {
    ctx,
    text,
    variant,
    originX,
    originY,
    cols,
    rows,
    step,
    dotRadius,
    color,
    unlitColor,
    align = 'left',
    startOffsetCol = 0,
    charGap = 2,
    forceBlank = false,
    suppressColon = false,
    compactSpaces = false,
  } = options;

  let effectiveGrid: boolean[][] = [];
  let totalCols = 0;

  if (!forceBlank && text.length > 0) {
    const built = buildValenciaDotMatrix(text, variant, charGap);
    if (compactSpaces) {
      const compressed = trimSpaceCols(built.grid, 3);
      effectiveGrid = compressed.grid;
      totalCols = compressed.totalCols;
    } else {
      effectiveGrid = built.grid;
      totalCols = built.totalCols;
    }

    if (suppressColon && text.includes(':')) {
      const colonIdx = text.indexOf(':');
      const before = buildValenciaDotMatrix(
        text.slice(0, colonIdx),
        variant,
        charGap
      ).totalCols;
      const beforeWithColon = buildValenciaDotMatrix(
        text.slice(0, colonIdx + 1),
        variant,
        charGap
      ).totalCols;
      const startHide = Math.max(0, before + (colonIdx > 0 ? charGap : 0));
      for (let r = 0; r < effectiveGrid.length; r++) {
        for (let c = startHide; c < beforeWithColon; c++) {
          if (effectiveGrid[r]) effectiveGrid[r][c] = false;
        }
      }
    }
  }

  let textStartCol = 0;
  if (align === 'center') {
    textStartCol = Math.floor((cols - totalCols) / 2);
  } else {
    textStartCol = startOffsetCol;
  }

  const isLit = (r: number, c: number): boolean => {
    if (forceBlank || totalCols === 0) return false;
    const srcCol = c - textStartCol;
    if (srcCol < 0 || srcCol >= totalCols) return false;
    return effectiveGrid[r]?.[srcCol] ?? false;
  };

  ctx.save();

  // 1. Unlit LED sockets
  ctx.fillStyle = unlitColor;
  const unlitR = dotRadius * 0.82;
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

  // 2. Soft phosphor halo + bright cores for lit LEDs
  if (!forceBlank && totalCols > 0) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.22;
    const haloR = dotRadius * 1.5;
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

    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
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

function drawFgvMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.16);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.52);
  ctx.lineTo(x + size * 0.34, y + size * 0.86);
  ctx.lineTo(x + size * 0.92, y + size * 0.14);
  ctx.stroke();
  ctx.restore();
}

export function drawMetrovalenciaToCanvas(
  canvas: HTMLCanvasElement,
  config: MetrovalenciaConfig,
  elapsedSec = 0,
  dpr = 1
) {
  const width = 960;
  const height = 560;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Matte black Metrovalencia faceplate
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0D0D0F');
  bgGrad.addColorStop(1, '#060607');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Top Center Clock Window (Red LED dots: 18:27)
  const clockBoxX = 394;
  const clockBoxY = 24;
  const clockBoxW = 172;
  const clockBoxH = 72;

  ctx.fillStyle = '#030304';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(clockBoxX, clockBoxY, clockBoxW, clockBoxH, 3);
  ctx.fill();
  ctx.stroke();

  const rawClock = config.useLiveClock
    ? formatLiveClock()
    : config.clockText.trim() || '18:27';
  const suppressColon =
    config.blinkClockColon && Math.floor(elapsedSec * 2) % 2 === 1;

  drawDotMatrixGrid({
    ctx,
    text: rawClock,
    variant: 'green14',
    originX: clockBoxX + 18,
    originY: clockBoxY + 14,
    cols: 42,
    rows: 14,
    step: 3.25,
    dotRadius: 1.2,
    color: LED_RED,
    unlitColor: 'rgba(240, 35, 35, 0.075)',
    align: 'center',
    charGap: 2,
    suppressColon,
  });

  // 3. Layout coordinates: Exact square time box (96 x 96) + Wide destination box (622 x 96)
  const smallW = 96;
  const wideW = 622;
  const rowH = 96;
  const leftMargin = 110;
  const gapBetweenBoxes = 22;

  const smallX =
    config.timePosition === 'left'
      ? leftMargin
      : leftMargin + wideW + gapBetweenBoxes;
  const wideX =
    config.timePosition === 'left'
      ? leftMargin + smallW + gapBetweenBoxes
      : leftMargin;

  // "Destinació" printed label aligned directly over the wide destination column
  const headerText = config.headerLabel.trim() || 'Destinació';
  ctx.save();
  ctx.fillStyle = GOLD_LABEL;
  ctx.font = '700 34px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(headerText, wideX, 162, wideW);
  ctx.restore();

  // 4. Two Train Rows
  const rowYPositions = [180, 292];
  rowYPositions.forEach((ry, idx) => {
    const row = config.rows[idx];
    const blinkOff =
      row.isArriving && Math.floor(elapsedSec * 2) % 2 === 1;

    // Small square box (time / minutes; blinks when train arrives)
    ctx.save();
    ctx.fillStyle = row.isArriving && !blinkOff ? '#191107' : '#0B0804';
    ctx.strokeStyle = 'rgba(255, 170, 60, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(smallX, ry, smallW, rowH, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Auto-fit time string cleanly inside the 96x96 square so "4 min", "0 min", "18:29" never clips
    const cleanTime = row.timeText.trim();
    const rawBuilt = buildValenciaDotMatrix(cleanTime, 'amber18', 1);
    const compressed = trimSpaceCols(rawBuilt.grid, 3);
    const innerPadX = 7;
    const innerW = smallW - innerPadX * 2;
    const squareCols = Math.max(24, compressed.totalCols + 2);
    const squareStep = Math.min(3.1, innerW / squareCols);
    const squareDotR = Math.max(0.68, squareStep * 0.37);
    const squareGridW = squareCols * squareStep;
    const squareGridH = 18 * squareStep;
    const squareOriginX = smallX + (smallW - squareGridW) / 2;
    const squareOriginY = ry + (rowH - squareGridH) / 2;

    drawDotMatrixGrid({
      ctx,
      text: cleanTime,
      variant: 'amber18',
      originX: squareOriginX,
      originY: squareOriginY,
      cols: squareCols,
      rows: 18,
      step: squareStep,
      dotRadius: squareDotR,
      color: LED_AMBER,
      unlitColor: 'rgba(245, 160, 45, 0.08)',
      align: 'center',
      charGap: 1,
      compactSpaces: true,
      forceBlank: blinkOff,
    });

    // Wide box ("L 3  AEROPORT"; blinks in sync with the minute square when arriving)
    ctx.save();
    ctx.fillStyle = row.isArriving && !blinkOff ? '#191107' : '#0B0804';
    ctx.strokeStyle = 'rgba(255, 170, 60, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(wideX, ry, wideW, rowH, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const trainText = formatValenciaTrainText(row);
    const { totalCols: wideCols2 } = buildValenciaDotMatrix(
      trainText,
      'amber18',
      2
    );
    const useGap = wideCols2 <= WIDE_COLS ? 2 : 1;
    const wideStep = 3.24;
    const wideGridH = 18 * wideStep;

    drawDotMatrixGrid({
      ctx,
      text: trainText,
      variant: 'amber18',
      originX: wideX + 16,
      originY: ry + (rowH - wideGridH) / 2,
      cols: WIDE_COLS,
      rows: 18,
      step: wideStep,
      dotRadius: 1.18,
      color: LED_AMBER,
      unlitColor: 'rgba(245, 160, 45, 0.08)',
      align: 'left',
      startOffsetCol: 1,
      charGap: useGap,
      forceBlank: blinkOff,
    });
  });

  // 5. Bottom Red Notice Strip ("Sense avisos nous de moment.")
  const noticeX = 110;
  const noticeY = 418;
  const noticeW = 740;
  const noticeH = 44;

  ctx.save();
  ctx.fillStyle = '#070303';
  ctx.strokeStyle = '#333338';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(noticeX, noticeY, noticeW, noticeH, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const noticeClean = config.noticeText.trim();
  const { totalCols: noticeTotalCols } = buildValenciaDotMatrix(
    noticeClean,
    'notice14',
    2
  );
  let noticeStartCol = 3;
  if (config.animateNotice && noticeClean.length > 0) {
    const speed = Math.max(12, config.noticeSpeedColsPerSec || 36);
    const loopCols = NOTICE_COLS + noticeTotalCols + 40;
    const initialCols = Math.min(NOTICE_COLS - 8, noticeTotalCols + 72);
    const scrollCols = Math.floor(
      (initialCols + elapsedSec * speed) % loopCols
    );
    noticeStartCol = NOTICE_COLS - scrollCols;
  }

  drawDotMatrixGrid({
    ctx,
    text: noticeClean,
    variant: 'notice14',
    originX: noticeX + 16,
    originY: noticeY + 6,
    cols: NOTICE_COLS,
    rows: 14,
    step: 2.45,
    dotRadius: 0.94,
    color: LED_RED,
    unlitColor: 'rgba(240, 35, 35, 0.075)',
    align: 'left',
    startOffsetCol: noticeStartCol,
    charGap: 2,
  });

  // 6. Bottom FGV Branding ("Ferrocarrils de la Generalitat Valenciana")
  const footerClean = config.footerText.trim();
  if (footerClean || config.showFgvLogo) {
    ctx.save();
    ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillStyle = FGV_MUTED;
    ctx.textBaseline = 'middle';
    const textW = footerClean ? ctx.measureText(footerClean).width : 0;
    const logoSize = config.showFgvLogo ? 18 : 0;
    const logoGap = config.showFgvLogo && footerClean ? 10 : 0;
    const totalW = logoSize + logoGap + textW;
    const startX = (width - totalW) / 2;
    const centerY = 510;

    if (config.showFgvLogo) {
      drawFgvMark(ctx, startX, centerY - logoSize / 2, logoSize, FGV_MUTED);
    }
    if (footerClean) {
      ctx.textAlign = 'left';
      ctx.fillText(footerClean, startX + logoSize + logoGap, centerY);
    }
    ctx.restore();
  }

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

// Calidad de exportación: se dibuja al doble de resolución y con más bitrate
const EXPORT_MIN_HEIGHT = 1080; // y como mínimo Full HD de alto
const EXPORT_MIN_WIDTH = 2560; // mínimo ~2K de ancho (superior a HD)
const EXPORT_BITRATE = 24_000_000;

export async function exportMetrovalenciaToPngBlob(
  config: MetrovalenciaConfig,
  elapsedSec = 0
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawMetrovalenciaToCanvas(offscreen, config, elapsedSec, 1.5);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exportMetrovalenciaToMp4(options: {
  config: MetrovalenciaConfig;
  loops: number;
  fps?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops, fps = 30, onProgress } = options;
  const singlePassSec = getMetrovalenciaCycleDurationSec(config);
  const totalDurationSec = Math.max(2, singlePassSec * Math.max(1, loops));
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  const { logicalWidth, logicalHeight } = drawMetrovalenciaToCanvas(
    canvas,
    config,
    0,
    1
  );
  const exportScale = Math.min(6, Math.max(2, Math.ceil(EXPORT_MIN_WIDTH / logicalWidth), Math.ceil(EXPORT_MIN_HEIGHT / logicalHeight)));
  drawMetrovalenciaToCanvas(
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
          drawMetrovalenciaToCanvas(canvas, config, i / fps, exportScale);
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
      drawMetrovalenciaToCanvas(canvas, config, elapsedMs / 1000, exportScale);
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

interface MetrovalenciaCanvasProps {
  config: MetrovalenciaConfig;
  elapsedSec: number;
  withFrame?: boolean;
  className?: string;
}

export function MetrovalenciaCanvas({
  config,
  elapsedSec,
  withFrame = true,
  className = '',
}: MetrovalenciaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawMetrovalenciaToCanvas(canvas, config, elapsedSec, dpr);
  }, [config, elapsedSec]);

  if (withFrame) {
    return (
      <div
        className={`rounded-[24px] bg-gradient-to-b from-[#161618] to-[#080809] p-4 sm:p-5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)] ring-1 ring-neutral-800 ${className}`}
      >
        <div className="overflow-hidden rounded-xl ring-1 ring-neutral-800 bg-[#060607]">
          <canvas
            ref={canvasRef}
            className="block w-full h-auto"
            aria-label="Teleindicador de estación de Metrovalencia"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-xl border border-neutral-800 bg-[#060607] ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Teleindicador de estación de Metrovalencia"
      />
    </div>
  );
}
