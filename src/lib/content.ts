import fs from "node:fs";
import path from "node:path";
import categories from "@/data/categories.json";
import keywordMap from "@/data/keyword_map.json";

export const SITE_URL = "https://guiadepianos.com";
export const SITE_NAME = "Guía de Pianos";
export const LEGAL_OWNER = "CARLOS EDEN LINGAN BORJA";
export const LEGAL_LOCATION = "Lima, Perú";
export const LEGAL_EMAIL = "info@charlielingan.com";
export const LEGAL_LINE =
  "Titular del sitio web: CARLOS EDEN LINGAN BORJA, domiciliado en Lima, Perú · Correo electrónico: info@charlielingan.com";
export const PIANO_DISCLAIMER =
  "las marcas comerciales mencionadas (Yamaha, Roland, Casio, Kawai, Korg, Alesis, Donner, M-Audio, Audio-Technica, Sony, Sennheiser, AKG, On-Stage, Liquid Stands, Plixio, entre otras) pertenecen a sus respectivos propietarios; este portal realiza análisis técnicos independientes y participa en el Programa de Afiliados de Amazon";
export const PUBLISHED = "2026-11-23";
export const VERIFIED_LABEL = "23/11/2026";
export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/guiadepianos-chat";

export type Block =
  | { type: "p" | "h2" | "h3"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | {
      type: "callout";
      variant: "etiqueta" | "fabricante" | "aviso" | "tip";
      title?: string;
      text: string;
    }
  | { type: "steps"; items: { name: string; text: string }[] }
  | { type: "cta"; text: string };

export type Article = {
  slug: string;
  pillar: string;
  path: string;
  isPillar: boolean;
  isTransactional?: boolean;
  primaryKeyword: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  quickAnswer: string;
  readingMinutes: number;
  image: { prompt: string; alt: string };
  blocks: Block[];
  faqs: { q: string; a: string }[];
  sources?: { label: string; url: string }[];
  related: string[];
  datePublished: string;
  dateModified: string;
  imageUrl: string | null;
};

export type Category = (typeof categories)[number];

const DIR = path.join(process.cwd(), "src/content/articles");
const PUBLIC = path.join(process.cwd(), "public");
let cache: Article[] | null = null;

function isValidArticle(a: Partial<Article>): a is Article {
  return Boolean(
    a && a.slug && a.pillar && a.path && a.title && Array.isArray(a.blocks)
  );
}

const PILLAR_SCENE_POOLS: Record<string, string[]> = {
  "resenas-pianos-y-teclados": [
    "cat-resenas-pianos-y-teclados",
    "scene-resenas-2",
    "scene-resenas-3",
    "scene-resenas-4",
    "home-yamaha-p145",
    "home-roland-fp10",
  ],
  comparativas: [
    "cat-comparativas",
    "scene-comparativas-2",
    "scene-comparativas-3",
    "scene-comparativas-4",
    "home-yamaha-p145",
    "home-roland-fp10",
  ],
  "mejores-pianos-teclados-y-accesorios": [
    "cat-mejores-pianos-teclados-y-accesorios",
    "scene-mejores-2",
    "scene-mejores-3",
    "scene-mejores-4",
    "home-hero-piano",
    "og-default",
  ],
  "primer-piano-o-teclado": [
    "cat-primer-piano-o-teclado",
    "scene-principiantes-2",
    "scene-principiantes-3",
    "scene-principiantes-4",
    "home-teclado-61",
    "home-hero-piano",
  ],
  "sensacion-al-tocar-y-tipos-de-tecla": [
    "cat-sensacion-al-tocar-y-tipos-de-tecla",
    "scene-sensacion-2",
    "scene-sensacion-3",
    "scene-sensacion-4",
    "home-teclas-88-martillo",
    "home-roland-fp10",
  ],
  "espacio-medidas-y-ergonomia": [
    "cat-espacio-medidas-y-ergonomia",
    "scene-espacio-2",
    "scene-espacio-3",
    "scene-espacio-4",
    "home-espacio-apartamento",
    "home-yamaha-p145",
  ],
  "pedales-compatibles-y-polaridad": [
    "cat-pedales-compatibles-y-polaridad",
    "scene-pedales-2",
    "scene-pedales-3",
    "scene-pedales-4",
    "home-pedal-sustain",
  ],
  "soportes-bancos-y-muebles": [
    "cat-soportes-bancos-y-muebles",
    "scene-soportes-2",
    "scene-soportes-3",
    "scene-soportes-4",
    "home-soporte-banco",
  ],
  "audifonos-sonido-y-practica-silenciosa": [
    "cat-audifonos-sonido-y-practica-silenciosa",
    "scene-audifonos-2",
    "scene-audifonos-3",
    "scene-audifonos-4",
    "home-audifonos-piano",
  ],
  "conexiones-midi-apps-y-aprendizaje": [
    "cat-conexiones-midi-apps-y-aprendizaje",
    "scene-midi-2",
    "scene-midi-3",
    "scene-midi-4",
    "home-teclado-61",
  ],
  "solucion-de-problemas-y-configuracion": [
    "cat-solucion-de-problemas-y-configuracion",
    "scene-problemas-2",
    "scene-problemas-3",
    "scene-problemas-4",
    "home-teclas-88-martillo",
    "home-pedal-sustain",
  ],
  "mantenimiento-limpieza-y-transporte": [
    "cat-mantenimiento-limpieza-y-transporte",
    "scene-mantenimiento-2",
    "scene-mantenimiento-3",
    "scene-mantenimiento-4",
    "og-default",
  ],
  "teoria-acordes-y-practica-en-casa": [
    "cat-teoria-acordes-y-practica-en-casa",
    "scene-teoria-2",
    "scene-teoria-3",
    "scene-teoria-4",
    "home-teclas-88-martillo",
    "scene-principiantes-2",
  ],
  "grabacion-audio-y-home-studio-piano": [
    "cat-grabacion-audio-y-home-studio-piano",
    "scene-grabacion-2",
    "scene-grabacion-3",
    "scene-grabacion-4",
    "home-audifonos-piano",
    "scene-midi-4",
  ],
  "controladores-midi-y-teclados-produccion": [
    "cat-controladores-midi-y-teclados-produccion",
    "scene-midi-ctrl-2",
    "scene-midi-ctrl-3",
    "scene-midi-ctrl-4",
    "home-teclado-61",
    "scene-midi-2",
  ],
};

function resolveArticleImage(a: Article, pillarCountMap: Map<string, number>): string {
  const imgArt = path.join(PUBLIC, "img/articulos", `${a.slug}.webp`);
  if (fs.existsSync(imgArt)) {
    return `/img/articulos/${a.slug}.webp`;
  }
  if (a.isPillar) {
    const imgCat = path.join(PUBLIC, "img/ambiente", `cat-${a.pillar}.webp`);
    if (fs.existsSync(imgCat)) return `/img/ambiente/cat-${a.pillar}.webp`;
    const pool0 = (PILLAR_SCENE_POOLS[a.pillar] || [])[0];
    if (pool0 && fs.existsSync(path.join(PUBLIC, "img/ambiente", `${pool0}.webp`))) {
      return `/img/ambiente/${pool0}.webp`;
    }
  }
  const idx = pillarCountMap.get(a.pillar) || 0;
  pillarCountMap.set(a.pillar, idx + 1);
  const pool = PILLAR_SCENE_POOLS[a.pillar] || ["home-hero-piano"];
  const candidate = pool[idx % pool.length];
  const candidatePath = path.join(PUBLIC, "img/ambiente", `${candidate}.webp`);
  if (fs.existsSync(candidatePath)) {
    return `/img/ambiente/${candidate}.webp`;
  }
  const imgAmb = path.join(PUBLIC, "img/ambiente", `cat-${a.pillar}.webp`);
  return fs.existsSync(imgAmb)
    ? `/img/ambiente/cat-${a.pillar}.webp`
    : `/img/ambiente/og-default.webp`;
}

export function getAllContent(): Article[] {
  if (cache) return cache;
  const order = keywordMap.map((k: { path: string }) => k.path);
  const files = fs.existsSync(DIR)
    ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json"))
    : [];
  const list: Article[] = [];
  const seen = new Set<string>();
  const pillarCountMap = new Map<string, number>();
  for (const f of files) {
    try {
      const a = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
      if (!isValidArticle(a) || seen.has(a.path)) continue;
      seen.add(a.path);
      const imageUrl = resolveArticleImage(a, pillarCountMap);
      list.push({
        ...a,
        isPillar: Boolean(a.isPillar),
        isTransactional: Boolean(a.isTransactional),
        image:
          a.image && a.image.alt
            ? a.image
            : { prompt: "", alt: a.title },
        faqs: Array.isArray(a.faqs) ? a.faqs : [],
        related: Array.isArray(a.related) ? a.related : [],
        quickAnswer: a.quickAnswer || a.excerpt || "",
        excerpt: a.excerpt || a.metaDescription || "",
        seoTitle: a.seoTitle || a.title,
        metaDescription: a.metaDescription || a.excerpt || "",
        datePublished: a.datePublished || PUBLISHED,
        dateModified: a.dateModified || PUBLISHED,
        imageUrl,
      });
    } catch {
      // ignore invalid json during generation
    }
  }
  list.sort((x, y) => {
    const ix = order.indexOf(x.path);
    const iy = order.indexOf(y.path);
    if (ix === -1 && iy === -1) return x.path.localeCompare(y.path);
    if (ix === -1) return 1;
    if (iy === -1) return -1;
    return ix - iy;
  });
  cache = list;
  return list;
}

export const getCategories = (): Category[] => categories;
export const getCategory = (slug: string) =>
  categories.find((c) => c.slug === slug);
export const getPillar = (slug: string) =>
  getAllContent().find((a) => a.isPillar && a.pillar === slug);
export const getArticle = (pillar: string, slug: string) =>
  getAllContent().find(
    (a) => !a.isPillar && a.pillar === pillar && a.slug === slug
  );
export const getArticlesIn = (pillar: string) =>
  getAllContent().filter((a) => !a.isPillar && a.pillar === pillar);
export const getByPath = (p: string) =>
  getAllContent().find((a) => a.path === p);

export function safeHref(p: string): string {
  if (getByPath(p)) return p;
  const pillar = p.split("/").filter(Boolean)[0];
  if (pillar && getCategory(pillar)) return `/${pillar}/`;
  return "/";
}

export function ambient(
  name: string,
  fallback = "/img/ambiente/home-hero-piano.webp"
): string {
  const rel = `/img/ambiente/${name}.webp`;
  return fs.existsSync(path.join(PUBLIC, rel)) ? rel : fallback;
}

export const hasAmbient = (name: string) =>
  fs.existsSync(path.join(PUBLIC, `/img/ambiente/${name}.webp`));

export const OG_DEFAULT = () =>
  ambient("og-default", "/img/ambiente/home-hero-piano.webp");

export function absolute(url: string) {
  return url.startsWith("http") ? url : `${SITE_URL}${url}`;
}

export function trimTitle(t: string) {
  return t.replace(/\s*\|\s*Guía de Pianos\s*$/i, "");
}

export const organizationLd = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#org`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/icon.svg`,
  founder: { "@id": `${SITE_URL}/#carlos` },
  email: LEGAL_EMAIL,
  description:
    "Guía en español para quienes buscan su primer piano digital o teclado: comparativas de modelos de 61 y 88 teclas según el presupuesto, el espacio disponible y la sensación al tocar, además de pedales, soportes, bancos y audífonos compatibles en Amazon Estados Unidos.",
};

export const personLd = {
  "@type": "Person",
  "@id": `${SITE_URL}/#carlos`,
  name: "Carlos Eden Lingan Borja",
  alternateName: "Charlie Lingan",
  email: LEGAL_EMAIL,
  jobTitle: "Fundador, Titular y Director Editorial de GuiaDePianos.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lima",
    addressCountry: "PE",
  },
  url: "https://charlielingan.com",
  sameAs: ["https://charlielingan.com"],
};
