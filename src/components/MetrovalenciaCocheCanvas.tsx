import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { buildValenciaDotMatrix } from '../utils/valenciaDotFont';

export type ValenciaCochePart = 'matricula' | 'foco-reducido';
export type ValenciaRedSideMode = 'photo' | 'bright' | 'matte' | 'off';
export type ValenciaCenterIntensity = 'normal' | 'dim' | 'off';

export interface MetrovalenciaCocheConfig {
  part?: ValenciaCochePart;
  lineNumber: string;
  destination: string;
  redSidesMode: ValenciaRedSideMode;
  redSideCols: number;
  centerIntensity?: ValenciaCenterIntensity;
  animateScroll: boolean;
  scrollSpeedColsPerSec: number;
  /** Desplazamiento solo del destino (animaciones de entrada); la línea no se mueve. */
  destShiftCols?: number;
  destShiftRows?: number;
  /** Posición fija del destino respecto a su sitio normal (columnas, + = derecha). */
  destOffsetCols?: number;
}

export type CocheEntrada = 'ninguna' | 'origen' | 'izquierda' | 'derecha' | 'arriba' | 'abajo';

export interface CocheEscena {
  id: string;
  nombre: string;
  config: MetrovalenciaCocheConfig;
  duracionSec: number;
  /** Dónde se coloca el destino (columnas desde su sitio normal, + = derecha). */
  posicion: number;
  entrada: CocheEntrada;
  /** Velocidad de la animación en LEDs por segundo (por defecto 30, máx. 100). */
  velocidad: number;
}

export const COCHE_VELOCIDAD_DEFECTO = 30;
export const COCHE_VELOCIDAD_MAX = 100;

export function getCocheEscenasDuration(escenas: CocheEscena[]): number {
  return escenas.reduce((t, e) => t + Math.max(0.5, e.duracionSec), 0);
}

/** Config y tiempo local a pintar en el instante t de la secuencia. */
export function evalCocheEscenas(
  escenas: CocheEscena[],
  t: number,
  /** Vídeo parado: enseña ya la posición final de la animación. */
  fin = false
): { index: number; config: MetrovalenciaCocheConfig; elapsed: number } | null {
  if (escenas.length === 0) return null;
  let acc = 0;
  let index = escenas.length - 1;
  let local = Math.max(0, escenas[index].duracionSec);
  for (let i = 0; i < escenas.length; i++) {
    const d = Math.max(0.5, escenas[i].duracionSec);
    if (t < acc + d) {
      index = i;
      local = t - acc;
      break;
    }
    acc += d;
    if (i === escenas.length - 1) {
      index = i;
      local = d;
    }
  }
  const e = escenas[index];
  if (fin) local = 1e6;
  let shiftCols = 0;
  let shiftRows = 0;
  if (e.entrada !== 'ninguna') {
    const vel = Math.min(
      COCHE_VELOCIDAD_MAX,
      Math.max(1, e.velocidad || COCHE_VELOCIDAD_DEFECTO)
    );
    if (e.entrada === 'origen') {
      // Empieza en su sitio (0) y se mueve hasta la posición elegida
      const total = e.posicion || 0;
      const moved = Math.min(Math.abs(total), Math.round(local * vel));
      shiftCols = Math.sign(total) * moved - total;
    }
    const horizontal = e.entrada === 'izquierda' || e.entrada === 'derecha';
    const dist = horizontal ? TOTAL_COLS : TOTAL_ROWS;
    const rest = e.entrada === 'origen' ? 0 : Math.max(0, Math.round(dist - local * vel)); // velocidad constante, como un LED real
    if (e.entrada === 'izquierda') shiftCols = -rest;
    if (e.entrada === 'derecha') shiftCols = rest;
    if (e.entrada === 'arriba') shiftRows = -rest;
    if (e.entrada === 'abajo') shiftRows = rest;
  }
  return {
    index,
    config: { ...e.config, animateScroll: false, destOffsetCols: e.posicion || 0, destShiftCols: shiftCols, destShiftRows: shiftRows },
    elapsed: fin ? 0 : local,
  };
}

const TOTAL_COLS = 156;
const TOTAL_ROWS = 15;
const LINE_DEST_GAP_COLS = 14;
const SCROLL_TRAIL_GAP = 24;

function hasTopAccent(text: string): boolean {
  return /[ÁÉÍÓÚÀÈÒÜÑ]/i.test(text);
}

function buildTextBitmap(
  lineNumber: string,
  destination: string,
  charGap = 2
): { grid: boolean[][]; totalCols: number; hasAccent: boolean; destStart: number } {
  const line = lineNumber.trim().toUpperCase();
  const dest = destination.trim().toUpperCase();
  const hasAccent = hasTopAccent(line) || hasTopAccent(dest);

  const lineBuilt = line
    ? buildValenciaDotMatrix(line, 'green14', charGap)
    : { grid: Array.from({ length: 14 }, () => [] as boolean[]), totalCols: 0, totalRows: 14 };
  const destBuilt = dest
    ? buildValenciaDotMatrix(dest, 'green14', charGap)
    : { grid: Array.from({ length: 14 }, () => [] as boolean[]), totalCols: 0, totalRows: 14 };

  const gapCols = lineBuilt.totalCols > 0 && destBuilt.totalCols > 0 ? LINE_DEST_GAP_COLS : 0;
  const totalCols = lineBuilt.totalCols + gapCols + destBuilt.totalCols;

  const grid: boolean[][] = Array.from({ length: 14 }, (_, r) => {
    const row: boolean[] = [];
    for (let c = 0; c < lineBuilt.totalCols; c++) {
      row.push(lineBuilt.grid[r]?.[c] ?? false);
    }
    for (let g = 0; g < gapCols; g++) {
      row.push(false);
    }
    for (let c = 0; c < destBuilt.totalCols; c++) {
      row.push(destBuilt.grid[r]?.[c] ?? false);
    }
    return row;
  });

  return { grid, totalCols, hasAccent, destStart: lineBuilt.totalCols + gapCols };
}

export function getMetrovalenciaCocheCycleDurationSec(
  config: MetrovalenciaCocheConfig
): number {
  const isFocoReducido = config.part === 'foco-reducido';
  const effectiveRedMode: ValenciaRedSideMode = isFocoReducido
    ? 'matte'
    : config.redSidesMode;
  const redCols =
    effectiveRedMode === 'off'
      ? 0
      : Math.max(4, Math.min(24, Math.round(config.redSideCols || 11)));
  const safeWidth = Math.max(20, TOTAL_COLS - redCols * 2);
  const { totalCols } = buildTextBitmap(config.lineNumber, config.destination, 2);
  if (!config.animateScroll || totalCols === 0) return 4;
  const loopCols = safeWidth + totalCols + SCROLL_TRAIL_GAP;
  const speed = Math.max(10, config.scrollSpeedColsPerSec || 28);
  return Math.max(3, loopCols / speed);
}

export function drawMetrovalenciaCocheToCanvas(
  canvas: HTMLCanvasElement,
  config: MetrovalenciaCocheConfig,
  elapsedSec = 0,
  dpr = 1
) {
  const step = 6;
  const padX = 12;
  const padY = 12;
  const width = TOTAL_COLS * step + padX * 2; // 960
  const height = TOTAL_ROWS * step + padY * 2; // 114

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Matte black exterior matrix housing
  ctx.fillStyle = '#050506';
  ctx.fillRect(0, 0, width, height);

  const isFocoReducido = config.part === 'foco-reducido';
  const effectiveRedMode: ValenciaRedSideMode = isFocoReducido
    ? 'matte'
    : config.redSidesMode;
  const redCols =
    effectiveRedMode === 'off'
      ? 0
      : Math.max(4, Math.min(24, Math.round(config.redSideCols || 11)));

  const safeStartCol = redCols;
  const safeEndCol = TOTAL_COLS - redCols;
  const safeWidth = Math.max(1, safeEndCol - safeStartCol);

  // Subtle dark-red tint only when red LEDs are glowing ('photo' or 'bright'), never in matte/foco-reducido
  if (redCols > 0 && (effectiveRedMode === 'photo' || effectiveRedMode === 'bright')) {
    const redZoneW = redCols * step;
    const isBright = effectiveRedMode === 'bright';
    ctx.fillStyle = isBright
      ? 'rgba(180, 24, 18, 0.22)'
      : 'rgba(120, 22, 16, 0.14)';
    ctx.fillRect(padX - 2, padY - 2, redZoneW + 2, TOTAL_ROWS * step + 4);
    ctx.fillRect(
      padX + safeEndCol * step,
      padY - 2,
      redZoneW + 2,
      TOTAL_ROWS * step + 4
    );
  }

  // 2. Build amber text bitmap (using 1-col gap fallback if long)
  const centerIntensity: ValenciaCenterIntensity = isFocoReducido
    ? config.centerIntensity ?? 'normal'
    : 'normal';

  let built =
    centerIntensity === 'off'
      ? { grid: [] as boolean[][], totalCols: 0, hasAccent: false, destStart: 0 }
      : buildTextBitmap(config.lineNumber, config.destination, 2);
  if (built.totalCols > safeWidth && !config.animateScroll) {
    const compact = buildTextBitmap(config.lineNumber, config.destination, 1);
    if (compact.totalCols <= safeWidth || compact.totalCols < built.totalCols) {
      built = compact;
    }
  }

  let textStartCol = safeStartCol + Math.floor((safeWidth - built.totalCols) / 2);
  if (config.animateScroll && built.totalCols > 0) {
    const speed = Math.max(10, config.scrollSpeedColsPerSec || 28);
    const loopCols = safeWidth + built.totalCols + SCROLL_TRAIL_GAP;
    const initialShift = Math.floor((safeWidth + built.totalCols) / 2);
    const stepIdx = Math.floor((initialShift + elapsedSec * speed) % loopCols);
    textStartCol = safeEndCol - stepIdx;
  } else if (built.totalCols > safeWidth) {
    textStartCol = safeStartCol;
  }

  // Shift 14-row bitmap into 15-row grid:
  // Unaccented capitals use rows 3..13 inside green14 -> shifting up 1 row centers 2 blank rows top + 11 cap rows + 2 blank rows bottom.
  const srcRowOffset = built.hasAccent ? 0 : 1;

  const isAmberLit = (r: number, c: number): boolean => {
    if (centerIntensity === 'off') return false;
    if (c < safeStartCol || c >= safeEndCol) return false;
    let srcCol = c - textStartCol;
    if (srcCol < 0 || srcCol >= built.totalCols) return false;
    let srcRow = r + srcRowOffset;
    const dsC = (config.destShiftCols ?? 0) + (config.destOffsetCols ?? 0);
    const dsR = config.destShiftRows ?? 0;
    if ((dsC !== 0 || dsR !== 0) && built.destStart > 0) {
      // Solo se anima el destino: la línea se queda quieta.
      if (c - textStartCol >= built.destStart) {
        srcCol = c - textStartCol - dsC;
        srcRow = r + srcRowOffset - dsR;
        if (srcCol < built.destStart || srcCol >= built.totalCols) return false;
      } else {
        return built.grid[srcRow]?.[srcCol] ?? false;
      }
    } else if (dsC !== 0 || dsR !== 0) {
      srcCol = c - textStartCol - dsC;
      srcRow = r + srcRowOffset - dsR;
      if (srcCol < 0 || srcCol >= built.totalCols) return false;
    }
    if (srcRow < 0 || srcRow >= 14) return false;
    return built.grid[srcRow]?.[srcCol] ?? false;
  };

  const dotRadius = 2.15;

  // 3. Far-left & far-right red LED blocks
  if (redCols > 0) {
    ctx.save();
    if (effectiveRedMode === 'matte') {
      // Red LEDs physically present, strictly non-glowing (no halo, no bright core)
      ctx.fillStyle = '#6E1D16';
      const matteDotR = dotRadius * 0.86;
      ctx.beginPath();
      for (let r = 0; r < TOTAL_ROWS; r++) {
        const cy = padY + r * step + step * 0.5;
        for (let c = 0; c < TOTAL_COLS; c++) {
          if (c < safeStartCol || c >= safeEndCol) {
            const cx = padX + c * step + step * 0.5;
            ctx.moveTo(cx + matteDotR, cy);
            ctx.arc(cx, cy, matteDotR, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();
    } else {
      const isBrightRed = effectiveRedMode === 'bright';
      const redDotFill = isBrightRed ? '#EF2D24' : '#A92A1E';
      const redHaloFill = isBrightRed
        ? 'rgba(255, 42, 32, 0.34)'
        : 'rgba(210, 46, 30, 0.16)';

      ctx.fillStyle = redHaloFill;
      const redHaloR = dotRadius * 1.45;
      ctx.beginPath();
      for (let r = 0; r < TOTAL_ROWS; r++) {
        const cy = padY + r * step + step * 0.5;
        for (let c = 0; c < TOTAL_COLS; c++) {
          if (c < safeStartCol || c >= safeEndCol) {
            const cx = padX + c * step + step * 0.5;
            ctx.moveTo(cx + redHaloR, cy);
            ctx.arc(cx, cy, redHaloR, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();

      ctx.fillStyle = redDotFill;
      const redDotR = dotRadius * 0.92;
      ctx.beginPath();
      for (let r = 0; r < TOTAL_ROWS; r++) {
        const cy = padY + r * step + step * 0.5;
        for (let c = 0; c < TOTAL_COLS; c++) {
          if (c < safeStartCol || c >= safeEndCol) {
            const cx = padX + c * step + step * 0.5;
            ctx.moveTo(cx + redDotR, cy);
            ctx.arc(cx, cy, redDotR, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();
    }
    ctx.restore();
  }

  // Center unlit dark sockets
  ctx.save();
  ctx.fillStyle = 'rgba(255, 138, 28, 0.055)';
  const unlitR = dotRadius * 0.84;
  ctx.beginPath();
  for (let r = 0; r < TOTAL_ROWS; r++) {
    const cy = padY + r * step + step * 0.5;
    for (let c = safeStartCol; c < safeEndCol; c++) {
      if (!isAmberLit(r, c)) {
        const cx = padX + c * step + step * 0.5;
        ctx.moveTo(cx + unlitR, cy);
        ctx.arc(cx, cy, unlitR, 0, Math.PI * 2);
      }
    }
  }
  ctx.fill();

  // 4. Amber phosphor glow + bright LED cores
  if (built.totalCols > 0) {
    const isDimAmber = centerIntensity === 'dim';
    if (!isDimAmber) {
      ctx.fillStyle = 'rgba(255, 136, 20, 0.28)';
      const haloR = dotRadius * 1.65;
      ctx.beginPath();
      for (let r = 0; r < TOTAL_ROWS; r++) {
        const cy = padY + r * step + step * 0.5;
        for (let c = safeStartCol; c < safeEndCol; c++) {
          if (isAmberLit(r, c)) {
            const cx = padX + c * step + step * 0.5;
            ctx.moveTo(cx + haloR, cy);
            ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();
    }

    ctx.fillStyle = isDimAmber ? '#9A5410' : '#FF9418';
    ctx.beginPath();
    for (let r = 0; r < TOTAL_ROWS; r++) {
      const cy = padY + r * step + step * 0.5;
      for (let c = safeStartCol; c < safeEndCol; c++) {
        if (isAmberLit(r, c)) {
          const cx = padX + c * step + step * 0.5;
          ctx.moveTo(cx + dotRadius, cy);
          ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();

    if (!isDimAmber) {
      ctx.fillStyle = '#FFC24D';
      const coreR = dotRadius * 0.52;
      ctx.beginPath();
      for (let r = 0; r < TOTAL_ROWS; r++) {
        const cy = padY + r * step + step * 0.5;
        for (let c = safeStartCol; c < safeEndCol; c++) {
          if (isAmberLit(r, c)) {
            const cx = padX + c * step + step * 0.5;
            ctx.moveTo(cx + coreR, cy);
            ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();
    }
  }

  ctx.restore();
  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

const EXPORT_MIN_WIDTH = 2560;
const EXPORT_BITRATE = 24_000_000;

export async function exportMetrovalenciaCocheToPngBlob(
  config: MetrovalenciaCocheConfig,
  elapsedSec = 0
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawMetrovalenciaCocheToCanvas(offscreen, config, elapsedSec, 2);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exportMetrovalenciaCocheToMp4(options: {
  config: MetrovalenciaCocheConfig;
  loops: number;
  fps?: number;
  onProgress?: (pct: number) => void;
  /** Para vídeos por pantallas: duración total y qué pintar en cada instante. */
  durationSec?: number;
  getFrame?: (t: number) => { config: MetrovalenciaCocheConfig; elapsed: number };
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops, fps = 30, onProgress, getFrame, durationSec } = options;
  const singlePassSec = getMetrovalenciaCocheCycleDurationSec(config);
  const totalDurationSec =
    durationSec ?? Math.max(2, singlePassSec * Math.max(1, loops));
  const drawAt = (cv: HTMLCanvasElement, t: number, scale: number) => {
    const f = getFrame ? getFrame(t) : { config, elapsed: t };
    return drawMetrovalenciaCocheToCanvas(cv, f.config, f.elapsed, scale);
  };
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  const { logicalWidth } = drawAt(canvas, 0, 1);
  const exportScale = Math.min(4, Math.max(2, Math.ceil(EXPORT_MIN_WIDTH / logicalWidth)));
  drawAt(canvas, 0, exportScale);

  const codecCandidates: { webcodecs: string; muxerCodec: 'avc' | 'vp9' }[] = [
    { webcodecs: 'avc1.640033', muxerCodec: 'avc' },
    { webcodecs: 'avc1.42001f', muxerCodec: 'avc' },
    { webcodecs: 'avc1.4d002a', muxerCodec: 'avc' },
    { webcodecs: 'avc1.640028', muxerCodec: 'avc' },
    { webcodecs: 'vp09.00.10.08', muxerCodec: 'vp9' },
  ];

  if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
    let chosenCodec: { webcodecs: string; muxerCodec: 'avc' | 'vp9' } | null = null;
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
          drawAt(canvas, i / fps, exportScale);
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
      drawAt(canvas, elapsedMs / 1000, exportScale);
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

interface MetrovalenciaCocheCanvasProps {
  config: MetrovalenciaCocheConfig;
  elapsedSec: number;
  withFrame?: boolean;
  className?: string;
}

export function MetrovalenciaCocheCanvas({
  config,
  elapsedSec,
  withFrame = true,
  className = '',
}: MetrovalenciaCocheCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawMetrovalenciaCocheToCanvas(canvas, config, elapsedSec, dpr);
  }, [config, elapsedSec]);

  if (withFrame) {
    return (
      <div
        className={`rounded-[18px] bg-gradient-to-b from-[#161618] to-[#080809] p-3 sm:p-4 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)] ring-1 ring-neutral-800 ${className}`}
      >
        <div className="overflow-hidden rounded-lg ring-1 ring-neutral-800 bg-[#050506]">
          <canvas
            ref={canvasRef}
            className="block w-full h-auto"
            aria-label="Matrícula exterior de coche Metrovalencia"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-lg border border-neutral-800 bg-[#050506] ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Matrícula exterior de coche Metrovalencia"
      />
    </div>
  );
}
