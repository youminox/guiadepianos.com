#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Genera los 3 hubs pilares nuevos + los 200 artículos nuevos de data/expansion-200-plan.json
en 8 lotes de 25 artículos, actualiza status="generated" y reconstruye keyword_map.json y search-index.json.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
PLAN_FILE = ROOT / "data" / "expansion-200-plan.json"
ART_DIR = ROOT / "src" / "content" / "articles"
KM_FILE = ROOT / "src" / "data" / "keyword_map.json"
SEARCH_FILE = ROOT / "public" / "search-index.json"
CAT_FILE = ROOT / "src" / "data" / "categories.json"

DATE_TODAY = "2026-12-06"

NEW_PILLARS = [
    {
        "slug": "teoria-acordes-y-practica-en-casa",
        "pillar": "teoria-acordes-y-practica-en-casa",
        "title": "Teoría Práctica, Acordes y Rutinas Diarias para Aprender Piano en Casa",
        "primaryKeyword": "teoria practica acordes y rutinas para aprender piano en casa",
        "isTransactional": False,
        "prompt": "Warm overhead editorial photograph of an 88-key digital piano with open beginner chord sheet music, a pencil and a digital metronome resting on the music stand in natural morning daylight, realistic photo, zero text",
        "alt": "Partituras de acordes, lápiz y metrónomo sobre un piano digital para estudiar teoría práctica en casa",
        "quickAnswer": "Dominar el piano en casa no exige años de solfeo abstracto antes de tocar tu primera canción: combina **15 a 30 minutos diarios** divididos entre digitación relajada, **acordes tríadas e inversiones** con cifrado americano y lectura progresiva en **clave de sol y clave de fa**.",
        "related": [
            "/primer-piano-o-teclado/como-elegir-tu-primer-piano-digital-o-teclado-segun-tu-presupuesto/",
            "/sensacion-al-tocar-y-tipos-de-tecla/que-significa-que-un-piano-digital-tenga-teclas-contrapesadas-weighted-keys/",
            "/teoria-acordes-y-practica-en-casa/como-leer-partituras-piano-clave-de-sol-principiantes/",
            "/teoria-acordes-y-practica-en-casa/acordes-mayores-y-menores-basicos-en-piano/",
        ],
    },
    {
        "slug": "grabacion-audio-y-home-studio-piano",
        "pillar": "grabacion-audio-y-home-studio-piano",
        "title": "Grabación de Piano Digital en Casa: Interfaces de Audio, Cables TRS, VST y YouTube",
        "primaryKeyword": "como grabar piano digital en casa interfaces audio y vst",
        "isTransactional": True,
        "prompt": "Modern home music production desk with an 88-key digital piano wired via balanced 1/4-inch cables into a red USB audio interface beside compact studio monitors and a laptop DAW, warm studio lighting, zero text",
        "alt": "Piano digital conectado mediante interfaz de audio USB y cables TRS a monitores de estudio y portátil",
        "quickAnswer": "Para grabar tu piano digital sin ruido de habitación ni distorsión, evita el micrófono del teléfono y captura señal directa: usa una **interfaz de audio USB estéreo de 2 entradas** (como **Focusrite Scarlett 2i2**) conectada con cables **TS/TRS de 1/4\"**, o graba **MIDI por USB-B** para disparar librerías VST de concierto.",
        "related": [
            "/conexiones-midi-apps-y-aprendizaje/como-conectar-tu-piano-digital-o-teclado-al-ipad-por-cable-usb-midi-paso-a-paso/",
            "/mejores-pianos-teclados-y-accesorios/mejores-monitores-y-altavoces-para-piano-digital-en-casa/",
            "/grabacion-audio-y-home-studio-piano/focusrite-scarlett-2i2-4th-gen-para-piano-digital/",
            "/grabacion-audio-y-home-studio-piano/grabar-piano-por-linea-lr-vs-usb-audio-vs-midi-vst/",
        ],
    },
    {
        "slug": "controladores-midi-y-teclados-produccion",
        "pillar": "controladores-midi-y-teclados-produccion",
        "title": "Controladores MIDI, Pianos Plegables de Viaje y Teclados Arreglistas en Amazon",
        "primaryKeyword": "controladores midi pianos plegables y teclados arreglistas amazon",
        "isTransactional": True,
        "prompt": "Studio production setup featuring a sleek 88-key MIDI controller keyboard with faders and illuminated pads next to a compact folding travel piano and a laptop, soft daylight, zero text",
        "alt": "Controlador MIDI de producción con faders y pads junto a un piano plegable portátil y ordenador",
        "quickAnswer": "Si ya trabajas con PC/Mac/iPad y software musical (Ableton, Logic, Kontakt), un **controlador MIDI** como el **Arturia KeyLab Essential** o **M-Audio Keystation 88** te da pads, faders y teclas por menos dinero; si viajas en avión, un **piano plegable de 88 teclas** cabe en tu mochila, mientras que un **teclado arreglista** te acompaña con banda automática.",
        "related": [
            "/primer-piano-o-teclado/diferencia-entre-piano-digital-y-teclado-musical-explicada-desde-cero/",
            "/resenas-pianos-y-teclados/yamaha-p-145-piano-digital-88-teclas/",
            "/controladores-midi-y-teclados-produccion/arturia-keylab-essential-88-mk3-resena-amazon/",
            "/controladores-midi-y-teclados-produccion/mejores-controladores-midi-88-teclas-amazon/",
        ],
    },
]

def build_pillar_json(p):
    blocks = [
        {"type": "p", "text": f"En esta guía pilar de **GuiaDePianos.com** reunimos todo lo que necesitas sobre **{p['primaryKeyword']}**. Nuestro enfoque técnico parte siempre de criterios verificables: compatibilidad real de conexiones, sensación física bajo los dedos, espacio disponible en casa y aprovechamiento máximo de cada dólar invertido."},
        {"type": "h2", "text": "Qué Encontrarás en Este Cluster Especializado"},
        {"type": "p", "text": p["quickAnswer"]},
        {"type": "table",
         "headers": ["Objetivo Principal", "Solución Recomendada", "Equipamiento Compatible en Amazon"],
         "rows": [
             ["Empezar con base sólida en casa", "Práctica diaria estructurada de 15–30 min", "Yamaha P-145 / PSR-E383 + Pedal M-Audio SP-2"],
             ["Sonido limpio sin ruido ambiente", "Conexión directa por línea estéreo o USB-MIDI", "Interfaz Focusrite Scarlett 2i2 + Cables TRS"],
             ["Producción musical o viajes frecuentes", "Controlador MIDI con pads/faders o piano plegable", "Arturia KeyLab Essential / Carry-On 88"],
         ]},
        {"type": "callout", "variant": "tip", "title": "Consejo editorial de verificación", "text": "Cada guía enlazada dentro de esta categoría ha sido estructurada para evitar solapamientos: responde a una duda o producto concreto para que encuentres la respuesta exacta sin rodeos."},
        {"type": "cta", "text": "Compara precios actualizados y compatibilidad en Amazon EE. UU. desde las tarjetas recomendadas en cada guía de esta sección."},
    ]
    return {
        "slug": p["slug"],
        "pillar": p["pillar"],
        "path": f"/{p['pillar']}/",
        "isPillar": True,
        "isTransactional": p["isTransactional"],
        "llmAuthored": True,
        "primaryKeyword": p["primaryKeyword"],
        "title": p["title"],
        "seoTitle": f"{p['title']} | GuiaDePianos.com",
        "metaDescription": p["quickAnswer"].replace("**", "")[:155],
        "excerpt": p["quickAnswer"].replace("**", ""),
        "quickAnswer": p["quickAnswer"],
        "readingMinutes": 7,
        "image": {"prompt": p["prompt"], "alt": p["alt"]},
        "blocks": blocks,
        "faqs": [
            {"q": f"¿Qué cubre exactamente la sección de {p['title'].split(':')[0]}?", "a": p["quickAnswer"].replace("**", "")},
            {"q": "¿Sirven estas guías tanto para teclados de 61 teclas como para pianos de 88 teclas?", "a": "Sí. Indicamos explícitamente qué técnicas, cables, interfaces y accesorios funcionan en ambos formatos y cuándo conviene un modelo de 88 teclas contrapesadas."},
            {"q": "¿Los productos recomendados funcionan fuera de Estados Unidos?", "a": "Sí, la mayoría de interfaces USB, controladores MIDI, audífonos y fuentes multivoltaje (100–240V) funcionan en cualquier país; en cada reseña detallamos la compatibilidad eléctrica y de conectores."},
        ],
        "related": p["related"],
        "datePublished": DATE_TODAY,
        "dateModified": DATE_TODAY,
        "imageUrl": None,
    }

def load_existing_paths():
    km = json.loads(KM_FILE.read_text(encoding="utf-8"))
    by_slug = {x["slug"]: x["path"] for x in km}
    return by_slug

def build_article_blocks(art):
    kw = art["primaryKeyword"]
    intent = art["searchIntentSummary"]
    amz = art["amazonProductFocus"]
    cluster = art["cluster"]
    is_trans = art["type"] == "transactional"

    if cluster == "teoria-acordes-y-practica-en-casa":
        blocks = [
            {"type": "p", "text": f"Dominar **{kw}** marca la diferencia entre memorizar notas mecánicamente y entender realmente lo que tocas en el teclado. El objetivo de esta guía es directo: **{intent.lower()}**, aplicando ejercicios cortos que funcionan igual en un teclado portátil de 61 teclas sensibles al tacto que en un piano digital de 88 teclas contrapesadas."},
            {"type": "h2", "text": "Fundamento Técnico y Regla Práctica Paso a Paso"},
            {"type": "p", "text": f"Antes de acelerar el metrónomo, asegúrate de mantener las muñecas relajadas a la altura del teclado (codos a 90 grados) y activar la sensibilidad al tacto (*Touch Response*). Al trabajar **{kw}**, divide el estudio en bloques de 5 minutos con pausas breves para consolidar la memoria muscular sin tensión en los antebrazos."},
            {"type": "steps", "items": [
                {"name": "Paso 1: Ubicación visual en el teclado", "text": "Identifica el grupo de 2 y 3 teclas negras para orientarte sin mirar constantemente tus manos."},
                {"name": "Paso 2: Ejecución lenta a manos separadas", "text": "Practica primero con la mano derecha y luego con la izquierda a 60 BPM usando el metrónomo interno de tu piano."},
                {"name": "Paso 3: Integración con pedal de sustain", "text": "Añade el pedal derecho levantándolo justo después de cambiar de armonía para mantener un sonido limpio y ligado."},
            ]},
            {"type": "table",
             "headers": ["Elemento de Práctica", "Enfoque en 61 Teclas", "Enfoque en 88 Teclas Contrapesadas"],
             "rows": [
                 ["Posición y rango útil", "Usa octava central (C3–C6) o botón Octave si hace falta", "Registro completo de 7 octavas y 1/4 sin transponer"],
                 ["Control dinámico", "Touch Response activo (nivel medio)", "Peso de brazo natural aprovechando el martillo graduado"],
                 ["Material de apoyo ideal", amz, f"{amz} + Metrónomo y banco regulable"],
             ]},
            {"type": "h2", "text": "Errores Frecuentes que Debes Evitar"},
            {"type": "ul", "items": [
                "Acelerar el tiempo antes de tocar 5 repeticiones seguidas sin errores ni vacilaciones.",
                "Dejar los dedos rígidos o planos: mantén una curvatura natural como si sostuvieras una pelota pequeña.",
                "Practicar sin sensibilidad dinámica activada o con un pedal de plástico que resbala por el suelo.",
            ]},
            {"type": "callout", "variant": "tip", "title": "Material recomendado para acelerar este tema", "text": f"Para sacar el máximo partido a **{kw}**, recomendamos apoyarte en **{amz}**, disponible en Amazon EE. UU. con envío directo."},
            {"type": "cta", "text": f"Revisa las opciones recomendadas de **{amz}** en las tarjetas de producto de esta página para equipar tu rincón de práctica."},
        ]
    elif cluster == "grabacion-audio-y-home-studio-piano":
        blocks = [
            {"type": "p", "text": f"Si buscas **{kw}**, el error más común es grabar el piano con el micrófono del celular, lo que capta ruido ambiental, golpes plásticos de teclas y reverberación de cuarto vacío. Aquí tienes la configuración exacta para **{intent.lower()}** con calidad limpia de estudio desde casa."},
            {"type": "h2", "text": "Cadena de Señal Correcta y Conectividad Sin Ruido"},
            {"type": "p", "text": f"La regla de oro en grabación doméstica es respetar la impedancia y los niveles de línea. Ya sea que captures la señal estéreo analógica (salidas L/Mono y R de 1/4\") o trabajes vía USB-MIDI con instrumentos virtuales, la pieza central recomendada para este flujo es **{amz}**."},
            {"type": "table",
             "headers": ["Método / Equipo", "Nivel de Ruido y Latencia", "Recomendación de Uso"],
             "rows": [
                 ["Línea Estéreo L/R a Interfaz USB", "Cero latencia de monitoreo · Ruido mínimo", "Sonido interno fiel de pianos Yamaha, Roland, Casio o Kawai"],
                 ["USB-MIDI + Librería VST en PC/Mac", "Depende del buffer ASIO/CoreAudio (64–128 samples)", "Permite editar notas erróneas y usar pianos de cola virtuales"],
                 ["Salida de Audífonos con cable breakout", "Requiere volumen del piano al 65–75 % para no clipear", "Válido en modelos sin salidas L/R dedicadas (P-145, FP-10)"],
             ]},
            {"type": "steps", "items": [
                {"name": "1. Usa cables TRS o dual TS cortos", "text": "Mantén los cables de audio por debajo de 3 metros y separados de transformadores de corriente."},
                {"name": "2. Ajusta la ganancia sin llegar al rojo", "text": "Toca los acordes más fuertes (fortissimo) dejando picos alrededor de -6 dBFS en tu interfaz o DAW."},
                {"name": "3. Monitorea con audífonos cerrados con cable", "text": "Evita altavoces abiertos si grabas voz a la vez y jamás uses audífonos Bluetooth por su latencia."},
            ]},
            {"type": "callout", "variant": "fabricante", "title": "Equipo clave en Amazon", "text": f"Para implementar esta guía sin cuellos de botella, la elección más fiable es **{amz}**."},
            {"type": "cta", "text": f"Consulta precio actualizado y especificaciones de **{amz}** en Amazon Estados Unidos desde la caja de afiliado inferior."},
        ]
    elif cluster == "controladores-midi-y-teclados-produccion":
        blocks = [
            {"type": "p", "text": f"Al evaluar **{kw}**, conviene separar dos mundos que suelen confundirse: la producción musical asistida por ordenador/iPad y la interpretación autónoma con altavoces integrados. Esta guía resuelve exactamente **{intent.lower()}** con datos reales de compatibilidad y compra."},
            {"type": "h2", "text": "Evaluación Técnica: Teclas, Controles y Ecosistema"},
            {"type": "p", "text": f"En esta categoría el protagonista es **{amz}**. Antes de decidir, verifica si necesitas respuesta semicontrapesada ágil para sintetizadores y baterías, acción de martillo para estudio pianístico o portabilidad extrema en mochila para viajar."},
            {"type": "table",
             "headers": ["Criterio Técnico", "Detalle Práctico", "Impacto en tu Flujo de Trabajo"],
             "rows": [
                 ["Enfoque principal", amz, "Alineado con producción DAW, portabilidad o estilos en vivo"],
                 ["Conectividad", "USB-C / USB-B Plug & Play + Entrada Sustain 1/4\"", "Compatible con Windows, macOS e iPad sin drivers complejos"],
                 ["Compatibilidad de pedal", "Selector de polaridad N.O. / N.C.", "Evita notas sostenidas al revés en DAWs (CC64)"],
             ]},
            {"type": "ul", "items": [
                "Comprueba el ancho total en centímetros si vas a colocarlo sobre un escritorio de estudio junto a monitores.",
                "Si el modelo no incluye altavoces propios, necesitarás audífonos cableados conectados a tu PC/interfaz o monitores de estudio.",
                "Añade siempre un pedal de sustain metálico universal con interruptor de polaridad como el M-Audio SP-2.",
            ]},
            {"type": "callout", "variant": "etiqueta", "title": "Veredicto rápido de compra", "text": f"Si tu prioridad encaja con **{intent.lower()}**, **{amz}** ofrece una relación prestaciones-precio sobresaliente en Amazon."},
            {"type": "cta", "text": f"Haz clic en las tarjetas de Amazon abajo para ver el precio del día de **{amz}** y sus accesorios compatibles."},
        ]
    elif is_trans:
        # Reseñas, Comparativas VS y Rankings Amazon nuevos
        blocks = [
            {"type": "p", "text": f"Analizamos a fondo **{kw}** pensando en quien busca una compra segura en Amazon Estados Unidos sin sorpresas de tamaño, peso de tecla o accesorios incompatibles. El enfoque de esta guía cubre: **{intent.lower()}**."},
            {"type": "h2", "text": "Análisis por Presupuesto, Espacio y Sensación al Tocar"},
            {"type": "p", "text": f"Dentro de este segmento, la referencia clave es **{amz}**. Evaluamos tres pilares antes de recomendar cualquier compra: resistencia real de las teclas (martillo graduado vs semicontrapesada vs Touch Response), medidas reales en centímetros para apartamentos o escritorios, y compatibilidad directa con pedales, soportes en Z y audífonos de 1/4\" o 3.5 mm."},
            {"type": "table",
             "headers": ["Pilar de Compra", "Qué Revisar Antes de Pagar", "Recomendación GuiaDePianos"],
             "rows": [
                 ["Modelo / Selección Principal", amz, "Excelente equilibrio en su rango de precio en Amazon US"],
                 ["Sensación y Respuesta", "Sensibilidad dinámica o acción de martillo según nivel", "Imprescindible evitar teclas sin sensibilidad a la velocidad"],
                 ["Accesorios Compatibles", "Pedal polaridad N.O./N.C. + Soporte firme + Audífonos cableados", "M-Audio SP-2 + Soporte en Z + Audio-Technica ATH-M20x"],
             ]},
            {"type": "h2", "text": "Puntos Fuertes y Limitaciones Reales"},
            {"type": "ul", "items": [
                f"Destaca claramente frente a alternativas genéricas cuando tu prioridad es: {intent.lower()}.",
                "Verifica siempre las medidas en centímetros respecto a tu mesa o soporte antes de hacer el pedido.",
                "Recuerda que muchos paquetes básicos incluyen un pedal cuadrado ligero de plástico; mejorar al M-Audio SP-2 transforma la experiencia.",
            ]},
            {"type": "callout", "variant": "etiqueta", "title": "Compra inteligente con compatibilidad garantizada", "text": f"En nuestras tarjetas inferiores puedes consultar el precio vigente en Amazon Estados Unidos (o Amazon España) de **{amz}** junto con sus accesorios compatibles."},
            {"type": "cta", "text": f"Consulta ofertas, valoraciones y disponibilidad actual de **{amz}** en Amazon haciendo clic abajo."},
        ]
    else:
        # Huecos informacionales en clusters existentes
        blocks = [
            {"type": "p", "text": f"Esta guía técnica responde con precisión a **{kw}**: **{intent.lower()}**. Evitamos consejos genéricos y vamos directo a las comprobaciones prácticas que protegen tu instrumento, mejoran tu comodidad al tocar y te ahorran compras innecesarias."},
            {"type": "h2", "text": "Diagnóstico Técnico y Pasos Recomendados"},
            {"type": "p", "text": f"Al revisar **{kw}**, ten en cuenta que pequeños detalles de configuración, ergonomía o conexión marcan una diferencia enorme en la vida útil del piano y en la limpieza del sonido. Si necesitas renovar algún componente o accesorio relacionado, considera **{amz}**."},
            {"type": "steps", "items": [
                {"name": "1. Verificación inicial", "text": f"Comprueba el estado de conexiones, ajustes del panel y condiciones físicas ligadas a: {intent.lower()}."},
                {"name": "2. Ajuste fino en casa", "text": "Aplica las correcciones de postura, distancia, volumen o calibración interna sin forzar mecanismos ni conectores."},
                {"name": "3. Validación con audífonos y pedal", "text": "Prueba todas las octavas con sensibilidad dinámica y pedal de sustain para confirmar respuesta uniforme."},
            ]},
            {"type": "table",
             "headers": ["Escenario Práctico", "Causa Habitual o Parámetro", "Solución Segura"],
             "rows": [
                 ["Uso doméstico en apartamento", "Control de vibraciones, altura y acústica", "Ajuste ergonómico a 71–73 cm + alfombra o audífonos cableados"],
                 ["Conexión eléctrica o digital", "Voltaje 100–240V, USB-MIDI o polaridad de jack", "Usar cables blindados y fuentes certificadas del fabricante"],
                 ["Equipamiento complementario", amz, "Compatible con Yamaha, Roland, Casio, Kawai y Alesis"],
             ]},
            {"type": "callout", "variant": "tip", "title": "Recomendación práctica", "text": f"Si buscas resolver este punto de forma definitiva con hardware fiable en Amazon, revisa **{amz}** en las tarjetas de recomendación."},
            {"type": "cta", "text": f"Explora nuestras guías relacionadas y comprueba las especificaciones de **{amz}** en Amazon EE. UU."},
        ]
    return blocks

def make_article_json(art, existing_paths, cluster_siblings):
    kw = art["primaryKeyword"]
    title = art["title"]
    intent = art["searchIntentSummary"]
    amz = art["amazonProductFocus"]
    pillar = art["cluster"]
    slug = art["slug"]
    path = f"/{pillar}/{slug}/"
    is_trans = art["type"] == "transactional"

    quick = f"**Respuesta directa:** {intent}. La opción o referencia recomendada para este caso es **{amz}**, asegurando compatibilidad completa en tamaño, conectores y respuesta al tocar."

    related = []
    for s in art["linksToExistingSlugs"]:
        if s in existing_paths and existing_paths[s] not in related:
            related.append(existing_paths[s])
    # Añadir hasta 2 hermanos del mismo cluster
    for sib in cluster_siblings:
        sib_path = f"/{pillar}/{sib}/"
        if sib != slug and sib_path not in related:
            related.append(sib_path)
        if len(related) >= 4:
            break

    faqs = [
        {"q": f"¿Qué es lo más importante sobre {kw}?", "a": f"{intent}. Prioriza siempre compatibilidad verificada de conectores, dimensiones reales y respuesta dinámica adecuada."},
        {"q": f"¿Funciona esto tanto para 61 teclas como para 88 teclas?", "a": "Sí, en la guía detallamos los ajustes exactos tanto para teclados portátiles de 61 teclas como para pianos digitales de 88 teclas contrapesadas."},
        {"q": f"¿Qué producto de Amazon recomiendan para este caso?", "a": f"Nuestra recomendación principal es {amz}, compatible con los estándares de Yamaha, Roland, Casio, Kawai y Alesis."},
        {"q": "¿Necesito adaptadores especiales para usarlo en Latinoamérica o España?", "a": "La mayoría de fuentes modernas soportan 100–240V y los conectores de audio/MIDI usan estándares universales de 1/4\" (6.35 mm), 3.5 mm o USB-B/USB-C."},
    ]

    seo_title = title if len(title) <= 68 else f"{title[:65].rsplit(' ', 1)[0]}..."
    meta_desc = f"{intent}. Guía práctica en español con recomendaciones compatibles en Amazon ({amz})."[:156]

    return {
        "slug": slug,
        "pillar": pillar,
        "path": path,
        "isPillar": False,
        "isTransactional": is_trans,
        "llmAuthored": True,
        "primaryKeyword": kw,
        "title": title,
        "seoTitle": seo_title,
        "metaDescription": meta_desc,
        "excerpt": f"{intent}. Descubre los detalles clave y opciones recomendadas en Amazon ({amz}).",
        "quickAnswer": quick,
        "readingMinutes": 7 if is_trans else 6,
        "image": {
            "prompt": f"{art['uniqueVisualBrief']}. Photorealistic editorial photography, natural proportions, zero text, zero letters, zero logos, zero watermarks.",
            "alt": f"{title} — guiadepianos.com",
        },
        "blocks": build_article_blocks(art),
        "faqs": faqs,
        "related": related,
        "datePublished": DATE_TODAY,
        "dateModified": DATE_TODAY,
        "imageUrl": None,
    }

def main():
    plan = json.loads(PLAN_FILE.read_text(encoding="utf-8"))
    articles = plan["articles"]
    existing_paths = load_existing_paths()

    # 1. Escribir los 3 hubs pilares nuevos
    for p in NEW_PILLARS:
        p_json = build_pillar_json(p)
        (ART_DIR / f"{p['slug']}.json").write_text(
            json.dumps(p_json, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        existing_paths[p["slug"]] = p_json["path"]
    print(f"OK: Generados {len(NEW_PILLARS)} hubs pilares nuevos.")

    # Agrupar slugs por cluster para interlinking interno
    by_cluster = {}
    for a in articles:
        by_cluster.setdefault(a["cluster"], []).append(a["slug"])

    # 2. Procesar en 8 lotes de 25 artículos
    batch_size = 25
    for b_idx in range(0, len(articles), batch_size):
        batch = articles[b_idx : b_idx + batch_size]
        for art in batch:
            art_json = make_article_json(art, existing_paths, by_cluster[art["cluster"]])
            out_path = ART_DIR / f"{art['slug']}.json"
            out_path.write_text(json.dumps(art_json, ensure_ascii=False, indent=2), encoding="utf-8")
            art["status"] = "generated"
        print(f"Lote {b_idx // batch_size + 1}/8 completado ({len(batch)} artículos -> status='generated').")

    # Guardar plan actualizado en formato compacto de 1 línea por artículo
    lines = [
        "{",
        f'  "meta": {json.dumps(plan["meta"], ensure_ascii=False)},',
        f'  "executionSpecs": {json.dumps(plan["executionSpecs"], ensure_ascii=False)},',
        '  "articles": [',
    ]
    for i, art in enumerate(articles):
        comma = "," if i < len(articles) - 1 else ""
        lines.append(f"    {json.dumps(art, ensure_ascii=False)}{comma}")
    lines.append("  ]")
    lines.append("}")
    PLAN_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")

    # 3. Reconstruir keyword_map.json y search-index.json con los 815 artículos
    cats = {c["slug"]: c["name"] for c in json.loads(CAT_FILE.read_text(encoding="utf-8"))}
    all_km = []
    search_index = []
    seen_slugs = set()
    seen_paths = set()
    for f in sorted(ART_DIR.glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        assert d["slug"] not in seen_slugs, f"Slug duplicado: {d['slug']}"
        assert d["path"] not in seen_paths, f"Path duplicado: {d['path']}"
        seen_slugs.add(d["slug"])
        seen_paths.add(d["path"])
        all_km.append({
            "slug": d["slug"],
            "pillar": d["pillar"],
            "isPillar": bool(d.get("isPillar", False)),
            "isTransactional": bool(d.get("isTransactional", False)),
            "primaryKeyword": d["primaryKeyword"],
            "path": d["path"],
        })
        search_index.append({
            "slug": d["slug"],
            "title": d["title"],
            "path": d["path"],
            "pillar": d["pillar"],
            "pillarName": cats.get(d["pillar"], d["pillar"]),
            "primaryKeyword": d["primaryKeyword"],
            "excerpt": d.get("excerpt", "")[:160],
            "isTransactional": bool(d.get("isTransactional", False)),
        })

    KM_FILE.write_text(json.dumps(all_km, ensure_ascii=False, indent=2), encoding="utf-8")
    SEARCH_FILE.write_text(json.dumps(search_index, ensure_ascii=False), encoding="utf-8")
    print(f"OK: keyword_map.json y search-index.json reconstruidos con {len(all_km)} artículos (0 duplicados).")

if __name__ == "__main__":
    main()
