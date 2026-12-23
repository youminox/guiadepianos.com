import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import ClientEffects from "@/components/ClientEffects";
import { SITE_NAME, SITE_URL, LEGAL_LOCATION } from "@/lib/content";

const PAGE_PATH = "/carlos-eden-lingan-borja/";
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

export const metadata: Metadata = {
  title: `Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de ${SITE_NAME}`,
  description:
    "Conoce a CARLOS EDEN LINGAN BORJA (Charlie Lingan), fundador, titular legal y director editorial de GuiaDePianos.com, portal independiente de guías de pianos digitales, teclados y accesorios compatibles.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "profile",
    locale: "es_US",
    siteName: SITE_NAME,
    url: PAGE_URL,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de ${SITE_NAME}`,
    description:
      "Información oficial del propietario y director editorial de GuiaDePianos.com: trayectoria empresarial, propósito editorial en pianos digitales y teclados, y contacto directo.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${PAGE_URL}#profilepage`,
  url: PAGE_URL,
  name: `Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de ${SITE_NAME}`,
  inLanguage: "es",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  mainEntity: {
    "@type": "Person",
    "@id": `${SITE_URL}/#carlos`,
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Fundador, Propietario Legal y Director Editorial de GuiaDePianos.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lima",
      addressCountry: "PE",
    },
    worksFor: {
      "@type": "Organization",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    knowsAbout: [
      "Pianos digitales de 88 teclas contrapesadas",
      "Teclados musicales de 61 teclas para principiantes",
      "Compatibilidad de pedales de sustain, soportes, bancos y audífonos",
      "Publicación editorial especializada y comercio electrónico",
    ],
  },
};

const BRANDS = [
  {
    name: "You Minox",
    tag: "Ecosistema digital",
    summary:
      "Iniciativa centrada en la creación de plataformas editoriales especializadas, herramientas de decisión y contenido práctico orientado a compradores reales.",
  },
  {
    name: "Venzzio",
    tag: "Marca comercial",
    summary:
      "Proyecto enfocado en el posicionamiento de marca, operaciones digitales y estándares de atención al cliente sostenibles en mercados competitivos.",
  },
  {
    name: "Proflimsa",
    tag: "Trayectoria empresarial",
    summary:
      "Referencia de gestión empresarial con foco en cumplimiento operativo, estructura comercial sólida y relación transparente con clientes y proveedores.",
  },
];

export default function CarlosEdenLinganBorjaPage() {
  return (
    <>
      <JsonLd data={profileSchema} />
      <Header variant="dark" />

      <main>
        {/* Cabecera editorial oscura estilo Grand Concert */}
        <section className="hero pb-16 pt-28 sm:pb-20 sm:pt-32">
          <div className="hero-aurora" aria-hidden />
          <div className="hero-grid" aria-hidden />
          <div className="wrap relative">
            <div className="text-white/75 [&_a]:text-white/80 [&_a:hover]:text-fxlime [&_span]:text-white/95">
              <Breadcrumbs
                items={[{ name: "Carlos Eden Lingan Borja", href: PAGE_PATH }]}
              />
            </div>

            <div className="mt-6 max-w-4xl">
              <span className="chip text-fxlime">
                Titular Legal y Dirección Editorial · GuiaDePianos.com
              </span>
              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                CARLOS EDEN LINGAN BORJA{" "}
                <span className="text-gradient">(Charlie Lingan)</span>
              </h1>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/80">
                Página oficial de titularidad, transparencia editorial y contacto
                directo de <strong>guiadepianos.com</strong>, biblioteca en
                español con 600 guías técnicas sobre pianos digitales de 88
                teclas, teclados de 61 teclas y accesorios compatibles en Amazon
                Estados Unidos.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="chip text-white/90">
                  Propietario: CARLOS EDEN LINGAN BORJA
                </span>
                <span className="chip text-white/90">
                  Sede: {LEGAL_LOCATION}
                </span>
                <a
                  href="mailto:info@charlielingan.com"
                  className="chip text-fxlime transition hover:bg-white/15"
                >
                  info@charlielingan.com
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Diseño editorial dividido en dos columnas (Variante 2) */}
        <section className="wrap py-16 lg:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[1.55fr_1fr]">
            {/* Columna principal de contenido */}
            <div className="space-y-10">
              {/* Bloque 1: Identidad transparente y cumplimiento */}
              <article className="card card-static p-7 sm:p-9">
                <span className="eyebrow">Transparencia E-E-A-T</span>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-fxink sm:text-3xl">
                  Titularidad legal y dirección editorial detrás de
                  GuiaDePianos.com
                </h2>
                <div className="mt-5 space-y-4 text-base leading-relaxed text-[#3a3027]">
                  <p>
                    El dominio <strong>guiadepianos.com</strong> es propiedad
                    íntegra de{" "}
                    <strong className="text-fxink">
                      CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                    </strong>
                    , quien asume la fundación, titularidad legal y dirección
                    editorial del proyecto desde {LEGAL_LOCATION}. Cada ficha de
                    comparación de instrumentos, tabla de dimensiones y guía de
                    compatibilidad de accesorios publicada en este portal
                    responde a una autoría y responsabilidad plenamente
                    identificables.
                  </p>
                  <p>
                    Esta declaración pública de propiedad existe para garantizar
                    máxima claridad ante nuestros lectores hispanohablantes y
                    cumplir estrictamente con las políticas de transparencia de{" "}
                    <strong className="text-fxink">Google AdSense</strong>, el{" "}
                    <strong className="text-fxink">
                      Acuerdo Operativo de Amazon Afiliados
                    </strong>{" "}
                    (Amazon Associates Operating Agreement) y los estándares de
                    experiencia, pericia, autoridad y confiabilidad (
                    <strong className="text-fxink">E-E-A-T</strong>) de
                    Google.
                  </p>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[var(--line)] bg-fxsky p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-fxbluedeep">
                      Titular Legal
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-fxink">
                      CARLOS EDEN LINGAN BORJA
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--line)] bg-fxsky p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-fxbluedeep">
                      Nombre Público
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-fxink">
                      Charlie Lingan
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--line)] bg-fxsky p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-fxbluedeep">
                      Marco Editorial
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-fxink">
                      E-E-A-T · AdSense · Amazon
                    </p>
                  </div>
                </div>
              </article>

              {/* Bloque 2: Propósito real adaptado al nicho de pianos y teclados */}
              <article className="card card-static p-7 sm:p-9">
                <span className="eyebrow">Misión del Portal Musical</span>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-fxink sm:text-3xl">
                  Por qué nació esta biblioteca de 600 guías de pianos
                  digitales, teclados y accesorios
                </h2>
                <div className="mt-5 space-y-4 text-base leading-relaxed text-[#3a3027]">
                  <p>
                    Comprar el primer piano digital o teclado en Amazon Estados
                    Unidos suele convertirse en un laberinto de términos en
                    inglés y dudas costosas: decidir entre 61 teclas portátiles
                    o 88 teclas contrapesadas con acción de martillo graduado
                    (como Yamaha GHC, Roland PHA-4 o Casio Smart Scaled),
                    comprobar si el instrumento cabe realmente en un dormitorio
                    o apartamento y evitar gastar en modelos sin sensibilidad a
                    la velocidad.
                  </p>
                  <p>
                    <strong>GuiaDePianos.com</strong> fue creado con un
                    propósito concreto: traducir esas especificaciones en 600
                    guías ordenadas por presupuesto en dólares, centímetros
                    disponibles en casa y sensación real bajo los dedos. Además,
                    documentamos la compatibilidad física que más devoluciones
                    provoca entre principiantes: polaridad de pedales de sustain
                    (normalmente abiertos frente a normalmente cerrados y medio
                    pedal TRS), estabilidad de soportes en Z o mueble oficial,
                    altura ergonómica de bancos e impedancia de audífonos para
                    practicar en silencio, ahorrando tiempo y dinero a cada
                    familia y estudiante.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/politica-editorial/" className="btn btn-ghost text-sm">
                    Ver metodología editorial
                  </Link>
                  <Link
                    href="/divulgacion-de-afiliados/"
                    className="btn btn-ghost text-sm"
                  >
                    Divulgación de afiliados
                  </Link>
                </div>
              </article>

              {/* Bloque 3: Único enlace externo dofollow a charlielingan.com */}
              <article className="rounded-3xl border border-fxblue/30 bg-gradient-to-br from-fxsky via-white to-[#fef3c7]/50 p-7 sm:p-9">
                <span className="eyebrow">Perfil Oficial del Fundador</span>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-fxink sm:text-3xl">
                  Trayectoria personal y sitio web oficial del fundador de
                  GuiaDePianos.com
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#3a3027]">
                  Quienes desean profundizar en la visión emprendedora, los
                  proyectos digitales en curso y las publicaciones personales de
                  quien dirige este catálogo especializado en pianos digitales y
                  teclados pueden{" "}
                  <a
                    href="https://charlielingan.com"
                    className="font-bold text-fxbluedeep underline decoration-fxblue/60 decoration-2 underline-offset-4 transition hover:text-prune"
                  >
                    conocer más sobre Charlie Lingan
                  </a>{" "}
                  en su sitio web oficial, donde reúne su biografía profesional
                  y el enfoque detrás de sus distintas iniciativas en internet.
                </p>
              </article>
            </div>

            {/* Columna lateral de credenciales empresariales y contacto */}
            <aside className="space-y-8 lg:sticky lg:top-24">
              {/* Tarjeta de trayectoria empresarial (sin enlaces externos) */}
              <div className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[#0e0d0c] p-7 text-white shadow-xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-fxlime/35 bg-fxlime/10 px-3 py-1 font-display text-xs font-bold uppercase tracking-wider text-fxlime">
                  Credenciales Empresariales
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-white">
                  Experiencia empresarial y marcas construidas por el creador de
                  GuiaDePianos.com
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/75">
                  Detrás de la estructura técnica de este portal musical hay una
                  trayectoria comprobada como emprendedor digital y constructor
                  de marcas consolidadas en distintos rubros. Entre las
                  referencias empresariales vinculadas al recorrido de Charlie
                  Lingan destacan:
                </p>

                <div className="mt-5 space-y-3.5">
                  {BRANDS.map((brand) => (
                    <div
                      key={brand.name}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-fxlime">
                          {brand.name}
                        </h3>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/80">
                          {brand.tag}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                        {brand.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tarjeta de contacto directo */}
              <div className="card card-static border-fxblue/30 bg-fxsky p-7">
                <span className="eyebrow">Atención al Lector</span>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-fxink">
                  Canal directo de contacto editorial para lectores de
                  GuiaDePianos.com
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#3a3027]">
                  Si encontraste una especificación actualizada en un teclado,
                  deseas sugerir la comparativa de un piano digital o accesorio
                  compatible, o necesitas comunicarte por temas legales,
                  editorial o comerciales, escribe directamente a nuestro correo
                  oficial:
                </p>

                <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    Correo electrónico oficial
                  </p>
                  <a
                    href="mailto:info@charlielingan.com"
                    className="mt-1.5 inline-block break-all font-display text-lg font-extrabold text-fxbluedeep underline decoration-fxblue/40 underline-offset-4 transition hover:text-prune"
                  >
                    info@charlielingan.com
                  </a>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href="mailto:info@charlielingan.com?subject=Consulta%20GuiaDePianos.com"
                    className="btn btn-buy text-sm"
                  >
                    Escribir a info@charlielingan.com
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
      <ClientEffects stickyBar={false} />
    </>
  );
}
