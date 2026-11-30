import { useEffect } from 'react';
import { Github, Music2, X } from 'lucide-react';

export const URL_REPO = 'https://github.com/Aitor2010aitor/-teleindicadores';
export const URL_GITHUB = 'https://github.com/Aitor2010aitor';
export const URL_TIKTOK = 'https://www.tiktok.com/@aitor2010aitor';

type Bloque = { titulo: string; lineas: string[] };

const BLOQUES: Bloque[] = [
  { titulo: 'Creador', lineas: ['Aitor'] },
  { titulo: 'Hecho con', lineas: ['Claude', 'Google AI Studio'] },
  { titulo: 'Redes', lineas: ['TikTok: @aitor2010aitor', 'GitHub: Aitor2010aitor'] },
  { titulo: 'Gracias por usar MetroLED', lineas: ['¡Buen viaje!'] },
];

export function Creditos({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Créditos"
      className="tema-fijo fixed inset-0 z-[900] flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="relative flex h-[min(640px,90vh)] w-full max-w-[460px] flex-col overflow-hidden rounded-2xl bg-neutral-950 text-white shadow-2xl ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar créditos"
          className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-amber-500"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative flex-1 overflow-hidden" aria-hidden="false">
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-16 bg-gradient-to-b from-neutral-950 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-16 bg-gradient-to-t from-neutral-950 to-transparent" />
          <div className="creditos-roll absolute inset-x-0 top-full px-6 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-amber-400">MetroLED</h2>
            <p className="mt-1 text-sm text-neutral-400">Generador de teleindicadores</p>
            {BLOQUES.map((b) => (
              <section key={b.titulo} className="mt-12">
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
                  {b.titulo}
                </h3>
                {b.lineas.map((l) => (
                  <p key={l} className="mt-2 text-lg font-medium text-white">
                    {l}
                  </p>
                ))}
              </section>
            ))}
            <div className="h-24" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/10 px-4 py-3">
          <a
            href={URL_REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-900 hover:bg-neutral-200"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            Repositorio
          </a>
          <a
            href={URL_GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-900 hover:bg-neutral-200"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            Mi GitHub
          </a>
          <a
            href={URL_TIKTOK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-900 hover:bg-neutral-200"
          >
            <Music2 className="h-4 w-4" aria-hidden="true" />
            TikTok
          </a>
        </div>
      </div>
    </div>
  );
}
