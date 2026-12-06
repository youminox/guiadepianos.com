#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Genera las 24 imágenes nuevas para la expansión de 200 artículos de guiadepianos.com
usando la Edge Function guiadepianos-images (OpenAI ChatGPT Image API, quality="medium"),
guarda los archivos base en scripts/.cache/raw-expansion/ y genera el manifiesto
scripts/.cache/expansion-image-manifest.json para optimizarlas con sharp.
"""
import concurrent.futures as cf
import json
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/guiadepianos-images"
TOKEN = "guiadepianos-img-2026"
RAW_DIR = ROOT / "scripts/.cache/raw-expansion"
RAW_DIR.mkdir(parents=True, exist_ok=True)
MANIFEST = ROOT / "scripts/.cache/expansion-image-manifest.json"
ART_DIR = ROOT / "src/content/articles"

AMBIENTE_PROMPTS = {
    "cat-teoria-acordes-y-practica-en-casa": "Warm overhead editorial photograph of an 88-key digital piano with open beginner chord sheet music, a pencil and a digital metronome resting on the music stand in natural morning daylight, zero text, zero letters, zero watermarks",
    "cat-grabacion-audio-y-home-studio-piano": "Modern home music production desk with an 88-key digital piano wired via balanced 1/4-inch cables into a compact red USB audio interface beside small studio monitor speakers and a laptop DAW, warm studio lighting, zero text, zero logos",
    "cat-controladores-midi-y-teclados-produccion": "Studio production setup featuring a sleek 88-key MIDI controller keyboard with faders and illuminated pads next to a compact folding travel piano and a laptop, soft daylight, zero text, zero watermarks",
    "scene-teoria-2": "Macro side-angle shot of pianist hands forming an inverted chord progression on matte white and black digital piano keys beside a wooden pencil and blank staff paper, warm afternoon window light, zero text",
    "scene-teoria-3": "Close-up of a classic pyramid mechanical metronome beside an open spiral beginner piano method book resting on a digital piano music rest, sunlit Scandinavian home interior, zero text",
    "scene-teoria-4": "Over-the-shoulder view of an adult learner reading bass clef left-hand notation on a tablet while practicing five-finger scales on weighted keys, cozy lamp light, zero text",
    "scene-grabacion-2": "Overhead studio flat-lay of coiled braided TRS 1/4-inch audio cables, a compact stereo DI box and closed-back studio headphones on an oak desk beside a digital piano, crisp daylight, zero text",
    "scene-grabacion-3": "Studio shot showing an articulated overhead camera boom arm holding a mirrorless camera above an 88-key digital piano with warm LED key light for YouTube tutorials, zero text",
    "scene-grabacion-4": "Close-up of a pair of compact black studio monitor speakers flanking a wooden desk with a USB audio interface wired cleanly to a digital piano, warm studio ambiance, zero text",
    "scene-midi-ctrl-2": "Close-up of colorful RGB velocity-sensitive drum pads, rotary encoders and faders on a modern 61-key USB MIDI controller keyboard in a clean home studio, soft daylight, zero text",
    "scene-midi-ctrl-3": "A hinged 88-key folding travel piano partially folded beside a compact carry-on backpack and wired earbuds on a bright wooden table, editorial photo, zero text",
    "scene-midi-ctrl-4": "Professional arranger workstation keyboard with backlit style variation buttons on a heavy-duty double-X stand in a sunlit rehearsal studio, zero text",
}

TOP_NEW_SLUGS = [
    "focusrite-scarlett-2i2-4th-gen-para-piano-digital",
    "arturia-keylab-essential-88-mk3-resena-amazon",
    "carry-on-88-piano-plegable-portatil-resena",
    "yamaha-dgx-670-piano-arreglista-88-teclas",
    "roland-fp-60x-piano-digital-resena",
    "kawai-es520-piano-digital-resena",
    "yamaha-p-525-piano-digital-teclas-madera",
    "casio-privia-px-s5000-teclas-madera",
    "yamaha-ez-310-teclado-61-teclas-iluminadas",
    "beyerdynamic-dt-770-pro-32-y-80-ohmios-para-piano",
    "yamaha-p-225-vs-roland-fp-30x",
    "mejores-teclados-con-teclas-iluminadas-para-principiantes",
]

def call_api(slug, prompt):
    data = json.dumps({"slug": slug, "prompt": prompt}).encode("utf-8")
    req = urllib.request.Request(
        ENDPOINT,
        data=data,
        headers={"Content-Type": "application/json", "x-guiadepianos-token": TOKEN},
    )
    with urllib.request.urlopen(req, timeout=240) as r:
        res = json.loads(r.read())
    if not res.get("ok"):
        raise RuntimeError(res.get("error"))
    with urllib.request.urlopen(res["url"] + "?v=1", timeout=120) as r:
        return r.read()

def fetch_one(task):
    slug, prompt, subdir = task
    raw_path = RAW_DIR / f"{slug}.webp"
    if raw_path.exists() and raw_path.stat().st_size > 1000:
        return {"slug": slug, "subdir": subdir, "src": str(raw_path), "status": "cached"}
    last_err = None
    for _ in range(3):
        try:
            img_bytes = call_api(slug, prompt)
            raw_path.write_bytes(img_bytes)
            return {"slug": slug, "subdir": subdir, "src": str(raw_path), "status": f"ok ({len(img_bytes)//1024}KB raw)"}
        except Exception as e:
            last_err = e
    return {"slug": slug, "subdir": subdir, "src": str(raw_path), "status": f"ERROR: {last_err}"}

def main():
    tasks = []
    for slug, prompt in AMBIENTE_PROMPTS.items():
        tasks.append((slug, prompt, "public/img/ambiente"))
    for slug in TOP_NEW_SLUGS:
        art = json.loads((ART_DIR / f"{slug}.json").read_text(encoding="utf-8"))
        tasks.append((slug, art["image"]["prompt"], "public/img/articulos"))

    results = []
    with cf.ThreadPoolExecutor(max_workers=8) as ex:
        for res in ex.map(fetch_one, tasks):
            print(res["slug"], "->", res["status"], flush=True)
            results.append({"slug": res["slug"], "subdir": res["subdir"], "src": res["src"]})

    MANIFEST.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"Manifiesto guardado en {MANIFEST} ({len(results)} ítems).")

if __name__ == "__main__":
    main()
