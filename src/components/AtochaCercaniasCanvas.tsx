import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';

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
const HEADER_WHITE = '#ECEEF0';
const LED_GREEN = '#95DC28';
const LED_AMBER = '#F28E2A';

// Reusable offscreen bitmap canvas for crisp dot-matrix sampling
let sharedMaskCanvas: HTMLCanvasElement | null = null;
function getMaskCanvas(w: number, h: number): HTMLCanvasElement {
  if (!sharedMaskCanvas) {
    sharedMaskCanvas = document.createElement('canvas');
  }
  if (sharedMaskCanvas.width !== w) sharedMaskCanvas.width = w;
  if (sharedMaskCanvas.height !== h) sharedMaskCanvas.height = h;
  return sharedMaskCanvas;
}

function measureBitmapTextCols(text: string, fontSizePx: number): number {
  const clean = text.trim();
  if (!clean) return 0;
  const c = getMaskCanvas(16, 16);
  const ctx = c.getContext('2d');
  if (!ctx) return clean.length * 8;
  ctx.font = `700 ${fontSizePx}px "Plus Jakarta Sans", Arial, sans-serif`;
  return Math.ceil(ctx.measureText(clean).width);
}

export function getAtochaLine2TotalCols(config: AtochaCercaniasConfig): number {
  const textCols = measureBitmapTextCols(config.line2Text.toUpperCase(), 12.5);
  const viewportCols = 164;
  return Math.max(viewportCols + 24, viewportCols + textCols + 28);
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

  // White tilted open "C" mark (gap facing top-left ~10:30)
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = radius * 0.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(
    cx,
    cy,
    radius * 0.52,
    (-86 * Math.PI) / 180,
    (176 * Math.PI) / 180,
    false
  );
  ctx.stroke();
  ctx.restore();
}

function drawDotMatrixLine(options: {
  ctx: CanvasRenderingContext2D;
  text: string;
  originX: number;
  originY: number;
  cols: number;
  rows: number;
  step: number;
  dotRadius: number;
  color: string;
  fontSizePx: number;
  baselineRow: number;
  align?: 'left' | 'center';
  scrollOffsetCols?: number;
  dimUnlit?: boolean;
}) {
  const {
    ctx,
    text,
    originX,
    originY,
    cols,
    rows,
    step,
    dotRadius,
    color,
    fontSizePx,
    baselineRow,
    align = 'left',
    scrollOffsetCols = 0,
    dimUnlit = true,
  } = options;

  const mask = getMaskCanvas(cols, rows);
  const mCtx = mask.getContext('2d', { willReadFrequently: true });
  if (!mCtx) return;

  mCtx.clearRect(0, 0, cols, rows);
  if (text.length > 0) {
    mCtx.fillStyle = '#FFFFFF';
    mCtx.font = `700 ${fontSizePx}px "Plus Jakarta Sans", Arial, sans-serif`;
    mCtx.textBaseline = 'alphabetic';

    if (align === 'center') {
      mCtx.textAlign = 'center';
      mCtx.fillText(text, cols / 2, baselineRow, cols - 2);
    } else {
      mCtx.textAlign = 'left';
      if (scrollOffsetCols !== 0) {
        mCtx.fillText(text, cols - scrollOffsetCols, baselineRow);
      } else {
        mCtx.fillText(text, 1, baselineRow, cols - 2);
      }
    }
  }

  const imgData = mCtx.getImageData(0, 0, cols, rows).data;

  ctx.save();
  // Subtle unlit LED matrix sockets
  if (dimUnlit) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.032)';
    for (let r = 0; r < rows; r++) {
      const cy = originY + r * step + dotRadius;
      for (let c = 0; c < cols; c++) {
        const idx = (r * cols + c) * 4 + 3;
        if (imgData[idx] < 95) {
          const cx = originX + c * step + dotRadius;
          ctx.beginPath();
          ctx.arc(cx, cy, dotRadius * 0.86, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Soft LED ambient halo for lit dots
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.22;
  for (let r = 0; r < rows; r++) {
    const cy = originY + r * step + dotRadius;
    for (let c = 0; c < cols; c++) {
      const idx = (r * cols + c) * 4 + 3;
      if (imgData[idx] >= 95) {
        const cx = originX + c * step + dotRadius;
        ctx.beginPath();
        ctx.arc(cx, cy, dotRadius * 1.48, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Crisp bright LED dot cores
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    const cy = originY + r * step + dotRadius;
    for (let c = 0; c < cols; c++) {
      const idx = (r * cols + c) * 4 + 3;
      if (imgData[idx] >= 95) {
        const cx = originX + c * step + dotRadius;
        ctx.beginPath();
        ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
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

  // Deep black indicator face
  ctx.fillStyle = '#040405';
  ctx.fillRect(0, 0, width, height);

  // Subtle recessed zones matching physical Atocha platform board
  ctx.fillStyle = '#070806';
  ctx.beginPath();
  ctx.roundRect(44, 158, width - 88, 92, 6);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(44, 264, width - 88, 190, 6);
  ctx.fill();

  // 1. Top Header: Cercanías Logo + "Vía 8" + "Próximo tren"
  if (config.showLogo) {
    drawCercaniasLogo(ctx, 118, 84, 46);
  }

  const labelStartX = config.showLogo ? 190 : 62;
  ctx.save();
  ctx.fillStyle = HEADER_WHITE;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 84px "Plus Jakarta Sans", Arial, sans-serif';
  const trackLabel = config.trackLabel.trim();
  const trackNum = config.trackNumber.trim();
  if (trackLabel) {
    ctx.fillText(trackLabel, labelStartX, 114);
    const labelW = ctx.measureText(trackLabel).width;
    if (trackNum) {
      ctx.fillText(trackNum, labelStartX + labelW + 34, 114, 240);
    }
  } else if (trackNum) {
    ctx.fillText(trackNum, labelStartX, 114, 300);
  }

  // Top-right 2-line label ("Próximo" / "tren")
  ctx.textAlign = 'center';
  ctx.font = '600 31px "Plus Jakarta Sans", Arial, sans-serif';
  const rh1 = config.rightHeaderLine1.trim();
  const rh2 = config.rightHeaderLine2.trim();
  if (rh1 && rh2) {
    ctx.fillText(rh1, 774, 72, 180);
    ctx.fillText(rh2, 774, 106, 180);
  } else if (rh1 || rh2) {
    ctx.fillText(rh1 || rh2, 774, 92, 180);
  }
  ctx.restore();

  // 2. Middle Green LED Strip: Destination + Minutes
  drawDotMatrixLine({
    ctx,
    text: config.destinationText.trim().toUpperCase(),
    originX: 62,
    originY: 168,
    cols: 118,
    rows: 15,
    step: 5.0,
    dotRadius: 2.0,
    color: LED_GREEN,
    fontSizePx: 12.2,
    baselineRow: 13.4,
    align: 'left',
  });

  const hideMinutes =
    config.blinkMinutes && Math.floor(elapsedSec * 2) % 2 === 1;
  drawDotMatrixLine({
    ctx,
    text: hideMinutes ? '' : config.minutesText.trim().toUpperCase(),
    originX: 704,
    originY: 168,
    cols: 28,
    rows: 15,
    step: 5.0,
    dotRadius: 2.0,
    color: LED_GREEN,
    fontSizePx: 12.5,
    baselineRow: 13.4,
    align: 'center',
  });

  // 3. Bottom Amber/Orange LED Panel: 2 lines
  drawDotMatrixLine({
    ctx,
    text: config.line1Text.trim().toUpperCase(),
    originX: 62,
    originY: 274,
    cols: 166,
    rows: 16,
    step: 5.0,
    dotRadius: 2.0,
    color: LED_AMBER,
    fontSizePx: 12.8,
    baselineRow: 13.5,
    align: 'left',
  });

  const line2Upper = config.line2Text.trim().toUpperCase();
  let scrollCols = 0;
  if (config.animateLine2 && line2Upper.length > 0) {
    const speed = Math.max(8, config.line2SpeedColsPerSec || 26);
    const totalCols = getAtochaLine2TotalCols(config);
    scrollCols = Math.floor((elapsedSec * speed) % totalCols);
  }

  drawDotMatrixLine({
    ctx,
    text: line2Upper,
    originX: 62,
    originY: 364,
    cols: 166,
    rows: 16,
    step: 5.0,
    dotRadius: 2.0,
    color: LED_AMBER,
    fontSizePx: 12.8,
    baselineRow: 13.5,
    align: 'left',
    scrollOffsetCols: scrollCols,
  });

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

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

  const codecCandidates: { webcodecs: string; muxerCodec: 'avc' | 'vp9' }[] = [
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
          width: logicalWidth,
          height: logicalHeight,
          bitrate: 3_500_000,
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
            width: logicalWidth,
            height: logicalHeight,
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
          width: logicalWidth,
          height: logicalHeight,
          bitrate: 3_500_000,
          framerate: fps,
        });

        const frameDurationUs = Math.round(1_000_000 / fps);
        for (let i = 0; i < totalFrames; i++) {
          if (encodeError) throw encodeError;
          drawAtochaCercaniasToCanvas(canvas, config, i / fps, 1);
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
    videoBitsPerSecond: 3_500_000,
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
      drawAtochaCercaniasToCanvas(canvas, config, elapsedMs / 1000, 1);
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
        <div className="overflow-hidden rounded-xl ring-1 ring-neutral-800 bg-[#040405]">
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
      className={`overflow-hidden rounded-xl border border-neutral-800 bg-[#040405] ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Teleindicador de estación de Atocha Cercanías"
      />
    </div>
  );
}
