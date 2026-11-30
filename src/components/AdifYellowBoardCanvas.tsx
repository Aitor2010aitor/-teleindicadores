import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';

export type ClassicTrainOperator =
  | 'euromed'
  | 'media-distancia'
  | 'intercity'
  | 'altaria'
  | 'talgo'
  | 'regional'
  | 'regional-expres'
  | 'cercanias'
  | 'alvia'
  | 'avant'
  | 'ave'
  | 'rodalies';

export const CLASSIC_OPERATOR_LABELS: Record<ClassicTrainOperator, string> = {
  euromed: 'Renfe Euromed',
  'media-distancia': 'Renfe Media distancia',
  intercity: 'Renfe Intercity',
  altaria: 'Renfe Altaria',
  talgo: 'Renfe Talgo',
  regional: 'Renfe Regional',
  'regional-expres': 'Renfe Regional Exprés',
  cercanias: 'Renfe Cercanías',
  alvia: 'Renfe Alvia',
  avant: 'Renfe Avant',
  ave: 'Renfe AVE',
  rodalies: 'Rodalies',
};

const CLASSIC_OPERATOR_SUBLABELS: Record<ClassicTrainOperator, string> = {
  euromed: 'Euromed',
  'media-distancia': 'Media distancia',
  intercity: 'Intercity',
  altaria: 'Altaria',
  talgo: 'Talgo',
  regional: 'Regional',
  'regional-expres': 'Regional Exprés',
  cercanias: 'Cercanías',
  alvia: 'Alvia',
  avant: 'Avant',
  ave: 'AVE',
  rodalies: 'Rodalies',
};

export interface AdifYellowTrainRow {
  id: string;
  time: string;
  destination: string;
  operator: ClassicTrainOperator;
  platform: string;
  observation: string;
  blinkObservation?: boolean;
}

export interface AdifYellowBoardConfig {
  clockText: string;
  useLiveClock: boolean;
  blinkClockDot: boolean;
  boardMode: 'departures' | 'arrivals';
  rows: AdifYellowTrainRow[];
}

const DARK_TEXT = '#1D1F22';
const MUTED_HEADER = '#4A4E54';
const RENFE_PURPLE = '#7E0063';
const ROW_YELLOW = '#F7EB6F';
const ROW_DARK_GREEN = '#002F04';
const OBS_RED = '#DF1B12';

function getClockDisplay(config: AdifYellowBoardConfig, elapsedSec: number): string {
  const raw = config.useLiveClock
    ? (() => {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}.${String(
          now.getMinutes()
        ).padStart(2, '0')}`;
      })()
    : config.clockText.trim() || '09.00';

  if (!config.blinkClockDot) return raw;
  const match = raw.match(/^(\d{1,2})([.:])(\d{2})$/);
  if (!match) return raw;
  const visible = Math.floor(elapsedSec * 2) % 2 === 0;
  return `${match[1]}${visible ? match[2] : ' '}${match[3]}`;
}

function drawAdifLogo(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  const s = 0.56;
  const ix = x - 6;
  const iy = y - 6;

  ctx.save();
  ctx.translate(ix, iy);
  ctx.scale(s, s);

  ctx.fillStyle = '#005F2F';
  ctx.beginPath();
  ctx.moveTo(35.8, 19.5);
  ctx.quadraticCurveTo(41.8, 12.2, 48.5, 19.2);
  ctx.lineTo(82.4, 55.8);
  ctx.quadraticCurveTo(88.2, 62.4, 80.5, 68.8);
  ctx.lineTo(38.3, 86.0);
  ctx.bezierCurveTo(50.0, 68.0, 63.5, 44.0, 57.8, 30.5);
  ctx.bezierCurveTo(61.8, 43.0, 47.0, 65.0, 26.5, 86.8);
  ctx.bezierCurveTo(22.5, 91.2, 13.0, 91.5, 11.2, 85.2);
  ctx.bezierCurveTo(9.8, 79.0, 12.5, 69.8, 18.6, 65.5);
  ctx.bezierCurveTo(32.5, 55.0, 47.5, 42.5, 54.5, 35.2);
  ctx.bezierCurveTo(46.0, 42.0, 31.0, 52.5, 17.5, 60.8);
  ctx.lineTo(35.8, 19.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#182B47';
  ctx.font = '700 36px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('adif', x + 48, y + 36);
  ctx.restore();
}

function drawTinyCercaniasBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  ctx.save();
  ctx.fillStyle = '#E21A22';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = r * 0.38;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.5, (-85 * Math.PI) / 180, (175 * Math.PI) / 180, false);
  ctx.stroke();
  ctx.restore();
}

function drawClassicRenfeOperator(
  ctx: CanvasRenderingContext2D,
  operator: ClassicTrainOperator,
  x: number,
  midY: number
) {
  ctx.save();
  ctx.fillStyle = RENFE_PURPLE;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  if (operator === 'rodalies') {
    ctx.fillStyle = '#E24A1B';
    ctx.font = 'italic 800 24px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Rodalies', x, midY + 7);
    ctx.restore();
    return;
  }

  // "renfe" main script-style italic wordmark
  ctx.font = 'italic 800 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('renfe', x, midY + 1);

  // Sub-product label below and shifted right
  const subLabel = CLASSIC_OPERATOR_SUBLABELS[operator];
  ctx.font = 'italic 500 14.5px "Plus Jakarta Sans", Arial, sans-serif';
  const subX = x + 28;
  const subY = midY + 19;
  ctx.fillText(subLabel, subX, subY);

  if (operator === 'cercanias') {
    const w = ctx.measureText(subLabel).width;
    drawTinyCercaniasBadge(ctx, subX + w + 10, subY - 5, 6);
  }
  ctx.restore();
}

export function getAdifYellowCycleDurationSec(
  config: AdifYellowBoardConfig
): number {
  const hasBlinking = config.rows.some(
    (r) => r.blinkObservation && r.observation.trim().length > 0
  );
  return hasBlinking || config.blinkClockDot ? 4 : 5;
}

export function drawAdifYellowBoardToCanvas(
  canvas: HTMLCanvasElement,
  config: AdifYellowBoardConfig,
  elapsedSec = 0,
  dpr = 1
) {
  const width = 960;
  const height = 676;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. White header area
  const headerH = 144;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, headerH);

  // 2. Top-left gray clock box
  const leftColW = 172;
  ctx.fillStyle = '#B8BABD';
  ctx.fillRect(0, 0, leftColW, 74);

  ctx.fillStyle = '#F5F6F7';
  ctx.font = '600 48px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(getClockDisplay(config, elapsedSec), leftColW / 2, 38, leftColW - 18);

  // 3. Top Header Title: "Salidas | NEXT DEPARTURES"
  const isArrivals = config.boardMode === 'arrivals';
  const esTitle = isArrivals ? 'Llegadas' : 'Salidas';
  const enTitle = isArrivals ? 'NEXT ARRIVALS' : 'NEXT DEPARTURES';

  ctx.save();
  ctx.fillStyle = DARK_TEXT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '800 44px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(esTitle, 188, 52);
  const esW = ctx.measureText(esTitle).width;

  const divX = 188 + esW + 16;
  ctx.fillStyle = '#8F9398';
  ctx.fillRect(divX, 14, 2, 48);

  ctx.fillStyle = DARK_TEXT;
  ctx.font = '700 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(enTitle, divX + 16, 49);
  ctx.restore();

  // 4. Top-right Adif Logo
  drawAdifLogo(ctx, 782, 16);

  // 5. Column Headers ("HORA / Time", "DESTINO / Destination", "TREN / Train", "VIA / Platform", "OBSERVACIONES / Observations")
  const cols = [
    { x: 14, l1: 'HORA', l2: 'Time' },
    {
      x: 186,
      l1: isArrivals ? 'ORIGEN' : 'DESTINO',
      l2: isArrivals ? 'Origin' : 'Destination',
    },
    { x: 584, l1: 'TREN', l2: 'Train' },
    { x: 734, l1: 'VIA', l2: 'Platform' },
    { x: 802, l1: 'OBSERVACIONES', l2: 'Observations' },
  ];

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (const col of cols) {
    ctx.fillStyle = DARK_TEXT;
    ctx.font = '700 15px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(col.l1, col.x, 114);

    ctx.fillStyle = MUTED_HEADER;
    ctx.font = 'italic 500 14.5px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(col.l2, col.x, 134);
  }
  ctx.restore();

  // 6. 8 Rows (Dark green left time cell + yellow main row)
  const visibleRows = 8;
  const rowH = (height - headerH) / visibleRows;

  for (let i = 0; i < visibleRows; i++) {
    const rowY = headerH + i * rowH;
    const row = config.rows[i];

    // Dark green time background
    ctx.fillStyle = ROW_DARK_GREEN;
    ctx.fillRect(0, rowY, leftColW, rowH);

    // Classic yellow row background
    ctx.fillStyle = ROW_YELLOW;
    ctx.fillRect(leftColW, rowY, width - leftColW, rowH);

    // Subtle row dividers
    if (i > 0) {
      ctx.fillStyle = '#0B4610';
      ctx.fillRect(0, rowY, leftColW, 1);
      ctx.fillStyle = '#CFC14F';
      ctx.fillRect(leftColW, rowY, width - leftColW, 1);
    }

    if (!row) continue;

    const midY = rowY + rowH / 2 + 1;

    // Time
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 44px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.time.trim(), leftColW / 2, midY, leftColW - 18);

    // Destination
    ctx.fillStyle = DARK_TEXT;
    ctx.textAlign = 'left';
    const destText = row.destination.trim().toUpperCase();
    let destSize = 34;
    ctx.font = `700 ${destSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    const maxDestW = 384;
    const measured = ctx.measureText(destText).width;
    if (measured > maxDestW) {
      destSize = Math.max(20, Math.floor((destSize * maxDestW) / measured));
      ctx.font = `700 ${destSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    }
    ctx.fillText(destText, 186, midY);

    // Train Operator
    drawClassicRenfeOperator(ctx, row.operator, 584, midY);

    // Platform
    ctx.fillStyle = DARK_TEXT;
    ctx.font = '700 31px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.platform.trim() || '-', 754, midY, 54);

    // Observations (red)
    const obs = row.observation.trim().toUpperCase();
    if (obs) {
      const hideBlink =
        row.blinkObservation && Math.floor(elapsedSec * 2) % 2 === 1;
      if (!hideBlink) {
        ctx.fillStyle = OBS_RED;
        let obsSize = 23;
        ctx.font = `700 ${obsSize}px "Plus Jakarta Sans", Arial, sans-serif`;
        const maxObsW = 148;
        const obsW = ctx.measureText(obs).width;
        if (obsW > maxObsW) {
          obsSize = Math.max(14, Math.floor((obsSize * maxObsW) / obsW));
          ctx.font = `700 ${obsSize}px "Plus Jakarta Sans", Arial, sans-serif`;
        }
        ctx.textAlign = 'left';
        ctx.fillText(obs, 802, midY);
      }
    }
  }

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

// Calidad de exportación: se dibuja al doble de resolución y con más bitrate
const EXPORT_MIN_HEIGHT = 1080; // y como mínimo Full HD de alto
const EXPORT_MIN_WIDTH = 2560; // mínimo ~2K de ancho (superior a HD)
const EXPORT_BITRATE = 24_000_000;

export async function exportAdifYellowBoardToPngBlob(
  config: AdifYellowBoardConfig,
  elapsedSec = 0
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawAdifYellowBoardToCanvas(offscreen, config, elapsedSec, 1.5);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exportAdifYellowBoardToMp4(options: {
  config: AdifYellowBoardConfig;
  loops: number;
  fps?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops, fps = 30, onProgress } = options;
  const singlePassSec = getAdifYellowCycleDurationSec(config);
  const totalDurationSec = Math.max(2, singlePassSec * Math.max(1, loops));
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  const { logicalWidth, logicalHeight } = drawAdifYellowBoardToCanvas(
    canvas,
    config,
    0,
    1
  );
  const exportScale = Math.min(6, Math.max(2, Math.ceil(EXPORT_MIN_WIDTH / logicalWidth), Math.ceil(EXPORT_MIN_HEIGHT / logicalHeight)));
  drawAdifYellowBoardToCanvas(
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
          drawAdifYellowBoardToCanvas(canvas, config, i / fps, exportScale);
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
      drawAdifYellowBoardToCanvas(canvas, config, elapsedMs / 1000, exportScale);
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

interface AdifYellowBoardCanvasProps {
  config: AdifYellowBoardConfig;
  elapsedSec: number;
  withFrame?: boolean;
  className?: string;
}

export function AdifYellowBoardCanvas({
  config,
  elapsedSec,
  withFrame = true,
  className = '',
}: AdifYellowBoardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawAdifYellowBoardToCanvas(canvas, config, elapsedSec, dpr);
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
            aria-label="Pantalla clásica amarilla de salidas Adif / Renfe"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-lg border border-neutral-300 ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Pantalla clásica amarilla de salidas Adif / Renfe"
      />
    </div>
  );
}
