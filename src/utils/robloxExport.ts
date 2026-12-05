/**
 * Genera un modelo .rbxmx para Roblox Studio con un teleindicador LED animado.
 *
 * Cada fotograma es una rejilla de colores (cols x filas). Los fotogramas se
 * guardan comprimidos (RLE) dentro de un Script de servidor que pinta los LEDs
 * en un SurfaceGui y los va cambiando con el tiempo, igual que en la web.
 */

export type Rgb = [number, number, number];

export interface RobloxFrameInput {
  /** Color de cada LED, fila a fila (length = cols * rows). */
  cells: Rgb[];
  durationSec: number;
}

export interface RobloxPanelOptions {
  name: string;
  cols: number;
  rows: number;
  frames: RobloxFrameInput[];
  /** Color del fondo entre LEDs. */
  background?: Rgb;
  /** Tamaño de cada LED en studs. */
  studsPerLed?: number;
  /** true (por defecto): cartel colgado con varillas. false: solo el bloque, para pegarlo a un tren. */
  soporte?: boolean;
}

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export function hexToRgb(hex: string): Rgb {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let refN = 0;
const ref = () => `RBX${++refN}`;
const s = (n: string, v: string) => `<string name="${n}">${esc(v)}</string>`;
const b = (n: string, v: boolean) => `<bool name="${n}">${v}</bool>`;
const f = (n: string, v: number) => `<float name="${n}">${v}</float>`;
const i = (n: string, v: number) => `<int name="${n}">${Math.round(v)}</int>`;
const tok = (n: string, v: number) => `<token name="${n}">${v}</token>`;
const c3 = (n: string, [r, g, bb]: Rgb) =>
  `<Color3 name="${n}"><R>${(r / 255).toFixed(4)}</R><G>${(g / 255).toFixed(4)}</G><B>${(bb / 255).toFixed(4)}</B></Color3>`;
const u2 = (n: string, xo: number, yo: number) =>
  `<UDim2 name="${n}"><XS>0</XS><XO>${Math.round(xo)}</XO><YS>0</YS><YO>${Math.round(yo)}</YO></UDim2>`;
const v3 = (n: string, x: number, y: number, z: number) =>
  `<Vector3 name="${n}"><X>${x}</X><Y>${y}</Y><Z>${z}</Z></Vector3>`;
const cf = (x: number, y: number, z: number) =>
  `<CoordinateFrame name="CFrame"><X>${x}</X><Y>${y}</Y><Z>${z}</Z>` +
  '<R00>1</R00><R01>0</R01><R02>0</R02><R10>0</R10><R11>1</R11><R12>0</R12>' +
  '<R20>0</R20><R21>0</R21><R22>1</R22></CoordinateFrame>';
const rgb8 = ([r, g, bb]: Rgb) =>
  `<Color3uint8 name="Color3uint8">${(0xff000000 | (r << 16) | (g << 8) | bb) >>> 0}</Color3uint8>`;
const item = (cls: string, props: string[], children: string[] = [], r = ref()) =>
  `<Item class="${cls}" referent="${r}"><Properties>${props.join('')}</Properties>${children.join('')}</Item>`;
const frame = (
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: Rgb | null,
  z: number,
  children: string[] = []
) =>
  item(
    'Frame',
    [
      s('Name', name),
      u2('Position', x, y),
      u2('Size', w, h),
      i('BorderSizePixel', 0),
      i('ZIndex', z),
      b('ClipsDescendants', true),
      ...(color ? [c3('BackgroundColor3', color), f('BackgroundTransparency', 0)] : [f('BackgroundTransparency', 1)]),
    ],
    children
  );

/** Reduce los colores a una paleta de como mucho 52 (una letra por color). */
function buildPalette(frames: RobloxFrameInput[]) {
  for (const paso of [1, 8, 16, 32, 64]) {
    const q = (v: number) => Math.min(255, Math.round(v / paso) * paso);
    const mapa = new Map<string, number>();
    const paleta: Rgb[] = [];
    let ok = true;
    const keyOf = (c: Rgb) => `${q(c[0])},${q(c[1])},${q(c[2])}`;
    outer: for (const fr of frames) {
      for (const c of fr.cells) {
        const k = keyOf(c);
        if (!mapa.has(k)) {
          if (paleta.length >= LETRAS.length) {
            ok = false;
            break outer;
          }
          mapa.set(k, paleta.length);
          paleta.push([q(c[0]), q(c[1]), q(c[2])]);
        }
      }
    }
    if (ok) return { paleta, indexOf: (c: Rgb) => mapa.get(keyOf(c)) ?? 0 };
  }
  throw new Error('Demasiados colores');
}

function luaPanel(opts: {
  cols: number;
  rows: number;
  pixels: number;
  paleta: Rgb[];
  unicos: string[];
  secuencia: [number, number][];
}) {
  const { cols, rows, pixels, paleta, unicos, secuencia } = opts;
  const pal = paleta
    .map((c, k) => `\t${LETRAS[k]} = Color3.fromRGB(${c[0]}, ${c[1]}, ${c[2]}),`)
    .join('\n');
  const fr = unicos.map((u) => `\t"${u}",`).join('\n');
  const seq = secuencia.map(([k, d]) => `{${k + 1},${d.toFixed(3)}}`).join(',');
  return `--[[
  Teleindicador LED generado con MetroLED
  Se ejecuta en el servidor: todos los jugadores ven lo mismo.
  CONFIG.VELOCIDAD: 1 = igual que en la web, 2 = el doble de rápido...
]]
local CONFIG = {
	VELOCIDAD = 1,
	TAMANO_LED = 0.8, -- 0.1 a 1 (1 = los LEDs se tocan)
	LED_REDONDO = true,
}

local COLS, FILAS, P = ${cols}, ${rows}, ${pixels}
local PALETA = {
${pal}
}
-- Cada fotograma: letra de color + cuántos LEDs seguidos (fila a fila)
local FOTOGRAMAS = {
${fr}
}
-- {fotograma, segundos}
local SECUENCIA = {${seq}}

local RunService = game:GetService("RunService")
local modelo = script.Parent
local pantalla = modelo:WaitForChild("Pantalla")

local function crearLeds(gui)
	local matriz = gui:WaitForChild("Marco"):WaitForChild("Matriz")
	local tam = math.max(1, math.floor(P * CONFIG.TAMANO_LED))
	local off = math.floor((P - tam) / 2)
	local plantilla = Instance.new("Frame")
	plantilla.BorderSizePixel = 0
	plantilla.Size = UDim2.fromOffset(tam, tam)
	plantilla.ZIndex = 3
	if CONFIG.LED_REDONDO then
		local esquina = Instance.new("UICorner")
		esquina.CornerRadius = UDim.new(0.5, 0)
		esquina.Parent = plantilla
	end
	local leds = table.create(COLS * FILAS)
	for r = 0, FILAS - 1 do
		for c = 0, COLS - 1 do
			local led = plantilla:Clone()
			led.Position = UDim2.fromOffset(c * P + off, r * P + off)
			led.BackgroundColor3 = Color3.new(0, 0, 0)
			led.Parent = matriz
			leds[r * COLS + c + 1] = led
		end
		if r % 4 == 3 then task.wait() end
	end
	return leds
end

local caras = {}
for _, gui in pantalla:GetChildren() do
	if gui:IsA("SurfaceGui") then
		table.insert(caras, crearLeds(gui))
	end
end

local actual = {}
local function pintar(indice)
	local pos = 1
	for letra, cuantos in string.gmatch(FOTOGRAMAS[indice], "(%a)(%d+)") do
		local n = tonumber(cuantos)
		local color = PALETA[letra]
		for k = pos, pos + n - 1 do
			if actual[k] ~= letra then
				actual[k] = letra
				for _, leds in caras do
					leds[k].BackgroundColor3 = color
				end
			end
		end
		pos += n
	end
end

local fines, total = {}, 0
for k, paso in SECUENCIA do
	total += paso[2]
	fines[k] = total
end

local inicio = os.clock()
local ultimo = 0
RunService.Heartbeat:Connect(function()
	local t = ((os.clock() - inicio) * CONFIG.VELOCIDAD) % total
	local lo, hi = 1, #fines
	while lo < hi do
		local mid = (lo + hi) // 2
		if fines[mid] > t then hi = mid else lo = mid + 1 end
	end
	local indice = SECUENCIA[lo][1]
	if indice ~= ultimo then
		ultimo = indice
		pintar(indice)
	end
end)
`;
}

export function buildRobloxPanelRbxmx(opts: RobloxPanelOptions): string {
  const { name, cols, rows, frames } = opts;
  if (frames.length === 0) throw new Error('No hay fotogramas');
  const background = opts.background ?? [5, 5, 6];
  const studsPerLed = opts.studsPerLed ?? 0.1;
  refN = 0;

  const { paleta, indexOf } = buildPalette(frames);
  const unicos: string[] = [];
  const porTexto = new Map<string, number>();
  const secuencia: [number, number][] = [];
  for (const fr of frames) {
    let rle = '';
    let prev = -1;
    let run = 0;
    for (const c of fr.cells) {
      const k = indexOf(c);
      if (k === prev) run++;
      else {
        if (run > 0) rle += LETRAS[prev] + run;
        prev = k;
        run = 1;
      }
    }
    if (run > 0) rle += LETRAS[prev] + run;
    let idx = porTexto.get(rle);
    if (idx === undefined) {
      idx = unicos.length;
      unicos.push(rle);
      porTexto.set(rle, idx);
    }
    const last = secuencia[secuencia.length - 1];
    if (last && last[0] === idx) last[1] += fr.durationSec;
    else secuencia.push([idx, Math.max(0.01, fr.durationSec)]);
  }
  // Si el último y el primero son iguales se unen al dar la vuelta: no pasa nada.

  const P = 8;
  const BORDE = 16;
  const GW = cols * P + BORDE * 2;
  const GH = rows * P + BORDE * 2;
  const PPS = P / studsPerLed;
  const SW = GW / PPS;
  const SH = GH / PPS;
  const SD = 0.6;
  const conSoporte = opts.soporte ?? true;
  const Y0 = conSoporte ? 9 : SH / 2;

  const gui = (nombre: string, cara: number) =>
    item(
      'SurfaceGui',
      [
        s('Name', nombre),
        tok('Face', cara),
        tok('SizingMode', 1),
        f('PixelsPerStud', PPS),
        f('LightInfluence', 0),
        f('Brightness', 1.5),
        tok('ZIndexBehavior', 1),
        b('ClipsDescendants', true),
      ],
      [
        frame('Marco', 0, 0, GW, GH, [9, 10, 12], 1, [
          frame('Matriz', BORDE, BORDE, cols * P, rows * P, background, 2),
        ]),
      ]
    );

  const parte = (
    nombre: string,
    x: number,
    y: number,
    sx: number,
    sy: number,
    sz: number,
    color: Rgb,
    material: number,
    hijos: string[] = [],
    r?: string
  ) =>
    item(
      'Part',
      [
        s('Name', nombre),
        b('Anchored', true),
        cf(x, y, 0),
        v3('size', sx, sy, sz),
        rgb8(color),
        tok('Material', material),
        b('CanCollide', true),
      ],
      hijos,
      r
    );

  const pref = ref();
  const GRIS: Rgb = [90, 92, 96];
  const piezas = [
    parte('Pantalla', 0, Y0, SW, SH, SD, [12, 12, 14], 272, [gui('PanelFrente', 5), gui('PanelDetras', 2)], pref),
  ];
  const TOP = Y0 + SH / 2;
  const LARGO = 2.5;
  if (conSoporte) {
    [-SW / 2 + Math.min(1.2, SW / 4), SW / 2 - Math.min(1.2, SW / 4)].forEach((xv, k) => {
      piezas.push(parte(`Varilla${k + 1}`, xv, TOP + LARGO / 2, 0.14, LARGO, 0.14, GRIS, 1088));
      piezas.push(parte(`Anclaje${k + 1}`, xv, TOP + LARGO + 0.05, 0.6, 0.1, 0.6, GRIS, 1088));
    });
  }

  const lua = luaPanel({ cols, rows, pixels: P, paleta, unicos, secuencia });
  const modelo = item(
    'Model',
    [s('Name', name), `<Ref name="PrimaryPart">${pref}</Ref>`],
    [
      ...piezas,
      item('Script', [
        s('Name', 'TeleindicadorLED'),
        `<ProtectedString name="Source"><![CDATA[${lua}]]></ProtectedString>`,
        b('Disabled', false),
      ]),
    ],
    'RBX0'
  );
  return (
    '<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" ' +
    'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ' +
    'xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">' +
    '<External>null</External><External>nil</External>' +
    modelo +
    '</roblox>'
  );
}

/** Convierte una rejilla de LEDs encendidos/apagados en colores. */
export function gridToCells(grid: boolean[][], lit: Rgb, unlit: Rgb, cols?: number): { cells: Rgb[]; cols: number; rows: number } {
  const rows = grid.length;
  const w = cols ?? Math.max(0, ...grid.map((r) => r.length));
  const cells: Rgb[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < w; c++) cells.push(grid[r]?.[c] ? lit : unlit);
  }
  return { cells, cols: w, rows };
}

/** Lee el color del centro de cada LED de un canvas ya pintado. */
export function sampleCanvasCells(
  canvas: HTMLCanvasElement,
  geom: { cols: number; rows: number; padX: number; padY: number; step: number }
): Rgb[] {
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const cells: Rgb[] = [];
  for (let r = 0; r < geom.rows; r++) {
    const y = Math.floor(geom.padY + r * geom.step + geom.step / 2);
    for (let c = 0; c < geom.cols; c++) {
      const x = Math.floor(geom.padX + c * geom.step + geom.step / 2);
      const o = (y * canvas.width + x) * 4;
      cells.push([data[o], data[o + 1], data[o + 2]]);
    }
  }
  return cells;
}

/** Muestrea una animación en el tiempo y devuelve los fotogramas. */
export function sampleFrames(
  durationSec: number,
  fps: number,
  at: (t: number) => Rgb[],
  maxFrames = 900
): RobloxFrameInput[] {
  if (durationSec <= 0) return [{ cells: at(0), durationSec: 1 }];
  const n = Math.min(maxFrames, Math.max(1, Math.ceil(durationSec * fps)));
  const dt = durationSec / n;
  const out: RobloxFrameInput[] = [];
  for (let k = 0; k < n; k++) out.push({ cells: at(k * dt), durationSec: dt });
  return out;
}
