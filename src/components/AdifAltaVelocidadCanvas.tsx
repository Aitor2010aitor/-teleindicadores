import { useEffect, useRef } from 'react';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';

export type TrainOperator =
  | 'ave'
  | 'avant'
  | 'euromed'
  | 'alvia'
  | 'avlo'
  | 'iryo'
  | 'ouigo'
  | 'renfe';

export type AdifBoardMode = 'departures' | 'arrivals';

export interface AdifTrainRow {
  id: string;
  time: string;
  destination: string;
  operator: TrainOperator;
  trainNumber: string;
  platform: string;
  observation: string;
  blinkObservation?: boolean;
}

export interface AdifBoardConfig {
  clockText: string;
  useLiveClock: boolean;
  boardMode: AdifBoardMode;
  bilingualCatalan: boolean;
  blinkClockColon: boolean;
  rows: AdifTrainRow[];
}

export const OPERATOR_LABELS: Record<TrainOperator, string> = {
  ave: 'Renfe AVE',
  avant: 'Renfe Avant',
  euromed: 'Renfe Euromed',
  alvia: 'Renfe Alvia',
  avlo: 'Renfe Avlo',
  iryo: 'iryo',
  ouigo: 'OUIGO',
  renfe: 'Renfe',
};

const NAVY = '#182B47';
const ADIF_GREEN = '#1D5C34';
const ROW_GREEN_A = '#0B6D32';
const ROW_GREEN_B = '#117939';
const OBS_RED = '#A8121B';

function getClockDisplay(config: AdifBoardConfig, elapsedSec: number): string {
  const raw = config.useLiveClock
    ? (() => {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`;
      })()
    : config.clockText.trim() || '08:05';

  if (!config.blinkClockColon) return raw;
  const match = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return raw;
  const colonVisible = Math.floor(elapsedSec * 2) % 2 === 0;
  return `${match[1]}${colonVisible ? ':' : ' '}${match[2]}`;
}

function drawAdifLogo(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  const s = 0.5; // 100x100 normalized Adif icon -> ~38px visual height
  const ix = x - 6;
  const iy = y - 6;

  ctx.save();
  ctx.translate(ix, iy);
  ctx.scale(s, s);

  ctx.fillStyle = '#006B35';
  ctx.beginPath();

  // Top rounded vertex (~41.8, 16.0)
  ctx.moveTo(35.8, 19.5);
  ctx.quadraticCurveTo(41.8, 12.2, 48.5, 19.2);

  // Top-right edge to right rounded vertex (~85.2, 62.5)
  ctx.lineTo(82.4, 55.8);
  ctx.quadraticCurveTo(88.2, 62.4, 80.5, 68.8);

  // Bottom-right edge to sharp bottom-left tip of right wing (38.3, 86.0)
  ctx.lineTo(38.3, 86.0);

  // Right edge of right track curving up to vanishing tip (57.8, 30.5)
  ctx.bezierCurveTo(50.0, 68.0, 63.5, 44.0, 57.8, 30.5);

  // Left edge of right track curving back down to center-track right corner (26.5, 86.8)
  ctx.bezierCurveTo(61.8, 43.0, 47.0, 65.0, 26.5, 86.8);

  // Center-track rounded bottom-left heel
  ctx.bezierCurveTo(22.5, 91.2, 13.0, 91.5, 11.2, 85.2);
  ctx.bezierCurveTo(9.8, 79.0, 12.5, 69.8, 18.6, 65.5);

  // Right edge of left track curving up to vanishing tip (54.5, 35.2)
  ctx.bezierCurveTo(32.5, 55.0, 47.5, 42.5, 54.5, 35.2);

  // Left edge of left track curving back down to upper-left wing tip (17.5, 60.8)
  ctx.bezierCurveTo(46.0, 42.0, 31.0, 52.5, 17.5, 60.8);

  // Left outer edge back up to top vertex
  ctx.lineTo(35.8, 19.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // "adif" wordmark
  ctx.fillStyle = NAVY;
  ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('adif', x + 41, y + 32);
  ctx.restore();
}

function drawOperatorBadge(
  ctx: CanvasRenderingContext2D,
  operator: TrainOperator,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();

  if (operator === 'iryo') {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#BC1118');
    grad.addColorStop(1, '#D61820');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('iryo', x + w / 2, y + h / 2 + 1);
    ctx.restore();
    return;
  }

  if (operator === 'ouigo') {
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#00A3E0');
    grad.addColorStop(1, '#E6007E');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 26px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OUIGO', x + w / 2, y + h / 2 + 1);
    ctx.restore();
    return;
  }

  // Renfe family purple/magenta badge
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#7F086A');
  grad.addColorStop(1, '#A80E8E');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  if (operator === 'renfe') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 800 28px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('renfe', x + w / 2, y + h / 2);
    ctx.restore();
    return;
  }

  // Top-left small "renfe"
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 700 16px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('renfe', x + 9, y + 6);

  // Bottom-right product name
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  if (operator === 'ave') {
    ctx.font = 'italic 800 25px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('AVE', x + w - 12, y + h - 7);
  } else if (operator === 'avant') {
    ctx.font = 'italic 600 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Avant', x + w - 12, y + h - 8);
  } else if (operator === 'euromed') {
    ctx.font = 'italic 600 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Euromed', x + w - 10, y + h - 8);
  } else if (operator === 'alvia') {
    ctx.font = 'italic 600 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Alvia', x + w - 12, y + h - 8);
  } else if (operator === 'avlo') {
    ctx.font = 'italic 800 23px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('avlo', x + w - 12, y + h - 8);
  }

  ctx.restore();
}

export function getAdifCycleDurationSec(config: AdifBoardConfig): number {
  const hasBlinkingObs = config.rows.some(
    (r) => r.blinkObservation && r.observation.trim().length > 0
  );
  return hasBlinkingObs || config.blinkClockColon ? 4 : 5;
}

export function drawAdifBoardToCanvas(
  canvas: HTMLCanvasElement,
  config: AdifBoardConfig,
  elapsedSec = 0,
  dpr = 1
) {
  const width = 1280;
  const height = 720;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Header background
  const headerH = 144;
  const headerGrad = ctx.createLinearGradient(0, 0, width, headerH);
  headerGrad.addColorStop(0, '#EAEDF0');
  headerGrad.addColorStop(1, '#DFE3E7');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, width, headerH);

  // 2. Top-left dark navy clock box
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, 128, 56);

  ctx.fillStyle = '#F2F4F7';
  ctx.font = '700 36px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(getClockDisplay(config, elapsedSec), 64, 29, 114);

  // 3. Top title ("Sortides | Salidas | DEPARTURES")
  ctx.save();
  ctx.fillStyle = NAVY;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  const catWord = config.boardMode === 'arrivals' ? 'Arribades' : 'Sortides';
  const esWord = config.boardMode === 'arrivals' ? 'Llegadas' : 'Salidas';
  const enWord = config.boardMode === 'arrivals' ? 'ARRIVALS' : 'DEPARTURES';

  let titleX = 144;
  ctx.font = '700 37px "Plus Jakarta Sans", Arial, sans-serif';
  if (config.bilingualCatalan) {
    const prefix = `${catWord} | ${esWord} | `;
    ctx.fillText(prefix, titleX, 42);
    titleX += ctx.measureText(prefix).width;
  } else {
    const prefix = `${esWord} | `;
    ctx.fillText(prefix, titleX, 42);
    titleX += ctx.measureText(prefix).width;
  }
  ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(enWord, titleX, 42);
  ctx.restore();

  // 4. Top-right Adif logo
  drawAdifLogo(ctx, 1154, 12);

  // 5. Column Headers
  const isArrivals = config.boardMode === 'arrivals';
  const columns = config.bilingualCatalan
    ? [
        { x: 12, l1: 'Hora', l2: 'Hora', l3: 'TIME' },
        {
          x: 142,
          l1: isArrivals ? 'Procedència' : 'Destinació',
          l2: isArrivals ? 'Procedencia' : 'Destino',
          l3: isArrivals ? 'ORIGIN' : 'DESTINATION',
        },
        { x: 664, l1: 'Tren', l2: 'Tren', l3: 'TRAIN' },
        { x: 822, l1: 'Número', l2: 'Número', l3: 'NUMBER' },
        { x: 948, l1: 'Via', l2: 'Vía', l3: 'PLATFORM' },
        { x: 1050, l1: 'Observacions', l2: 'Observaciones', l3: 'OBSERVATIONS' },
      ]
    : [
        { x: 12, l1: '', l2: 'Hora', l3: 'TIME' },
        {
          x: 142,
          l1: '',
          l2: isArrivals ? 'Procedencia' : 'Destino',
          l3: isArrivals ? 'ORIGIN' : 'DESTINATION',
        },
        { x: 664, l1: '', l2: 'Tren', l3: 'TRAIN' },
        { x: 822, l1: '', l2: 'Número', l3: 'NUMBER' },
        { x: 948, l1: '', l2: 'Vía', l3: 'PLATFORM' },
        { x: 1050, l1: '', l2: 'Observaciones', l3: 'OBSERVATIONS' },
      ];

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (const col of columns) {
    if (col.l1) {
      ctx.fillStyle = NAVY;
      ctx.font = '500 18px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(col.l1, col.x, 86);

      ctx.fillStyle = ADIF_GREEN;
      ctx.font = '700 19px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(col.l2, col.x, 110);

      ctx.fillStyle = NAVY;
      ctx.font = '600 12px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(col.l3, col.x, 130);
    } else {
      ctx.fillStyle = ADIF_GREEN;
      ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(col.l2, col.x, 102);

      ctx.fillStyle = NAVY;
      ctx.font = '600 13px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(col.l3, col.x, 126);
    }
  }
  ctx.restore();

  // 6. Table Rows (always 8 visual rows filling remaining height cleanly)
  const visibleRowCount = Math.max(8, config.rows.length);
  const rowH = (height - headerH) / Math.min(8, visibleRowCount);

  for (let i = 0; i < Math.min(8, visibleRowCount); i++) {
    const rowY = headerH + i * rowH;
    const isEven = i % 2 === 0;
    const row = config.rows[i];

    // Main row background
    ctx.fillStyle = isEven ? '#EAEDF0' : '#DFE3E7';
    ctx.fillRect(124, rowY, width - 124, rowH);

    // Green left time column
    ctx.fillStyle = isEven ? ROW_GREEN_A : ROW_GREEN_B;
    ctx.fillRect(0, rowY, 124, rowH);

    // Subtle row separator
    ctx.fillStyle = '#CFD4DA';
    ctx.fillRect(0, rowY, width, 1);

    if (!row) continue;

    const midY = rowY + rowH / 2 + 1;

    // Departure/arrival time
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.time.trim(), 62, midY, 108);

    // Destination
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'left';
    const destText = row.destination.trim().toUpperCase();
    let destSize = 31;
    ctx.font = `700 ${destSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    const measuredDest = ctx.measureText(destText).width;
    const maxDestW = 504;
    if (measuredDest > maxDestW) {
      destSize = Math.max(19, Math.floor((destSize * maxDestW) / measuredDest));
      ctx.font = `700 ${destSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    }
    ctx.fillText(destText, 142, midY);

    // Operator Badge
    drawOperatorBadge(ctx, row.operator, 662, rowY + (rowH - 48) / 2, 145, 48);

    // Train Number (supports 1 or 2 stacked numbers like "03940 / 03990")
    const numParts = row.trainNumber
      .split(/[/,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'left';
    if (numParts.length >= 2) {
      ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(numParts[0], 822, midY - 13, 112);
      ctx.fillText(numParts[1], 822, midY + 13, 112);
    } else if (numParts.length === 1) {
      ctx.font = '700 27px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(numParts[0], 822, midY, 112);
    }

    // Platform / Vía
    ctx.fillStyle = NAVY;
    ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(row.platform.trim() || '-', 948, midY, 84);

    // Observation (e.g., "- SALIDA INMEDIATA", "SUPRIMIT")
    const obs = row.observation.trim().toUpperCase();
    if (obs) {
      const blinkHidden = row.blinkObservation && Math.floor(elapsedSec * 2) % 2 === 1;
      if (!blinkHidden) {
        ctx.fillStyle = OBS_RED;
        let obsSize = 23;
        ctx.font = `700 ${obsSize}px "Plus Jakarta Sans", Arial, sans-serif`;
        const obsW = ctx.measureText(obs).width;
        if (obsW > 218) {
          obsSize = Math.max(14, Math.floor((obsSize * 218) / obsW));
          ctx.font = `700 ${obsSize}px "Plus Jakarta Sans", Arial, sans-serif`;
        }
        ctx.textAlign = 'left';
        ctx.fillText(obs, 1050, midY);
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

export async function exportAdifBoardToPngBlob(
  config: AdifBoardConfig,
  elapsedSec = 0
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawAdifBoardToCanvas(offscreen, config, elapsedSec, 1.5);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exportAdifBoardToMp4(options: {
  config: AdifBoardConfig;
  loops: number;
  fps?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; durationSec: number }> {
  const { config, loops, fps = 30, onProgress } = options;
  const singlePassSec = getAdifCycleDurationSec(config);
  const totalDurationSec = Math.max(2, singlePassSec * Math.max(1, loops));
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  const { logicalWidth, logicalHeight } = drawAdifBoardToCanvas(canvas, config, 0, 1);
  const exportScale = Math.min(6, Math.max(2, Math.ceil(EXPORT_MIN_WIDTH / logicalWidth), Math.ceil(EXPORT_MIN_HEIGHT / logicalHeight)));
  drawAdifBoardToCanvas(canvas, config, 0, exportScale);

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
          drawAdifBoardToCanvas(canvas, config, i / fps, exportScale);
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
      drawAdifBoardToCanvas(canvas, config, elapsedMs / 1000, exportScale);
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

interface AdifAltaVelocidadCanvasProps {
  config: AdifBoardConfig;
  elapsedSec: number;
  withFrame?: boolean;
  className?: string;
}

export function AdifAltaVelocidadCanvas({
  config,
  elapsedSec,
  withFrame = false,
  className = '',
}: AdifAltaVelocidadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawAdifBoardToCanvas(canvas, config, elapsedSec, dpr);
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
            aria-label="Pantalla de salidas Alta Velocidad Adif / Renfe"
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
        aria-label="Pantalla de salidas Alta Velocidad Adif / Renfe"
      />
    </div>
  );
}
