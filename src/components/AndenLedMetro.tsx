import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';

/* ───────────── Fuente de puntos 5x7 (cada glifo son 7 filas; '#' = punto encendido) ───────────── */
const G: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ':': ['.', '#', '#', '.', '#', '#', '.'],
  '.': ['.', '.', '.', '.', '.', '##', '##'],
  ',': ['.', '.', '.', '.', '##', '#.', '#.'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '!': ['#', '#', '#', '#', '#', '.', '#'],
  ' ': ['...', '...', '...', '...', '...', '...', '...'],
};

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/·/g, '.')
    .toUpperCase();
}

/** Columnas de puntos (7 filas) de un texto, con 1 columna de separación entre letras. */
function columnas(texto: string): boolean[][] {
  const cols: boolean[][] = [];
  const t = normalizar(texto);
  for (let i = 0; i < t.length; i++) {
    const glifo = G[t[i]] ?? G[' '];
    for (let x = 0; x < glifo[0].length; x++) {
      cols.push(glifo.map((fila) => fila[x] === '#'));
    }
    if (i < t.length - 1) cols.push(new Array(7).fill(false));
  }
  return cols;
}

/* ───────────── Configuración ───────────── */
export interface FilaAnden {
  hora: string;
  linea: string;
  destino: string;
}

export interface AndenConfig {
  filas: FilaAnden[];
  aviso: string;
  cabHora: string;
  cabLinea: string;
  cabDestino: string;
  color: 'rojo' | 'ambar';
  puntosApagados: boolean;
}

const CONFIG_INICIAL: AndenConfig = {
  filas: [
    { hora: '14:00', linea: '2', destino: 'Llíria' },
    { hora: '14:06', linea: '2', destino: 'Paterna' },
    { hora: '14:11', linea: '1', destino: 'Bétera' },
    { hora: '14:17', linea: '2', destino: 'Llíria' },
  ],
  aviso: 'Obres de 10:00-13:00.',
  cabHora: 'HORA',
  cabLinea: 'LÍNIA',
  cabDestino: 'DESTINACIÓ',
  color: 'rojo',
  puntosApagados: true,
};

const COLORES = {
  rojo: { on: '#FF2A1F', glow: 'rgba(255,42,31,0.85)', off: 'rgba(120,28,24,0.34)' },
  ambar: { on: '#FF9A24', glow: 'rgba(255,154,36,0.85)', off: 'rgba(120,76,18,0.34)' },
} as const;

/* ───────────── Dibujo ───────────── */
const PITCH = 6; // px lógicos por punto
const COLS = 145; // columnas de la zona LED
const FILAS_TEXTO = 5; // 4 trenes + aviso
const ALTO_FILA = 10; // 7 puntos + 3 de separación
const BISEL = 26;
const MARGEN = 14;
const CABECERA = 38;
const ZONA_W = COLS * PITCH;
const ZONA_H = FILAS_TEXTO * ALTO_FILA * PITCH + 2 * 14;
const LOGICAL_W = ZONA_W + 2 * (BISEL + MARGEN);
const LOGICAL_H = CABECERA + ZONA_H + 2 * BISEL;

// Columna inicial de cada campo (en puntos)
const COL_HORA = 3;
const COL_LINEA = 36;
const COL_DESTINO = 50;

export interface AndenFrame {
  filas?: FilaAnden[];
  /** Desplazamiento (en columnas) del aviso; undefined = aviso fijo */
  avisoDesplaz?: number;
  /** Fila 0 apagada (parpadeo de llegada) */
  ocultarPrimera?: boolean;
}

/** Ancho visible del aviso, en columnas */
const AVISO_COLS = COLS - 3;

export function dibujarAnden(
  canvas: HTMLCanvasElement,
  cfg: AndenConfig,
  escala: number,
  frame: AndenFrame = {}
) {
  canvas.width = Math.round(LOGICAL_W * escala);
  canvas.height = Math.round(LOGICAL_H * escala);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Carcasa
  const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  grad.addColorStop(0, '#0d0e10');
  grad.addColorStop(1, '#050506');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(0, 0, LOGICAL_W, LOGICAL_H, 14);
  ctx.fill();
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pantalla
  const sx = BISEL;
  const sy = BISEL;
  const sw = LOGICAL_W - 2 * BISEL;
  const sh = LOGICAL_H - 2 * BISEL;
  ctx.fillStyle = '#050506';
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 6);
  ctx.fill();

  // Cabecera con rótulos
  ctx.fillStyle = '#34363b';
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, CABECERA, [6, 6, 0, 0]);
  ctx.fill();
  const zx = sx + MARGEN;
  const zy = sy + CABECERA + 14;
  ctx.fillStyle = '#E8E9EC';
  ctx.font = '700 15px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const cy = sy + CABECERA / 2;
  ctx.fillText(cfg.cabHora, zx + COL_HORA * PITCH, cy);
  ctx.fillText(cfg.cabLinea, zx + (COL_LINEA - 4) * PITCH, cy);
  ctx.fillText(cfg.cabDestino, zx + COL_DESTINO * PITCH, cy);

  const col = COLORES[cfg.color];
  const r = PITCH * 0.36;

  // Puntos apagados
  if (cfg.puntosApagados) {
    ctx.fillStyle = col.off;
    ctx.beginPath();
    // Rejilla continua que cubre toda la zona bajo la cabecera (alineada con los LED encendidos)
    const x0 = Math.ceil((sx + 4 - zx) / PITCH);
    const x1 = Math.floor((sx + sw - 4 - zx) / PITCH);
    const y0 = Math.ceil((sy + CABECERA + 4 - zy) / PITCH);
    const y1 = Math.floor((sy + sh - 4 - zy) / PITCH);
    for (let gy = y0; gy <= y1; gy++) {
      for (let gx = x0; gx <= x1; gx++) {
        const px = zx + gx * PITCH + PITCH / 2;
        const py = zy + gy * PITCH + PITCH / 2;
        ctx.moveTo(px + r, py);
        ctx.arc(px, py, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }

  // Puntos encendidos (con resplandor)
  const pintar = (texto: string, colIni: number, fila: number, maxCols: number) => {
    const cols = columnas(texto).slice(0, maxCols);
    for (let x = 0; x < cols.length; x++) {
      for (let y = 0; y < 7; y++) {
        if (!cols[x][y]) continue;
        const px = zx + (colIni + x) * PITCH + PITCH / 2;
        const py = zy + (fila * ALTO_FILA + y) * PITCH + PITCH / 2;
        ctx.moveTo(px + r, py);
        ctx.arc(px, py, r, 0, Math.PI * 2);
      }
    }
  };

  ctx.save();
  ctx.fillStyle = col.on;
  ctx.shadowColor = col.glow;
  ctx.shadowBlur = 4;
  ctx.beginPath();
  (frame.filas ?? cfg.filas).slice(0, 4).forEach((fila, i) => {
    if (i === 0 && frame.ocultarPrimera) return;
    if (!fila.hora.trim() && !fila.linea.trim() && !fila.destino.trim()) return;
    pintar(fila.hora, COL_HORA, i, COL_LINEA - COL_HORA - 2);
    pintar(fila.linea, COL_LINEA, i, COL_DESTINO - COL_LINEA - 2);
    pintar(fila.destino, COL_DESTINO, i, COLS - COL_DESTINO - 1);
  });
  if (frame.avisoDesplaz === undefined) {
    pintar(cfg.aviso, 2, 4, AVISO_COLS);
  } else {
    const vacio = new Array(7).fill(false);
    const cols = [
      ...Array.from({ length: AVISO_COLS }, () => vacio),
      ...columnas(cfg.aviso),
      ...Array.from({ length: AVISO_COLS }, () => vacio),
    ];
    const ini = frame.avisoDesplaz % Math.max(1, cols.length - AVISO_COLS);
    for (let x = 0; x < AVISO_COLS; x++) {
      const c = cols[ini + x];
      if (!c) continue;
      for (let y = 0; y < 7; y++) {
        if (!c[y]) continue;
        const px = zx + (2 + x) * PITCH + PITCH / 2;
        const py = zy + (4 * ALTO_FILA + y) * PITCH + PITCH / 2;
        ctx.moveTo(px + r, py);
        ctx.arc(px, py, r, 0, Math.PI * 2);
      }
    }
  }
  ctx.fill();
  ctx.restore();

  // Reflejo suave del cristal
  const brillo = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
  brillo.addColorStop(0, 'rgba(255,255,255,0.06)');
  brillo.addColorStop(0.45, 'rgba(255,255,255,0)');
  ctx.fillStyle = brillo;
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 6);
  ctx.fill();
}

/* ───────────── Animación ───────────── */
const CICLO_MS = 4500; // cada cuánto sale un tren
const COL_MS = 90; // velocidad del aviso (ms por columna)

function aMinutos(h: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(h.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}
function deMinutos(min: number): string {
  const t = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

/** Trenes visibles tras `n` salidas: el primero se va, suben los demás y entra uno nuevo. */
function trenesTras(filas: FilaAnden[], n: number): FilaAnden[] {
  const base = filas.slice(0, 4);
  const mins = base.map((f) => aMinutos(f.hora));
  const validos = mins.every((m) => m !== null) && base.length > 0;
  const periodo = validos
    ? (mins[mins.length - 1] as number) - (mins[0] as number) + 6
    : 0;
  return base.map((_, k) => {
    const idx = n + k;
    const orig = base[idx % base.length];
    if (!validos) return orig;
    const vuelta = Math.floor(idx / base.length);
    return { ...orig, hora: deMinutos((mins[idx % base.length] as number) + vuelta * periodo) };
  });
}

function frameEn(cfg: AndenConfig, t: number): AndenFrame {
  const resto = CICLO_MS - (t % CICLO_MS);
  return {
    filas: trenesTras(cfg.filas, Math.floor(t / CICLO_MS)),
    avisoDesplaz: Math.floor(t / COL_MS),
    ocultarPrimera: resto < 1500 && Math.floor(resto / 300) % 2 === 0,
  };
}

/** Exporta la animación a MP4 (WebCodecs + mp4-muxer). */
async function exportarMp4(cfg: AndenConfig, onProgreso: (p: number) => void): Promise<Blob> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    throw new Error('Tu navegador no soporta la exportación a MP4 (usa Chrome o Edge).');
  }
  const FPS = 25;
  const DURACION_S = (CICLO_MS * 4) / 1000;
  const total = FPS * DURACION_S;
  const canvas = document.createElement('canvas');
  dibujarAnden(canvas, cfg, 2);
  const w = canvas.width - (canvas.width % 2);
  const h = canvas.height - (canvas.height % 2);
  const candidatos = [
    { codec: 'avc1.640033', mux: 'avc' as const },
    { codec: 'avc1.4d002a', mux: 'avc' as const },
    { codec: 'avc1.42001f', mux: 'avc' as const },
    { codec: 'vp09.00.10.08', mux: 'vp9' as const },
  ];
  let elegido: (typeof candidatos)[number] | null = null;
  for (const c of candidatos) {
    try {
      const r = await VideoEncoder.isConfigSupported({ codec: c.codec, width: w, height: h, bitrate: 8_000_000, framerate: FPS });
      if (r.supported) { elegido = c; break; }
    } catch { /* siguiente */ }
  }
  if (!elegido) throw new Error('No hay códec de vídeo disponible en este navegador.');
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({ target, video: { codec: elegido.mux, width: w, height: h }, fastStart: 'in-memory' });
  let fallo: Error | null = null;
  const enc = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => { fallo = e instanceof Error ? e : new Error(String(e)); },
  });
  enc.configure({ codec: elegido.codec, width: w, height: h, bitrate: 8_000_000, framerate: FPS });
  const dur = Math.round(1_000_000 / FPS);
  for (let i = 0; i < total; i++) {
    if (fallo) throw fallo;
    dibujarAnden(canvas, cfg, 2, frameEn(cfg, (i / FPS) * 1000));
    const fr = new VideoFrame(canvas, { timestamp: i * dur, duration: dur });
    enc.encode(fr, { keyFrame: i % FPS === 0 });
    fr.close();
    if (enc.encodeQueueSize > 12) await enc.flush();
    if (i % 5 === 0) { onProgreso(Math.round(((i + 1) / total) * 100)); await new Promise((r) => setTimeout(r, 0)); }
  }
  await enc.flush();
  enc.close();
  if (fallo) throw fallo;
  muxer.finalize();
  return new Blob([target.buffer], { type: 'video/mp4' });
}

/* ───────────── Pantalla ───────────── */
const campo =
  'mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus-visible:outline-2 focus-visible:outline-amber-600';

export function AndenLedMetro() {
  const [cfg, setCfg] = useState<AndenConfig>(CONFIG_INICIAL);
  const [animar, setAnimar] = useState(true);
  const [mp4, setMp4] = useState<{ p: number; err?: string } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!animar) {
      dibujarAnden(canvas, cfg, 2);
      return;
    }
    const t0 = performance.now();
    let ultimo = '';
    const id = window.setInterval(() => {
      const f = frameEn(cfg, performance.now() - t0);
      const clave = `${f.filas?.[0]?.hora}|${f.avisoDesplaz}|${f.ocultarPrimera}`;
      if (clave === ultimo) return;
      ultimo = clave;
      dibujarAnden(canvas, cfg, 2, f);
    }, 40);
    return () => window.clearInterval(id);
  }, [cfg, animar]);

  const setFila = (i: number, patch: Partial<FilaAnden>) =>
    setCfg((c) => ({
      ...c,
      filas: c.filas.map((f, k) => (k === i ? { ...f, ...patch } : f)),
    }));

  const descargarMp4 = async () => {
    setMp4({ p: 0 });
    try {
      const blob = await exportarMp4(cfg, (p) => setMp4({ p }));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'anden-metrovalencia.mp4';
      a.click();
      URL.revokeObjectURL(url);
      setMp4(null);
    } catch (e) {
      setMp4({ p: 0, err: e instanceof Error ? e.message : 'No se pudo exportar el MP4.' });
    }
  };

  const descargar = () => {
    const off = document.createElement('canvas');
    dibujarAnden(off, cfg, 3);
    off.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'anden-metrovalencia.png';
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <section
        aria-label="Vista previa del indicador de andén"
        className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Indicador LED de andén de Metrovalencia"
          className="block h-auto w-full"
        />
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
        <h2 className="text-sm font-bold text-neutral-900">Indicador de andén</h2>

        <div className="mt-3 flex flex-col gap-3">
          {cfg.filas.map((f, i) => (
            <fieldset key={i} className="rounded-lg border border-neutral-200 p-3">
              <legend className="px-1 text-xs font-semibold text-neutral-600">Tren {i + 1}</legend>
              <div className="grid grid-cols-[84px_64px_1fr] gap-2">
                <label className="text-xs font-medium text-neutral-700">
                  Hora
                  <input type="text" maxLength={5} value={f.hora}
                    onChange={(e) => setFila(i, { hora: e.target.value })} className={campo} />
                </label>
                <label className="text-xs font-medium text-neutral-700">
                  Línea
                  <input type="text" maxLength={2} value={f.linea}
                    onChange={(e) => setFila(i, { linea: e.target.value })} className={campo} />
                </label>
                <label className="text-xs font-medium text-neutral-700">
                  Destino
                  <input type="text" maxLength={16} value={f.destino}
                    onChange={(e) => setFila(i, { destino: e.target.value })} className={campo} />
                </label>
              </div>
            </fieldset>
          ))}
        </div>

        <label className="mt-4 block text-sm font-medium text-neutral-700">
          Aviso (fila de abajo)
          <input type="text" maxLength={46} value={cfg.aviso}
            onChange={(e) => setCfg((c) => ({ ...c, aviso: e.target.value }))} className={campo} />
        </label>

        <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-medium text-neutral-700">
          <label>
            Rótulo 1
            <input type="text" maxLength={8} value={cfg.cabHora}
              onChange={(e) => setCfg((c) => ({ ...c, cabHora: e.target.value }))} className={campo} />
          </label>
          <label>
            Rótulo 2
            <input type="text" maxLength={8} value={cfg.cabLinea}
              onChange={(e) => setCfg((c) => ({ ...c, cabLinea: e.target.value }))} className={campo} />
          </label>
          <label>
            Rótulo 3
            <input type="text" maxLength={14} value={cfg.cabDestino}
              onChange={(e) => setCfg((c) => ({ ...c, cabDestino: e.target.value }))} className={campo} />
          </label>
        </div>

        <div className="mt-4">
          <span className="text-sm font-medium text-neutral-700">Color de los LED</span>
          <div className="mt-1 inline-flex rounded-lg border border-neutral-200 bg-white p-1" role="group" aria-label="Color de los LED">
            {([['rojo', 'Rojo'], ['ambar', 'Ámbar']] as const).map(([id, l]) => (
              <button
                key={id}
                type="button"
                aria-pressed={cfg.color === id}
                onClick={() => setCfg((c) => ({ ...c, color: id }))}
                className={`min-h-[34px] cursor-pointer rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-amber-600 ${
                  cfg.color === id ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <span className="text-sm font-medium text-neutral-700">Animación</span>
          <div className="mt-1 inline-flex rounded-lg border border-neutral-200 bg-white p-1" role="group" aria-label="Animación">
            {([[true, 'Activada'], [false, 'Pausada']] as const).map(([v, l]) => (
              <button
                key={l}
                type="button"
                aria-pressed={animar === v}
                onClick={() => setAnimar(v)}
                className={`min-h-[34px] cursor-pointer rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-amber-600 ${
                  animar === v ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Sale un tren cada pocos segundos, el primero parpadea al llegar y el aviso se desplaza. El PNG descarga el panel sin animar.
          </p>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm font-medium text-neutral-700">
          <input type="checkbox" checked={cfg.puntosApagados}
            onChange={(e) => setCfg((c) => ({ ...c, puntosApagados: e.target.checked }))} />
          Mostrar puntos apagados
        </label>

        <button
          type="button"
          onClick={descargar}
          className="mt-6 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Descargar PNG
        </button>
        <button
          type="button"
          onClick={descargarMp4}
          disabled={mp4 !== null && !mp4.err}
          className="mt-2 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {mp4 && !mp4.err ? `Generando MP4… ${mp4.p}%` : 'Descargar MP4 (18 s)'}
        </button>
        {mp4?.err && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {mp4.err}
          </p>
        )}
        <button
          type="button"
          onClick={() => setCfg(CONFIG_INICIAL)}
          className="mt-2 min-h-[36px] w-full cursor-pointer rounded-lg text-sm font-medium text-neutral-600 hover:bg-neutral-100"
        >
          Restablecer
        </button>
      </section>
    </div>
  );
}
