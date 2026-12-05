import { useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import {
  CARTELERIA_CATALOG,
  CarteleriaCatalogCategory,
  FGV_PLIEGO_SUMMARY,
} from '../data/carteleriaTemplates';
import {
  CARTELERIA_SIZE_SPECS,
  CarteleriaArrow,
  CarteleriaFontStyle,
  CarteleriaPanelTheme,
  CarteleriaSignType,
  CarteleriaSizeVariant,
  CarteleriaSquarePictogramId,
  CarteleriaWallStyle,
  exportMetrovalenciaCarteleriaToPngBlob,
  MetrovalenciaCarteleriaCanvas,
  MetrovalenciaCarteleriaConfig,
  METROVALENCIA_LINES,
  SQUARE_PICTOGRAMS,
} from './MetrovalenciaCarteleriaCanvas';
import { MetrovalenciaFreeEditor } from './MetrovalenciaFreeEditor';

const CATEGORIAS: { id: CarteleriaCatalogCategory; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'estaciones', label: 'Estaciones' },
  { id: 'vias', label: 'Vías' },
  { id: 'avisos', label: 'Avisos' },
  { id: 'circulares', label: 'Circulares' },
];

type Vista = 'plantillas' | 'libre';

const TIPOS: [CarteleriaSignType, string][] = [
  ['station', 'Estación'],
  ['via', 'Vía'],
  ['exit', 'Salida'],
  ['transfer', 'Transbordo'],
  ['warning', 'Aviso'],
  ['prohibit', 'Prohibido'],
  ['round', 'Circular'],
  ['pictogram', 'Pictograma'],
  ['vertical-notice', 'Aviso vertical'],
  ['via-vertical', 'Vía vertical'],
  ['train-capacity', 'Aforo tren'],
  ['authority-notice', 'Aviso Agente Autoridad'],
  ['door-out-notice', 'Puerta fuera servicio'],
  ['ad-panel', 'Placa publicidad'],
];

const FLECHAS: [CarteleriaArrow, string][] = [
  ['none', 'Sin flecha'],
  ['left', '← Izquierda'],
  ['right', '→ Derecha'],
  ['up', '↑ Arriba'],
  ['down', '↓ Abajo'],
  ['up-left', '↖ Arriba izquierda'],
  ['up-right', '↗ Arriba derecha'],
  ['down-left', '↙ Abajo izquierda'],
  ['down-right', '↘ Abajo derecha'],
];

const TEMAS: [CarteleriaPanelTheme, string][] = [
  ['white', 'Blanco'],
  ['dark', 'Oscuro'],
  ['yellow', 'Amarillo'],
];
const PAREDES: [CarteleriaWallStyle, string][] = [
  ['white', 'Blanca'],
  ['slate', 'Pizarra'],
  ['concrete', 'Hormigón'],
];
const FUENTES: [CarteleriaFontStyle, string][] = [
  ['original', 'Original'],
  ['inter', 'Inter'],
  ['jakarta', 'Jakarta'],
  ['opensans', 'Open Sans'],
];

const campo =
  'mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus-visible:outline-2 focus-visible:outline-amber-600';

export function CarteleriaMetro() {
  const [vista, setVista] = useState<Vista>('plantillas');
  const [categoria, setCategoria] = useState<CarteleriaCatalogCategory>('todas');
  const [itemId, setItemId] = useState(CARTELERIA_CATALOG[0]?.id ?? '');
  const [cambios, setCambios] = useState<Record<string, Partial<MetrovalenciaCarteleriaConfig>>>({});
  const [aviso, setAviso] = useState('');
  const [conMarco, setConMarco] = useState(false);
  const [panelW, setPanelW] = useState(560);
  const [previewW, setPreviewW] = useState<number | null>(null);
  const rejilla = useRef<HTMLDivElement>(null);
  const [panelH, setPanelH] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // La vista previa conserva su tamaño: se mide una vez y no se encoge al ensanchar el panel
  useEffect(() => {
    if (vista !== 'plantillas' || previewW !== null || !rejilla.current) return;
    if (window.innerWidth < 1024) return;
    setPreviewW(Math.max(rejilla.current.clientWidth - 560 - 24, 400));
  }, [vista, previewW]);

  const lista = useMemo(
    () => CARTELERIA_CATALOG.filter((i) => categoria === 'todas' || i.category === categoria),
    [categoria]
  );
  const item = CARTELERIA_CATALOG.find((i) => i.id === itemId) ?? CARTELERIA_CATALOG[0];
  const config: MetrovalenciaCarteleriaConfig | undefined = item && {
    ...item.config,
    ...(cambios[item.id] ?? {}),
  };

  if (!item || !config) return null;

  const redondo = config.signType === 'round';

  const set = (patch: Partial<MetrovalenciaCarteleriaConfig>) =>
    setCambios((p) => ({ ...p, [item.id]: { ...(p[item.id] ?? {}), ...patch } }));

  const descargar = async () => {
    const blob = await exportMetrovalenciaCarteleriaToPngBlob(config, conMarco);
    if (!blob) {
      setAviso('No se pudo generar la imagen.');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `carteleria-${item.id}.png`;
    a.click();
    URL.revokeObjectURL(url);
    setAviso('PNG descargado.');
  };

  const alternarPicto = (id: CarteleriaSquarePictogramId) => {
    const actual = config.pictograms ?? [];
    set({ pictograms: actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id] });
  };

  const alternarLinea =(id: string) =>
    set({
      lines: config.lines.includes(id) ? config.lines.filter((l) => l !== id) : [...config.lines, id],
    });

  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Tipo de cartelería"
        className="inline-flex self-start rounded-lg border border-neutral-200 bg-white p-1"
      >
        {([
          ['plantillas', 'Plantillas'],
          ['libre', 'Editor libre'],
        ] as [Vista, string][]).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={vista === id}
            type="button"
            onClick={() => setVista(id)}
            className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-600 ${
              vista === id ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {vista === 'libre' ? (
        <MetrovalenciaFreeEditor
          sourceConfig={config}
          onSuccessMessage={setAviso}
          onErrorMessage={setAviso}
        />
      ) : (
        <>
        <div
          ref={rejilla}
          className={`grid gap-6 lg:items-start ${
            previewW === null ? 'lg:grid-cols-[minmax(0,1fr)_560px]' : 'lg:grid-cols-[var(--vw)_var(--pw)]'
          }`}
          style={{ '--pw': `${panelW}px`, '--vw': `${previewW ?? 0}px` } as React.CSSProperties}
        >
          <section aria-label="Vista previa de la cartelería" className="flex flex-col gap-4">
            <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6">
              <MetrovalenciaCarteleriaCanvas config={config} withFrame={conMarco} />
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-4 text-sm text-neutral-600">
              <p className="font-medium text-neutral-900">{item.title}</p>
              <p className="mt-1">{item.description}</p>
              <p className="mt-2 text-xs">
                {item.fgvRef} · {item.dimensionsMm} mm
                {item.sizeNote ? ` · ${item.sizeNote}` : ''}
              </p>
              <p className="mt-2 text-xs text-neutral-500">
                Red FGV: {FGV_PLIEGO_SUMMARY.networkKm} · {FGV_PLIEGO_SUMMARY.stationsCount}
              </p>
            </div>
          </section>

          <div ref={panelRef} className="relative">
          <div
            role="separator"
            aria-label="Arrastra la esquina para cambiar el tamaño del panel (doble clic para restablecer)"
            title="Arrastra para cambiar el tamaño (doble clic: restablecer)"
            className="absolute bottom-1 right-1 z-10 hidden h-6 w-6 cursor-nwse-resize touch-none select-none items-end justify-end text-neutral-400 hover:text-amber-600 lg:flex"
            onDoubleClick={() => { setPanelW(560); setPanelH(null); }}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId) || !panelRef.current) return;
              const r = panelRef.current.getBoundingClientRect();
              setPanelW(Math.round(Math.min(Math.max(e.clientX - r.left + 4, 340), window.innerWidth - r.left - 16)));
              setPanelH(Math.round(Math.min(Math.max(e.clientY - r.top + 4, 240), 4000)));
            }}
            onPointerUp={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M14 5 5 14M14 10l-4 4" />
            </svg>
          </div>

          <section style={panelH ? { height: panelH } : undefined} className="overflow-auto rounded-xl border border-neutral-200 bg-white p-5">
            <h2 className="text-base font-semibold text-neutral-900">Plantilla</h2>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {CATEGORIAS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={categoria === c.id}
                  onClick={() => {
                    setCategoria(c.id);
                    // Si la plantilla actual no pertenece a la categoría, cargar la primera de ella
                    const primera = CARTELERIA_CATALOG.find(
                      (i) => c.id === 'todas' || i.category === c.id
                    );
                    if (primera && primera.id !== item.id && item.category !== c.id && c.id !== 'todas') {
                      setItemId(primera.id);
                    }
                  }}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium ${
                    categoria === c.id
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <label className="mt-3 block text-sm font-medium text-neutral-700">
              Elegir plantilla
              <select
                value={item.id}
                onChange={(e) => setItemId(e.target.value)}
                className={campo}
              >
                {lista.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title}
                  </option>
                ))}
              </select>
            </label>

            {config.signType === 'round' && (
              <label className="mt-4 block text-sm font-medium text-neutral-700">
                Número de vía (escribe aquí: 1, 3, 12…)
                <input type="text" maxLength={3} value={config.viaNumber ?? ''}
                  onChange={(e) => set({ viaNumber: e.target.value })} className={campo} />
              </label>
            )}
            {!redondo && (
            <label className="mt-4 block text-sm font-medium text-neutral-700">
              Destino
              <input
                type="text"
                value={config.destinationText}
                onChange={(e) => set({ destinationText: e.target.value })}
                className={campo}
              />
            </label>
            )}
            <label className="mt-3 block text-sm font-medium text-neutral-700">
              {redondo ? 'Texto de arriba (Vía)' : 'Subtítulo'}
              <input
                type="text"
                value={config.subtitleText}
                onChange={(e) => set({ subtitleText: e.target.value })}
                className={campo}
              />
            </label>

            {!redondo && (
            <div className="mt-4">
              <span className="text-sm font-medium text-neutral-700">Líneas</span>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {METROVALENCIA_LINES.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={config.lines.includes(l.id)}
                    onClick={() => alternarLinea(l.id)}
                    className={`h-9 min-w-9 cursor-pointer rounded-md px-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-amber-600 ${
                      config.lines.includes(l.id) ? 'ring-2 ring-neutral-900 ring-offset-1' : 'opacity-50'
                    }`}
                    style={{ backgroundColor: l.color, color: l.textColor }}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
            )}

            <Botones
              titulo="Tipo de cartel"
              valor={config.signType ?? 'station'}
              opciones={TIPOS.map(([id, l]) => [id, l] as [string, string])}
              onChange={(v) => set({ signType: v as CarteleriaSignType })}
            />
            <label className="mt-4 block text-sm font-medium text-neutral-700">
              Tamaño
              <select
                value={config.sizeVariant ?? 'auto'}
                onChange={(e) => set({ sizeVariant: e.target.value as CarteleriaSizeVariant })}
                className={campo}
              >
                <option value="auto">Automático</option>
                {CARTELERIA_SIZE_SPECS.map((z) => (
                  <option key={z.id} value={z.id}>{z.label}</option>
                ))}
                <option value="custom">Personalizado (mm)</option>
              </select>
            </label>

            {config.sizeVariant === 'custom' && (
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-medium text-neutral-700">
                <label>
                  Ancho (mm)
                  <input type="number" min={50} value={config.customWidthMm ?? 2000}
                    onChange={(e) => set({ customWidthMm: Number(e.target.value) })} className={campo} />
                </label>
                <label>
                  Alto (mm)
                  <input type="number" min={20} value={config.customHeightMm ?? 300}
                    onChange={(e) => set({ customHeightMm: Number(e.target.value) })} className={campo} />
                </label>
              </div>
            )}

            {!redondo && (<>
            <div className="mt-4">
              <span className="text-sm font-medium text-neutral-700">Flecha</span>
              <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Flecha">
                {FLECHAS.map(([id, l]) => {
                  const on = config.arrow === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={on}
                      aria-label={l}
                      title={l}
                      onClick={() => set({ arrow: id })}
                      className={`flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-md border px-2 text-lg font-bold focus-visible:outline-2 focus-visible:outline-amber-600 ${
                        on
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100'
                      }`}
                    >
                      {id === 'none' ? <span className="text-xs">Sin</span> : l.charAt(0)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <span className="text-sm font-medium text-neutral-700">Posición de la flecha</span>
              <div className="mt-1 inline-flex rounded-lg border border-neutral-200 bg-white p-1" role="group" aria-label="Posición de la flecha">
                {([
                  ['left', 'Izquierda'],
                  ['right', 'Derecha'],
                  ['both', 'Ambos'],
                ] as ['left' | 'right' | 'both', string][]).map(([id, l]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={config.arrowPosition === id}
                    onClick={() => set({ arrowPosition: id })}
                    className={`min-h-[34px] cursor-pointer rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-amber-600 ${
                      config.arrowPosition === id
                        ? 'bg-neutral-900 text-white'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <Botones titulo="Panel" valor={config.panelTheme} opciones={TEMAS.map(([id, l]) => [id, l] as [string, string])}
              onChange={(v) => set({ panelTheme: v as CarteleriaPanelTheme })} />
            <Botones titulo="Pared" valor={config.wallStyle} opciones={PAREDES.map(([id, l]) => [id, l] as [string, string])}
              onChange={(v) => set({ wallStyle: v as CarteleriaWallStyle })} />
            <Botones titulo="Fuente" valor={config.fontStyle ?? 'original'} opciones={FUENTES.map(([id, l]) => [id, l] as [string, string])}
              onChange={(v) => set({ fontStyle: v as CarteleriaFontStyle })} />
            </>)}

            {config.signType === 'round' && (
              <Botones titulo="Color del disco" valor={config.roundColor ?? 'gray'}
                opciones={[['gray', 'Gris oficial'], ['blue', 'Azul con aro']]}
                onChange={(v) => set({ roundColor: v as 'gray' | 'blue' })} />
            )}

            {config.signType === 'via' && (
              <>
              <div className="mt-4 text-sm font-medium text-neutral-700">
                <label>
                  Número de vía
                  <input type="text" maxLength={3} value={config.viaNumber ?? ''}
                    onChange={(e) => set({ viaNumber: e.target.value })} className={campo} />
                </label>
              </div>
              <Botones titulo="Posición vía" valor={config.viaPosition ?? 'right'}
                opciones={[['left', 'Izquierda'], ['right', 'Derecha']]}
                onChange={(v) => set({ viaPosition: v as 'left' | 'right' })} />
              </>
            )}

            {!redondo && (<>
            <label className="mt-4 block text-sm font-medium text-neutral-700">
              Etiqueta derecha
              <input type="text" value={config.rightTagText}
                onChange={(e) => set({ rightTagText: e.target.value })} className={campo} />
            </label>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm font-medium text-neutral-700">
              <label>
                Insignia propia
                <input type="text" maxLength={4} value={config.customBadgeText}
                  onChange={(e) => set({ customBadgeText: e.target.value })} className={campo} />
              </label>
              <label>
                Color insignia
                <input type="color" value={config.customBadgeColor || '#C21D1D'}
                  onChange={(e) => set({ customBadgeColor: e.target.value })}
                  className="mt-1 h-10 w-full cursor-pointer rounded border border-neutral-300" />
              </label>
            </div>

            <div className="mt-4">
              <span className="text-sm font-medium text-neutral-700">Pictogramas</span>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {SQUARE_PICTOGRAMS.map((pc) => {
                  const on = (config.pictograms ?? []).includes(pc.id);
                  return (
                    <button
                      key={pc.id}
                      type="button"
                      aria-pressed={on}
                      title={pc.label}
                      onClick={() => alternarPicto(pc.id)}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold ${
                        on ? 'ring-2 ring-neutral-900 ring-offset-1' : 'opacity-60'
                      }`}
                      style={{ backgroundColor: pc.bgColor, color: pc.fgColor }}
                    >
                      {pc.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 text-sm font-medium text-neutral-700">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={config.showLogo}
                  onChange={(e) => set({ showLogo: e.target.checked })} />
                Mostrar logo
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={!!config.showPlane}
                  onChange={(e) => set({ showPlane: e.target.checked })} />
                Aeropuerto (avión)
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={conMarco}
                  onChange={(e) => setConMarco(e.target.checked)} />
                Con marco
              </label>
            </div>
            </>)}

            <button
              type="button"
              onClick={() => setVista('libre')}
              className="mt-6 min-h-[40px] w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-amber-600"
            >
              Personalizar en el editor libre
            </button>

            <button
              type="button"
              onClick={descargar}
              className="mt-6 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Descargar PNG
            </button>
            {cambios[item.id] && (
              <button
                type="button"
                onClick={() =>
                  setCambios((p) => {
                    const { [item.id]: _omit, ...resto } = p;
                    return resto;
                  })
                }
                className="mt-2 min-h-[36px] w-full cursor-pointer rounded-lg text-sm font-medium text-neutral-600 hover:bg-neutral-100"
              >
                Deshacer cambios de esta plantilla
              </button>
            )}
          </section>
          </div>
        </div>

        <section aria-label="Plantillas ya hechas">
          <h2 className="text-lg font-semibold text-neutral-900">Plantillas ya hechas</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Pulsa una para cargarla arriba y retocarla.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {lista.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => {
                  setItemId(i.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-pressed={i.id === item.id}
                className={`flex cursor-pointer flex-col gap-3 rounded-xl border bg-white p-4 text-left transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-amber-600 ${
                  i.id === item.id ? 'border-neutral-900 ring-2 ring-neutral-900' : 'border-neutral-200'
                }`}
              >
                <div className="pointer-events-none overflow-hidden rounded-md bg-neutral-50">
                  <MetrovalenciaCarteleriaCanvas config={i.config} withFrame={false} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-900">{i.title}</p>
                  <p className="mt-0.5 text-xs text-neutral-600">{i.description}</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {i.fgvRef} · {i.dimensionsMm}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
        </>
      )}

      {aviso && (
        <p role="status" className="text-sm text-neutral-600">
          {aviso}
        </p>
      )}
    </div>
  );
}

function Botones({
  titulo,
  valor,
  opciones,
  onChange,
}: {
  titulo: string;
  valor: string;
  opciones: [string, string][];
  onChange: (v: string) => void;
}) {
  return (
    <div className="mt-4">
      <span className="text-sm font-medium text-neutral-700">{titulo}</span>
      <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label={titulo}>
        {opciones.map(([id, l]) => {
          const on = valor === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(id)}
              className={`min-h-[34px] cursor-pointer rounded-md border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-amber-600 ${
                on
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100'
              }`}
            >
              {l}
            </button>
          );
        })}
      </div>
    </div>
  );
}
