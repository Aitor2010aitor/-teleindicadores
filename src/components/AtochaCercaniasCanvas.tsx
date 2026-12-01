import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { buildAtochaDotMatrix } from '../utils/atochaDotFont';

export interface AtochaCercaniasConfig {
  showLogo: boolean;
  trackLabel: string;
  trackNumber: string;
  rightHeaderLine1: string;
  rightHeaderLine2: string;
  destinationText: string;
  minutesText: string;
  blinkMinutes: boolean;
  line1Text: string;
  line2Text: string;
  animateLine2: boolean;
  line2SpeedColsPerSec: number;
}

const CERCANIAS_RED = '#E21A22';
const HEADER_WHITE = '#EBEDF0';
const LED_GREEN = '#97E226';
const LED_AMBER = '#F08A24';

const AMBER_VIEWPORT_COLS = 224;
const AMBER_LOOP_GAP_COLS = 36;

export function getAtochaLine2TotalCols(config: AtochaCercaniasConfig): number {
  const { totalCols } = buildAtochaDotMatrix(config.line2Text.trim(), 'amber', 2);
  if (totalCols <= 0) return AMBER_VIEWPORT_COLS + 40;
  return AMBER_VIEWPORT_COLS + totalCols + AMBER_LOOP_GAP_COLS;
}

export function getAtochaCycleDurationSec(config: AtochaCercaniasConfig): number {
  if (config.animateLine2 && config.line2Text.trim().length > 0) {
    const totalCols = getAtochaLine2TotalCols(config);
    const speed = Math.max(8, config.line2SpeedColsPerSec || 26);
    return Math.max(3, totalCols / speed);
  }
  return config.blinkMinutes ? 3 : 5;
}

function drawCercaniasLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  // Red circle
  ctx.fillStyle = CERCANIAS_RED;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // White tilted open "C" with crisp flat radial cuts (no puffy round caps)
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = radius * 0.34;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.arc(
    cx,
    cy,
    radius * 0.51,
    (-82 * Math.PI) / 180,
    (176 * Math.PI) / 180,
    false
  );
  ctx.stroke();
  ctx.restore();
}

function drawDotMatrixGrid(options: {
  ctx: CanvasRenderingContext2D;
  text: string;
  variant: 'green' | 'amber';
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
  } = options;

  const { grid, totalCols } = buildAtochaDotMatrix(text, variant, 2);

  let textStartCol = 0;
  if (align === 'center') {
    textStartCol = Math.floor((cols - totalCols) / 2);
  } else {
    textStartCol = startOffsetCol;
  }

  const isLit = (r: number, c: number): boolean => {
    const srcCol = c - textStartCol;
    if (srcCol < 0 || srcCol >= totalCols) return false;
    return grid[r]?.[srcCol] ?? false;
  };

  ctx.save();

  // 1. Subtle unlit LED sockets (only faint physical dot grid)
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

  // 2. Soft phosphor halo around lit LEDs
  if (totalCols > 0) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.2;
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

    // 3. Crisp bright LED dot cores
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

export function drawAtochaCercaniasToCanvas(
  canvas: HTMLCanvasElement,
  config: AtochaCercaniasConfig,
  elapsedSec = 0,
  dpr = 1
) {
  const width = 960;
  const height = 480;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  // Matte black indicator housing
  ctx.fillStyle = '#050506';
  ctx.fillRect(0, 0, width, height);

  // Subtle dark recessed LED glass panels
  ctx.fillStyle = '#020302';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(56, 156, width - 112, 92, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#030202';
  ctx.beginPath();
  ctx.roundRect(56, 264, width - 112, 186, 6);
  ctx.fill();
  ctx.stroke();

  // 1. Top Header: Cercanías Logo + "Vía  8" + "Próximo / tren"
  if (config.showLogo) {
    drawCercaniasLogo(ctx, 130, 88, 44);
  }

  const labelStartX = config.showLogo ? 202 : 76;
  ctx.save();
  ctx.fillStyle = HEADER_WHITE;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 84px "Plus Jakarta Sans", Arial, sans-serif';
  const trackLabel = config.trackLabel.trim();
  const trackNum = config.trackNumber.trim();
  if (trackLabel) {
    ctx.fillText(trackLabel, labelStartX, 116);
    const labelW = ctx.measureText(trackLabel).width;
    if (trackNum) {
      ctx.fillText(trackNum, labelStartX + labelW + 30, 116, 240);
    }
  } else if (trackNum) {
    ctx.fillText(trackNum, labelStartX, 116, 300);
  }

  // Top-right 2-line label ("Próximo" / "tren") aligned directly above minutes
  ctx.textAlign = 'center';
  ctx.font = '600 31px "Plus Jakarta Sans", Arial, sans-serif';
  const rh1 = config.rightHeaderLine1.trim();
  const rh2 = config.rightHeaderLine2.trim();
  if (rh1 && rh2) {
    ctx.fillText(rh1, 766, 76, 180);
    ctx.fillText(rh2, 766, 110, 180);
  } else if (rh1 || rh2) {
    ctx.fillText(rh1 || rh2, 766, 94, 180);
  }
  ctx.restore();

  // 2. Middle Green LED Strip: Destination (left) + Minutes (right)
  drawDotMatrixGrid({
    ctx,
    text: config.destinationText.trim(),
    variant: 'green',
    originX: 82,
    originY: 168,
    cols: 118,
    rows: 14,
    step: 4.9,
    dotRadius: 1.92,
    color: LED_GREEN,
    unlitColor: 'rgba(120, 165, 50, 0.036)',
    align: 'left',
    startOffsetCol: 1,
  });

  const hideMinutes =
    config.blinkMinutes && Math.floor(elapsedSec * 2) % 2 === 1;
  drawDotMatrixGrid({
    ctx,
    text: hideMinutes ? '' : config.minutesText.trim(),
    variant: 'green',
    originX: 698,
    originY: 168,
    cols: 28,
    rows: 14,
    step: 4.9,
    dotRadius: 1.92,
    color: LED_GREEN,
    unlitColor: 'rgba(120, 165, 50, 0.036)',
    align: 'center',
  });

  // 3. Bottom Amber LED Panel: 2 high-density rows
  drawDotMatrixGrid({
    ctx,
    text: config.line1Text.trim(),
    variant: 'amber',
    originX: 82,
    originY: 281,
    cols: AMBER_VIEWPORT_COLS,
    rows: 18,
    step: 3.55,
    dotRadius: 1.28,
    color: LED_AMBER,
    unlitColor: 'rgba(185, 110, 40, 0.03)',
    align: 'left',
    startOffsetCol: 1,
  });

  const line2Clean = config.line2Text.trim();
  let line2StartCol = 1;
  if (config.animateLine2 && line2Clean.length > 0) {
    const speed = Math.max(8, config.line2SpeedColsPerSec || 26);
    const { totalCols: textCols } = buildAtochaDotMatrix(line2Clean, 'amber', 2);
    const totalLoopCols = AMBER_VIEWPORT_COLS + textCols + AMBER_LOOP_GAP_COLS;
    // Start already populated across the line at t = 0 so initial view & loop start look natural
    const initialScrollCols = Math.min(AMBER_VIEWPORT_COLS - 4, textCols + 12);
    const scrollCols = Math.floor(
      (initialScrollCols + elapsedSec * speed) % totalLoopCols
    );
    line2StartCol = AMBER_VIEWPORT_COLS - scrollCols;
  }

  drawDotMatrixGrid({
    ctx,
    text: line2Clean,
    variant: 'amber',
    originX: 82,
    originY: 363,
    cols: AMBER_VIEWPORT_COLS,
    rows: 18,
    step: 3.55,
    dotRadius: 1.28,
    color: LED_AMBER,
    unlitColor: 'rgba(185, 110, 40, 0.03)',
    align: 'left',
    startOffsetCol: line2StartCol,
  });

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

// Calidad de exportación: se dibuja al doble de resolución y con más bitrate
const EXPORT_MIN_HEIGHT = 1080; // y como mínimo Full HD de alto
const EXPORT_MIN_WIDTH = 2560; // mínimo ~2K de ancho (superior a HD)
const EXPORT_BITRATE = 24_000_000;

export async function exportAtochaCercaniasToPngBlob(
  config: AtochaCercaniasConfig,
  elapsedSec = 0
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawAtochaCercaniasToCanvas(offscreen, config, elapsedSec, 1.5);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exportAtochaCercaniasToMp4(options: {
  config: AtochaCercaniasConfig;
  loops: number;
  fps?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops, fps = 30, onProgress } = options;
  const singlePassSec = getAtochaCycleDurationSec(config);
  const totalDurationSec = Math.max(2, singlePassSec * Math.max(1, loops));
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  const { logicalWidth, logicalHeight } = drawAtochaCercaniasToCanvas(
    canvas,
    config,
    0,
    1
  );
  const exportScale = Math.min(6, Math.max(2, Math.ceil(EXPORT_MIN_WIDTH / logicalWidth), Math.ceil(EXPORT_MIN_HEIGHT / logicalHeight)));
  drawAtochaCercaniasToCanvas(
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
          drawAtochaCercaniasToCanvas(canvas, config, i / fps, exportScale);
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
      drawAtochaCercaniasToCanvas(canvas, config, elapsedMs / 1000, exportScale);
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

interface AtochaCercaniasCanvasProps {
  config: AtochaCercaniasConfig;
  elapsedSec: number;
  withFrame?: boolean;
  className?: string;
}

export function AtochaCercaniasCanvas({
  config,
  elapsedSec,
  withFrame = true,
  className = '',
}: AtochaCercaniasCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawAtochaCercaniasToCanvas(canvas, config, elapsedSec, dpr);
  }, [config, elapsedSec]);

  if (withFrame) {
    return (
      <div
        className={`rounded-[26px] bg-gradient-to-b from-[#1A1B1E] to-[#0D0E10] p-4 sm:p-6 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)] ring-1 ring-neutral-700/80 ${className}`}
      >
        <div className="overflow-hidden rounded-xl ring-1 ring-neutral-800 bg-[#050506]">
          <canvas
            ref={canvasRef}
            className="block w-full h-auto"
            aria-label="Teleindicador de estación de Atocha Cercanías"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-xl border border-neutral-800 bg-[#050506] ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Teleindicador de estación de Atocha Cercanías"
      />
    </div>
  );
}
