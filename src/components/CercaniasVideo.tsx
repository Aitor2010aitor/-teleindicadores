import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Film, Pause, Play, Plus, Route, Trash2 } from 'lucide-react';
import {
  CercaniasBannerMode,
  exportRenfeCercaniasToMp4,
  RenfeCercaniasTrainCanvas,
  RenfeCercaniasTrainConfig,
} from './RenfeCercaniasTrainCanvas';

/** Lo que muestra cada pantalla del vídeo (el recorrido es común a todas). */
type PantallaModo = Exclude<CercaniasBannerMode, 'cycle'>;

interface Escena {
  id: string;
  nombre: string;
  duracionSec: number;
  modo: PantallaModo;
  paradaIndex: number;
  avisoEtiqueta: string;
  avisoTexto: string;
}

const MODOS: { id: PantallaModo; label: string }[] = [
  { id: 'destination', label: 'Destino' },
  { id: 'next-stop', label: 'Próxima parada' },
  { id: 'at-station', label: 'En estación' },
  { id: 'custom', label: 'Aviso libre' },
];

let contador = 0;
const nuevoId = () => `cv-${Date.now().toString(36)}-${contador++}`;

const fmt = (n: number) => `${n.toFixed(1)} s`;

function escena(modo: PantallaModo, paradaIndex: number, nombre: string, duracionSec = 5): Escena {
  return {
    id: nuevoId(),
    nombre,
    duracionSec,
    modo,
    paradaIndex,
    avisoEtiqueta: 'AVISO:',
    avisoTexto: 'FINAL DE TRAYECTO',
  };
}

/** Trayecto completo: destino al salir y, por cada parada, «próxima» y «en estación». */
function trayectoCompleto(paradas: string[]): Escena[] {
  if (paradas.length === 0) return [escena('destination', 0, 'Destino')];
  const lista: Escena[] = [escena('destination', 0, `Salida · ${paradas[0]}`)];
  for (let i = 1; i < paradas.length; i++) {
    lista.push(escena('next-stop', i, `Próxima · ${paradas[i]}`, 4));
    lista.push(escena('at-station', i, `En estación · ${paradas[i]}`, 4));
  }
  return lista;
}

export function CercaniasVideo({
  base,
  conMarco = false,
}: {
  /** Configuración de la pantalla normal: el vídeo hereda su estilo y recorrido. */
  base: RenfeCercaniasTrainConfig;
  conMarco?: boolean;
}) {
  const [linea, setLinea] = useState(base.lineCode);
  const [destino, setDestino] = useState(base.destination);
  const [paradas, setParadas] = useState<string[]>(base.stops);
  const [escenas, setEscenas] = useState<Escena[]>(() => trayectoCompleto(base.stops).slice(0, 5));
  const [t, setT] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(true);
  const [progreso, setProgreso] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ultimoRef = useRef(performance.now());

  const total = useMemo(
    () => escenas.reduce((a, e) => a + Math.max(0.5, e.duracionSec), 0),
    [escenas]
  );

  const configDe = (e: Escena): RenfeCercaniasTrainConfig => ({
    ...base,
    lineCode: linea,
    destination: destino,
    stops: paradas,
    // En «Próxima parada» el panel enseña la siguiente a la actual: la actual es la anterior.
    currentStopIndex: Math.min(
      Math.max(0, e.modo === 'next-stop' ? e.paradaIndex - 1 : e.paradaIndex),
      Math.max(0, paradas.length - 1)
    ),
    bannerMode: e.modo,
    customBannerLabel: e.avisoEtiqueta,
    customBannerValue: e.avisoTexto,
    useLiveClock: false,
  });

  /** Qué pantalla toca en el instante tt y cuánto lleva en ella. */
  const evaluar = (tt: number) => {
    let inicio = 0;
    for (let i = 0; i < escenas.length; i++) {
      const d = Math.max(0.5, escenas[i].duracionSec);
      if (tt < inicio + d || i === escenas.length - 1) {
        return { index: i, config: configDe(escenas[i]), elapsed: Math.max(0, tt - inicio) };
      }
      inicio += d;
    }
    return null;
  };

  const estado = evaluar(t);

  useEffect(() => {
    if (!reproduciendo || total <= 0) return;
    ultimoRef.current = performance.now();
    const timer = window.setInterval(() => {
      const ahora = performance.now();
      const dt = (ahora - ultimoRef.current) / 1000;
      ultimoRef.current = ahora;
      setT((prev) => (prev + dt) % Math.max(0.5, total));
    }, 33);
    return () => window.clearInterval(timer);
  }, [reproduciendo, total]);

  const inicioDe = (idx: number) =>
    escenas.slice(0, idx).reduce((a, e) => a + Math.max(0.5, e.duracionSec), 0);

  const cambiar = (id: string, parche: Partial<Escena>) =>
    setEscenas((prev) => prev.map((e) => (e.id === id ? { ...e, ...parche } : e)));

  const anadir = () =>
    setEscenas((prev) => [
      ...prev,
      escena('next-stop', Math.min(prev.length, paradas.length - 1), `Pantalla ${prev.length + 1}`),
    ]);

  const duplicar = (idx: number) =>
    setEscenas((prev) => {
      const copia = { ...prev[idx], id: nuevoId(), nombre: `${prev[idx].nombre} (copia)` };
      return [...prev.slice(0, idx + 1), copia, ...prev.slice(idx + 1)];
    });

  const mover = (idx: number, dir: -1 | 1) =>
    setEscenas((prev) => {
      const j = idx + dir;
      if (j < 0 || j >= prev.length) return prev;
      const n = [...prev];
      [n[idx], n[j]] = [n[j], n[idx]];
      return n;
    });

  const quitar = (id: string) => setEscenas((prev) => prev.filter((e) => e.id !== id));

  const generarTrayecto = () => {
    setEscenas(trayectoCompleto(paradas));
    setT(0);
    setReproduciendo(true);
  };

  const descargar = async () => {
    if (escenas.length === 0 || progreso !== null) return;
    setError(null);
    setProgreso(0);
    try {
      const res = await exportRenfeCercaniasToMp4({
        config: configDe(escenas[0]),
        withFrame: conMarco,
        fps: 30,
        durationSec: total,
        getFrame: (tt) => {
          const s = evaluar(Math.min(tt, total - 0.001));
          return s ? { config: s.config, elapsed: s.elapsed } : { config: configDe(escenas[0]), elapsed: 0 };
        },
        onProgress: (p) => setProgreso(p),
      });
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `renfe-cercanias-video-${linea}-${destino}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-') + `.${res.extension}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo generar el vídeo.');
    } finally {
      setProgreso(null);
    }
  };

  const campo =
    'w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 focus:outline-2 focus:outline-amber-600';
  const etiqueta = 'mb-1 block text-xs font-medium text-neutral-600';
  const btnIcono =
    'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div className="space-y-6" data-tour="cercanias-video">
      <section
        aria-label="Vista previa del vídeo"
        className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:p-8"
      >
        {estado ? (
          <RenfeCercaniasTrainCanvas
            config={estado.config}
            elapsedSec={estado.elapsed}
            withFrame={conMarco}
            className="mx-auto w-full max-w-[740px]"
          />
        ) : (
          <p className="py-10 text-center text-sm text-neutral-400">
            No hay pantallas. Añade una para empezar.
          </p>
        )}

        <div className="mx-auto mt-5 flex max-w-[740px] items-center gap-3">
          <button
            type="button"
            onClick={() => setReproduciendo((p) => !p)}
            aria-label={reproduciendo ? 'Pausar' : 'Reproducir'}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800"
          >
            {reproduciendo ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <input
            type="range"
            aria-label="Posición del vídeo"
            min={0}
            max={Math.max(0.5, total)}
            step={0.05}
            value={Math.min(t, Math.max(0.5, total))}
            onChange={(e) => {
              setReproduciendo(false);
              setT(Number(e.target.value));
            }}
            className="w-full cursor-pointer accent-amber-600"
          />
          <span className="font-mono-tabular shrink-0 text-xs text-neutral-400">
            {fmt(t)} / {fmt(total)}
          </span>
        </div>
        {estado && (
          <p className="mx-auto mt-2 max-w-[740px] text-xs text-neutral-400">
            Ahora: {escenas[estado.index]?.nombre}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-neutral-900">Recorrido</h2>
        <p className="mt-0.5 text-xs text-neutral-500">
          Es el mismo para todas las pantallas. Se copia de la pantalla normal; cámbialo aquí si quieres otro.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div>
            <label className={etiqueta} htmlFor="cv-linea">Línea</label>
            <input id="cv-linea" type="text" maxLength={4} value={linea} onChange={(e) => setLinea(e.target.value)} className={campo} />
          </div>
          <div className="sm:col-span-3">
            <label className={etiqueta} htmlFor="cv-destino">Destino</label>
            <input id="cv-destino" type="text" value={destino} onChange={(e) => setDestino(e.target.value)} className={campo} />
          </div>
          <div className="sm:col-span-4">
            <label className={etiqueta} htmlFor="cv-paradas">Paradas (una por línea, en orden)</label>
            <textarea
              id="cv-paradas"
              rows={4}
              value={paradas.join('\n')}
              onChange={(e) => setParadas(e.target.value.split('\n').map((p) => p.toUpperCase()))}
              className={`${campo} font-mono`}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Pantallas del vídeo ({escenas.length})
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Cada pantalla dice qué se ve (destino, próxima parada, en estación o un aviso), en qué parada y cuántos segundos dura.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={generarTrayecto}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
            >
              <Route className="h-3.5 w-3.5" aria-hidden="true" />
              Generar trayecto completo
            </button>
            <button
              type="button"
              onClick={anadir}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir pantalla
            </button>
            <button
              type="button"
              onClick={descargar}
              disabled={escenas.length === 0 || progreso !== null}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-amber-600 bg-amber-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              {progreso !== null ? `MP4 ${progreso}%` : 'Descargar MP4'}
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <ol className="mt-5 space-y-4">
          {escenas.map((e, idx) => {
            const activa = estado?.index === idx;
            return (
              <li
                key={e.id}
                className={`rounded-lg border p-4 ${activa ? 'border-amber-600' : 'border-neutral-200'}`}
              >
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[180px] flex-1">
                    <label className={etiqueta} htmlFor={`cv-nombre-${e.id}`}>Nombre de la pantalla</label>
                    <input
                      id={`cv-nombre-${e.id}`}
                      type="text"
                      value={e.nombre}
                      onChange={(ev) => cambiar(e.id, { nombre: ev.target.value })}
                      className={campo}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setReproduciendo(false);
                        setT(inicioDe(idx));
                      }}
                      className="inline-flex h-9 cursor-pointer items-center rounded-md border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                      Ver
                    </button>
                    <button type="button" aria-label="Duplicar pantalla" title="Duplicar" onClick={() => duplicar(idx)} className={btnIcono}>
                      <Copy className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label="Subir pantalla" title="Subir" disabled={idx === 0} onClick={() => mover(idx, -1)} className={btnIcono}>
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label="Bajar pantalla" title="Bajar" disabled={idx === escenas.length - 1} onClick={() => mover(idx, 1)} className={btnIcono}>
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Eliminar pantalla"
                      title="Eliminar"
                      onClick={() => quitar(e.id)}
                      className={`${btnIcono} hover:!bg-red-50 hover:!text-red-600`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <span className={etiqueta}>Qué se ve</span>
                    <div className="flex flex-wrap rounded-md bg-neutral-200/70 p-0.5">
                      {MODOS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          aria-pressed={e.modo === m.id}
                          onClick={() => cambiar(e.id, { modo: m.id })}
                          className={`min-h-[32px] cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                            e.modo === m.id ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className={etiqueta} htmlFor={`cv-parada-${e.id}`}>Parada</label>
                    <select
                      id={`cv-parada-${e.id}`}
                      value={Math.min(e.paradaIndex, Math.max(0, paradas.length - 1))}
                      onChange={(ev) => cambiar(e.id, { paradaIndex: Number(ev.target.value) })}
                      className={campo}
                    >
                      {paradas.map((p, i) => (
                        <option key={i} value={i}>
                          {i + 1}. {p || '(vacía)'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={etiqueta} htmlFor={`cv-dur-${e.id}`}>Duración (s)</label>
                    <input
                      id={`cv-dur-${e.id}`}
                      type="number"
                      min={0.5}
                      max={60}
                      step={0.5}
                      value={e.duracionSec}
                      onChange={(ev) => cambiar(e.id, { duracionSec: Math.max(0.5, Number(ev.target.value) || 0.5) })}
                      className={campo}
                    />
                  </div>
                  {e.modo === 'custom' && (
                    <>
                      <div>
                        <label className={etiqueta} htmlFor={`cv-avl-${e.id}`}>Etiqueta del aviso</label>
                        <input
                          id={`cv-avl-${e.id}`}
                          type="text"
                          value={e.avisoEtiqueta}
                          onChange={(ev) => cambiar(e.id, { avisoEtiqueta: ev.target.value })}
                          className={campo}
                        />
                      </div>
                      <div className="sm:col-span-1 lg:col-span-3">
                        <label className={etiqueta} htmlFor={`cv-avt-${e.id}`}>Texto del aviso</label>
                        <input
                          id={`cv-avt-${e.id}`}
                          type="text"
                          value={e.avisoTexto}
                          onChange={(ev) => cambiar(e.id, { avisoTexto: ev.target.value })}
                          className={campo}
                        />
                      </div>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
