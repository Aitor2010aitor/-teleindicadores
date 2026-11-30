import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  Film,
  FolderArchive,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  ArrowDirection,
  ArrowPlacement,
  buildLedMatrix,
  composeLedLayersMatrix,
  getLayersScrollDurationSec,
  getMatrixDimensions,
  LayerAlign,
  LayerMotion,
} from './utils/ledFont';
import {
  exportMatrixToPngBlob,
  LED_COLOR_THEMES,
  LedBoardCanvas,
  LedColorTheme,
} from './components/LedBoardCanvas';
import {
  buildSequenceTimeline,
  evaluateSequenceAtTime,
  exportBatchToZip,
  exportLayersToMp4,
  exportSequenceToMp4,
  resolveSceneItemText,
  SceneItem,
  SceneItemKind,
  sceneToRenderLayers,
  SequenceScene,
} from './utils/exportBatchAndVideo';

type WorkspaceMode = 'simple' | 'video' | 'batch';
type WidthPreset = 'auto' | '97' | '72' | '128';
type BatchArrowOverride = 'inherit' | 'both' | 'none';

interface BatchRow {
  id: string;
  text: string;
  arrowOverride: BatchArrowOverride;
}

interface PreviewVideoState {
  url: string;
  blob: Blob;
  filename: string;
  extension: 'mp4' | 'webm';
  durationSec: number;
}

const PRESET_EXAMPLES = [
  'P. HORTA',
  'SAGRADA FAMÍLIA',
  'PL. CATALUNYA',
  'SOL',
  'DIAGONAL',
  'VÍA 1',
];

const INITIAL_BATCH_ITEMS: BatchRow[] = [
  { id: 'b-1', text: 'P. HORTA', arrowOverride: 'inherit' },
  { id: 'b-2', text: 'SAGRADA FAMÍLIA', arrowOverride: 'inherit' },
  { id: 'b-3', text: 'PL. CATALUNYA', arrowOverride: 'inherit' },
];

const DIRECTION_OPTIONS: {
  value: ArrowDirection;
  label: string;
  Icon: typeof ArrowDown;
}[] = [
  { value: 'down', label: 'Abajo', Icon: ArrowDown },
  { value: 'up', label: 'Arriba', Icon: ArrowUp },
  { value: 'left', label: 'Izquierda', Icon: ArrowLeft },
  { value: 'right', label: 'Derecha', Icon: ArrowRight },
];

function createUid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialSimpleItems(): SceneItem[] {
  return [
    {
      id: 'simple-1',
      kind: 'text',
      text: 'P. HORTA',
      useLiveClock: false,
      countdownSeconds: 5,
      align: 'center',
      offsetCols: 0,
      motion: 'static',
      speedColsPerSec: 14,
    },
  ];
}

function createDefaultScenes(): SequenceScene[] {
  return [
    {
      id: 'sc-1',
      durationSec: 3,
      arrowPlacement: 'none',
      blinkArrows: false,
      items: [
        {
          id: 'sc-1-a',
          kind: 'clock',
          text: '14:32',
          useLiveClock: true,
          align: 'left',
          offsetCols: 0,
          motion: 'static',
          speedColsPerSec: 14,
        },
        {
          id: 'sc-1-b',
          kind: 'countdown',
          text: 'TREN',
          countdownSeconds: 5,
          align: 'right',
          offsetCols: 0,
          motion: 'static',
          speedColsPerSec: 14,
        },
      ],
    },
    {
      id: 'sc-2',
      durationSec: 3,
      arrowPlacement: 'none',
      blinkArrows: false,
      items: [
        {
          id: 'sc-2-a',
          kind: 'text',
          text: 'PROPER TREN DIRECCIÓ P. HORTA',
          align: 'center',
          offsetCols: 0,
          motion: 'scroll-rtl',
          speedColsPerSec: 14,
        },
      ],
    },
    {
      id: 'sc-3',
      durationSec: 3.5,
      arrowPlacement: 'both',
      blinkArrows: false,
      items: [
        {
          id: 'sc-3-a',
          kind: 'text',
          text: 'P. HORTA',
          align: 'center',
          offsetCols: 0,
          motion: 'static',
          speedColsPerSec: 14,
        },
      ],
    },
  ];
}

interface ItemRowEditorProps {
  item: SceneItem;
  index: number;
  canDelete: boolean;
  onChange: (patch: Partial<SceneItem>) => void;
  onDelete: () => void;
}

function ItemRowEditor({
  item,
  index,
  canDelete,
  onChange,
  onDelete,
}: ItemRowEditorProps) {
  const isMoving = item.motion !== 'static';

  return (
    <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        {/* Kind selector */}
        <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5 shrink-0">
          {(
            [
              { val: 'text', label: 'Texto' },
              { val: 'clock', label: 'Hora' },
              { val: 'countdown', label: 'Cuenta atrás' },
            ] as { val: SceneItemKind; label: string }[]
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() =>
                onChange({
                  kind: opt.val,
                  useLiveClock: opt.val === 'clock',
                  text:
                    opt.val === 'clock'
                      ? '14:32'
                      : opt.val === 'countdown'
                      ? 'TREN'
                      : item.text || 'TEXTO',
                  countdownSeconds: item.countdownSeconds ?? 5,
                })
              }
              className={`min-h-[34px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                item.kind === opt.val
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Main value input */}
        <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
          {item.kind === 'clock' ? (
            <>
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-medium text-neutral-700 select-none">
                <input
                  type="checkbox"
                  checked={Boolean(item.useLiveClock)}
                  onChange={(e) => onChange({ useLiveClock: e.target.checked })}
                  className="h-4 w-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-600"
                />
                <span>Hora actual</span>
              </label>
              {!item.useLiveClock && (
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => onChange({ text: e.target.value })}
                  placeholder="14:32"
                  aria-label={`Hora del texto ${index + 1}`}
                  className="font-mono-tabular w-24 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                />
              )}
            </>
          ) : item.kind === 'countdown' ? (
            <>
              <input
                type="text"
                value={item.text}
                onChange={(e) => onChange({ text: e.target.value })}
                placeholder="Prefijo (ej: TREN)"
                aria-label={`Prefijo de cuenta atrás ${index + 1}`}
                className="w-28 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
              />
              <div className="flex items-center gap-1 text-xs text-neutral-600">
                <span>desde</span>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={item.countdownSeconds ?? 5}
                  onChange={(e) =>
                    onChange({
                      countdownSeconds: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  aria-label="Segundos iniciales"
                  className="font-mono-tabular w-16 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                />
                <span>s</span>
              </div>
            </>
          ) : (
            <input
              type="text"
              value={item.text}
              onChange={(e) => onChange({ text: e.target.value })}
              placeholder="Escribe el texto..."
              aria-label={`Texto ${index + 1}`}
              className="w-full min-w-[160px] rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
            />
          )}
        </div>

        {canDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Quitar texto ${index + 1}`}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 shrink-0 self-end sm:self-center"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Position + Motion bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Horizontal Position: Left / Center / Right + Nudge Arrows */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-neutral-500">Posición:</span>
          <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
            {(
              [
                { val: 'left', label: 'Izq' },
                { val: 'center', label: 'Centro' },
                { val: 'right', label: 'Der' },
              ] as { val: LayerAlign; label: string }[]
            ).map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => onChange({ align: opt.val, offsetCols: 0 })}
                className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  item.align === opt.val
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChange({ offsetCols: item.offsetCols - 2 })}
              title="Mover más a la izquierda"
              aria-label="Mover más a la izquierda"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onChange({ offsetCols: item.offsetCols + 2 })}
              title="Mover más a la derecha"
              aria-label="Mover más a la derecha"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {item.offsetCols !== 0 && (
              <button
                type="button"
                onClick={() => onChange({ offsetCols: 0 })}
                className="font-mono-tabular ml-0.5 cursor-pointer text-[11px] text-amber-700 hover:underline whitespace-nowrap"
              >
                {item.offsetCols > 0 ? `+${item.offsetCols}` : item.offsetCols}
              </button>
            )}
          </div>
        </div>

        {/* Motion toggle + Speed */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
            {(
              [
                { val: 'static', label: 'Fijo' },
                { val: 'scroll-rtl', label: 'Se mueve ←' },
              ] as { val: LayerMotion; label: string }[]
            ).map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => onChange({ motion: opt.val })}
                className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  (item.motion === 'static' ? 'static' : 'scroll-rtl') === opt.val
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {isMoving && (
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-500">Velocidad:</span>
              <input
                type="range"
                min={4}
                max={30}
                step={1}
                value={item.speedColsPerSec}
                onChange={(e) =>
                  onChange({ speedColsPerSec: Number(e.target.value) })
                }
                aria-label="Velocidad de desplazamiento"
                className="w-20 accent-amber-600 cursor-pointer"
              />
              <span className="font-mono-tabular w-10 text-neutral-700">
                {item.speedColsPerSec}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<WorkspaceMode>('simple');

  // Simple mode state (supports 1 or multiple simultaneous texts!)
  const [simpleItems, setSimpleItems] = useState<SceneItem[]>(createInitialSimpleItems);
  const [simplePlaying, setSimplePlaying] = useState(true);
  const [simpleElapsedSec, setSimpleElapsedSec] = useState(0);
  const [simpleStaticDurationSec, setSimpleStaticDurationSec] = useState(3.5);

  // Video by scenes mode state
  const [scenes, setScenes] = useState<SequenceScene[]>(createDefaultScenes);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoElapsedSec, setVideoElapsedSec] = useState(0);

  // Batch ZIP mode state
  const [batchItems, setBatchItems] = useState<BatchRow[]>(INITIAL_BATCH_ITEMS);
  const [selectedBatchId, setSelectedBatchId] = useState<string>('b-1');
  const [bulkDraft, setBulkDraft] = useState('');

  // Shared hardware settings
  const [uppercase, setUppercase] = useState(true);
  const [arrowsEnabled, setArrowsEnabled] = useState(true);
  const [arrowSide, setArrowSide] = useState<Exclude<ArrowPlacement, 'none'>>('both');
  const [arrowDirection, setArrowDirection] = useState<ArrowDirection>('down');
  const [blinkArrows, setBlinkArrows] = useState(false);

  const [themeId, setThemeId] = useState<LedColorTheme['id']>('amber');
  const [widthPreset, setWidthPreset] = useState<WidthPreset>('auto');
  const [withHousing, setWithHousing] = useState(false);
  const [darkStage, setDarkStage] = useState(false);
  const [showHardwareOptions, setShowHardwareOptions] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoLoops, setVideoLoops] = useState<1 | 2>(1);

  // Export & Video preview status
  const [blinkOff, setBlinkOff] = useState(false);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [mp4Progress, setMp4Progress] = useState<number | null>(null);
  const [previewVideo, setPreviewVideo] = useState<PreviewVideoState | null>(null);
  const [zipProgress, setZipProgress] = useState<{ done: number; total: number } | null>(
    null
  );

  const theme = LED_COLOR_THEMES[themeId];
  const globalArrowPlacement: ArrowPlacement = arrowsEnabled ? arrowSide : 'none';
  const minColumns = widthPreset === 'auto' ? 97 : Number(widthPreset);
  const autoExpand = widthPreset === 'auto';

  const activeBatchItem =
    batchItems.find((item) => item.id === selectedBatchId) ?? batchItems[0];

  // Check if Simple mode has any dynamic item (scrolling, clock, countdown)
  const simpleHasDynamicItem = useMemo(
    () =>
      simpleItems.some(
        (it) =>
          it.motion !== 'static' || it.kind === 'clock' || it.kind === 'countdown'
      ),
    [simpleItems]
  );

  // Simple mode total columns & cycle duration
  const simpleCols = useMemo(() => {
    const layers = simpleItems.map((it) => ({
      text: resolveSceneItemText(it, 0),
      align: it.align,
      offsetCols: it.offsetCols,
      motion: it.motion,
      speedColsPerSec: it.speedColsPerSec,
    }));
    return composeLedLayersMatrix({
      layers,
      uppercase,
      arrowPlacement: globalArrowPlacement,
      arrowDirection,
      minColumns,
      autoExpand,
    }).columns;
  }, [simpleItems, uppercase, globalArrowPlacement, arrowDirection, minColumns, autoExpand]);

  const simpleCycleDurationSec = useMemo(() => {
    const layers = simpleItems.map((it) => ({
      text: resolveSceneItemText(it, 0),
      align: it.align,
      offsetCols: it.offsetCols,
      motion: it.motion,
      speedColsPerSec: it.speedColsPerSec,
    }));
    const scrollDur = getLayersScrollDurationSec({
      layers,
      uppercase,
      arrowPlacement: globalArrowPlacement,
      totalCols: simpleCols,
    });
    return scrollDur > 0 ? scrollDur : simpleStaticDurationSec;
  }, [simpleItems, uppercase, globalArrowPlacement, simpleCols, simpleStaticDurationSec]);

  // Video scenes mode columns & timeline
  const videoCols = useMemo(() => {
    return scenes.reduce((maxCols, scene) => {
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
  }, [scenes, uppercase, minColumns, autoExpand]);

  const videoTimeline = useMemo(() => {
    return buildSequenceTimeline({
      scenes,
      uppercase,
      totalCols: videoCols,
    });
  }, [scenes, uppercase, videoCols]);

  // Live playback timer for Simple mode when dynamic
  useEffect(() => {
    if (mode !== 'simple' || !simpleHasDynamicItem || !simplePlaying) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setSimpleElapsedSec((prev) => (prev + dt) % Math.max(0.5, simpleCycleDurationSec));
    }, 33);
    return () => window.clearInterval(timer);
  }, [mode, simpleHasDynamicItem, simplePlaying, simpleCycleDurationSec]);

  // Live playback timer for Video Scenes mode
  useEffect(() => {
    if (mode !== 'video' || !videoPlaying || videoTimeline.totalDurationSec <= 0) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setVideoElapsedSec((prev) => {
        const total = videoTimeline.totalDurationSec;
        return total > 0 ? (prev + dt) % total : 0;
      });
    }, 33);
    return () => window.clearInterval(timer);
  }, [mode, videoPlaying, videoTimeline.totalDurationSec]);

  // Arrow blink timer for Simple/Batch modes
  useEffect(() => {
    const activeArrows =
      mode === 'simple'
        ? globalArrowPlacement
        : activeBatchItem?.arrowOverride === 'both'
        ? 'both'
        : activeBatchItem?.arrowOverride === 'none'
        ? 'none'
        : globalArrowPlacement;

    if (mode === 'video' || !blinkArrows || activeArrows === 'none') {
      setBlinkOff(false);
      return;
    }
    const timer = window.setInterval(() => {
      setBlinkOff((prev) => !prev);
    }, 500);
    return () => window.clearInterval(timer);
  }, [mode, blinkArrows, globalArrowPlacement, activeBatchItem]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  useEffect(() => {
    return () => {
      if (previewVideo?.url) {
        URL.revokeObjectURL(previewVideo.url);
      }
    };
  }, [previewVideo]);

  const videoEval = useMemo(() => {
    return evaluateSequenceAtTime(
      videoTimeline.segments,
      videoTimeline.totalDurationSec,
      videoElapsedSec
    );
  }, [videoTimeline, videoElapsedSec]);

  const built = useMemo(() => {
    if (mode === 'video') {
      const seg = videoEval.segment;
      if (!seg) {
        return buildLedMatrix({
          text: '',
          uppercase,
          arrowPlacement: 'none',
          arrowDirection,
          minColumns: videoCols,
          autoExpand: false,
        });
      }
      const layers = sceneToRenderLayers(seg.scene, videoEval.localElapsedSec);
      return composeLedLayersMatrix({
        layers,
        uppercase,
        arrowPlacement: seg.scene.isPause ? 'none' : seg.scene.arrowPlacement,
        arrowDirection,
        minColumns: videoCols,
        autoExpand: false,
        elapsedSec: videoEval.localElapsedSec,
        blinkArrowsOff: videoEval.blinkOff,
      });
    }

    if (mode === 'batch') {
      const batchText = activeBatchItem?.text ?? '';
      const batchArrows: ArrowPlacement =
        activeBatchItem?.arrowOverride === 'both'
          ? 'both'
          : activeBatchItem?.arrowOverride === 'none'
          ? 'none'
          : globalArrowPlacement;
      return buildLedMatrix({
        text: batchText,
        uppercase,
        arrowPlacement: batchArrows,
        arrowDirection,
        minColumns,
        autoExpand,
        blinkArrowsOff: blinkOff,
      });
    }

    const layers = simpleItems.map((it) => ({
      text: resolveSceneItemText(it, simpleElapsedSec),
      align: it.align,
      offsetCols: it.offsetCols,
      motion: it.motion,
      speedColsPerSec: it.speedColsPerSec,
    }));

    return composeLedLayersMatrix({
      layers,
      uppercase,
      arrowPlacement: globalArrowPlacement,
      arrowDirection,
      minColumns,
      autoExpand,
      elapsedSec: simpleElapsedSec,
      blinkArrowsOff: blinkOff,
    });
  }, [
    mode,
    videoEval,
    videoCols,
    activeBatchItem,
    globalArrowPlacement,
    simpleItems,
    simpleElapsedSec,
    uppercase,
    arrowDirection,
    minColumns,
    autoExpand,
    blinkOff,
  ]);

  const staticPngMatrix = useMemo(() => {
    if (mode === 'video') {
      const seg = videoEval.segment;
      const layers = seg ? sceneToRenderLayers(seg.scene, 0) : [];
      return composeLedLayersMatrix({
        layers: layers.map((l) => ({ ...l, motion: 'static' })),
        uppercase,
        arrowPlacement: seg && !seg.scene.isPause ? seg.scene.arrowPlacement : 'none',
        arrowDirection,
        minColumns: videoCols,
        autoExpand: false,
      });
    }
    if (mode === 'batch') {
      const batchArrows: ArrowPlacement =
        activeBatchItem?.arrowOverride === 'both'
          ? 'both'
          : activeBatchItem?.arrowOverride === 'none'
          ? 'none'
          : globalArrowPlacement;
      return buildLedMatrix({
        text: activeBatchItem?.text ?? '',
        uppercase,
        arrowPlacement: batchArrows,
        arrowDirection,
        minColumns,
        autoExpand,
      });
    }
    const layers = simpleItems.map((it) => ({
      text: resolveSceneItemText(it, 0),
      align: it.align,
      offsetCols: it.offsetCols,
      motion: 'static' as const,
      speedColsPerSec: it.speedColsPerSec,
    }));
    return composeLedLayersMatrix({
      layers,
      uppercase,
      arrowPlacement: globalArrowPlacement,
      arrowDirection,
      minColumns,
      autoExpand,
    });
  }, [
    mode,
    videoEval,
    videoCols,
    activeBatchItem,
    globalArrowPlacement,
    simpleItems,
    uppercase,
    arrowDirection,
    minColumns,
    autoExpand,
  ]);

  const validBatchCount = batchItems.filter((item) => item.text.trim().length > 0).length;

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const makeSlug = (val: string) =>
    (val.trim() || 'indicador')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'indicador';

  const currentTitleSlug =
    mode === 'video'
      ? 'secuencia'
      : mode === 'batch'
      ? makeSlug(activeBatchItem?.text || 'indicador')
      : makeSlug(simpleItems.map((i) => i.text).join('-'));

  const handleDownloadPng = async () => {
    setActionError(null);
    const blob = await exportMatrixToPngBlob(staticPngMatrix.grid, theme, true);
    if (!blob) return;
    triggerDownload(blob, `metro-${currentTitleSlug}.png`);
  };

  const handleCopyPng = async () => {
    setActionError(null);
    try {
      const blob = await exportMatrixToPngBlob(staticPngMatrix.grid, theme, true);
      if (!blob || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
        setActionError('Tu navegador no permite copiar imágenes. Usa Descargar PNG.');
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError('No se pudo copiar al portapapeles. Usa Descargar PNG.');
    }
  };

  const generateCurrentVideo = async (): Promise<PreviewVideoState> => {
    if (mode === 'video') {
      const result = await exportSequenceToMp4({
        scenes,
        uppercase,
        arrowDirection,
        minColumns,
        autoExpand,
        loops: videoLoops,
        theme,
        withBottomLip: true,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      return {
        url,
        blob: result.blob,
        filename: `metro-video.${result.extension}`,
        extension: result.extension,
        durationSec: videoTimeline.totalDurationSec * videoLoops,
      };
    }

    const itemsToExport: SceneItem[] =
      mode === 'batch'
        ? [
            {
              id: 'batch-export',
              kind: 'text',
              text: activeBatchItem?.text || 'P. HORTA',
              align: 'center',
              offsetCols: 0,
              motion: 'scroll-rtl',
              speedColsPerSec: 14,
            },
          ]
        : simpleItems.some((it) => it.motion !== 'static')
        ? simpleItems
        : simpleItems.map((it, idx) =>
            idx === 0 ? { ...it, motion: 'scroll-rtl' as const } : it
          );

    const arrowsForExport =
      mode === 'batch'
        ? activeBatchItem?.arrowOverride === 'both'
          ? 'both'
          : activeBatchItem?.arrowOverride === 'none'
          ? 'none'
          : globalArrowPlacement
        : globalArrowPlacement;

    const result = await exportLayersToMp4({
      items: itemsToExport,
      uppercase,
      arrowPlacement: arrowsForExport,
      arrowDirection,
      minColumns,
      autoExpand,
      blinkArrows,
      durationSec: simpleStaticDurationSec,
      loops: videoLoops,
      theme,
      withBottomLip: true,
      fps: 30,
      onProgress: (pct) => setMp4Progress(pct),
    });

    const url = URL.createObjectURL(result.blob);
    return {
      url,
      blob: result.blob,
      filename: `metro-${currentTitleSlug}.${result.extension}`,
      extension: result.extension,
      durationSec: simpleCycleDurationSec * videoLoops,
    };
  };

  const handlePreviewVideo = async () => {
    if (mp4Progress !== null) return;
    setActionError(null);
    setMp4Progress(0);
    try {
      const nextVideo = await generateCurrentVideo();
      setPreviewVideo(nextVideo);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar la vista previa del vídeo.'
      );
    } finally {
      setMp4Progress(null);
    }
  };

  const handleDownloadMp4 = async () => {
    if (mp4Progress !== null) return;
    setActionError(null);
    setMp4Progress(0);
    try {
      const generated = await generateCurrentVideo();
      triggerDownload(generated.blob, generated.filename);
      URL.revokeObjectURL(generated.url);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar el vídeo MP4 en este navegador.'
      );
    } finally {
      setMp4Progress(null);
    }
  };

  const handleDownloadZip = async () => {
    if (zipProgress !== null || validBatchCount === 0) return;
    setActionError(null);
    setZipProgress({ done: 0, total: validBatchCount });
    try {
      const zipBlob = await exportBatchToZip({
        items: batchItems.map((item) => ({
          id: item.id,
          text: item.text,
          arrowPlacement:
            item.arrowOverride === 'both'
              ? 'both'
              : item.arrowOverride === 'none'
              ? 'none'
              : globalArrowPlacement,
        })),
        uppercase,
        arrowDirection,
        minColumns,
        autoExpand,
        theme,
        withBottomLip: true,
        onProgress: (done, total) => setZipProgress({ done, total }),
      });
      triggerDownload(zipBlob, 'indicadores-metro.zip');
    } catch {
      setActionError('Error al generar el archivo ZIP.');
    } finally {
      setZipProgress(null);
    }
  };

  // Simple mode item handlers
  const handleAddSimpleItem = () => {
    const nextItem: SceneItem = {
      id: createUid('sitem'),
      kind: 'text',
      text: '2 MIN',
      useLiveClock: false,
      countdownSeconds: 5,
      align: 'right',
      offsetCols: 0,
      motion: 'static',
      speedColsPerSec: 14,
    };
    setSimpleItems((prev) => {
      // If first item was centered, keep user freedom or gently suggest left if only 1
      return [...prev, nextItem];
    });
  };

  const handleUpdateSimpleItem = (id: string, patch: Partial<SceneItem>) => {
    setSimpleItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  };

  const handleDeleteSimpleItem = (id: string) => {
    setSimpleItems((prev) => prev.filter((it) => it.id !== id));
  };

  // Video Scenes handlers
  const handleAddScene = (preset: 'normal' | 'pause') => {
    const newScene: SequenceScene =
      preset === 'pause'
        ? {
            id: createUid('sc'),
            durationSec: 0.5,
            arrowPlacement: 'none',
            blinkArrows: false,
            isPause: true,
            items: [],
          }
        : {
            id: createUid('sc'),
            durationSec: 3,
            arrowPlacement: 'both',
            blinkArrows: false,
            items: [
              {
                id: createUid('sci'),
                kind: 'text',
                text: 'P. HORTA',
                align: 'center',
                offsetCols: 0,
                motion: 'static',
                speedColsPerSec: 14,
              },
            ],
          };
    setScenes((prev) => [...prev, newScene]);
  };

  const handleUpdateScene = (id: string, patch: Partial<SequenceScene>) => {
    setScenes((prev) =>
      prev.map((sc) => (sc.id === id ? { ...sc, ...patch } : sc))
    );
  };

  const handleAddItemToScene = (sceneId: string) => {
    const extraItem: SceneItem = {
      id: createUid('sci'),
      kind: 'text',
      text: '2 MIN',
      useLiveClock: false,
      countdownSeconds: 5,
      align: 'right',
      offsetCols: 0,
      motion: 'static',
      speedColsPerSec: 14,
    };
    setScenes((prev) =>
      prev.map((sc) =>
        sc.id === sceneId ? { ...sc, items: [...sc.items, extraItem] } : sc
      )
    );
  };

  const handleUpdateSceneItem = (
    sceneId: string,
    itemId: string,
    patch: Partial<SceneItem>
  ) => {
    setScenes((prev) =>
      prev.map((sc) =>
        sc.id === sceneId
          ? {
              ...sc,
              items: sc.items.map((it) =>
                it.id === itemId ? { ...it, ...patch } : it
              ),
            }
          : sc
      )
    );
  };

  const handleDeleteSceneItem = (sceneId: string, itemId: string) => {
    setScenes((prev) =>
      prev.map((sc) =>
        sc.id === sceneId
          ? { ...sc, items: sc.items.filter((it) => it.id !== itemId) }
          : sc
      )
    );
  };

  const handleMoveScene = (index: number, delta: -1 | 1) => {
    setScenes((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleDeleteScene = (id: string) => {
    setScenes((prev) => prev.filter((sc) => sc.id !== id));
  };

  const handleJumpToScene = (index: number) => {
    const seg = videoTimeline.segments[index];
    if (!seg) return;
    setVideoElapsedSec(seg.startSec + 0.01);
  };

  // Batch handlers
  const handleAddBatchLines = () => {
    const lines = bulkDraft
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) return;

    const newRows: BatchRow[] = lines.map((line) => ({
      id: createUid('row'),
      text: line,
      arrowOverride: 'inherit',
    }));

    setBatchItems((prev) => [...prev, ...newRows]);
    setSelectedBatchId(newRows[0].id);
    setBulkDraft('');
  };

  const handleAddSingleBatchRow = () => {
    const newRow: BatchRow = {
      id: createUid('row'),
      text: '',
      arrowOverride: 'inherit',
    };
    setBatchItems((prev) => [...prev, newRow]);
    setSelectedBatchId(newRow.id);
  };

  const handleUpdateBatchRow = (id: string, patch: Partial<BatchRow>) => {
    setBatchItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveBatchRow = (id: string) => {
    setBatchItems((prev) => {
      const next = prev.filter((row) => row.id !== id);
      if (selectedBatchId === id && next.length > 0) {
        setSelectedBatchId(next[0].id);
      }
      return next;
    });
  };

  const handleReset = () => {
    setSimpleItems(createInitialSimpleItems());
    setSimpleElapsedSec(0);
    setSimplePlaying(true);
    setScenes(createDefaultScenes());
    setVideoElapsedSec(0);
    setVideoPlaying(true);
    setArrowsEnabled(true);
    setArrowSide('both');
    setArrowDirection('down');
    setBlinkArrows(false);
    setThemeId('amber');
    setWidthPreset('auto');
    setUppercase(true);
    setWithHousing(false);
    setActionError(null);
  };

  const showTimelineScrubber =
    (mode === 'video' && videoTimeline.totalDurationSec > 0) ||
    (mode === 'simple' && simpleHasDynamicItem);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F4F6] text-neutral-900">
      {/* Top Bar: 3-zone contract */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-neutral-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
          >
            MetroLED
          </a>

          <nav
            aria-label="Ejemplos rápidos"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600"
          >
            {PRESET_EXAMPLES.slice(0, 4).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setMode('simple');
                  setSimpleItems([
                    {
                      id: 'simple-1',
                      kind: 'text',
                      text: preset,
                      align: 'center',
                      offsetCols: 0,
                      motion: 'static',
                      speedColsPerSec: 14,
                    },
                  ]);
                }}
                className="cursor-pointer transition-colors whitespace-nowrap shrink-0 hover:text-neutral-900 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                {preset}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {mode === 'batch' ? (
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={validBatchCount === 0 || zipProgress !== null}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <FolderArchive className="h-4 w-4" aria-hidden="true" />
                <span>
                  {zipProgress
                    ? `ZIP (${zipProgress.done}/${zipProgress.total})`
                    : `Descargar ZIP (${validBatchCount})`}
                </span>
              </button>
            ) : mode === 'video' ? (
              <button
                type="button"
                onClick={handleDownloadMp4}
                disabled={scenes.length === 0 || mp4Progress !== null}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <Film className="h-4 w-4" aria-hidden="true" />
                <span>
                  {mp4Progress !== null ? `MP4 ${mp4Progress}%` : 'Descargar MP4'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Descargar PNG</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {/* Intro + Mode Switcher */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl text-balance">
              Indicador LED de metro
            </h1>
            <p className="mt-1 text-sm text-neutral-600 sm:text-base">
              Pon uno o varios textos a la vez, muévelos a izquierda o derecha, y descarga en PNG, MP4 o ZIP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Modo de trabajo"
              className="inline-flex rounded-lg border border-neutral-200 bg-white p-1"
            >
              <button
                role="tab"
                aria-selected={mode === 'simple'}
                type="button"
                onClick={() => setMode('simple')}
                className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                  mode === 'simple'
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Cartel sencillo
              </button>
              <button
                role="tab"
                aria-selected={mode === 'video'}
                type="button"
                onClick={() => setMode('video')}
                className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                  mode === 'video'
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Vídeo por pantallas
              </button>
              <button
                role="tab"
                aria-selected={mode === 'batch'}
                type="button"
                onClick={() => setMode('batch')}
                className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                  mode === 'batch'
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Varios (ZIP)
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restablecer</span>
            </button>
          </div>
        </div>

        {/* Hero LED Preview Stage */}
        <section
          aria-label="Vista previa del indicador LED"
          className={`rounded-xl border transition-colors ${
            darkStage
              ? 'border-neutral-800 bg-neutral-950 p-5 sm:p-8'
              : 'border-neutral-200 bg-white p-5 sm:p-8'
          }`}
        >
          <div className="mx-auto w-full">
            <LedBoardCanvas
              grid={built.grid}
              theme={theme}
              withBottomLip={true}
              withHousing={withHousing}
              className="w-full"
            />
          </div>

          {/* Interactive Timeline Scrubber */}
          {showTimelineScrubber && (
            <div
              className={`mt-4 pt-4 border-t ${
                darkStage ? 'border-neutral-800' : 'border-neutral-100'
              }`}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        mode === 'video'
                          ? setVideoPlaying((prev) => !prev)
                          : setSimplePlaying((prev) => !prev)
                      }
                      className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        darkStage
                          ? 'border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100'
                      }`}
                    >
                      {(mode === 'video' ? videoPlaying : simplePlaying) ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reproducir</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        mode === 'video'
                          ? setVideoElapsedSec(0)
                          : setSimpleElapsedSec(0)
                      }
                      aria-label="Reiniciar reproducción"
                      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                        darkStage
                          ? 'border-neutral-700 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                      }`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    {mode === 'video' && videoEval.segment && (
                      <span
                        className={`text-xs font-medium truncate max-w-[260px] sm:max-w-md ${
                          darkStage ? 'text-neutral-300' : 'text-neutral-700'
                        }`}
                      >
                        Pantalla {videoEval.segmentIndex + 1}/{scenes.length}:{' '}
                        {videoEval.segment.summaryText}
                      </span>
                    )}
                  </div>

                  <span
                    className={`font-mono-tabular text-xs ${
                      darkStage ? 'text-neutral-400' : 'text-neutral-500'
                    }`}
                  >
                    {mode === 'video'
                      ? `${videoElapsedSec.toFixed(1)}s / ${videoTimeline.totalDurationSec.toFixed(1)}s`
                      : `${simpleElapsedSec.toFixed(1)}s / ${simpleCycleDurationSec.toFixed(1)}s`}
                  </span>
                </div>

                {mode === 'video' && videoTimeline.segments.length > 0 && (
                  <div
                    aria-label="Fracciones del vídeo"
                    className="flex h-7 w-full overflow-hidden rounded-md border border-neutral-300/60"
                  >
                    {videoTimeline.segments.map((seg, idx) => {
                      const pct =
                        (seg.durationSec / videoTimeline.totalDurationSec) * 100;
                      const isCurrent = videoEval.segmentIndex === idx;
                      const localElapsed = Math.max(
                        0,
                        Math.min(seg.durationSec, videoElapsedSec - seg.startSec)
                      );
                      const fillPct =
                        videoElapsedSec >= seg.endSec
                          ? 100
                          : videoElapsedSec <= seg.startSec
                          ? 0
                          : (localElapsed / seg.durationSec) * 100;

                      return (
                        <button
                          key={seg.scene.id}
                          type="button"
                          onClick={() => handleJumpToScene(idx)}
                          style={{ width: `${pct}%` }}
                          className={`relative flex items-center justify-between px-2 text-[11px] font-medium cursor-pointer border-r last:border-r-0 transition-colors overflow-hidden ${
                            darkStage
                              ? 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                              : 'border-neutral-200 bg-neutral-100 text-neutral-700 hover:bg-neutral-200/70'
                          }`}
                        >
                          <span
                            className={`absolute inset-y-0 left-0 pointer-events-none ${
                              isCurrent
                                ? 'bg-amber-500/25'
                                : darkStage
                                ? 'bg-neutral-700/40'
                                : 'bg-neutral-300/50'
                            }`}
                            style={{ width: `${fillPct}%` }}
                          />
                          <span className="relative z-10 truncate">
                            {idx + 1}. {seg.summaryText}
                          </span>
                          <span className="relative z-10 font-mono-tabular ml-1.5 opacity-70 shrink-0 hidden sm:inline">
                            {seg.durationSec.toFixed(1)}s
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <input
                  type="range"
                  aria-label="Posición del vídeo"
                  min={0}
                  max={
                    mode === 'video'
                      ? Math.max(0.1, videoTimeline.totalDurationSec)
                      : Math.max(0.1, simpleCycleDurationSec)
                  }
                  step={0.05}
                  value={mode === 'video' ? videoElapsedSec : simpleElapsedSec}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (mode === 'video') {
                      setVideoPlaying(false);
                      setVideoElapsedSec(val);
                    } else {
                      setSimplePlaying(false);
                      setSimpleElapsedSec(val);
                    }
                  }}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Stage Footer: Unboxed Metadata + Actions */}
          <div
            className={`mt-5 flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between ${
              darkStage ? 'border-neutral-800' : 'border-neutral-200'
            }`}
          >
            <div
              className={`flex flex-wrap items-center gap-2 text-xs sm:text-sm ${
                darkStage ? 'text-neutral-400' : 'text-neutral-600'
              }`}
            >
              <span className="font-mono-tabular">{built.columns} × 7 LEDs</span>
              <span aria-hidden="true">·</span>
              <span>{theme.label}</span>
              {mode === 'video' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {videoTimeline.totalDurationSec.toFixed(1)} s totales
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setWithHousing((prev) => !prev)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : withHousing
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {withHousing ? 'Panel sin marco' : 'Con carcasa'}
              </button>

              <button
                type="button"
                onClick={() => setDarkStage((prev) => !prev)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {darkStage ? 'Fondo claro' : 'Fondo estación'}
              </button>

              <button
                type="button"
                onClick={handleCopyPng}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar PNG</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PNG</span>
              </button>

              <button
                type="button"
                onClick={handlePreviewVideo}
                disabled={mp4Progress !== null || (mode === 'video' && scenes.length === 0)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-amber-400 hover:bg-neutral-800'
                    : 'border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {mp4Progress !== null ? `Render ${mp4Progress}%` : 'Ver vídeo MP4'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadMp4}
                disabled={mp4Progress !== null || (mode === 'video' && scenes.length === 0)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-amber-600 bg-amber-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {mp4Progress !== null ? `MP4 ${mp4Progress}%` : 'Descargar MP4'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pantalla completa</span>
              </button>
            </div>
          </div>

          {actionError && (
            <p className="mt-3 text-xs text-red-600" role="alert">
              {actionError}
            </p>
          )}
        </section>

        {/* Main Workspace Card */}
        <section
          aria-label="Configuración"
          className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 sm:p-7 space-y-6"
        >
          {/* MODE 1: CARTEL SENCILLO */}
          {mode === 'simple' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Textos en el cartel
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Escribe tu texto, muévelo con las flechas Izq / Der o añade varios textos a la vez.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Flechas del cartel"
                    className="inline-flex rounded-lg bg-neutral-100 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setArrowsEnabled(true)}
                      className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        arrowsEnabled
                          ? 'bg-white text-neutral-900 shadow-sm'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Con flechas
                    </button>
                    <button
                      type="button"
                      onClick={() => setArrowsEnabled(false)}
                      className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        !arrowsEnabled
                          ? 'bg-white text-neutral-900 shadow-sm'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Sin flechas
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddSimpleItem}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-amber-600 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir otro texto a la vez</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {simpleItems.map((item, idx) => (
                  <ItemRowEditor
                    key={item.id}
                    item={item}
                    index={idx}
                    canDelete={simpleItems.length > 1}
                    onChange={(patch) => handleUpdateSimpleItem(item.id, patch)}
                    onDelete={() => handleDeleteSimpleItem(item.id)}
                  />
                ))}
              </div>

              {/* Quick 1-click examples */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-500">
                  <span>Ejemplos:</span>
                  {PRESET_EXAMPLES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setSimpleItems([
                          {
                            id: simpleItems[0]?.id || 'simple-1',
                            kind: 'text',
                            text: preset,
                            align: 'center',
                            offsetCols: 0,
                            motion: 'static',
                            speedColsPerSec: 14,
                          },
                        ])
                      }
                      className="cursor-pointer py-1 transition-colors hover:text-neutral-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {!simpleHasDynamicItem && (
                  <div className="flex items-center gap-2 text-xs text-neutral-600">
                    <span>Duración en MP4:</span>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={0.5}
                      value={simpleStaticDurationSec}
                      onChange={(e) =>
                        setSimpleStaticDurationSec(Number(e.target.value))
                      }
                      className="w-24 accent-amber-600 cursor-pointer"
                    />
                    <span className="font-mono-tabular w-9">
                      {simpleStaticDurationSec.toFixed(1)}s
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE 2: VÍDEO POR PANTALLAS */}
          {mode === 'video' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Pantallas del vídeo ({scenes.length})
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Cada pantalla puede tener uno o varios textos a la vez y salir en orden en el MP4.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddScene('normal')}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir pantalla</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddScene('pause')}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
                  >
                    <span>+ Pausa apagada</span>
                  </button>
                </div>
              </div>

              {scenes.length === 0 ? (
                <div className="rounded-lg border border-dashed border-neutral-300 py-8 text-center">
                  <p className="text-sm text-neutral-600">
                    No hay pantallas en el vídeo.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAddScene('normal')}
                    className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir primera pantalla</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {scenes.map((scene, sIdx) => {
                    const isCurrent = videoEval.segmentIndex === sIdx;
                    const seg = videoTimeline.segments[sIdx];
                    const hasScrolling =
                      !scene.isPause &&
                      scene.items.some((it) => it.motion !== 'static');

                    return (
                      <div
                        key={scene.id}
                        className={`rounded-xl border p-4 transition-colors ${
                          isCurrent
                            ? 'border-amber-500 bg-amber-50/25'
                            : 'border-neutral-200 bg-white'
                        }`}
                      >
                        {/* Scene Header */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-200/80">
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleJumpToScene(sIdx)}
                              className={`font-mono-tabular inline-flex h-8 px-2.5 cursor-pointer items-center justify-center rounded-md text-xs font-semibold transition-colors ${
                                isCurrent
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                              }`}
                            >
                              Pantalla {sIdx + 1}
                            </button>
                            {seg && (
                              <span className="font-mono-tabular text-xs text-neutral-500">
                                {seg.durationSec.toFixed(1)} s
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!scene.isPause && (
                              <>
                                <div className="inline-flex rounded-md bg-neutral-100 p-0.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateScene(scene.id, {
                                        arrowPlacement: 'none',
                                      })
                                    }
                                    className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                      scene.arrowPlacement === 'none'
                                        ? 'bg-white text-neutral-900 shadow-sm'
                                        : 'text-neutral-600 hover:text-neutral-900'
                                    }`}
                                  >
                                    Sin flechas
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateScene(scene.id, {
                                        arrowPlacement: 'both',
                                      })
                                    }
                                    className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                      scene.arrowPlacement !== 'none'
                                        ? 'bg-white text-neutral-900 shadow-sm'
                                        : 'text-neutral-600 hover:text-neutral-900'
                                    }`}
                                  >
                                    Con flechas
                                  </button>
                                </div>

                                {scene.arrowPlacement !== 'none' && (
                                  <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 px-1 text-xs text-neutral-700 select-none">
                                    <input
                                      type="checkbox"
                                      checked={scene.blinkArrows}
                                      onChange={(e) =>
                                        handleUpdateScene(scene.id, {
                                          blinkArrows: e.target.checked,
                                        })
                                      }
                                      className="h-3.5 w-3.5 rounded border-neutral-300 text-amber-600 focus:ring-amber-600"
                                    />
                                    <span>Parpadeo</span>
                                  </label>
                                )}
                              </>
                            )}

                            <button
                              type="button"
                              onClick={() => handleMoveScene(sIdx, -1)}
                              disabled={sIdx === 0}
                              aria-label={`Subir pantalla ${sIdx + 1}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 disabled:opacity-35"
                            >
                              <ChevronUp className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveScene(sIdx, 1)}
                              disabled={sIdx === scenes.length - 1}
                              aria-label={`Bajar pantalla ${sIdx + 1}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 disabled:opacity-35"
                            >
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteScene(scene.id)}
                              aria-label={`Eliminar pantalla ${sIdx + 1}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {/* Scene Body */}
                        {scene.isPause ? (
                          <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-600">
                            <span>Pantalla apagada (transición limpia)</span>
                            <div className="flex items-center gap-2">
                              <span>Duración:</span>
                              <input
                                type="range"
                                min={0.2}
                                max={3}
                                step={0.1}
                                value={scene.durationSec}
                                onChange={(e) =>
                                  handleUpdateScene(scene.id, {
                                    durationSec: Number(e.target.value),
                                  })
                                }
                                className="w-28 accent-amber-600 cursor-pointer"
                              />
                              <span className="font-mono-tabular w-9">
                                {scene.durationSec.toFixed(1)}s
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-3 space-y-3">
                            {scene.items.map((item, iIdx) => (
                              <ItemRowEditor
                                key={item.id}
                                item={item}
                                index={iIdx}
                                canDelete={scene.items.length > 1}
                                onChange={(patch) =>
                                  handleUpdateSceneItem(scene.id, item.id, patch)
                                }
                                onDelete={() =>
                                  handleDeleteSceneItem(scene.id, item.id)
                                }
                              />
                            ))}

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <button
                                type="button"
                                onClick={() => handleAddItemToScene(scene.id)}
                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 whitespace-nowrap shrink-0"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Añadir otro texto en esta pantalla</span>
                              </button>

                              {!hasScrolling && (
                                <div className="flex items-center gap-2 text-xs text-neutral-600">
                                  <span>Duración en pantalla:</span>
                                  <input
                                    type="range"
                                    min={0.5}
                                    max={12}
                                    step={0.5}
                                    value={scene.durationSec}
                                    onChange={(e) =>
                                      handleUpdateScene(scene.id, {
                                        durationSec: Number(e.target.value),
                                      })
                                    }
                                    className="w-28 accent-amber-600 cursor-pointer"
                                  />
                                  <span className="font-mono-tabular w-10 text-neutral-800 font-medium">
                                    {scene.durationSec.toFixed(1)}s
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MODE 3: VARIOS A LA VEZ (ZIP) */}
          {mode === 'batch' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Lista de indicadores ({batchItems.length})
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Edita cada fila o pega varios nombres abajo para descargarlos todos juntos en un ZIP.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddSingleBatchRow}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir fila</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    disabled={validBatchCount === 0 || zipProgress !== null}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {zipProgress
                        ? `Empaquetando ${zipProgress.done}/${zipProgress.total}...`
                        : `Descargar ZIP (${validBatchCount} PNG)`}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <label
                    htmlFor="bulk-lines"
                    className="block text-xs font-medium text-neutral-700 mb-1.5"
                  >
                    Pegar varios nombres a la vez (uno por línea)
                  </label>
                  <textarea
                    id="bulk-lines"
                    rows={3}
                    value={bulkDraft}
                    onChange={(e) => setBulkDraft(e.target.value)}
                    placeholder={'DIAGONAL\nPASSEIG DE GRÀCIA\nMARÍA\nANDÉN 2'}
                    className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-amber-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddBatchLines}
                  disabled={bulkDraft.trim().length === 0}
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-600 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Añadir líneas</span>
                </button>
              </div>

              {batchItems.length > 0 && (
                <div className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 overflow-hidden">
                  {batchItems.map((row, index) => {
                    const rowArrows: ArrowPlacement =
                      row.arrowOverride === 'both'
                        ? 'both'
                        : row.arrowOverride === 'none'
                        ? 'none'
                        : globalArrowPlacement;
                    const rowBuilt = buildLedMatrix({
                      text: row.text,
                      uppercase,
                      arrowPlacement: rowArrows,
                      arrowDirection,
                      minColumns,
                      autoExpand,
                    });
                    const isSelected = activeBatchItem?.id === row.id;

                    return (
                      <div
                        key={row.id}
                        onClick={() => setSelectedBatchId(row.id)}
                        className={`flex flex-col gap-3 p-3.5 transition-colors lg:flex-row lg:items-center ${
                          isSelected ? 'bg-amber-50/50' : 'bg-white hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="font-mono-tabular w-6 text-xs font-medium text-neutral-400 shrink-0">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <input
                            type="text"
                            value={row.text}
                            onChange={(e) =>
                              handleUpdateBatchRow(row.id, { text: e.target.value })
                            }
                            placeholder="Nombre..."
                            aria-label={`Texto del indicador ${index + 1}`}
                            className="w-full min-w-0 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                          />
                        </div>

                        <div className="w-full lg:w-[320px] xl:w-[380px] shrink-0 overflow-hidden rounded-sm">
                          <LedBoardCanvas
                            grid={rowBuilt.grid}
                            theme={theme}
                            withBottomLip={true}
                            withHousing={false}
                            className="w-full"
                          />
                        </div>

                        <div
                          className="flex items-center justify-between gap-2 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex rounded-md bg-neutral-100 p-0.5">
                            {(
                              [
                                { val: 'inherit', label: 'Global' },
                                { val: 'both', label: 'Con flechas' },
                                { val: 'none', label: 'Sin flechas' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() =>
                                  handleUpdateBatchRow(row.id, {
                                    arrowOverride: opt.val,
                                  })
                                }
                                className={`min-h-[34px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                  row.arrowOverride === opt.val
                                    ? 'bg-white text-neutral-900 shadow-sm'
                                    : 'text-neutral-600 hover:text-neutral-900'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveBatchRow(row.id)}
                            aria-label={`Eliminar indicador ${index + 1}`}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Collapsible Panel Appearance & Hardware Options */}
          <div className="pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={() => setShowHardwareOptions((prev) => !prev)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-semibold text-neutral-700 hover:text-neutral-900"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>
                {showHardwareOptions
                  ? 'Ocultar ajustes del panel (color, tamaño, flechas)'
                  : 'Ajustes del panel (color LED, tamaño, dirección de flechas, mayúsculas)'}
              </span>
              {showHardwareOptions ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {showHardwareOptions && (
              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-2">
                      Color de los LEDs
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {Object.values(LED_COLOR_THEMES).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setThemeId(item.id)}
                          className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            themeId === item.id
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full ring-1 ring-black/15 shrink-0"
                            style={{ backgroundColor: item.swatch }}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-2">
                      Ancho del panel
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { value: 'auto', label: 'Automático (mín. 97)' },
                          { value: '97', label: '97 cols (foto)' },
                          { value: '72', label: '72 cols' },
                          { value: '128', label: '128 cols' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setWidthPreset(opt.value)}
                          className={`min-h-[40px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            widthPreset === opt.value
                              ? 'border-amber-600 bg-amber-50 text-amber-900'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-2">
                      Dirección de las flechas
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {DIRECTION_OPTIONS.map(({ value, label, Icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setArrowDirection(value)}
                          className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            arrowDirection === value
                              ? 'border-amber-600 bg-amber-50 text-amber-900'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {mode !== 'video' && (
                    <div>
                      <span className="block text-xs font-medium text-neutral-700 mb-2">
                        Posición de las flechas
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            { value: 'both', label: 'Ambos lados' },
                            { value: 'left', label: 'Solo izquierda' },
                            { value: 'right', label: 'Solo derecha' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setArrowSide(opt.value)}
                            className={`min-h-[40px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              arrowSide === opt.value
                                ? 'border-amber-600 bg-amber-50 text-amber-900'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-5 pt-1">
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 select-none">
                      <input
                        type="checkbox"
                        checked={uppercase}
                        onChange={(e) => setUppercase(e.target.checked)}
                        className="h-4 w-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-600"
                      />
                      <span>Mayúsculas automáticas</span>
                    </label>

                    {mode !== 'video' && (
                      <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 select-none">
                        <input
                          type="checkbox"
                          checked={blinkArrows}
                          onChange={(e) => setBlinkArrows(e.target.checked)}
                          className="h-4 w-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-600"
                        />
                        <span>Parpadeo de flechas</span>
                      </label>
                    )}

                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-neutral-500">MP4:</span>
                      <div className="inline-flex rounded-md bg-neutral-100 p-0.5">
                        {(
                          [
                            { value: 1, label: '1 ciclo' },
                            { value: 2, label: '2 ciclos' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setVideoLoops(opt.value)}
                            className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              videoLoops === opt.value
                                ? 'bg-white text-neutral-900 shadow-sm'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Real MP4 Video Preview Modal */}
      {previewVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Previsualización del vídeo generado"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-4xl rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-800">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Previsualización del vídeo ({previewVideo.extension.toUpperCase()})
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5 font-mono-tabular">
                  Duración: {previewVideo.durationSec.toFixed(1)} s · 30 fps
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                aria-label="Cerrar previsualización"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-lg bg-black border border-neutral-800">
              <video
                src={previewVideo.url}
                controls
                autoPlay
                loop
                playsInline
                className="block w-full h-auto"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-800 whitespace-nowrap shrink-0"
              >
                Seguir editando
              </button>
              <button
                type="button"
                onClick={() => triggerDownload(previewVideo.blob, previewVideo.filename)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Descargar {previewVideo.extension.toUpperCase()}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Station View */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Indicador a pantalla completa"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-4 sm:p-10"
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="absolute right-4 top-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
            <span>Salir</span>
          </button>

          <div className="w-full max-w-[1400px]">
            <LedBoardCanvas
              grid={built.grid}
              theme={theme}
              withBottomLip={true}
              withHousing={withHousing}
              className="w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}
