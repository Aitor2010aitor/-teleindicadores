"""
Genera la voz del tutorial con Kokoro (kokoro-onnx, en local).

- Lee el guion de src/tutorial/guion.json
- Crea un audio por frase con la voz em_alex (o ef_dora) en español
- Recorta el silencio del principio y del final
- Guarda los audios en public/tutorial/voz/ y un manifest.json con la duración
  de cada frase; la web usa esas duraciones para sincronizar subtítulos y zoom.

Requisitos (una sola vez):
    py -3.12 -m pip install kokoro-onnx
    Descarga kokoro-v1.0.onnx y voices-v1.0.bin de
    https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
    y ponlos en scripts/kokoro/

Uso:
    py -3.12 scripts/tutorial_voz.py               # voz em_alex
    py -3.12 scripts/tutorial_voz.py --voz ef_dora
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

RAIZ = Path(__file__).resolve().parent.parent
GUION = RAIZ / "src" / "tutorial" / "guion.json"
SALIDA = RAIZ / "public" / "tutorial" / "voz"
MODELOS = Path(__file__).resolve().parent / "kokoro"


def recortar_silencio(muestras: np.ndarray, sr: int, umbral: float = 0.012, margen_ms: int = 70) -> np.ndarray:
    """Quita el silencio inicial y final dejando un pequeño margen."""
    if muestras.size == 0:
        return muestras
    pico = float(np.max(np.abs(muestras))) or 1.0
    sonoras = np.where(np.abs(muestras) > umbral * pico)[0]
    if sonoras.size == 0:
        return muestras
    margen = int(sr * margen_ms / 1000)
    inicio = max(0, int(sonoras[0]) - margen)
    fin = min(muestras.size, int(sonoras[-1]) + margen)
    return muestras[inicio:fin]


def guardar_wav(ruta: Path, muestras: np.ndarray, sr: int) -> None:
    pcm = np.clip(muestras, -1.0, 1.0)
    pcm = (pcm * 32767).astype(np.int16)
    with wave.open(str(ruta), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes(pcm.tobytes())


def a_mp3(wav: Path) -> Path | None:
    """Convierte a MP3 con ffmpeg si está instalado (archivos ~10 veces más pequeños)."""
    if not shutil.which("ffmpeg"):
        return None
    mp3 = wav.with_suffix(".mp3")
    r = subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-b:a", "64k", str(mp3)],
        capture_output=True,
    )
    if r.returncode != 0:
        return None
    wav.unlink()
    return mp3


def main() -> int:
    ap = argparse.ArgumentParser(description="Genera la voz del tutorial con Kokoro")
    ap.add_argument("--voz", default=None, help="em_alex (por defecto en el guion) o ef_dora")
    ap.add_argument("--velocidad", type=float, default=None)
    ap.add_argument("--modelo", type=Path, default=MODELOS / "kokoro-v1.0.onnx")
    ap.add_argument("--voces", type=Path, default=MODELOS / "voices-v1.0.bin")
    ap.add_argument("--wav", action="store_true", help="no convertir a MP3")
    args = ap.parse_args()

    for ruta in (args.modelo, args.voces):
        if not ruta.exists():
            print(f"Falta {ruta}. Mira las instrucciones al principio de este archivo.", file=sys.stderr)
            return 1

    guion = json.loads(GUION.read_text(encoding="utf-8"))
    voz = args.voz or guion.get("voz", "em_alex")
    idioma = guion.get("idioma", "es")
    velocidad = args.velocidad or float(guion.get("velocidad", 1.0))

    kokoro = Kokoro(str(args.modelo), str(args.voces))
    SALIDA.mkdir(parents=True, exist_ok=True)
    for viejo in list(SALIDA.glob("*.wav")) + list(SALIDA.glob("*.mp3")):
        viejo.unlink()

    manifest: dict = {"voz": voz, "frases": {}}
    total = 0.0
    # Todas las frases de todos los tutoriales (general + uno por teleindicador)
    tutoriales = guion.get("tutoriales") or [{"pasos": guion.get("pasos", [])}]
    frases = [f for t in tutoriales for p in t["pasos"] for f in p["frases"]]
    vistas: set[str] = set()
    for frase in frases:
        if frase["id"] in vistas:
            continue
        vistas.add(frase["id"])
        muestras, sr = kokoro.create(frase["texto"], voice=voz, speed=velocidad, lang=idioma)
        muestras = recortar_silencio(np.asarray(muestras, dtype=np.float32), sr)
        duracion = round(muestras.size / sr, 3)
        ruta = SALIDA / f"{frase['id']}.wav"
        guardar_wav(ruta, muestras, sr)
        if not args.wav:
            ruta = a_mp3(ruta) or ruta
        manifest["frases"][frase["id"]] = {"archivo": ruta.name, "duracion": duracion}
        total += duracion
        print(f"{frase['id']}  {duracion:5.2f}s  {frase['texto']}")

    (SALIDA / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"\n{len(manifest['frases'])} frases, {total:.1f}s de voz -> {SALIDA}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
