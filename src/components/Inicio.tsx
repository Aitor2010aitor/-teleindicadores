import { GraduationCap, Moon, Sun } from 'lucide-react';

export type Sistema = 'adif' | 'renfe' | 'valencia' | 'madrid';

type Opcion = {
  id: Sistema;
  nombre: string;
  detalle: string;
  color: string;
  texto: string;
  logo?: string;
};

// Cada tarjeta lleva al primer indicador de esa marca (desde dentro se puede
// cambiar de indicador en la barra superior).
const OPCIONES: Opcion[] = [
  { id: 'adif', nombre: 'Adif', detalle: 'Salidas clásico y Alta Velocidad', color: '#ffffff', texto: '#0f2f2f', logo: 'logos/adif.png' },
  { id: 'renfe', nombre: 'Renfe', detalle: 'Media Distancia · Cercanías · Cartelería', color: '#ffffff', texto: '#3b0a30', logo: 'logos/renfe.png' },
  { id: 'valencia', nombre: 'Metrovalencia', detalle: 'Estación y tren', color: '#ffffff', texto: '#7a1410', logo: 'logos/metrovalencia.png' },
  { id: 'madrid', nombre: 'Metro Madrid', detalle: 'Andén e interior de tren', color: '#ffffff', texto: '#7a1410', logo: 'logos/metro-madrid.png' },
];

export function Inicio({
  onElegir,
  onTutorial,
  oscuro,
  onTema,
}: {
  onElegir: (s: Sistema) => void;
  onTutorial: () => void;
  oscuro: boolean;
  onTema: () => void;
}) {
  return (
    <div data-fondo data-tour-root className="flex min-h-screen flex-col bg-[#F3F4F6] text-neutral-900">
      <header className="mx-auto flex w-full max-w-[1000px] items-center justify-between px-4 py-4 sm:px-6">
        <span className="text-lg font-bold tracking-tight">MetroLED</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTema}
            aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-amber-600"
          >
            {oscuro ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={onTutorial}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-amber-600"
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Tutorial
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col justify-center px-4 pb-16 sm:px-6">
        <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
          ¿Qué teleindicador quieres hacer?
        </h1>
        <p className="mt-2 text-center text-neutral-600">Elige una opción para empezar.</p>

        <div data-tour="inicio-opciones" className="mt-10 grid gap-4 sm:grid-cols-2">
          {OPCIONES.map((o) => (
            <button
              key={o.id}
              data-tour={`inicio-${o.id}`}
              type="button"
              onClick={() => onElegir(o.id)}
              className="group flex min-h-[150px] cursor-pointer flex-col justify-between rounded-2xl p-6 text-left shadow-sm ring-1 ring-black/10 transition-transform hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              style={{ backgroundColor: o.color, color: o.texto }}
            >
              {o.logo ? (
                <img
                  src={`${import.meta.env.BASE_URL}${o.logo}`}
                  alt={o.nombre}
                  className="h-24 w-auto max-w-full self-start object-contain"
                />
              ) : (
                <span className="text-3xl font-extrabold tracking-tight">{o.nombre}</span>
              )}
              <span className="mt-6 flex items-center justify-between text-sm font-medium opacity-90">
                {o.detalle}
                <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1">→</span>
              </span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
