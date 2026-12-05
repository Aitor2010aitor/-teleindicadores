import type { ReactNode } from 'react';

export interface PlantillaGaleriaItem {
  id: string;
  title: string;
  description?: string;
  meta?: string;
  preview: ReactNode;
}

/**
 * Galería «Plantillas ya hechas»: tarjetas con la vista previa real del cartel.
 * Al pulsar una se carga arriba para retocarla (mismo estilo que la cartelería de Metrovalencia).
 */
export function PlantillasGaleria({
  items,
  selectedId,
  onSelect,
}: {
  items: PlantillaGaleriaItem[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <section aria-label="Plantillas ya hechas">
      <h2 className="text-lg font-semibold text-neutral-900">Plantillas ya hechas</h2>
      <p className="mt-1 text-sm text-neutral-600">Pulsa una para cargarla arriba y retocarla.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {items.map((i) => (
          <button
            key={i.id}
            type="button"
            onClick={() => {
              onSelect(i.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-pressed={i.id === selectedId}
            className={`flex cursor-pointer flex-col gap-3 rounded-xl border bg-white p-4 text-left transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-amber-600 ${
              i.id === selectedId ? 'border-neutral-900 ring-2 ring-neutral-900' : 'border-neutral-200'
            }`}
          >
            <div className="pointer-events-none overflow-hidden rounded-md bg-neutral-50">{i.preview}</div>
            <div>
              <p className="text-sm font-semibold text-neutral-900">{i.title}</p>
              {i.description && <p className="mt-0.5 text-xs text-neutral-600">{i.description}</p>}
              {i.meta && <p className="mt-1 text-xs text-neutral-500">{i.meta}</p>}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
