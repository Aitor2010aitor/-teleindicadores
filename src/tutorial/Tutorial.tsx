import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  GraduationCap,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import guion from './guion.json';

/* ------------------------------------------------------------------ */
/* Datos del guion                                                     */
/* ------------------------------------------------------------------ */

/**
 * Ejemplo en vivo: un cursor falso va al control marcado con data-tour y
 * hace clic, marca/desmarca una casilla o escribe un texto letra a letra.
 */
type Demo = {
  tipo: 'clic' | 'marcar' | 'desmarcar' | 'escribir';
  objetivo: string;
  texto?: string;
};
type Frase = { id: string; texto: string; demo?: Demo[] };
type Paso = {
  id: string;
  objetivo: string | null;
  accion: string | null;
  frases: Frase[];
};

type TutorialDef = { id: string; titulo: string; descripcion: string; pasos: Paso[] };

const TUTORIALES = guion.tutoriales as unknown as TutorialDef[];
const GENERAL = TUTORIALES[0];
const POR_TELEINDICADOR = TUTORIALES.slice(1);

/** Lo que escribe scripts/tutorial_voz.py en public/tutorial/voz/manifest.json */
type Manifest = {
  voz?: string;
  frases: Record<string, { archivo: string; duracion: number }>;
};

type VoiceMode = 'kokoro' | 'navegador' | 'texto';

const STORAGE_KEY = 'metroled.tutorial.v1';
const VOZ_BASE = `${import.meta.env.BASE_URL}tutorial/voz/`;
const ZOOM_MS = 950;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStorage(value: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* modo privado: no pasa nada */
  }
}

/** Duración estimada de una frase leída en voz alta (segundos). */
function estimateSeconds(text: string) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1.8, words * 0.37 + 0.7);
}

function pickSpanishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const es = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
  if (es.length === 0) return null;
  const esES = es.filter((v) => v.lang.toLowerCase() === 'es-es');
  const pool = esES.length ? esES : es;
  return (
    pool.find((v) => /natural|neural|online/i.test(v.name)) ??
    pool.find((v) => /google/i.test(v.name)) ??
    pool[0]
  );
}

/* ------------------------------------------------------------------ */
/* Geometría del zoom                                                  */
/* ------------------------------------------------------------------ */

type Box = { x: number; y: number; w: number; h: number };
type Frame = { tx: number; ty: number; s: number; box: Box | null };

const IDENTITY: Frame = { tx: 0, ty: 0, s: 1, box: null };

/** Posición en el documento ignorando transformaciones (offsetTop/Left). */
function docOffset(el: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

function getRoot() {
  return document.querySelector<HTMLElement>('[data-tour-root]');
}

function computeFrame(objetivo: string | null): Frame {
  const root = getRoot();
  if (!root || !objetivo) return IDENTITY;
  const el = root.querySelector<HTMLElement>(`[data-tour="${objetivo}"]`);
  if (!el || el.offsetWidth === 0) return IDENTITY;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 640;
  const bottomReserve = mobile ? 230 : 190;
  const topPad = mobile ? 16 : 28;
  const pad = mobile ? 8 : 14;

  const rootPos = docOffset(root);
  const elPos = docOffset(el);
  const lx = elPos.x - rootPos.x;
  const ly = elPos.y - rootPos.y;
  const lw = el.offsetWidth;
  // Los paneles muy altos se enfocan por su parte de arriba
  const lh = Math.min(el.offsetHeight, mobile ? 520 : 620);

  const availW = vw - (mobile ? 24 : 64);
  const availH = vh - bottomReserve - topPad;
  let s = Math.min(availW / (lw + pad * 2), availH / (lh + pad * 2));
  s = Math.max(0.45, Math.min(s, 2.4));

  // Con el scroll bloqueado en 0, el origen del contenedor está en rootPos.
  const cx = vw / 2;
  const cy = topPad + availH / 2;
  const tx = cx - rootPos.x - (lx + lw / 2) * s;
  const ty = cy - rootPos.y - (ly + lh / 2) * s;

  return {
    tx,
    ty,
    s,
    box: {
      x: rootPos.x + tx + lx * s - pad,
      y: rootPos.y + ty + ly * s - pad,
      w: lw * s + pad * 2,
      h: lh * s + pad * 2,
    },
  };
}

function applyFrame(frame: Frame, animate: boolean, reduced: boolean) {
  const root = getRoot();
  if (!root) return;
  const ms = animate && !reduced ? ZOOM_MS : 0;
  root.style.transformOrigin = '0 0';
  root.style.willChange = 'transform';
  root.style.transition = `transform ${ms}ms ${EASE}`;
  root.style.transform = `translate(${frame.tx}px, ${frame.ty}px) scale(${frame.s})`;
}

function clearFrame() {
  const root = getRoot();
  if (!root) return;
  root.style.transform = '';
  root.style.transition = '';
  root.style.transformOrigin = '';
  root.style.willChange = '';
}

const nextFrames = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );

/* ------------------------------------------------------------------ */
/* Ejemplos en vivo (cursor que hace clic y escribe)                   */
/* ------------------------------------------------------------------ */

type Cursor = { x: number; y: number; visible: boolean; clicks: number };

const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** Cambia el valor de un input controlado por React y avisa a React. */
function setNativeValue(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto =
    input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function demoControl(demo: Demo): HTMLElement | null {
  const el = getRoot()?.querySelector<HTMLElement>(`[data-tour="${demo.objetivo}"]`);
  if (!el) return null;
  if (demo.tipo === 'escribir') {
    return el.matches('input, textarea') ? el : el.querySelector<HTMLElement>('input, textarea');
  }
  if (demo.tipo === 'marcar' || demo.tipo === 'desmarcar') {
    return el.matches('input[type=checkbox]')
      ? el
      : el.querySelector<HTMLElement>('input[type=checkbox]');
  }
  return el.matches('button, a, input') ? el : (el.querySelector<HTMLElement>('button') ?? el);
}

async function runDemo(
  demos: Demo[],
  ctl: { cancelled: boolean },
  setCursor: (fn: (c: Cursor) => Cursor) => void
) {
  // Espera a que la cámara termine el zoom antes de medir dónde está el control
  await sleep(350);
  for (const demo of demos) {
    if (ctl.cancelled) return;
    const control = demoControl(demo);
    if (!control) continue;
    const r = control.getBoundingClientRect();
    const x = demo.tipo === 'escribir' ? r.left + Math.min(28, r.width / 2) : r.left + r.width / 2;
    setCursor((c) => ({ ...c, x, y: r.top + r.height / 2, visible: true }));
    await sleep(700);
    if (ctl.cancelled) return;
    setCursor((c) => ({ ...c, clicks: c.clicks + 1 }));

    if (demo.tipo === 'clic') {
      control.click();
    } else if (demo.tipo === 'marcar' || demo.tipo === 'desmarcar') {
      const box = control as HTMLInputElement;
      if (box.checked !== (demo.tipo === 'marcar')) box.click();
    } else {
      const input = control as HTMLInputElement;
      input.focus({ preventScroll: true });
      const texto = demo.texto ?? '';
      setNativeValue(input, '');
      for (let i = 1; i <= texto.length; i++) {
        await sleep(85);
        if (ctl.cancelled) return;
        setNativeValue(input, texto.slice(0, i));
      }
      input.blur();
    }
    await sleep(450);
  }
}

/* ------------------------------------------------------------------ */
/* Componente                                                          */
/* ------------------------------------------------------------------ */

type Phase = 'oculto' | 'pregunta' | 'activo';

export type TutorialProps = {
  /** Cada vez que cambia (y es > 0) arranca el tutorial directamente. */
  startSignal: number;
  onStart: () => void;
  onAction: (accion: string) => void;
  onEnd: () => void;
};

export default function Tutorial({ startSignal, onStart, onAction, onEnd }: TutorialProps) {
  const [phase, setPhase] = useState<Phase>('oculto');
  const [step, setStep] = useState(0);
  const [sentence, setSentence] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('texto');
  const [frame, setFrame] = useState<Frame>(IDENTITY);
  const [cursor, setCursor] = useState<Cursor>({ x: 0, y: 0, visible: false, clicks: 0 });
  const [tutorialId, setTutorialId] = useState(GENERAL.id);
  const [desdeBoton, setDesdeBoton] = useState(false);

  const tutorial = TUTORIALES.find((t) => t.id === tutorialId) ?? GENERAL;
  const PASOS = tutorial.pasos;
  const pasosRef = useRef(PASOS);
  pasosRef.current = PASOS;

  const manifestRef = useRef<Manifest | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(muted);
  const savedScrollRef = useRef(0);
  const reducedRef = useRef(false);

  mutedRef.current = muted;

  /* ---------- Arranque: pregunta inicial y modo de voz ---------- */

  useEffect(() => {
    reducedRef.current =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!readStorage()) setPhase('pregunta');

    let cancelled = false;
    const hasSpeech = 'speechSynthesis' in window;
    setVoiceMode(hasSpeech ? 'navegador' : 'texto');
    if (hasSpeech) window.speechSynthesis.getVoices(); // precarga

    fetch(`${VOZ_BASE}manifest.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Manifest | null) => {
        if (cancelled || !data?.frases) return;
        const complete = TUTORIALES.every((t) =>
          t.pasos.every((p) => p.frases.every((f) => data.frases[f.id]))
        );
        if (complete) {
          manifestRef.current = data;
          setVoiceMode('kokoro');
        }
      })
      .catch(() => {
        /* sin audios generados: se usa la voz del navegador */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Empezar / terminar ---------- */

  const start = useCallback((id: string) => {
    setTutorialId(id);
    pasosRef.current = (TUTORIALES.find((t) => t.id === id) ?? GENERAL).pasos;
    savedScrollRef.current = window.scrollY;
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = 'hidden';
    writeStorage('visto');
    onStart();
    setStep(0);
    setSentence(0);
    setPaused(false);
    setFrame(IDENTITY);
    setPhase('activo');
  }, [onStart]);

  const finish = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    audioRef.current?.pause();
    audioRef.current = null;
    setPhase('oculto');
    setFrame(IDENTITY);
    applyFrame(IDENTITY, true, reducedRef.current);
    onEnd();
    window.setTimeout(
      () => {
        clearFrame();
        document.documentElement.style.overflow = '';
        window.scrollTo(0, savedScrollRef.current);
      },
      reducedRef.current ? 0 : ZOOM_MS
    );
  }, [onEnd]);

  const decline = () => {
    if (!desdeBoton) writeStorage('omitido');
    setPhase('oculto');
  };

  // El botón «Tutorial» abre el selector (general o de un teleindicador)
  useEffect(() => {
    if (startSignal > 0 && phase !== 'activo') {
      setDesdeBoton(true);
      setPhase('pregunta');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startSignal]);

  /* ---------- Cambio de paso: acción + zoom ---------- */

  const refocus = useCallback(async (index: number, animate: boolean) => {
    await nextFrames();
    await new Promise((r) => window.setTimeout(r, 60));
    const f = computeFrame(pasosRef.current[index].objetivo);
    setFrame(f);
    applyFrame(f, animate, reducedRef.current);
  }, []);

  useEffect(() => {
    if (phase !== 'activo') return;
    const paso = PASOS[step];
    if (paso.accion) onAction(paso.accion);
    refocus(step, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, step, tutorialId]);

  useEffect(() => {
    if (phase !== 'activo') return;
    const onResize = () => refocus(step, false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [phase, step, refocus]);

  /* ---------- Avanzar ---------- */

  const goTo = useCallback(
    (nextStep: number) => {
      if (nextStep >= pasosRef.current.length) {
        finish();
        return;
      }
      setStep(Math.max(0, nextStep));
      setSentence(0);
    },
    [finish]
  );

  /* ---------- Voz + subtítulos ---------- */

  const mutedDep = voiceMode === 'kokoro' ? 'k' : muted ? 'm' : 'v';

  useEffect(() => {
    if (phase !== 'activo' || paused) return;
    const paso = PASOS[step];
    const frase = paso.frases[sentence];
    if (!frase) return;

    let finished = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    // La frase termina cuando acaban la voz y, si lo hay, el ejemplo en vivo
    let vozLista = false;
    let demoLista = !frase.demo?.length;
    const demoCtl = { cancelled: false };

    const finishSentence = () => {
      if (finished) return;
      finished = true;
      timers.forEach((t) => window.clearTimeout(t));
      const last = sentence >= paso.frases.length - 1;
      later(() => {
        if (last) goTo(step + 1);
        else setSentence((s) => s + 1);
      }, last ? 650 : 220);
    };

    const done = () => {
      if (vozLista) return;
      vozLista = true;
      if (demoLista) finishSentence();
    };

    const waitFor = (seconds: number) => later(done, seconds * 1000);

    const speak = () => {
      if (finished) return;
      if (frase.demo?.length) {
        runDemo(frase.demo, demoCtl, setCursor).finally(() => {
          if (demoCtl.cancelled) return;
          demoLista = true;
          if (vozLista) finishSentence();
        });
      }
      const manifest = manifestRef.current;

      if (voiceMode === 'kokoro' && manifest) {
        const entry = manifest.frases[frase.id];
        const audio = new Audio(`${VOZ_BASE}${entry.archivo}`);
        audio.muted = mutedRef.current;
        audioRef.current = audio;
        audio.onended = done;
        audio.onerror = () => waitFor(entry.duracion || estimateSeconds(frase.texto));
        later(done, (entry.duracion + 3) * 1000); // red de seguridad
        audio.play().catch(() => waitFor(entry.duracion || estimateSeconds(frase.texto)));
        return;
      }

      if (voiceMode === 'navegador' && !mutedRef.current && 'speechSynthesis' in window) {
        const synth = window.speechSynthesis;
        synth.cancel();
        const u = new SpeechSynthesisUtterance(frase.texto);
        u.lang = 'es-ES';
        const voice = pickSpanishVoice();
        if (voice) u.voice = voice;
        u.rate = 1;
        u.onend = done;
        u.onerror = done;
        later(done, (estimateSeconds(frase.texto) * 2 + 3) * 1000); // red de seguridad
        synth.speak(u);
        return;
      }

      waitFor(estimateSeconds(frase.texto));
    };

    // La primera frase de cada paso espera a que termine el zoom
    later(speak, sentence === 0 ? (step === 0 ? 450 : ZOOM_MS - 150) : 0);

    return () => {
      finished = true;
      demoCtl.cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.pause();
        audioRef.current = null;
      }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [phase, step, sentence, paused, voiceMode, mutedDep, goTo, tutorialId]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  // El cursor del ejemplo se esconde al cambiar de paso
  useEffect(() => {
    setCursor((c) => (c.visible ? { ...c, visible: false } : c));
  }, [step, phase, tutorialId]);

  /* ---------- Teclado ---------- */

  useEffect(() => {
    if (phase !== 'activo') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      else if (e.key === 'ArrowRight') goTo(step + 1);
      else if (e.key === 'ArrowLeft') goTo(step - 1);
      else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      } else return;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, step, finish, goTo]);

  /* ---------- Render ---------- */

  if (typeof document === 'undefined') return null;

  const paso = PASOS[step];
  const frase = paso?.frases[sentence];
  const reduced = reducedRef.current;
  const boxTransition = reduced
    ? 'none'
    : `left ${ZOOM_MS}ms ${EASE}, top ${ZOOM_MS}ms ${EASE}, width ${ZOOM_MS}ms ${EASE}, height ${ZOOM_MS}ms ${EASE}, opacity 400ms ease`;
  const box = frame.box;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const voiceLabel =
    voiceMode === 'kokoro'
      ? 'Voz Kokoro'
      : voiceMode === 'navegador'
      ? 'Voz del navegador'
      : 'Sin voz';

  return createPortal(
    <div className="tema-fijo">
      {/* ---------- Pregunta inicial ---------- */}
      <AnimatePresence>
        {phase === 'pregunta' && (
          <motion.div
            key="pregunta"
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-neutral-950/55 px-4 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="tutorial-pregunta-titulo"
              className="w-full max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
              initial={{ scale: 0.9, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2
                id="tutorial-pregunta-titulo"
                className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl"
              >
                {desdeBoton ? 'Elige un tutorial' : '¿Quieres ver un tutorial?'}
              </h2>
              <p className="mt-2 text-sm text-neutral-600 sm:text-base">
                Te enseño cómo funciona MetroLED y cómo configurar cada teleindicador, con voz y
                subtítulos.
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={decline}
                  className="min-h-[44px] cursor-pointer rounded-lg px-5 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                >
                  {desdeBoton ? 'Cerrar' : 'No, gracias'}
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => start(GENERAL.id)}
                  className="min-h-[44px] cursor-pointer rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                >
                  {desdeBoton ? 'Ver el tutorial general' : 'Sí, enséñame'}
                </button>
              </div>

              <div className="mt-6 border-t border-neutral-200 pt-5">
                <h3 className="text-sm font-semibold text-neutral-900">
                  O aprende a configurar un teleindicador
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {POR_TELEINDICADOR.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => start(t.id)}
                        className="group flex h-full min-h-[44px] w-full cursor-pointer flex-col items-start rounded-lg border border-neutral-200 px-3.5 py-2.5 text-left transition-colors hover:border-amber-400 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                      >
                        <span className="text-sm font-semibold text-neutral-900">{t.titulo}</span>
                        <span className="mt-0.5 text-xs text-neutral-500">{t.descripcion}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-4 text-xs text-neutral-400">
                Puedes volver a verlos cuando quieras con el botón «Tutorial».
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Tutorial activo ---------- */}
      {phase === 'activo' && (
        <div className="fixed inset-0 z-[1000]" aria-live="polite">
          {/* Velo completo (paso sin objetivo) */}
          <div
            className="absolute inset-0 bg-neutral-950/50"
            style={{
              opacity: box ? 0 : 1,
              transition: reduced ? 'none' : 'opacity 500ms ease',
            }}
          />

          {/* Foco sobre el elemento */}
          <div
            className="tutorial-spotlight pointer-events-none absolute rounded-xl"
            style={{
              left: box ? box.x : vw / 2,
              top: box ? box.y : vh / 2,
              width: box ? box.w : 0,
              height: box ? box.h : 0,
              opacity: box ? 1 : 0,
              transition: boxTransition,
              boxShadow: '0 0 0 9999px rgba(10, 10, 10, 0.55)',
            }}
          >
            <div className="absolute inset-0 rounded-xl ring-[3px] ring-amber-400 tutorial-pulse" />
          </div>

          {/* Cursor del ejemplo en vivo */}
          <div
            className="pointer-events-none absolute left-0 top-0"
            style={{
              transform: `translate(${cursor.x}px, ${cursor.y}px)`,
              opacity: cursor.visible ? 1 : 0,
              transition: reduced
                ? 'opacity 200ms ease'
                : `transform 650ms ${EASE}, opacity 250ms ease`,
            }}
            aria-hidden="true"
          >
            {cursor.clicks > 0 && (
              <span
                key={cursor.clicks}
                className="tutorial-click absolute -left-6 -top-6 h-12 w-12 rounded-full bg-amber-400/70"
              />
            )}
            <svg width="26" height="30" viewBox="0 0 26 30" className="drop-shadow-lg">
              <path
                d="M2 2 L2 24 L8 18.5 L12.5 28 L16.5 26.2 L12 17 L20 17 Z"
                fill="white"
                stroke="#171717"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Subtítulos + controles */}
          <div className="absolute inset-x-0 bottom-0 flex justify-center px-3 pb-4 sm:px-6 sm:pb-6">
            <div className="w-full max-w-[860px] rounded-2xl bg-neutral-950/90 px-4 pb-3 pt-4 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur sm:px-6 sm:pt-5">
              <div className="flex min-h-[64px] items-center justify-center text-center sm:min-h-[72px]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={frase?.id ?? 'vacio'}
                    className="text-balance text-lg font-semibold leading-snug sm:text-[22px]"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: reduced ? 0 : 0.25 }}
                  >
                    {frase?.texto}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Progreso */}
              <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
                {PASOS.map((p, i) => (
                  <span
                    key={p.id}
                    className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                      i < step ? 'bg-amber-400' : i === step ? 'bg-amber-300/80' : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs text-white/55 tabular-nums">
                  <span className="hidden sm:inline">{tutorial.titulo} · </span>
                  Paso {step + 1} de {PASOS.length}
                  <span className="hidden sm:inline"> · {voiceLabel}</span>
                </span>

                <div className="flex items-center gap-1">
                  <CtrlButton label="Paso anterior" onClick={() => goTo(step - 1)} disabled={step === 0}>
                    <SkipBack className="h-4 w-4" />
                  </CtrlButton>
                  <CtrlButton
                    label={paused ? 'Continuar' : 'Pausar'}
                    onClick={() => setPaused((p) => !p)}
                  >
                    {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </CtrlButton>
                  <CtrlButton label="Siguiente paso" onClick={() => goTo(step + 1)}>
                    <SkipForward className="h-4 w-4" />
                  </CtrlButton>
                  {voiceMode !== 'texto' && (
                    <CtrlButton
                      label={muted ? 'Activar voz' : 'Silenciar voz'}
                      onClick={() => setMuted((m) => !m)}
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </CtrlButton>
                  )}
                  <span className="mx-1 h-5 w-px bg-white/15" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={finish}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{step === PASOS.length - 1 ? 'Terminar' : 'Salir'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}

function CtrlButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-amber-400"
    >
      {children}
    </button>
  );
}
