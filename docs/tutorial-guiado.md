# Tutorial guiado con zoom, foco, subtítulos y voz

Guía para reutilizar en otros proyectos el tutorial de MetroLED: la pregunta inicial, el zoom de cámara, el cuadrado iluminado ("spotlight"), los subtítulos y la voz.

Implementación de referencia: `src/tutorial/Tutorial.tsx` + `src/tutorial/guion.json` + `scripts/tutorial_voz.py`.

---

## 1. Las piezas

| Pieza | Qué es | Cómo se hace |
|---|---|---|
| Pregunta inicial | Modal «¿Quieres ver un tutorial?» | `localStorage` decide si se muestra |
| Zoom | Toda la página se mueve y escala como una cámara | `transform: translate() scale()` en el contenedor raíz |
| Cuadrado iluminado | Un hueco transparente con el resto oscurecido | Un `div` con `box-shadow` gigante |
| Anillo que late | Borde ámbar que pulsa | `ring` + animación CSS de `box-shadow` |
| Subtítulos | Barra inferior, frase a frase | Texto con fundido (`motion`) sincronizado con el audio |
| Voz | Audio por frase | Kokoro (archivos) → voz del navegador → temporizador |
| Guion | Pasos, objetivo y frases | Un JSON que leen la web y el script de voz |

Idea clave: **la página no se toca**. Solo se marcan los elementos con `data-tour="nombre"` y se mueve el contenedor raíz entero. El tutorial vive en una capa encima (un portal a `<body>`).

---

## 2. Marcar la página

```html
<div data-tour-root>                <!-- contenedor que se va a "mover con la cámara" -->
  <nav data-tour="sistemas">…</nav>
  <section data-tour="vista-previa">…</section>
  <button data-tour="descargar">…</button>
</div>
<!-- el tutorial va FUERA del data-tour-root (portal a body) -->
```

Consejo: si el elemento ocupa todo el ancho por estar en un flex en columna, el foco sale enorme. Haz que mida lo que su contenido, por ejemplo con `self-start` o `w-fit`.

---

## 3. El guion (JSON)

```json
{
  "voz": "em_alex",
  "idioma": "es",
  "velocidad": 1.0,
  "pasos": [
    {
      "id": "bienvenida",
      "objetivo": null,
      "accion": null,
      "frases": [
        { "id": "p01a", "texto": "¡Hola! Bienvenido." }
      ]
    },
    {
      "id": "vista-previa",
      "objetivo": "vista-previa",
      "accion": "system:madrid",
      "frases": [
        { "id": "p02a", "texto": "Esta es la vista previa." },
        { "id": "p02b", "texto": "Aquí ves el resultado en tiempo real." }
      ]
    }
  ]
}
```

- `objetivo`: el valor de `data-tour`. Con `null` no hay zoom y solo se oscurece la página.
- `accion`: algo que la app debe hacer antes del zoom, como cambiar de pestaña. El tutorial llama a `onAction(accion)` y la app decide qué hace.
- Cada frase tiene un `id` fijo, que también es el nombre de su audio.

### 3.1 Varios tutoriales (uno por pantalla o por función)

Cuando hay varias cosas que explicar (en MetroLED, cada teleindicador), el guion pasa a tener una lista de tutoriales. Cada uno tiene sus propios pasos:

```json
{
  "voz": "em_alex",
  "idioma": "es",
  "velocidad": 1.0,
  "tutoriales": [
    { "id": "general", "titulo": "Cómo funciona", "descripcion": "Recorrido rápido.", "pasos": [ ... ] },
    {
      "id": "atocha",
      "titulo": "Atocha Cercanías · andén",
      "descripcion": "Destino en verde y mensajes en ámbar.",
      "pasos": [
        {
          "id": "verde",
          "objetivo": "atocha-verde",
          "accion": "system:atocha",
          "frases": [{ "id": "at04a", "texto": "Esta es la fila verde." }]
        }
      ]
    }
  ]
}
```

- El **primero** es el general: es el que arranca «Sí, enséñame».
- La ventana de inicio enseña el resto como tarjetas (título + descripción). El botón «Tutorial» abre esa misma ventana, así que siempre se puede elegir.
- Los `id` de las frases tienen que ser **únicos en todo el archivo** (usa un prefijo por tutorial: `at04a`, `rf02a`...), porque todos los audios van a la misma carpeta.
- `accion` admite varias órdenes separadas por `;`, por ejemplo `"system:adif;adifStyle:modern"` o `"system:led;mode:simple;hardware:abrir"`. Así cada paso deja la app justo en la pantalla que se explica, aunque el usuario salte pasos hacia atrás.
- Marca con `data-tour` cada bloque del editor que quieras enfocar (`atocha-verde`, `renfe-aviso`...). Si una lista puede estar vacía (`rows.length === 0 ? ... : ...`), envuélvela en un `<div data-tour="...">` para que el foco tenga siempre algo que medir.
- Termina cada tutorial con un paso `"accion": "restore"` para dejar la app como estaba el usuario.

### 3.2 Ejemplos en vivo: un cursor que hace clic y escribe

Además de enfocar, una frase puede **hacer** algo: un cursor falso va hasta el control, hace «clic» (con una onda) y cambia la app de verdad mientras la voz lo cuenta. Se añade con `demo` en la frase:

```json
{
  "id": "mv23",
  "texto": "Llega en un minuto, así que escribo un min. Y Llegando, desmarcado.",
  "demo": [
    { "tipo": "escribir",  "objetivo": "mv-min-0", "texto": "1 min" },
    { "tipo": "desmarcar", "objetivo": "mv-llegando-0" }
  ]
}
```

| `tipo` | Qué hace | El `objetivo` puede ser |
|---|---|---|
| `clic` | Pulsa el botón | el botón, o un contenedor (usa su primer `button`) |
| `marcar` / `desmarcar` | Deja la casilla marcada / desmarcada (si ya lo está, solo enseña el clic) | la casilla o la `label` que la contiene |
| `escribir` | Borra y escribe el texto letra a letra | el `input`/`textarea` o el `div` que lo contiene |

Cómo funciona por dentro (`runDemo` en `Tutorial.tsx`):

1. Espera ~350 ms a que la cámara termine el zoom y mide el control con `getBoundingClientRect()` (ya incluye el zoom, así que la posición es la de la pantalla).
2. Mueve el cursor (un `div` `position:absolute` dentro de la capa `fixed`) con `transform: translate(x, y)` y una transición de 650 ms.
3. Suma 1 a `clicks`: el `<span key={clicks}>` se vuelve a montar y la animación `tutorial-click` de `index.css` dibuja la onda.
4. Hace la acción. Para escribir en un input **controlado por React** no basta con `input.value = ...`; hay que usar el *setter* nativo y avisar a React:

   ```ts
   const proto = HTMLInputElement.prototype;
   Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(input, texto);
   input.dispatchEvent(new Event('input', { bubbles: true }));
   ```

5. La frase **no avanza hasta que terminan las dos cosas**: la voz y el ejemplo. Si el usuario salta de paso, el ejemplo se cancela (`ctl.cancelled = true`).

Consejos:

- Si un control está desactivado hasta marcar otro (por ejemplo, el reloj solo se escribe con «Hora actual» desmarcado), pon primero el `desmarcar` en el mismo `demo` o en la frase anterior.
- Para enseñar el resultado, añade después un paso con `"objetivo": "vista-previa"`: la cámara viaja a la pantalla y se ve el cambio.
- Como el ejemplo cambia datos del usuario, la instantánea del inicio debe incluirlos (en esta app, `valenciaConfig`) y el paso final `restore` los devuelve. «Salir» también restaura.
- Ejemplo completo: el tutorial `metrovalencia` del guion (tren en 1 minuto → `0 min` + «Llegando» parpadeando).

---

## 4. El zoom ("cámara")

### 4.1 La fórmula

Con `transform-origin: 0 0`, un punto local `p` del contenedor acaba en pantalla en:

```
pantalla = origen + t + p · s
```

Queremos que el centro del objetivo quede en el centro de la zona libre de la pantalla:

```
s = min(anchoLibre / anchoObjetivo, altoLibre / altoObjetivo)   // limitado entre 0.45 y 2.4
t = centroPantalla − origen − centroObjetivo · s
```

### 4.2 Medir sin que el zoom moleste

**No uses `getBoundingClientRect()`**, porque devuelve la posición ya transformada y, si el zoom está animándose, sale a medias. Usa `offsetLeft` y `offsetTop` sumados hacia arriba, que ignoran los `transform`:

```js
function docOffset(el) {
  let x = 0, y = 0;
  for (let n = el; n; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y };
}
```

### 4.3 El código

```js
const ZOOM_MS = 950;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'; // ease-in-out "cinematográfico"

function computeFrame(objetivo) {
  const root = document.querySelector('[data-tour-root]');
  const el = objetivo && root.querySelector(`[data-tour="${objetivo}"]`);
  if (!el) return { tx: 0, ty: 0, s: 1, box: null };

  const vw = innerWidth, vh = innerHeight;
  const bottomReserve = 190;   // hueco para los subtítulos
  const topPad = 28, pad = 14;

  const r = docOffset(root), e = docOffset(el);
  const lx = e.x - r.x, ly = e.y - r.y;
  const lw = el.offsetWidth;
  const lh = Math.min(el.offsetHeight, 620);  // en paneles muy altos, enfoca la parte de arriba

  const availW = vw - 64, availH = vh - bottomReserve - topPad;
  let s = Math.min(availW / (lw + pad * 2), availH / (lh + pad * 2));
  s = Math.max(0.45, Math.min(s, 2.4));

  const cx = vw / 2, cy = topPad + availH / 2;
  const tx = cx - r.x - (lx + lw / 2) * s;
  const ty = cy - r.y - (ly + lh / 2) * s;

  return {
    tx, ty, s,
    box: {                              // dónde queda el objetivo en pantalla tras el zoom
      x: r.x + tx + lx * s - pad,
      y: r.y + ty + ly * s - pad,
      w: lw * s + pad * 2,
      h: lh * s + pad * 2,
    },
  };
}

function applyFrame(f, animate = true) {
  const root = document.querySelector('[data-tour-root]');
  root.style.transformOrigin = '0 0';
  root.style.willChange = 'transform';
  root.style.transition = `transform ${animate ? ZOOM_MS : 0}ms ${EASE}`;
  root.style.transform = `translate(${f.tx}px, ${f.ty}px) scale(${f.s})`;
}
```

### 4.4 Imprescindible

1. **Bloquear el scroll**: al empezar, `scrollTo(0, 0)` y `document.documentElement.style.overflow = 'hidden'`. Al salir, restáuralo y vuelve al scroll que había. La fórmula supone que el scroll está en 0.
2. **Esperar al render** tras una `accion`: dos `requestAnimationFrame` y unos 60 ms antes de medir.
3. **Volver a medir al redimensionar** (`resize`), sin animación.
4. **Salir con estilo**: aplica la identidad (`translate(0,0) scale(1)`) animada y, cuando termine (`ZOOM_MS`), borra los estilos inline.
5. **Accesibilidad**: con `prefers-reduced-motion: reduce`, pon la duración a 0.

---

## 5. El cuadrado iluminado (spotlight)

**Qué tipo es:** un `div` con `position: absolute` en una capa `fixed`, con bordes redondeados y un **`box-shadow` de 9999 px**. La sombra cubre toda la pantalla menos el propio cuadrado, que queda como un "agujero" transparente. No es un `<canvas>`, ni un SVG, ni una máscara CSS.

```html
<div class="overlay" style="position:fixed; inset:0; z-index:1000">
  <div class="spotlight"></div>
</div>
```

```css
.spotlight {
  position: absolute;
  border-radius: 12px;
  pointer-events: none;
  box-shadow: 0 0 0 9999px rgba(10, 10, 10, 0.55); /* oscurece todo lo de fuera */
  transition:
    left 950ms cubic-bezier(0.65, 0, 0.35, 1),
    top 950ms cubic-bezier(0.65, 0, 0.35, 1),
    width 950ms cubic-bezier(0.65, 0, 0.35, 1),
    height 950ms cubic-bezier(0.65, 0, 0.35, 1),
    opacity 400ms ease;
}
```

```js
// box viene de computeFrame(); como el zoom y el cuadrado usan la misma
// duración y curva, el cuadrado "persigue" al elemento a la vez.
Object.assign(spot.style, {
  left: box.x + 'px', top: box.y + 'px',
  width: box.w + 'px', height: box.h + 'px', opacity: 1,
});
```

Cuando no hay objetivo, por ejemplo en la bienvenida: pon el cuadrado a tamaño 0 con `opacity: 0` y muestra un velo de pantalla completa (`rgba(10,10,10,.5)`) con fundido de opacidad.

La capa `.overlay` captura los clics (`pointer-events` normales), así el usuario no toca la página por debajo durante el tutorial.

### 5.1 El anillo que late

Dentro del spotlight va otro `div` que lo ocupa entero, con borde ámbar y un pulso:

```html
<div class="spotlight"><div class="ring tutorial-pulse"></div></div>
```

```css
.ring { position:absolute; inset:0; border-radius:12px; box-shadow: inset 0 0 0 3px #fbbf24; }
/* en Tailwind: class="absolute inset-0 rounded-xl ring-[3px] ring-amber-400 tutorial-pulse" */

@keyframes tutorial-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(251, 191, 36, 0.55); }
  50%      { box-shadow: 0 0 0 10px rgba(251, 191, 36, 0); }
}
.tutorial-pulse { animation: tutorial-pulse 1.8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .tutorial-pulse { animation: none; } }
```

> En Tailwind, `ring` usa `box-shadow`. Si pones el pulso en el mismo elemento que el `ring`, la animación lo pisa. Por eso el pulso va en un elemento distinto del `ring`, o usa `outline` para el borde.

---

## 6. Subtítulos

- Barra fija abajo, centrada y con `max-width: 860px`. Fondo `rgba(10,10,10,.9)` con `backdrop-filter: blur`, texto blanco a 18–22 px y `text-wrap: balance`.
- **Una frase cada vez.** Cambia con un fundido corto: aparece subiendo 8 px y se va subiendo 6 px, en unos 250 ms.
- Debajo: una barra de progreso con un segmento por paso, «Paso X de N», el tipo de voz y los controles.
- `aria-live="polite"` en la capa, para que los lectores de pantalla lean las frases.

Con `motion` (antes framer-motion):

```jsx
<AnimatePresence mode="wait">
  <motion.p
    key={frase.id}
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.25 }}
  >
    {frase.texto}
  </motion.p>
</AnimatePresence>
```

Sin librería: cambia el texto y reinicia una animación CSS (`@keyframes` de opacidad y `translateY`).

### 6.1 Controles recomendados

| Acción | Botón | Tecla |
|---|---|---|
| Paso anterior | ⏮ | ← |
| Pausa / seguir | ⏯ | Espacio |
| Paso siguiente | ⏭ | → |
| Silenciar | 🔊 | — |
| Salir | ✕ | Esc |

---

## 7. Voz y sincronización

**La duración de cada audio es el reloj del tutorial.** Cuando termina una frase, pasa a la siguiente; cuando termina la última frase de un paso, hace zoom al siguiente paso.

### 7.1 Tres niveles, de mejor a peor

1. **Kokoro**: si existe `public/tutorial/voz/manifest.json` con todas las frases, reproduce `new Audio(archivo)`.
2. **Voz del navegador** (`speechSynthesis`): elige una voz `es-ES` y prefiere nombres con *Natural* u *Online*, luego *Google*, y si no la primera que haya.
3. **Solo texto**: un temporizador con `max(1.8, palabras × 0.37 + 0.7)` segundos.

### 7.2 Tiempos

- La primera frase de cada paso espera a que acabe el zoom (`ZOOM_MS − 150` ms). En la bienvenida espera unos 450 ms.
- Entre frases del mismo paso hay 220 ms de pausa. Al cambiar de paso, 650 ms.
- **Pon siempre un temporizador de seguridad** (duración × 2 + 3 s). En Chrome, `speechSynthesis` a veces no lanza `onend`, y si `audio.play()` lo bloquea el navegador, el tutorial se quedaría parado.
- Haz `speechSynthesis.cancel()` antes de cada `speak()` y al salir.
- El tutorial debe arrancar desde un clic (el «Sí, enséñame»). Así el navegador deja reproducir audio.

### 7.3 Esqueleto de reproducción de una frase

```js
function hablar(frase, { manifest, muted }, onEnd) {
  let fin = false;
  const terminar = () => { if (!fin) { fin = true; clearTimeout(seg); onEnd(); } };
  const est = Math.max(1.8, frase.texto.split(/\s+/).length * 0.37 + 0.7);
  let seg;

  if (manifest) {
    const { archivo, duracion } = manifest.frases[frase.id];
    const a = new Audio('/tutorial/voz/' + archivo);
    a.muted = muted;
    a.onended = terminar;
    seg = setTimeout(terminar, (duracion + 3) * 1000);
    a.play().catch(() => { clearTimeout(seg); seg = setTimeout(terminar, duracion * 1000); });
    return () => { fin = true; clearTimeout(seg); a.pause(); };
  }

  if (!muted && 'speechSynthesis' in window) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(frase.texto);
    u.lang = 'es-ES';
    u.onend = u.onerror = terminar;
    seg = setTimeout(terminar, (est * 2 + 3) * 1000);
    speechSynthesis.speak(u);
    return () => { fin = true; clearTimeout(seg); speechSynthesis.cancel(); };
  }

  seg = setTimeout(terminar, est * 1000);
  return () => { fin = true; clearTimeout(seg); };
}
```

---

## 8. Generar las voces con Kokoro

Kokoro es un modelo de voz neuronal que funciona **en local**, sin servidor ni clave de API.

```powershell
py -3.12 -m pip install kokoro-onnx
```

Descarga `kokoro-v1.0.onnx` (unos 310 MB) y `voices-v1.0.bin` (unos 27 MB) de
https://github.com/thewh1teagle/kokoro-onnx/releases y ponlos en `scripts/kokoro/`. Añade esa carpeta al `.gitignore`.

```powershell
py -3.12 scripts/tutorial_voz.py
```

```powershell
py -3.12 scripts/tutorial_voz.py --voz ef_dora
```

El script hace esto:

1. Lee `guion.json`.
2. Genera cada frase por separado: `kokoro.create(texto, voice="em_alex", speed=1.0, lang="es")`.
3. **Recorta el silencio** del principio y del final, buscando muestras por encima del 1,2 % del pico y dejando 70 ms de margen. Si no lo recortas, la sincronización se nota "lenta".
4. Guarda un WAV y, si tienes `ffmpeg`, lo pasa a MP3 de 64 kbps (unas 10 veces más pequeño).
5. Escribe `manifest.json`:

```json
{
  "voz": "em_alex",
  "frases": {
    "p01a": { "archivo": "p01a.mp3", "duracion": 1.84 }
  }
}
```

Voces en español: `em_alex` (hombre) y `ef_dora` (mujer). **Escucha siempre el resultado**: algunas palabras, siglas o nombres propios pueden sonar raros. Si pasa, reescríbelos en el guion como se pronuncian (por ejemplo, «Renfe eme de» en vez de «Renfe MD»).

---

## 9. Pregunta inicial

```js
const KEY = 'miapp.tutorial.v1';
const visto = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
if (!visto) mostrarPregunta();
// "Sí"  -> localStorage.setItem(KEY, 'visto');    empezar()
// "No"  -> localStorage.setItem(KEY, 'omitido')
```

- Envuelve siempre `localStorage` en `try/catch`, porque en modo privado puede fallar.
- Si cambias mucho el tutorial, sube la versión de la clave (`v2`) para que todos lo vuelvan a ver.
- Deja siempre un botón «Tutorial» visible para repetirlo.
- **Guarda el estado de la app al empezar** (pestaña, modo…) y restáuralo al salir, porque las `accion` del guion lo cambian.

---

## 10. Checklist para un proyecto nuevo

- [ ] `data-tour-root` en el contenedor principal y el tutorial fuera de él (portal).
- [ ] `data-tour="…"` en cada elemento que se explica, con un tamaño ajustado a su contenido.
- [ ] `guion.json` con pasos, objetivos, acciones y frases con `id`.
- [ ] Scroll bloqueado durante el tutorial y restaurado al salir.
- [ ] Zoom y spotlight con **la misma duración y la misma curva**.
- [ ] Medir con `offsetLeft` y `offsetTop`, no con `getBoundingClientRect`.
- [ ] Espacio reservado abajo para los subtítulos (unos 190 px; 230 px en móvil).
- [ ] Temporizadores de seguridad en la voz.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Teclado: ← → Espacio Esc.
- [ ] Voces generadas con Kokoro y escuchadas antes de publicar.

## 11. Errores típicos

| Síntoma | Causa | Solución |
|---|---|---|
| El zoom apunta mal o "salta" | Medir con `getBoundingClientRect` mientras se anima | `offsetLeft`/`offsetTop` |
| El zoom se desvía al cambiar de pestaña | Se midió antes de que React pintara | Esperar 2 `requestAnimationFrame` y unos 60 ms |
| Foco enorme en un elemento pequeño | El elemento se estira a todo el ancho | `self-start` / `w-fit` |
| El tutorial se queda congelado | `speechSynthesis` no lanza `onend` | Temporizador de seguridad |
| No suena el primer audio | Autoplay bloqueado | Empezar desde un clic y tener un temporizador alternativo en `play().catch` |
| Modales `position: fixed` descolocados durante el zoom | Un `transform` en un ancestro cambia el `fixed` | No abras modales durante el tutorial, o ponlos fuera del root |
| Subtítulos y voz desfasados | Silencio al principio o al final de los audios | Recortar el silencio al generar |
