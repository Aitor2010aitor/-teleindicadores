import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';

/* ───────────── Letra de puntos 5x7 (bits: 16 = columna izquierda) ───────────── */
const F: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  '0': [14, 17, 19, 21, 25, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '2': [14, 17, 1, 2, 4, 8, 31],
  '3': [31, 2, 4, 2, 1, 17, 14], '4': [2, 6, 10, 18, 31, 2, 2], '5': [31, 16, 30, 1, 1, 17, 14],
  '6': [6, 8, 16, 30, 17, 17, 14], '7': [31, 1, 2, 4, 8, 8, 8], '8': [14, 17, 17, 14, 17, 17, 14],
  '9': [14, 17, 17, 15, 1, 2, 12],
  ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8],
  ':': [0, 12, 12, 0, 12, 12, 0], '-': [0, 0, 0, 31, 0, 0, 0], '/': [1, 1, 2, 4, 8, 16, 16],
  "'": [12, 4, 8, 0, 0, 0, 0], '!': [4, 4, 4, 4, 4, 0, 4],
  m: [0, 0, 26, 21, 21, 17, 17], i: [4, 0, 12, 4, 4, 4, 14], n: [0, 0, 22, 25, 17, 17, 17],
};
// acentos: letra base + marca encima (1 aguda, 2 grave, 3 cedilla)
const ACC: Record<string, [string, number]> = {
  'Ó': ['O', 1], 'Ò': ['O', 2], 'Á': ['A', 1], 'À': ['A', 2], 'É': ['E', 1], 'È': ['E', 2],
  'Í': ['I', 1], 'Ú': ['U', 1], 'Ç': ['C', 3], 'Ñ': ['N', 4],
};
const glif = (c: string) => F[c] ?? F[c.toUpperCase()] ?? (ACC[c] && F[ACC[c][0]]) ?? F[' '];
const amplada = (s: string) => s.length * 6;

/* ───────────── Matriz ───────────── */
const W = 152;
const H = 31;
const COL_LINIA = 1;
const AMPLE_LINIA = 15;
const COL_DESTI = 18;
const FILES = [3, 12];
const FILA_MSG = 22;

function escriu(p: Uint8Array, text: string, x: number, y: number, x0 = 0, x1 = W) {
  for (let k = 0; k < text.length; k++) {
    const g = glif(text[k]);
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++) {
        const px = x + k * 6 + c;
        const py = y + r;
        if (px < x0 || px >= x1 || py < 0 || py >= H) continue;
        if (g[r] & (16 >> c)) p[py * W + px] = 1;
      }
    const a = ACC[text[k]];
    if (a) {
      const marca =
        a[1] === 1 ? [[3, -2], [2, -1]] : a[1] === 2 ? [[1, -2], [2, -1]] : a[1] === 4 ? [[1, -2], [2, -2], [3, -2]] : [[2, 7], [3, 8]];
      for (const [c, r] of marca) {
        const px = x + k * 6 + c;
        const py = y + r;
        if (px >= x0 && px < x1 && py >= 0 && py < H) p[py * W + px] = 1;
      }
    }
  }
}

/* ───────────── Configuración ───────────── */
export interface TrenMinutos {
  linia: string;
  desti: string;
  minuts: number;
}

export interface AndenMinutosConfig {
  trens: TrenMinutos[];
  seguents: string; // una por línea: "7 TORRENT AVINGUDA"
  missatge: string;
  capLinia: string;
  capDesti: string;
}

const CONFIG_INICIAL: AndenMinutosConfig = {
  trens: [
    { linia: '7', desti: 'TORRENT AVINGUDA', minuts: 6 },
    { linia: '2', desti: 'TORRENT AVINGUDA', minuts: 8 },
  ],
  seguents: '7 TORRENT AVINGUDA\n2 TORRENT AVINGUDA\n1 VILLANUEVA DE CASTELLÓN\n3 AEROPORT',
  missatge: 'RECORDE VALIDAR EL SEU TÍTOL DE TRANSPORT. BON VIATGE.',
  capLinia: 'LINIA',
  capDesti: 'DESTINACIÓ',
};

interface TrenViu {
  linia: string;
  desti: string;
  seg: number;
}

function parseSeguents(txt: string): { linia: string; desti: string }[] {
  return txt
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(\S+)\s+(.+)$/);
      return m ? { linia: m[1].toUpperCase(), desti: m[2].toUpperCase() } : { linia: '', desti: l.toUpperCase() };
    });
}

/* ───────────── Dibujo ───────────── */
const CEL = 8; // píxeles por punto en la imagen
const MARGEN = 22;
const CABECERA = 44;

function pintaPunts(trens: TrenViu[], missatge: string, desp: number, tMs: number): Uint8Array {
  const p = new Uint8Array(W * H);
  trens.slice(0, 2).forEach((tr, i) => {
    const y = FILES[i];
    const min = Math.ceil(tr.seg / 60);
    escriu(p, tr.linia, COL_LINIA + Math.round((AMPLE_LINIA - (amplada(tr.linia) - 1)) / 2), y);
    const temps = min <= 0 ? 'ARA' : `${min} min`;
    const visible = !(min <= 1 && Math.floor(tMs / 500) % 2); // parpadea en el último minuto
    const xT = W - 2 - amplada(temps);
    escriu(p, tr.desti, COL_DESTI, y, 0, xT - 4);
    if (visible) escriu(p, temps, xT + 1, y);
  });
  const txt = missatge.toUpperCase() + '      ';
  const total = amplada(txt);
  const x = W - (desp % (total + W));
  escriu(p, txt, Math.floor(x), FILA_MSG, 1, W - 1);
  return p;
}

function dibuixa(cv: HTMLCanvasElement, p: Uint8Array, cfg: AndenMinutosConfig) {
  const ancho = W * CEL + MARGEN * 2;
  const alto = H * CEL + MARGEN + CABECERA;
  if (cv.width !== ancho) cv.width = ancho;
  if (cv.height !== alto) cv.height = alto;
  const ctx = cv.getContext('2d')!;
  // marco negro
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, ancho, alto);
  // cabeceras impresas en blanco
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Arial, Helvetica, sans-serif';
  ctx.textBaseline = 'alphabetic';
  const yCab = CABECERA - 11;
  ctx.textAlign = 'center';
  ctx.fillText(cfg.capLinia, MARGEN + (COL_LINIA + AMPLE_LINIA / 2) * CEL, yCab);
  ctx.textAlign = 'left';
  ctx.fillText(cfg.capDesti, MARGEN + COL_DESTI * CEL, yCab);
  // matriz
  const ox = MARGEN;
  const oy = CABECERA;
  ctx.fillStyle = '#050302';
  ctx.fillRect(ox, oy, W * CEL, H * CEL);
  const r = CEL * 0.36;
  const capa = (encendido: boolean, color: string, radio: number) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (!!p[y * W + x] === encendido) {
          const cx = ox + (x + 0.5) * CEL;
          const cy = oy + (y + 0.5) * CEL;
          ctx.moveTo(cx + radio, cy);
          ctx.arc(cx, cy, radio, 0, Math.PI * 2);
        }
    ctx.fill();
  };
  capa(false, '#2a1803', r);
  capa(true, 'rgba(255,140,0,0.22)', r * 1.7);
  capa(true, '#ffa200', r * 1.05);
}

/* ───────────── Pantalla ───────────── */
const campo =
  'mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus-visible:outline-2 focus-visible:outline-amber-600';

export function AndenMinutosMetro() {
  const [cfg, setCfg] = useState<AndenMinutosConfig>(CONFIG_INICIAL);
  const [rapid, setRapid] = useState(false);
  const [reinici, setReinici] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cfgRef = useRef(cfg);
  const rapidRef = useRef(rapid);
  cfgRef.current = cfg;
  rapidRef.current = rapid;

  // la simulación se reinicia al cambiar los trenes o al pulsar "Reiniciar"
  const clauTrens = JSON.stringify(cfg.trens);
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const nouTren = (trens: TrenViu[]): TrenViu => {
      const base = trens.length ? trens[trens.length - 1].seg : 0;
      const llista = parseSeguents(cfgRef.current.seguents);
      const s = llista.length ? llista[Math.floor(Math.random() * llista.length)] : { linia: '', desti: '' };
      return { ...s, seg: base + (3 + Math.floor(Math.random() * 6)) * 60 };
    };
    const trens: TrenViu[] = cfgRef.current.trens.map((t) => ({
      linia: t.linia.toUpperCase(),
      desti: t.desti.toUpperCase(),
      seg: Math.max(0, t.minuts) * 60,
    }));
    while (trens.length < 3) trens.push(nouTren(trens));
    let desp = 0;
    let ultim = performance.now();
    let raf = 0;
    const bucle = (t: number) => {
      const dt = Math.min((t - ultim) / 1000, 0.1);
      ultim = t;
      const f = rapidRef.current ? 30 : 1;
      for (const tr of trens) tr.seg -= dt * f;
      if (trens[0].seg < -20) {
        trens.shift();
        trens.push(nouTren(trens));
      }
      desp += dt * 32;
      dibuixa(cv, pintaPunts(trens, cfgRef.current.missatge, desp, t), cfgRef.current);
      raf = requestAnimationFrame(bucle);
    };
    raf = requestAnimationFrame(bucle);
    return () => cancelAnimationFrame(raf);
  }, [clauTrens, reinici]);

  const setTren = (i: number, patch: Partial<TrenMinutos>) =>
    setCfg((c) => ({ ...c, trens: c.trens.map((t, k) => (k === i ? { ...t, ...patch } : t)) }));

  const descargarPng = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    cv.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'anden-minutos-metrovalencia.png';
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <section
        aria-label="Vista previa del panel de andén con minutos"
        className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Panel LED de andén de Metrovalencia con minutos de espera"
          className="block h-auto w-full rounded-md"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={rapid}
            onClick={() => setRapid((v) => !v)}
            className={`min-h-[40px] cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              rapid ? 'border-amber-500 bg-amber-500 text-neutral-900' : 'border-neutral-300 text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            Acelerar el tiempo (x30)
          </button>
          <button
            type="button"
            onClick={() => setReinici((n) => n + 1)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reiniciar
          </button>
          <button
            type="button"
            onClick={descargarPng}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Descargar PNG
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
        <h2 className="text-sm font-bold text-neutral-900">Panel de andén con minutos</h2>
        <p className="mt-1 text-xs text-neutral-600">
          Los minutos bajan solos. En el último minuto parpadean, sale «ARA» y entra el siguiente tren.
        </p>

        <div className="mt-3 flex flex-col gap-3">
          {cfg.trens.map((t, i) => (
            <fieldset key={i} className="rounded-lg border border-neutral-200 p-3">
              <legend className="px-1 text-xs font-semibold text-neutral-600">Tren {i + 1}</legend>
              <div className="grid grid-cols-[60px_1fr_70px] gap-2">
                <label className="text-xs font-medium text-neutral-700">
                  Línea
                  <input type="text" maxLength={2} value={t.linia}
                    onChange={(e) => setTren(i, { linia: e.target.value })} className={campo} />
                </label>
                <label className="text-xs font-medium text-neutral-700">
                  Destino
                  <input type="text" maxLength={22} value={t.desti}
                    onChange={(e) => setTren(i, { desti: e.target.value })} className={campo} />
                </label>
                <label className="text-xs font-medium text-neutral-700">
                  Minutos
                  <input type="number" min={0} max={99} value={t.minuts}
                    onChange={(e) => setTren(i, { minuts: Number(e.target.value) || 0 })} className={campo} />
                </label>
              </div>
            </fieldset>
          ))}
        </div>

        <label className="mt-4 block text-sm font-medium text-neutral-700">
          Trenes siguientes (uno por línea: número y destino)
          <textarea rows={4} value={cfg.seguents}
            onChange={(e) => setCfg((c) => ({ ...c, seguents: e.target.value }))} className={campo} />
        </label>

        <label className="mt-4 block text-sm font-medium text-neutral-700">
          Mensaje que se desplaza
          <textarea rows={2} value={cfg.missatge}
            onChange={(e) => setCfg((c) => ({ ...c, missatge: e.target.value }))} className={campo} />
        </label>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <label className="text-sm font-medium text-neutral-700">
            Cabecera línea
            <input type="text" value={cfg.capLinia}
              onChange={(e) => setCfg((c) => ({ ...c, capLinia: e.target.value }))} className={campo} />
          </label>
          <label className="text-sm font-medium text-neutral-700">
            Cabecera destino
            <input type="text" value={cfg.capDesti}
              onChange={(e) => setCfg((c) => ({ ...c, capDesti: e.target.value }))} className={campo} />
          </label>
        </div>
      </section>
    </div>
  );
}
