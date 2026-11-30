import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';

export type RenfeSlideId = 'next-stop' | 'at-station' | 'speed' | 'custom';
export type RenfeScreenMode = RenfeSlideId | 'cycle';

export interface RenfeMdConfig {
  temperatureText: string;
  clockText: string;
  useLiveClock: boolean;
  serviceLabel: string;
  screenMode: RenfeScreenMode;
  cycleFirstScreen?: RenfeSlideId;
  cycleSecondScreen?: RenfeSlideId;
  cycleFirstDurationSec?: number;
  cycleSecondDurationSec?: number;
  headerLine1: string;
  headerLine2: string;
  stationName: string;
  speedKmh: number;
  customLine1: string;
  customLine2: string;
  destLabel1: string;
  destLabel2: string;
  destinationText: string;
  coachLabel1: string;
  coachLabel2: string;
  coachNumber: string;
  blinkClockColon: boolean;
  tickerText: string;
  animateTicker: boolean;
  tickerSpeedPxPerSec: number;
}

export const RENFE_PURPLE = '#7E0063';
export const RENFE_MAUVE = '#B3569E';
export const RENFE_ORANGE = '#E86F1F';
export const RENFE_GRAY = '#7C7F84';

export function getRenfeClockParts(config: RenfeMdConfig): {
  hh: string;
  mm: string;
  raw: string;
} {
  const source = config.useLiveClock
    ? (() => {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`;
      })()
    : config.clockText.trim() || '16:56';

  const match = source.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return { hh: '', mm: '', raw: source };
  return { hh: match[1], mm: match[2], raw: source };
}

function drawRenfeWordmark(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.fillStyle = RENFE_PURPLE;
  // Corporate Renfe lowercase italic wordmark style
  ctx.font = 'italic 800 44px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('renfe', x, y);
  ctx.restore();
}

function drawTopAccentFin(ctx: CanvasRenderingContext2D) {
  // Purple + orange curved swoop descending from top center-left edge
  ctx.save();
  ctx.fillStyle = RENFE_ORANGE;
  ctx.beginPath();
  ctx.moveTo(295, 0);
  ctx.lineTo(319, 0);
  ctx.quadraticCurveTo(296, 36, 282, 92);
  ctx.quadraticCurveTo(286, 40, 295, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = RENFE_PURPLE;
  ctx.beginPath();
  ctx.moveTo(289, 0);
  ctx.lineTo(304, 0);
  ctx.quadraticCurveTo(289, 36, 282, 92);
  ctx.quadraticCurveTo(281, 44, 289, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLeftTempClockBadge(
  ctx: CanvasRenderingContext2D,
  tempText: string,
  clockText: string
) {
  // Organic closed rounded Renfe purple pill with clean white margin on left
  ctx.save();
  ctx.fillStyle = RENFE_PURPLE;
  ctx.beginPath();
  ctx.moveTo(14, 208);
  ctx.bezierCurveTo(14, 172, 34, 158, 94, 158);
  ctx.bezierCurveTo(154, 158, 174, 174, 174, 210);
  ctx.bezierCurveTo(174, 246, 154, 260, 94, 260);
  ctx.bezierCurveTo(34, 260, 14, 244, 14, 208);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Temperature line
  const temp = tempText.trim() || '+21°C';
  ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(temp, 94, 191, 140);

  // Clock line
  ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(clockText, 94, 230, 140);
  ctx.restore();
}

function drawBottomLeftDestinationBanner(
  ctx: CanvasRenderingContext2D,
  label1: string,
  label2: string,
  destinationText: string
) {
  ctx.save();

  // Outer right lilac/mauve curved ribbon
  ctx.fillStyle = RENFE_MAUVE;
  ctx.beginPath();
  ctx.moveTo(280, 456);
  ctx.lineTo(324, 456);
  ctx.quadraticCurveTo(334, 528, 362, 600);
  ctx.lineTo(318, 600);
  ctx.quadraticCurveTo(298, 528, 280, 456);
  ctx.closePath();
  ctx.fill();

  // Top orange rounded accent strip above the purple block
  ctx.fillStyle = RENFE_ORANGE;
  ctx.beginPath();
  ctx.moveTo(16, 470);
  ctx.quadraticCurveTo(22, 448, 56, 448);
  ctx.lineTo(316, 448);
  ctx.lineTo(318, 464);
  ctx.lineTo(16, 470);
  ctx.closePath();
  ctx.fill();

  // Main deep purple destination card with curved right edge
  const buildPurpleCardPath = () => {
    ctx.beginPath();
    ctx.moveTo(0, 502);
    ctx.quadraticCurveTo(4, 458, 52, 458);
    ctx.lineTo(306, 458);
    ctx.quadraticCurveTo(316, 530, 340, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
  };

  ctx.fillStyle = RENFE_PURPLE;
  buildPurpleCardPath();
  ctx.fill();

  // Labels & destination text inside
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';

  const l1 = label1.trim();
  const l2 = label2.trim();

  ctx.textAlign = 'center';
  if (l1 && l2) {
    ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(l1, 158, 488, 265);
    ctx.fillText(l2, 158, 513, 265);
  } else if (l1 || l2) {
    ctx.font = '700 24px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(l1 || l2, 158, 500, 265);
  }

  const dest = (destinationText.trim() || 'R11 CERBÈRE').toUpperCase();
  let destFont = 34;
  ctx.font = `700 ${destFont}px "Plus Jakarta Sans", Arial, sans-serif`;
  const measured = ctx.measureText(dest).width;
  if (measured > 292) {
    destFont = Math.max(18, Math.floor((destFont * 292) / measured));
    ctx.font = `700 ${destFont}px "Plus Jakarta Sans", Arial, sans-serif`;
  }
  ctx.textAlign = 'center';
  ctx.fillText(dest, 158, 562);

  ctx.restore();
}

function drawFittedCenterText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  italic = false
) {
  let size = baseSize;
  const style = italic ? 'italic 700' : '700';
  ctx.font = `${style} ${size}px "Plus Jakarta Sans", Arial, sans-serif`;
  const w = ctx.measureText(text).width;
  if (w > maxWidth) {
    size = Math.max(24, Math.floor((size * maxWidth) / w));
    ctx.font = `${style} ${size}px "Plus Jakarta Sans", Arial, sans-serif`;
  }
  ctx.fillText(text, x, y);
}

export function getRenfeTickerTravelPx(text: string): number {
  const clean = text.trim();
  if (!clean) return 0;
  if (typeof document === 'undefined') return 800 + clean.length * 20;
  const probe = document.createElement('canvas');
  const ctx = probe.getContext('2d');
  if (!ctx) return 800 + clean.length * 20;
  ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
  return 800 + ctx.measureText(clean).width + 50;
}

export function getRenfeCycleDurationSec(config: RenfeMdConfig): number {
  const speed = Math.max(40, config.tickerSpeedPxPerSec || 120);
  const tickerSec =
    config.animateTicker && config.tickerText.trim()
      ? getRenfeTickerTravelPx(config.tickerText) / speed
      : 0;
  const d1 = Math.max(2, config.cycleFirstDurationSec ?? 6);
  const d2 = Math.max(2, config.cycleSecondDurationSec ?? 4);
  const baseSec = config.screenMode === 'cycle' ? d1 + d2 : 5;
  return Math.max(baseSec, tickerSec);
}

export function drawRenfeMdToCanvas(
  canvas: HTMLCanvasElement,
  config: RenfeMdConfig,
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

  // 1. Crisp white TFT LCD panel background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // 2. Top-left Renfe wordmark + Media Distancia subtitle + top swoop
  drawRenfeWordmark(ctx, 16, 90);

  const service = config.serviceLabel.trim() || 'Media Distancia';
  ctx.save();
  ctx.fillStyle = RENFE_GRAY;
  ctx.font = 'italic 500 32px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(service, 124, 134, 340);
  ctx.restore();

  drawTopAccentFin(ctx);

  // 3. Left temperature + clock purple badge
  const clockParts = getRenfeClockParts(config);
  const colonVisible = !config.blinkClockColon || Math.floor(elapsedSec * 2) % 2 === 0;
  const clockDisplay =
    clockParts.hh && clockParts.mm
      ? `${clockParts.hh}${colonVisible ? ':' : ' '}${clockParts.mm}`
      : clockParts.raw;
  drawLeftTempClockBadge(ctx, config.temperatureText, clockDisplay);

  // 4. Center-right Main Announcement Block
  let activeSlide: RenfeSlideId =
    config.screenMode === 'cycle' ? 'next-stop' : config.screenMode;
  let slideAlpha = 1;

  if (config.screenMode === 'cycle') {
    const firstSlide: RenfeSlideId = config.cycleFirstScreen ?? 'next-stop';
    const secondSlide: RenfeSlideId = config.cycleSecondScreen ?? 'speed';
    const d1 = Math.max(2, config.cycleFirstDurationSec ?? 6);
    const d2 = Math.max(2, config.cycleSecondDurationSec ?? 4);
    const cycleLen = d1 + d2;
    const t = elapsedSec % cycleLen;
    if (t < d1) {
      activeSlide = firstSlide;
      if (t > d1 - 0.3) slideAlpha = Math.max(0, (d1 - t) / 0.3);
      else if (t < 0.25) slideAlpha = Math.min(1, t / 0.25);
    } else {
      activeSlide = secondSlide;
      if (t > cycleLen - 0.3) slideAlpha = Math.max(0, (cycleLen - t) / 0.3);
      else if (t < d1 + 0.25) slideAlpha = Math.min(1, (t - d1) / 0.25);
    }
  }

  ctx.save();
  ctx.globalAlpha = slideAlpha;
  ctx.fillStyle = RENFE_PURPLE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const centerX = 478;
  const maxTextW = 540;

  if (activeSlide === 'speed') {
    ctx.font = '700 36px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Velocitat:', centerX, 174, maxTextW);
    ctx.fillText('Velocidad:', centerX, 224, maxTextW);
    drawFittedCenterText(
      ctx,
      `${Math.max(0, Math.round(config.speedKmh))} km/h`,
      centerX,
      308,
      maxTextW,
      64,
      true
    );
  } else if (activeSlide === 'at-station') {
    ctx.font = '700 36px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Estació:', centerX, 174, maxTextW);
    ctx.fillText('Estación:', centerX, 224, maxTextW);
    drawFittedCenterText(
      ctx,
      (config.stationName.trim() || 'CELRÀ').toUpperCase(),
      centerX,
      308,
      maxTextW,
      64,
      true
    );
  } else if (activeSlide === 'custom') {
    const c1 = config.customLine1.trim();
    const c2 = config.customLine2.trim();
    if (c1) {
      drawFittedCenterText(ctx, c1, centerX, c2 ? 206 : 258, maxTextW, 42, false);
    }
    if (c2) {
      drawFittedCenterText(ctx, c2, centerX, 298, maxTextW, 56, true);
    }
  } else {
    // 'next-stop' — matches the attached photos
    const h1 = config.headerLine1.trim();
    const h2 = config.headerLine2.trim();
    if (h1 && h2) {
      ctx.font = '700 36px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(h1, centerX, 174, maxTextW);
      ctx.fillText(h2, centerX, 224, maxTextW);
    } else if (h1 || h2) {
      ctx.font = '700 38px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(h1 || h2, centerX, 200, maxTextW);
    }

    drawFittedCenterText(
      ctx,
      (config.stationName.trim() || 'CELRÀ').toUpperCase(),
      centerX,
      308,
      maxTextW,
      64,
      true
    );
  }
  ctx.restore();

  // 4b. Scrolling Notice Line right below the station name (e.g. "Final de trajecte  Final de trayecto")
  const ticker = config.tickerText.trim();
  if (ticker) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 362, width, 64);
    ctx.clip();

    ctx.fillStyle = RENFE_PURPLE;
    ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textBaseline = 'middle';
    const tickerWidth = ctx.measureText(ticker).width;
    const totalTravel = width + tickerWidth + 50;
    const speed = Math.max(40, config.tickerSpeedPxPerSec || 120);

    if (config.animateTicker) {
      const pxMoved = (elapsedSec * speed) % totalTravel;
      ctx.textAlign = 'left';
      ctx.fillText(ticker, width - pxMoved, 396);
    } else if (tickerWidth <= width - 48) {
      ctx.textAlign = 'center';
      ctx.fillText(ticker, width / 2, 396);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(ticker, width - tickerWidth - 24, 396);
    }
    ctx.restore();
  }

  // 5. Bottom-left Destinació / Destino banner
  drawBottomLeftDestinationBanner(
    ctx,
    config.destLabel1,
    config.destLabel2,
    config.destinationText
  );

  // 6. Bottom-right Cotxe / Coche + giant car number
  ctx.save();
  ctx.fillStyle = RENFE_PURPLE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cl1 = config.coachLabel1.trim();
  const cl2 = config.coachLabel2.trim();
  if (cl1 && cl2) {
    ctx.font = '700 38px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(cl1, 486, 502, 220);
    ctx.fillText(cl2, 486, 548, 220);
  } else if (cl1 || cl2) {
    ctx.font = '700 42px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(cl1 || cl2, 486, 526, 220);
  }

  const coachNum = config.coachNumber.trim() || '1';
  let numSize = 110;
  ctx.font = `700 ${numSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  const measuredNum = ctx.measureText(coachNum).width;
  if (measuredNum > 130) {
    numSize = Math.max(44, Math.floor((numSize * 130) / measuredNum));
    ctx.font = `700 ${numSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  }
  ctx.fillText(coachNum, 725, 526);
  ctx.restore();

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

// Calidad de exportación: se dibuja al doble de resolución y con más bitrate
const EXPORT_MIN_HEIGHT = 1080; // y como mínimo Full HD de alto
const EXPORT_MIN_WIDTH = 2560; // mínimo ~2K de ancho (superior a HD)
const EXPORT_BITRATE = 24_000_000;

export async function exportRenfeMdToPngBlob(
  config: RenfeMdConfig,
  elapsedSec = 0
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawRenfeMdToCanvas(offscreen, config, elapsedSec, 1.5);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exportRenfeMdToMp4(options: {
  config: RenfeMdConfig;
  loops: number;
  fps?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops, fps = 30, onProgress } = options;
  const singlePassSec = getRenfeCycleDurationSec(config);
  const totalDurationSec = Math.max(2, singlePassSec * Math.max(1, loops));
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  const { logicalWidth, logicalHeight } = drawRenfeMdToCanvas(canvas, config, 0, 1);
  const exportScale = Math.min(6, Math.max(2, Math.ceil(EXPORT_MIN_WIDTH / logicalWidth), Math.ceil(EXPORT_MIN_HEIGHT / logicalHeight)));
  drawRenfeMdToCanvas(canvas, config, 0, exportScale);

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
          drawRenfeMdToCanvas(canvas, config, i / fps, exportScale);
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
      drawRenfeMdToCanvas(canvas, config, elapsedMs / 1000, exportScale);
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

interface RenfeMediaDistanciaCanvasProps {
  config: RenfeMdConfig;
  elapsedSec: number;
  withFrame?: boolean;
  className?: string;
}

export function RenfeMediaDistanciaCanvas({
  config,
  elapsedSec,
  withFrame = false,
  className = '',
}: RenfeMediaDistanciaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawRenfeMdToCanvas(canvas, config, elapsedSec, dpr);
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
            aria-label="Pantalla Renfe Media Distancia"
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
        aria-label="Pantalla Renfe Media Distancia"
      />
    </div>
  );
}
