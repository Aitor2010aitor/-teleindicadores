import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';

export type MadridActiveStop = 'top' | 'middle' | 'bottom';
export type MadridDirection = 'up' | 'down';

export interface MetroMadridConfig {
  clockText: string;
  useLiveClock: boolean;
  logoText: string;
  topStation: string;
  middleStation: string;
  bottomStation: string;
  activeStop: MadridActiveStop;
  direction: MadridDirection;
  bottomTickerText: string;
  tickerSpeedPxPerSec: number;
  animateTicker: boolean;
  animateArrow: boolean;
}

export function getMadridClockString(config: MetroMadridConfig): string {
  if (!config.useLiveClock) {
    return config.clockText.trim() || '09:31';
  }
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
}

function splitStationLines(name: string): string[] {
  const clean = name.trim().toUpperCase();
  if (!clean) return [''];
  const words = clean.split(/\s+/);
  if (words.length <= 1) return [clean];
  if (words.length === 2) return [words[0], words[1]];
  // Balance into 2 lines
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

function drawConcentricStop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isActive: boolean,
  pulseScale = 1
) {
  const outerColor = isActive ? '#D92B2B' : '#B5BAC2';
  const innerColor = isActive ? '#D92B2B' : '#B5BAC2';

  // White halo behind circle
  ctx.fillStyle = '#F2F3F5';
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.fill();

  // Outer ring
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(x, y, 13.5 * pulseScale, 0, Math.PI * 2);
  ctx.stroke();

  // Inner dot
  ctx.fillStyle = innerColor;
  ctx.beginPath();
  ctx.arc(x, y, 5.2 * pulseScale, 0, Math.PI * 2);
  ctx.fill();
}

function drawRotatedStationLabel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  stationName: string,
  isActive: boolean
) {
  const lines = splitStationLines(stationName);
  ctx.save();
  ctx.translate(x + 22, y - 6);
  ctx.rotate((-28 * Math.PI) / 180);

  ctx.font = `${isActive ? '700' : '600'} 16px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillStyle = isActive ? '#171717' : '#2E2E2E';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  if (lines.length === 1) {
    ctx.fillText(lines[0], 0, 0);
  } else {
    ctx.fillText(lines[0], 0, -9);
    ctx.fillText(lines[1], 0, 10);
  }
  ctx.restore();
}

export function getMadridTickerTotalTravel(
  text: string,
  canvasWidth = 800
): number {
  const probeCanvas = document.createElement('canvas');
  const ctx = probeCanvas.getContext('2d');
  if (!ctx) return canvasWidth + 600;
  ctx.font = '800 44px "Plus Jakarta Sans", Arial, sans-serif';
  const upper = (text.trim() || 'METRO DE MADRID').toUpperCase();
  const textWidth = ctx.measureText(upper).width;
  return canvasWidth + textWidth + 60;
}

export function drawMetroMadridToCanvas(
  canvas: HTMLCanvasElement,
  config: MetroMadridConfig,
  elapsedSec = 0,
  dpr = 1
) {
  const width = 800;
  const height = 600;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Subtle LCD off-white panel background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#F5F6F7');
  bgGrad.addColorStop(0.6, '#EFF0F2');
  bgGrad.addColorStop(1, '#E3E5E8');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Top-left digital outlined clock ("09:31")
  const clockStr = getMadridClockString(config);
  ctx.save();
  ctx.font = '900 30px "JetBrains Mono", "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#183668';
  ctx.strokeText(clockStr, 26, 22);
  ctx.fillStyle = '#F7F9FC';
  ctx.fillText(clockStr, 26, 22);
  ctx.restore();

  // 3. Classic Metro Madrid Red Diamond + Royal Blue Bar ("Metro")
  const cx = 365;
  const cy = 290;
  const halfW = 295;
  const halfH = 195;

  // Outer Red Diamond
  ctx.fillStyle = '#E1251B';
  ctx.beginPath();
  ctx.moveTo(cx, cy - halfH);
  ctx.lineTo(cx + halfW, cy);
  ctx.lineTo(cx, cy + halfH);
  ctx.lineTo(cx - halfW, cy);
  ctx.closePath();
  ctx.fill();

  // Inner White Diamond
  const innerScale = 0.66;
  ctx.fillStyle = '#F4F5F6';
  ctx.beginPath();
  ctx.moveTo(cx, cy - halfH * innerScale);
  ctx.lineTo(cx + halfW * innerScale, cy);
  ctx.lineTo(cx, cy + halfH * innerScale);
  ctx.lineTo(cx - halfW * innerScale, cy);
  ctx.closePath();
  ctx.fill();

  // Center Royal Blue Rectangle
  const rectW = 286;
  const rectH = 114;
  ctx.fillStyle = '#0B4DA2';
  ctx.fillRect(cx - rectW / 2, cy - rectH / 2, rectW, rectH);

  // Bold white "Metro" wordmark
  const logoLabel = config.logoText.trim() || 'Metro';
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let fontSize = 84;
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  const measuredLogo = ctx.measureText(logoLabel).width;
  if (measuredLogo > rectW - 24) {
    fontSize = Math.max(28, Math.floor((fontSize * (rectW - 24)) / measuredLogo));
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  }
  ctx.fillText(logoLabel, cx, cy + 3);
  ctx.restore();

  // 4. Right-Side Vertical 3-Station Line Diagram
  const lineX = 635;
  const topY = 92;
  const midY = 266;
  const botY = 440;

  // Upper segment (top <-> middle) and Lower segment (middle <-> bottom)
  const arrowOnUpper =
    config.activeStop === 'top' ||
    (config.activeStop === 'middle' && config.direction === 'down');

  ctx.strokeStyle = arrowOnUpper ? '#A6AAB2' : '#D1D5DB';
  ctx.lineWidth = arrowOnUpper ? 4 : 2.5;
  ctx.beginPath();
  ctx.moveTo(lineX, topY);
  ctx.lineTo(lineX, midY);
  ctx.stroke();

  ctx.strokeStyle = !arrowOnUpper ? '#A6AAB2' : '#D1D5DB';
  ctx.lineWidth = !arrowOnUpper ? 4 : 2.5;
  ctx.beginPath();
  ctx.moveTo(lineX, midY);
  ctx.lineTo(lineX, botY);
  ctx.stroke();

  // Direction chevron arrow along the active segment
  const segStartY = arrowOnUpper
    ? config.direction === 'up'
      ? midY - 34
      : topY + 34
    : config.direction === 'up'
    ? botY - 34
    : midY + 34;
  const segEndY = arrowOnUpper
    ? config.direction === 'up'
      ? topY + 34
      : midY - 34
    : config.direction === 'up'
    ? midY + 34
    : botY - 34;

  const travelProgress = config.animateArrow
    ? (elapsedSec * 0.65) % 1
    : 0.48;
  const arrowY = segStartY + travelProgress * (segEndY - segStartY);

  ctx.save();
  ctx.strokeStyle = '#9EA3AC';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const dirSign = config.direction === 'up' ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(lineX - 11, arrowY + 12 * dirSign);
  ctx.lineTo(lineX, arrowY);
  ctx.lineTo(lineX + 11, arrowY + 12 * dirSign);
  ctx.stroke();
  ctx.restore();

  // Subtle pulse on active stop during animation
  const pulse =
    config.animateArrow
      ? 1 + Math.sin(elapsedSec * 5) * 0.04
      : 1;

  drawConcentricStop(
    ctx,
    lineX,
    topY,
    config.activeStop === 'top',
    config.activeStop === 'top' ? pulse : 1
  );
  drawConcentricStop(
    ctx,
    lineX,
    midY,
    config.activeStop === 'middle',
    config.activeStop === 'middle' ? pulse : 1
  );
  drawConcentricStop(
    ctx,
    lineX,
    botY,
    config.activeStop === 'bottom',
    config.activeStop === 'bottom' ? pulse : 1
  );

  drawRotatedStationLabel(
    ctx,
    lineX,
    topY,
    config.topStation,
    config.activeStop === 'top'
  );
  drawRotatedStationLabel(
    ctx,
    lineX,
    midY,
    config.middleStation,
    config.activeStop === 'middle'
  );
  drawRotatedStationLabel(
    ctx,
    lineX,
    botY,
    config.bottomStation,
    config.activeStop === 'bottom'
  );

  // 5. Bottom Scrolling Navy Banner Text
  const tickerUpper = (config.bottomTickerText.trim() || 'METRO DE MADRID').toUpperCase();
  ctx.save();
  ctx.font = '800 44px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  const tickerWidth = ctx.measureText(tickerUpper).width;
  const totalTravel = width + tickerWidth + 60;

  let tickerX = 24;
  if (config.animateTicker) {
    const pxMoved = (elapsedSec * Math.max(40, config.tickerSpeedPxPerSec)) % totalTravel;
    tickerX = width - pxMoved;
  } else if (tickerWidth < width - 40) {
    tickerX = (width - tickerWidth) / 2;
  } else {
    // Show tail/end cleanly like the screenshot ("...O Y CERCANIAS RENFE")
    tickerX = width - tickerWidth - 20;
  }

  ctx.fillStyle = '#1B3A6B';
  ctx.fillText(tickerUpper, tickerX, 574);
  ctx.restore();

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

// Calidad de exportación: se dibuja al doble de resolución y con más bitrate
const EXPORT_MIN_HEIGHT = 1080; // y como mínimo Full HD de alto
const EXPORT_MIN_WIDTH = 2560; // mínimo ~2K de ancho (superior a HD)
const EXPORT_BITRATE = 24_000_000;

export async function exportMetroMadridToPngBlob(
  config: MetroMadridConfig,
  elapsedSec = 0
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawMetroMadridToCanvas(offscreen, config, elapsedSec, 1.5);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exportMetroMadridToMp4(options: {
  config: MetroMadridConfig;
  loops: number;
  fps?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops, fps = 30, onProgress } = options;
  const safeSpeed = Math.max(40, config.tickerSpeedPxPerSec || 120);
  const travelPx = getMadridTickerTotalTravel(config.bottomTickerText, 800);
  const singlePassSec = config.animateTicker
    ? travelPx / safeSpeed
    : 5;
  const totalDurationSec = Math.max(2, singlePassSec * Math.max(1, loops));
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  const exportConfig: MetroMadridConfig = {
    ...config,
    animateTicker: true,
    animateArrow: true,
  };
  const { logicalWidth, logicalHeight } = drawMetroMadridToCanvas(
    canvas,
    exportConfig,
    0,
    1
  );
  const exportScale = Math.min(6, Math.max(2, Math.ceil(EXPORT_MIN_WIDTH / logicalWidth), Math.ceil(EXPORT_MIN_HEIGHT / logicalHeight)));
  drawMetroMadridToCanvas(
    canvas,
    exportConfig,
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
          drawMetroMadridToCanvas(canvas, exportConfig, i / fps, exportScale);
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
      drawMetroMadridToCanvas(canvas, exportConfig, elapsedMs / 1000, exportScale);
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

interface MetroMadridCanvasProps {
  config: MetroMadridConfig;
  elapsedSec: number;
  withFrame?: boolean;
  className?: string;
}

export function MetroMadridCanvas({
  config,
  elapsedSec,
  withFrame = false,
  className = '',
}: MetroMadridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawMetroMadridToCanvas(canvas, config, elapsedSec, dpr);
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
            aria-label="Pantalla Metro de Madrid"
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
        aria-label="Pantalla Metro de Madrid"
      />
    </div>
  );
}
