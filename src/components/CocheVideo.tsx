import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Film,
  Pause,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  COCHE_VELOCIDAD_DEFECTO,
  COCHE_VELOCIDAD_MAX,
  CocheEntrada,
  CocheEscena,
  evalCocheEscenas,
  exportMetrovalenciaCocheToMp4,
  getCocheEscenasDuration,
  MetrovalenciaCocheCanvas,
  MetrovalenciaCocheConfig,
} from './MetrovalenciaCocheCanvas';

const ENTRADAS: { id: CocheEntrada; label: string }[] = [
  { id: 'origen', label: 'Parte de su sitio (0) hasta la posición' },
  { id: 'izquierda', label: 'Destino entra por la izquierda' },
  { id: 'derecha', label: 'Destino entra por la derecha' },
  { id: 'arriba', label: 'Destino entra desde arriba' },
  { id: 'abajo', label: 'Destino entra desde abajo' },
];

let contador = 0;
const nuevoId = () => `esc-${Date.now().toString(36)}-${contador++}`;

function configBase(linea: string, destino: string): MetrovalenciaCocheConfig {
  return {
    part: 'matricula',
    lineNumber: linea,
    destination: destino,
    redSidesMode: 'photo',
    redSideCols: 11,
    centerIntensity: 'normal',
    animateScroll: false,
    scrollSpeedColsPerSec: 28,
  };
}

function escenasIniciales(): CocheEscena[] {
  return [
    {
      id: nuevoId(),
      nombre: 'Pantalla 1',
      config: configBase('3', 'MACHADO'),
      duracionSec: 4,
      posicion: 0,
      entrada: 'izquierda',
      velocidad: COCHE_VELOCIDAD_DEFECTO,
    },
    {
      id: nuevoId(),
      nombre: 'Pantalla 2',
      config: configBase('5', 'AEROPORT'),
      duracionSec: 4,
      posicion: 0,
      entrada: 'derecha',
      velocidad: COCHE_VELOCIDAD_DEFECTO,
    },
  ];
}

function fmt(n: number) {
  return `${n.toFixed(1)} s`;
}

export function CocheVideo({ conMarco = true }: { conMarco?: boolean }) {
  const [escenas, setEscenas] = useState<CocheEscena[]>(escenasIniciales);
  const [t, setT] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(true);
  const [progreso, setProgreso] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ultimoRef = useRef(performance.now());

  const total = useMemo(() => getCocheEscenasDuration(escenas), [escenas]);
  const estado = useMemo(
    () => evalCocheEscenas(escenas, t, !reproduciendo),
    [escenas, t, reproduciendo]
  );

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

  const cambiar = (id: string, parche: Partial<CocheEscena>) =>
    setEscenas((prev) => prev.map((e) => (e.id === id ? { ...e, ...parche } : e)));

  const cambiarConfig = (id: string, parche: Partial<MetrovalenciaCocheConfig>) =>
    setEscenas((prev) =>
      prev.map((e) => (e.id === id ? { ...e, config: { ...e.config, ...parche } } : e))
    );

  const anadir = () =>
    setEscenas((prev) => [
      ...prev,
      {
        id: nuevoId(),
        nombre: `Pantalla ${prev.length + 1}`,
        config: configBase('1', 'BÉTERA'),
        duracionSec: 4,
        posicion: 0,
      entrada: 'izquierda',
        velocidad: COCHE_VELOCIDAD_DEFECTO,
      },
    ]);

  const duplicar = (idx: number) =>
    setEscenas((prev) => {
      const o = prev[idx];
      const copia: CocheEscena = {
        ...o,
        id: nuevoId(),
        nombre: `${o.nombre} (copia)`,
        config: { ...o.config },
      };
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

  const descargar = async () => {
    if (escenas.length === 0 || progreso !== null) return;
    setError(null);
    setProgreso(0);
    try {
      const res = await exportMetrovalenciaCocheToMp4({
        config: escenas[0].config,
        loops: 1,
        fps: 30,
        durationSec: total,
        getFrame: (tt) => {
          const s = evalCocheEscenas(escenas, Math.min(tt, total - 0.001));
          return s
            ? { config: s.config, elapsed: s.elapsed }
            : { config: escenas[0].config, elapsed: 0 };
        },
        onProgress: (p) => setProgreso(p),
      });
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `metrovalencia-coche-video.${res.extension}`;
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
    <div className="space-y-6" data-tour="coche-video">
      <section
        aria-label="Vista previa del vídeo"
        className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:p-8"
      >
        {estado ? (
          <MetrovalenciaCocheCanvas
            config={estado.config}
            elapsedSec={estado.elapsed}
            withFrame={conMarco}
            className="mx-auto w-full max-w-[960px]"
          />
        ) : (
          <p className="py-10 text-center text-sm text-neutral-400">
            No hay pantallas. Añade una para empezar.
          </p>
        )}

        <div className="mx-auto mt-5 flex max-w-[960px] items-center gap-3">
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
          <p className="mx-auto mt-2 max-w-[960px] text-xs text-neutral-400">
            Ahora: {escenas[estado.index]?.nombre}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Pantallas del vídeo ({escenas.length})
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Coloca el destino donde quieras y activa la animación para que entre deslizándose hasta ese punto (la línea no se mueve). Velocidad por defecto 30, máximo 100. Puedes duplicar y renombrar las pantallas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
                className={`rounded-lg border p-4 ${
                  activa ? 'border-amber-600' : 'border-neutral-200'
                }`}
              >
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[180px] flex-1">
                    <label className={etiqueta} htmlFor={`nombre-${e.id}`}>
                      Nombre de la pantalla
                    </label>
                    <input
                      id={`nombre-${e.id}`}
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
                    <button
                      type="button"
                      aria-label="Duplicar pantalla"
                      title="Duplicar"
                      onClick={() => duplicar(idx)}
                      className={btnIcono}
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Subir pantalla"
                      title="Subir"
                      disabled={idx === 0}
                      onClick={() => mover(idx, -1)}
                      className={btnIcono}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Bajar pantalla"
                      title="Bajar"
                      disabled={idx === escenas.length - 1}
                      onClick={() => mover(idx, 1)}
                      className={btnIcono}
                    >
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
                  <div>
                    <label className={etiqueta} htmlFor={`linea-${e.id}`}>
                      Línea
                    </label>
                    <input
                      id={`linea-${e.id}`}
                      type="text"
                      maxLength={4}
                      value={e.config.lineNumber}
                      onChange={(ev) => cambiarConfig(e.id, { lineNumber: ev.target.value })}
                      className={campo}
                    />
                  </div>
                  <div>
                    <label className={etiqueta} htmlFor={`destino-${e.id}`}>
                      Destino
                    </label>
                    <input
                      id={`destino-${e.id}`}
                      type="text"
                      value={e.config.destination}
                      onChange={(ev) => cambiarConfig(e.id, { destination: ev.target.value })}
                      className={campo}
                    />
                  </div>
                  <div>
                    <label className={etiqueta} htmlFor={`parte-${e.id}`}>
                      Tipo
                    </label>
                    <select
                      id={`parte-${e.id}`}
                      value={e.config.part ?? 'matricula'}
                      onChange={(ev) =>
                        cambiarConfig(e.id, {
                          part: ev.target.value as 'matricula' | 'foco-reducido',
                        })
                      }
                      className={campo}
                    >
                      <option value="matricula">Matrícula</option>
                      <option value="foco-reducido">Foco reducido</option>
                    </select>
                  </div>
                  <div>
                    <label className={etiqueta} htmlFor={`dur-${e.id}`}>
                      Duración (s)
                    </label>
                    <input
                      id={`dur-${e.id}`}
                      type="number"
                      min={0.5}
                      max={60}
                      step={0.5}
                      value={e.duracionSec}
                      onChange={(ev) =>
                        cambiar(e.id, {
                          duracionSec: Math.max(0.5, Number(ev.target.value) || 0.5),
                        })
                      }
                      className={campo}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <span className={etiqueta}>Animación hasta la posición</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={e.entrada !== 'ninguna'}
                        onClick={() =>
                          cambiar(e.id, {
                            entrada: e.entrada === 'ninguna' ? 'origen' : 'ninguna',
                          })
                        }
                        className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center whitespace-nowrap rounded-md border px-3 text-xs font-semibold transition-colors ${
                          e.entrada !== 'ninguna'
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        Animación hasta posición
                      </button>
                      {e.entrada !== 'ninguna' && (
                        <div className="flex flex-wrap rounded-md bg-neutral-200/70 p-0.5">
                          {[
                            { id: 'izquierda', label: 'Sale de la izquierda' },
                            { id: 'origen', label: 'Desde su sitio' },
                            { id: 'derecha', label: 'Sale de la derecha' },
                            { id: 'arriba', label: 'Arriba' },
                            { id: 'abajo', label: 'Abajo' },
                          ].map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => cambiar(e.id, { entrada: o.id as CocheEntrada })}
                              className={`min-h-[32px] cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                                e.entrada === o.id
                                  ? 'bg-white text-neutral-900 shadow-sm'
                                  : 'text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className={etiqueta} htmlFor={`vel-${e.id}`}>
                      Velocidad (1–{COCHE_VELOCIDAD_MAX})
                    </label>
                    <input
                      id={`vel-${e.id}`}
                      type="number"
                      min={1}
                      max={COCHE_VELOCIDAD_MAX}
                      step={1}
                      disabled={e.entrada === 'ninguna'}
                      value={e.velocidad}
                      onChange={(ev) =>
                        cambiar(e.id, {
                          velocidad: Math.min(
                            COCHE_VELOCIDAD_MAX,
                            Math.max(1, Math.round(Number(ev.target.value) || 1))
                          ),
                        })
                      }
                      className={`${campo} disabled:opacity-50`}
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className={etiqueta} htmlFor={`pos-${e.id}`}>
                      Posición del destino: {e.posicion === 0 ? 'su sitio' : e.posicion > 0 ? `${e.posicion} a la derecha` : `${-e.posicion} a la izquierda`}
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        id={`pos-${e.id}`}
                        type="range"
                        min={-100}
                        max={100}
                        step={1}
                        value={e.posicion}
                        onChange={(ev) => cambiar(e.id, { posicion: Number(ev.target.value) })}
                        className="w-full cursor-pointer accent-amber-600"
                      />
                      <button
                        type="button"
                        onClick={() => cambiar(e.id, { posicion: 0 })}
                        className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-md border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                      >
                        Centrar
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
