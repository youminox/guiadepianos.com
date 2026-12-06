#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Valida data/expansion-200-plan.json contra los 612 artículos actuales (src/data/keyword_map.json
y src/content/articles/*.json) para garantizar 0% de canibalización y 100% de integridad.
"""
import json
import pathlib
import re
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
PLAN_FILE = ROOT / "data" / "expansion-200-plan.json"
KM_FILE = ROOT / "src" / "data" / "keyword_map.json"
ARTICLES_DIR = ROOT / "src" / "content" / "articles"

STOPWORDS = {
    "a", "al", "algo", "ante", "antes", "asi", "bajo", "bien", "cada", "casi", "como",
    "con", "contra", "cual", "cuales", "cuando", "cuanto", "de", "del", "desde", "donde",
    "dos", "el", "en", "entre", "es", "esa", "ese", "eso", "esta", "este", "esto", "guia",
    "hacer", "hasta", "hay", "la", "las", "le", "les", "lo", "los", "mas", "mejor", "mejores",
    "mi", "mis", "mucho", "muy", "ni", "no", "o", "para", "pero", "por", "porque", "que",
    "quien", "quienes", "se", "segun", "sin", "sobre", "solo", "su", "sus", "te", "tu",
    "tus", "un", "una", "uno", "unos", "usar", "vs", "y", "ya", "piano", "pianos", "digital",
    "digitales", "teclado", "teclados", "amazon", "ee", "uu", "resena", "comparativa",
}

def norm_tokens(text: str) -> set[str]:
    s = unicodedata.normalize("NFD", text.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    words = re.findall(r"[a-z0-9]+", s)
    return {w for w in words if len(w) >= 2 and w not in STOPWORDS}

def jaccard(a: set[str], b: set[str]) -> float:
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)

def main():
    plan = json.loads(PLAN_FILE.read_text(encoding="utf-8"))
    new_arts = plan["articles"]
    km = json.loads(KM_FILE.read_text(encoding="utf-8"))

    # Cargar títulos reales y prompts de los 612 artículos actuales
    existing_titles = {}
    existing_prompts = set()
    for f in ARTICLES_DIR.glob("*.json"):
        d = json.loads(f.read_text(encoding="utf-8"))
        existing_titles[d["slug"]] = d.get("title", "")
        pr = d.get("image", {}).get("prompt", "").strip().lower()
        if pr:
            existing_prompts.add(pr)

    existing_slugs = {x["slug"] for x in km}
    existing_kws = {x["primaryKeyword"].strip().lower() for x in km}
    existing_title_set = {t.strip().lower() for t in existing_titles.values() if t}

    required_fields = {
        "id", "type", "cluster", "isNewCluster", "slug", "primaryKeyword",
        "searchIntentSummary", "title", "linksToExistingSlugs",
        "amazonProductFocus", "uniqueVisualBrief", "status",
    }

    errors = []
    if len(new_arts) != 200:
        errors.append(f"Se esperaban 200 artículos, hay {len(new_arts)}")

    seen_new_slugs = set()
    seen_new_kws = set()
    seen_new_titles = set()
    seen_new_visuals = set()

    for a in new_arts:
        missing = required_fields - set(a.keys())
        if missing:
            errors.append(f"ID {a.get('id')}: faltan campos {missing}")
        if a.get("status") != "planned":
            errors.append(f"ID {a.get('id')}: status != 'planned'")
        slug = a["slug"]
        kw = a["primaryKeyword"].strip().lower()
        title = a["title"].strip().lower()
        vis = a["uniqueVisualBrief"].strip().lower()

        if slug in existing_slugs or slug in seen_new_slugs:
            errors.append(f"Slug duplicado: {slug}")
        seen_new_slugs.add(slug)

        if kw in existing_kws or kw in seen_new_kws:
            errors.append(f"primaryKeyword duplicada: {kw}")
        seen_new_kws.add(kw)

        if title in existing_title_set or title in seen_new_titles:
            errors.append(f"Title duplicado: {a['title']}")
        seen_new_titles.add(title)

        if vis in existing_prompts or vis in seen_new_visuals:
            errors.append(f"uniqueVisualBrief duplicado en ID {a['id']}")
        seen_new_visuals.add(vis)

        for link in a.get("linksToExistingSlugs", []):
            if link not in existing_slugs:
                errors.append(f"ID {a['id']} ({slug}) enlaza a slug inexistente: {link}")

    # Chequeo semántico Jaccard >= 0.60 sobre primaryKeyword
    existing_kw_tokens = [(x["slug"], x["primaryKeyword"], norm_tokens(x["primaryKeyword"])) for x in km]
    new_kw_tokens = [(a["id"], a["slug"], a["primaryKeyword"], norm_tokens(a["primaryKeyword"])) for a in new_arts]

    semantic_hits_existing = []
    for nid, nslug, nkw, ntok in new_kw_tokens:
        for eslug, ekw, etok in existing_kw_tokens:
            sim = jaccard(ntok, etok)
            if sim >= 0.60:
                semantic_hits_existing.append((sim, nid, nslug, nkw, eslug, ekw))

    semantic_hits_internal = []
    for i in range(len(new_kw_tokens)):
        for j in range(i + 1, len(new_kw_tokens)):
            id1, s1, k1, t1 = new_kw_tokens[i]
            id2, s2, k2, t2 = new_kw_tokens[j]
            sim = jaccard(t1, t2)
            if sim >= 0.60:
                semantic_hits_internal.append((sim, id1, s1, k1, id2, s2, k2))

    print(f"Total artículos planificados: {len(new_arts)}")
    print(f"Errores estructurales / duplicados exactos / enlaces rotos: {len(errors)}")
    for e in errors[:20]:
        print("  ERROR:", e)
    print(f"Colisiones semánticas (Jaccard >= 0.60) vs 612 existentes: {len(semantic_hits_existing)}")
    for h in semantic_hits_existing[:20]:
        print(f"  SIM_EXIST {h[0]:.2f}: [{h[1]}] {h[3]} <-> {h[4]} ({h[5]})")
    print(f"Colisiones semánticas (Jaccard >= 0.60) internas entre los 200 nuevos: {len(semantic_hits_internal)}")
    for h in semantic_hits_internal[:20]:
        print(f"  SIM_INT {h[0]:.2f}: [{h[1]}] {h[3]} <-> [{h[4]}] {h[6]}")

    if errors or semantic_hits_existing or semantic_hits_internal:
        raise SystemExit(1)
    print("OK: 0% canibalización verificada (0 duplicados exactos, 0 colisiones semánticas >=0.60, 100% enlaces válidos).")

if __name__ == "__main__":
    main()
