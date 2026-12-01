import JSZip from 'jszip';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import {
  drawMatrixToCanvas,
  exportMatrixToPngBlob,
  LedColorTheme,
} from '../components/LedBoardCanvas';
import {
  ArrowDirection,
  ArrowPlacement,
  buildLedMatrix,
  composeLedLayersMatrix,
  getLayersScrollDurationSec,
  getMatrixDimensions,
  LayerAlign,
  LayerMotion,
  LedLayerRenderInput,
} from './ledFont';

export interface BatchItemInput {
  id: string;
  text: string;
  arrowPlacement: ArrowPlacement;
}

export interface BatchZipOptions {
  items: BatchItemInput[];
  uppercase: boolean;
  arrowDirection: ArrowDirection;
  minColumns: number;
  autoExpand: boolean;
  theme: LedColorTheme;
  withBottomLip?: boolean;
  onProgress?: (completed: number, total: number) => void;
}

export type SceneItemKind = 'text' | 'clock' | 'countdown';

export interface SceneItem {
  id: string;
  kind: SceneItemKind;
  text: string;
  useLiveClock?: boolean;
  countdownSeconds?: number;
  align: LayerAlign;
  offsetCols: number;
  motion: LayerMotion;
  speedColsPerSec: number;
  animateToPos?: boolean;
  animFrom?: 'origin' | 'left' | 'right';
}

export interface SequenceScene {
  id: string;
  items: SceneItem[];
  durationSec: number;
  arrowPlacement: ArrowPlacement;
  blinkArrows: boolean;
  isPause?: boolean;
}

export interface SequenceSegment {
  scene: SequenceScene;
  summaryText: string;
  startSec: number;
  endSec: number;
  durationSec: number;
}

export function formatCurrentClock(showSeconds = false): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  if (!showSeconds) return `${hh}:${mm}`;
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function formatCountdownMMSS(remainingSec: number): string {
  const clamped = Math.max(0, Math.ceil(remainingSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function resolveSceneItemText(item: SceneItem, localElapsedSec = 0): string {
  if (item.kind === 'clock') {
    const base = item.useLiveClock
      ? formatCurrentClock(false)
      : item.text.trim() || '14:32';
    if (Math.floor(localElapsedSec / 0.5) % 2 === 1) {
      return base.replace(/:/g, ' ');
    }
    return base;
  }
  if (item.kind === 'countdown') {
    const startVal = Math.max(1, item.countdownSeconds ?? 5);
    const remaining = Math.max(0, startVal - Math.floor(localElapsedSec));
    const timeStr = formatCountdownMMSS(remaining);
    const prefix = item.text.trim();
    return prefix ? `${prefix} ${timeStr}` : timeStr;
  }
  return item.text;
}

export function sceneToRenderLayers(
  scene: SequenceScene,
  localElapsedSec = 0
): LedLayerRenderInput[] {
  if (scene.isPause) return [];
  return scene.items.map((item) => ({
    text: resolveSceneItemText(item, localElapsedSec),
    align: item.align,
    offsetCols: item.offsetCols,
    motion: item.motion,
    speedColsPerSec: item.speedColsPerSec,
    animateToPos: item.animateToPos,
    animFrom: item.animFrom,
  }));
}

export function buildSequenceTimeline(options: {
  scenes: SequenceScene[];
  uppercase: boolean;
  totalCols: number;
}): { segments: SequenceSegment[]; totalDurationSec: number } {
  const { scenes, uppercase, totalCols } = options;
  const segments: SequenceSegment[] = [];
  let cursorSec = 0;

  for (const scene of scenes) {
    let durationSec = Math.max(0.3, scene.durationSec);
    if (!scene.isPause) {
      const layers = sceneToRenderLayers(scene, 0);
      const scrollDur = getLayersScrollDurationSec({
        layers,
        uppercase,
        arrowPlacement: scene.arrowPlacement,
        totalCols,
      });
      if (scrollDur > 0) {
        durationSec = scrollDur;
      }
    }

    const summaryText = scene.isPause
      ? 'Pausa'
      : scene.items
          .map((it) => resolveSceneItemText(it, 0).trim())
          .filter(Boolean)
          .join(' · ') || 'Pantalla';

    segments.push({
      scene,
      summaryText,
      startSec: cursorSec,
      endSec: cursorSec + durationSec,
      durationSec,
    });

    cursorSec += durationSec;
  }

  return { segments, totalDurationSec: cursorSec };
}

export function evaluateSequenceAtTime(
  segments: SequenceSegment[],
  totalDurationSec: number,
  elapsedSec: number
): {
  segmentIndex: number;
  segment: SequenceSegment | null;
  localElapsedSec: number;
  blinkOff: boolean;
} {
  if (segments.length === 0 || totalDurationSec <= 0) {
    return {
      segmentIndex: 0,
      segment: null,
      localElapsedSec: 0,
      blinkOff: false,
    };
  }

  const cycleT = ((elapsedSec % totalDurationSec) + totalDurationSec) % totalDurationSec;
  let segmentIndex = segments.findIndex(
    (seg) => cycleT >= seg.startSec && cycleT < seg.endSec
  );
  if (segmentIndex === -1) segmentIndex = segments.length - 1;

  const segment = segments[segmentIndex];
  const localElapsedSec = Math.max(0, cycleT - segment.startSec);

  const blinkOff =
    !segment.scene.isPause &&
    segment.scene.blinkArrows &&
    segment.scene.arrowPlacement !== 'none'
      ? Math.floor(localElapsedSec / 0.5) % 2 === 1
      : false;

  return {
    segmentIndex,
    segment,
    localElapsedSec,
    blinkOff,
  };
}

function slugifyStation(value: string, fallbackIndex: number): string {
  const cleaned = value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || `indicador-${fallbackIndex + 1}`;
}

export async function exportBatchToZip(options: BatchZipOptions): Promise<Blob> {
  const {
    items,
    uppercase,
    arrowDirection,
    minColumns,
    autoExpand,
    theme,
    withBottomLip = true,
    onProgress,
  } = options;

  const validItems = items.filter((item) => item.text.trim().length > 0);
  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (let i = 0; i < validItems.length; i++) {
    const item = validItems[i];
    const built = buildLedMatrix({
      text: item.text,
      uppercase,
      arrowPlacement: item.arrowPlacement,
      arrowDirection,
      minColumns,
      autoExpand,
      scrollEnabled: false,
      blinkArrowsOff: false,
    });

    const pngBlob = await exportMatrixToPngBlob(built.grid, theme, withBottomLip);
    if (pngBlob) {
      const prefix = String(i + 1).padStart(2, '0');
      const baseSlug = slugifyStation(item.text, i);
      const count = (usedNames.get(baseSlug) ?? 0) + 1;
      usedNames.set(baseSlug, count);
      const suffix = count > 1 ? `-${count}` : '';
      zip.file(`${prefix}-${baseSlug}${suffix}.png`, pngBlob);
    }

    onProgress?.(i + 1, validItems.length);
  }

  return zip.generateAsync({ type: 'blob' });
}

export interface VideoExportResult {
  blob: Blob;
  extension: 'mp4' | 'webm';
  usedFallbackRecorder: boolean;
}

interface CodecCandidate {
  webcodecs: string;
  muxerCodec: 'avc' | 'vp9';
}

// Calidad de exportación: doble resolución y más bitrate
const VIDEO_MIN_HEIGHT = 1080; // y como mínimo Full HD de alto
const VIDEO_MIN_WIDTH = 2560; // mínimo ~2K de ancho (superior a HD)
const VIDEO_BITRATE = 24_000_000;

const CODEC_CANDIDATES: CodecCandidate[] = [
  { webcodecs: 'avc1.640033', muxerCodec: 'avc' },
  { webcodecs: 'avc1.42001f', muxerCodec: 'avc' },
  { webcodecs: 'avc1.4d002a', muxerCodec: 'avc' },
  { webcodecs: 'avc1.640028', muxerCodec: 'avc' },
  { webcodecs: 'vp09.00.10.08', muxerCodec: 'vp9' },
];

async function encodeFrameSequenceToVideo(params: {
  totalDurationSec: number;
  fps: number;
  renderFrameAtTime: (tSec: number, canvas: HTMLCanvasElement) => {
    logicalWidth: number;
    logicalHeight: number;
  };
  onProgress?: (percent: number) => void;
}): Promise<VideoExportResult> {
  const { totalDurationSec, fps, renderFrameAtTime, onProgress } = params;
  const totalFrames = Math.max(fps, Math.round(totalDurationSec * fps));
  const canvas = document.createElement('canvas');

  const { logicalWidth, logicalHeight } = renderFrameAtTime(0, canvas);

  if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
    let selectedCandidate: CodecCandidate | null = null;
    for (const candidate of CODEC_CANDIDATES) {
      try {
        const support = await VideoEncoder.isConfigSupported({
          codec: candidate.webcodecs,
          width: canvas.width,
          height: canvas.height,
          bitrate: VIDEO_BITRATE,
          framerate: fps,
        });
        if (support.supported) {
          selectedCandidate = candidate;
          break;
        }
      } catch {
        // Continue trying next candidate
      }
    }

    if (selectedCandidate) {
      try {
        const target = new ArrayBufferTarget();
        const muxer = new Muxer({
          target,
          video: {
            codec: selectedCandidate.muxerCodec,
            width: canvas.width,
            height: canvas.height,
          },
          fastStart: 'in-memory',
        });

        let encodeError: Error | null = null;
        const encoder = new VideoEncoder({
          output: (chunk, meta) => {
            muxer.addVideoChunk(chunk, meta);
          },
          error: (err) => {
            encodeError = err instanceof Error ? err : new Error(String(err));
          },
        });

        encoder.configure({
          codec: selectedCandidate.webcodecs,
          width: canvas.width,
          height: canvas.height,
          bitrate: VIDEO_BITRATE,
          framerate: fps,
        });

        const frameDurationUs = Math.round(1_000_000 / fps);

        for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
          if (encodeError) throw encodeError;

          const tSec = frameIdx / fps;
          renderFrameAtTime(tSec, canvas);

          const frame = new VideoFrame(canvas, {
            timestamp: frameIdx * frameDurationUs,
            duration: frameDurationUs,
          });
          encoder.encode(frame, { keyFrame: frameIdx % fps === 0 });
          frame.close();

          if (encoder.encodeQueueSize > 12) {
            await encoder.flush();
          }

          if (frameIdx % 6 === 0 || frameIdx === totalFrames - 1) {
            onProgress?.(Math.round(((frameIdx + 1) / totalFrames) * 100));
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
          usedFallbackRecorder: false,
        };
      } catch {
        // Fall through to MediaRecorder fallback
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
    videoBitsPerSecond: VIDEO_BITRATE,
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
    const renderLoop = (now: number) => {
      const elapsedMs = now - startMs;
      renderFrameAtTime(elapsedMs / 1000, canvas);
      onProgress?.(Math.min(99, Math.round((elapsedMs / durationMs) * 100)));

      if (elapsedMs < durationMs) {
        requestAnimationFrame(renderLoop);
      } else {
        onProgress?.(100);
        resolve();
      }
    };
    requestAnimationFrame(renderLoop);
  });

  recorder.stop();
  stream.getTracks().forEach((track) => track.stop());
  const blob = await stopped;

  return {
    blob,
    extension: chosen.ext,
    usedFallbackRecorder: true,
  };
}

export async function exportLayersToMp4(options: {
  items: SceneItem[];
  uppercase: boolean;
  arrowPlacement: ArrowPlacement;
  arrowDirection: ArrowDirection;
  minColumns: number;
  autoExpand: boolean;
  blinkArrows: boolean;
  durationSec: number;
  loops: number;
  theme: LedColorTheme;
  withBottomLip?: boolean;
  fps?: number;
  onProgress?: (percent: number) => void;
}): Promise<VideoExportResult> {
  const {
    items,
    uppercase,
    arrowPlacement,
    arrowDirection,
    minColumns,
    autoExpand,
    blinkArrows,
    durationSec,
    loops,
    theme,
    withBottomLip = true,
    fps = 30,
    onProgress,
  } = options;

  const pitch = 14;
  // Determine consistent panel columns
  const initialLayers = items.map((it) => ({
    text: resolveSceneItemText(it, 0),
    align: it.align,
    offsetCols: it.offsetCols,
    motion: it.motion,
    speedColsPerSec: it.speedColsPerSec,
        animateToPos: it.animateToPos,
        animFrom: it.animFrom,
  }));

  const probe = composeLedLayersMatrix({
    layers: initialLayers,
    uppercase,
    arrowPlacement,
    arrowDirection,
    minColumns,
    autoExpand,
    elapsedSec: 0,
  });
  const totalCols = probe.columns;

  const scrollDur = getLayersScrollDurationSec({
    layers: initialLayers,
    uppercase,
    arrowPlacement,
    totalCols,
  });

  const cycleDuration = scrollDur > 0 ? scrollDur : Math.max(1, durationSec);
  const safeLoops = Math.max(1, loops);
  let cachedDims = { logicalWidth: 0, logicalHeight: 0 };

  return encodeFrameSequenceToVideo({
    totalDurationSec: cycleDuration * safeLoops,
    fps,
    onProgress,
    renderFrameAtTime: (tSec, canvas) => {
      const localT = tSec % cycleDuration;
      const blinkOff =
        blinkArrows && arrowPlacement !== 'none'
          ? Math.floor(localT / 0.5) % 2 === 1
          : false;
      const layers = items.map((it) => ({
        text: resolveSceneItemText(it, localT),
        align: it.align,
        offsetCols: it.offsetCols,
        motion: it.motion,
        speedColsPerSec: it.speedColsPerSec,
        animateToPos: it.animateToPos,
        animFrom: it.animFrom,
      }));
      const matrix = composeLedLayersMatrix({
        layers,
        uppercase,
        arrowPlacement,
        arrowDirection,
        minColumns: totalCols,
        autoExpand: false,
        elapsedSec: localT,
        blinkArrowsOff: blinkOff,
      });
      {
        const opts = {
          grid: matrix.grid,
          theme,
          pitch,
          withBottomLip,
          forceEvenDimensions: true,
        };
        const base = drawMatrixToCanvas(canvas, opts, 1);
        const sc = Math.min(6, Math.max(2, Math.ceil(VIDEO_MIN_WIDTH / base.logicalWidth), Math.ceil(VIDEO_MIN_HEIGHT / base.logicalHeight)));
        cachedDims = drawMatrixToCanvas(canvas, opts, sc);
      }
      return cachedDims;
    },
  });
}

export async function exportSequenceToMp4(options: {
  scenes: SequenceScene[];
  uppercase: boolean;
  arrowDirection: ArrowDirection;
  minColumns: number;
  autoExpand: boolean;
  loops: number;
  theme: LedColorTheme;
  withBottomLip?: boolean;
  fps?: number;
  onProgress?: (percent: number) => void;
}): Promise<VideoExportResult> {
  const {
    scenes,
    uppercase,
    arrowDirection,
    minColumns,
    autoExpand,
    loops,
    theme,
    withBottomLip = true,
    fps = 30,
    onProgress,
  } = options;

  const pitch = 14;
  const requiredMaxCols = scenes.reduce((maxCols, scene) => {
    if (scene.isPause) return maxCols;
    for (const item of scene.items) {
      if (item.motion !== 'static') continue;
      const resolved = resolveSceneItemText(item, 0);
      const dims = getMatrixDimensions({
        text: resolved,
        uppercase,
        arrowPlacement: scene.arrowPlacement,
        minColumns,
        autoExpand,
      });
      maxCols = Math.max(maxCols, dims.totalCols);
    }
    return maxCols;
  }, minColumns);

  const { segments, totalDurationSec } = buildSequenceTimeline({
    scenes,
    uppercase,
    totalCols: requiredMaxCols,
  });

  if (segments.length === 0 || totalDurationSec <= 0) {
    throw new Error('Añade al menos una pantalla válida al vídeo.');
  }

  const safeLoops = Math.max(1, loops);
  let cachedDims = { logicalWidth: 0, logicalHeight: 0 };

  return encodeFrameSequenceToVideo({
    totalDurationSec: totalDurationSec * safeLoops,
    fps,
    onProgress,
    renderFrameAtTime: (tSec, canvas) => {
      const evalResult = evaluateSequenceAtTime(segments, totalDurationSec, tSec);
      const seg = evalResult.segment ?? segments[0];
      const layers = sceneToRenderLayers(seg.scene, evalResult.localElapsedSec);
      const matrix = composeLedLayersMatrix({
        layers,
        uppercase,
        arrowPlacement: seg.scene.isPause ? 'none' : seg.scene.arrowPlacement,
        arrowDirection,
        minColumns: requiredMaxCols,
        autoExpand: false,
        elapsedSec: evalResult.localElapsedSec,
        blinkArrowsOff: evalResult.blinkOff,
      });
      {
        const opts = {
          grid: matrix.grid,
          theme,
          pitch,
          withBottomLip,
          forceEvenDimensions: true,
        };
        const base = drawMatrixToCanvas(canvas, opts, 1);
        const sc = Math.min(6, Math.max(2, Math.ceil(VIDEO_MIN_WIDTH / base.logicalWidth), Math.ceil(VIDEO_MIN_HEIGHT / base.logicalHeight)));
        cachedDims = drawMatrixToCanvas(canvas, opts, sc);
      }
      return cachedDims;
    },
  });
}
