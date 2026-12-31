import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelResinScrollFilm from "@/components/home/RavelResinScrollFilm";
import RavelThreadShowcase from "@/components/home/RavelThreadShowcase";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import EpoxyResinCalculator from "@/components/EpoxyResinCalculator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Calculadora de Resina Epoxi, Costos y Comparativas en Amazon`,
  description:
    "Calcula al gramo cuánta resina epoxi y endurecedor necesitas según tu molde, densidad y proporción del fabricante. Incluye costo de producción, precio de venta sugerido y rankings reales en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Calculadora de Resina Epoxi y Guías Profesionales`,
    description:
      "Calculadora interactiva de resina y catalizador por molde, costos artesanales y comparativas de Resin Pro, Epodex, Nazza, ArtResin, Let's Resin y TotalBoat.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cómo se calcula cuántos gramos de resina epoxi necesito para un molde?",
    a: "Calcula primero el volumen en centímetros cúbicos (Largo × Ancho × Espesor en cm para moldes rectangulares, o π × radio² × espesor para cilíndricos). Multiplica los cm³ por la densidad media de la mezcla (entre 1,10 y 1,15 g/cm³ según el fabricante) y añade un 10% extra de seguridad por la resina que queda adherida al vaso.",
  },
  {
    q: "¿Por qué no debo medir en volumen una resina cuya ficha técnica indica proporción por peso?",
    a: "El componente A (resina epoxi base) suele ser más denso (~1,15 g/ml) que el endurecedor Parte B (~0,98–1,02 g/ml). Si una resina 100:50 en peso se mide 2:1 en volumen en vaso graduado, sobrará catalizador y la pieza puede quedar blanda, pegajosa o amarillear antes de tiempo.",
  },
  {
    q: "¿Cuánta resina epoxi se necesita por metro cuadrado (m²) para porcelanato líquido o encimeras?",
    a: "Como regla exacta, 1 m² a 1 mm de espesor equivale a 1 litro de mezcla (aproximadamente 1,10 a 1,15 kg). Para una encimera estándar de 2 mm necesitarás unos 2,2–2,3 kg por m², mientras que en suelos de porcelanato líquido de 2 a 3 mm se calculan entre 2,3 y 3,5 kg/m² más la imprimación selladora.",
  },
  {
    q: "¿Cómo calcular el precio de venta rentable de una pieza artesanal de resina epoxi?",
    a: "Suma el costo exacto de los gramos de resina consumidos (incluyendo merma), pigmentos, flores o madera, desgaste prorrateado del molde/lijas y tus horas de mano de obra. Para venta mayorista multiplica ese costo total por 2,0 y para venta directa en ferias, Instagram o Etsy aplica un factor de 2,5 a 3,0.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.alias,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel Pinned Full-Screen Scroll Film Adapted 100% to Epoxy Resin */}
      <RavelResinScrollFilm />

      {/* 2. Ravel Continuous Crimson Resin Thread + Interactive Calculator + Dual Editorial Showcase */}
      <RavelThreadShowcase>
        <EpoxyResinCalculator embedded />
      </RavelThreadShowcase>

      {/* 2b. Live Amazon ES Showcase (Strict Hybrid Mode) */}
      <AmazonHomeShowcase />

      {/* 3. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="scroll-mt-24 border-y border-[#d6c5b8] bg-[#f5ede7] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Selección Editorial con Fotografías Reales de Taller
                </p>
                <h2 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
                  Rankings y análisis en Amazon.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#3d332e]">
                  Comparativas técnicas y análisis profundos de los modelos líderes en Amazon España y USA/Latinoamérica: Resin Pro, Epodex, Nazza, ArtResin, Let&apos;s Resin, Smooth-On, Meyspring, Jacquard Piñata, Resiners, Bonvoisin y 3M.
                </p>
              </div>
              <Link
                href="/guias/"
                className="inline-flex items-center gap-2 rounded-full bg-[#100d0c] px-6 py-3 text-xs font-bold text-[#ece0d8] hover:bg-[#c8101a] transition-colors self-start"
              >
                Ver todas las guías ({published.length} activas) →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  className="crn-card group flex flex-col overflow-hidden rounded-3xl border border-[#d6c5b8] bg-white"
                >
                  <div className="relative overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {item.transactionalSubtype && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#100d0c]/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#ece0d8]">
                        {SUBTYPE_LABELS[item.transactionalSubtype]}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="text-base font-black leading-snug tracking-tight text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#4f433c] line-clamp-2">
                        {item.metaDescription}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#ece0d8] pt-3 text-[11px] font-bold text-[#100d0c]">
                      <span>{item.readTime}</span>
                      <span className="text-[#c8101a] group-hover:translate-x-0.5 transition-transform">
                        Ver análisis →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. 8 Thematic Cluster Hubs Bento Grid */}
      <section id="categorias" className="scroll-mt-24 py-16 sm:py-24">
        <div className="wrap">
          <div className="reveal max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
              Arquitectura por Silos Especializados
            </p>
            <h2 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
              8 categorías de taller epoxi.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                className="crn-card group flex flex-col justify-between rounded-3xl border border-[#d6c5b8] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ece0d8] text-xl">
                      {c.icon}
                    </span>
                    <span className="rounded-full bg-[#f5ede7] px-3 py-1 font-mono text-[11px] font-bold text-[#3d332e]">
                      {countByCluster.get(c.id) || 0} activas
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                    {c.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4f433c]">{c.description}</p>
                </div>
                <p className="mt-4 border-t border-[#ece0d8] pt-3 font-mono text-[10px] font-bold text-[#7a4a00]">
                  {c.badge}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section
          id="guias"
          className="scroll-mt-24 border-t border-[#d6c5b8] bg-[#f5ede7] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                  Tendencias de Búsqueda y Resolución de Fallos
                </p>
                <h2 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
                  Guías técnicas en tendencia.
                </h2>
              </div>
              <Link
                href="/guias/"
                className="rounded-full border border-[#100d0c]/25 bg-white px-5 py-2.5 text-xs font-bold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a] self-start"
              >
                Explorar índice completo →
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  className="crn-card group flex flex-col justify-between rounded-3xl border border-[#d6c5b8] bg-white p-5"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                      Guía Técnica · {info.readTime}
                    </span>
                    <h3 className="mt-2 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                      {info.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#4f433c] line-clamp-3">
                      {info.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 inline-block text-xs font-bold text-[#c8101a]">
                    Leer guía completa →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Home FAQs + Editorial Methodology */}
      <section className="border-t border-[#d6c5b8] py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Dudas Frecuentes de Taller
            </p>
            <h2 className="ravel-h text-3xl sm:text-5xl text-[#100d0c]">
              Resuelve tus dudas antes de verter.
            </h2>
            <p className="text-sm sm:text-base text-[#3d332e]">
              Reunimos las consultas técnicas que más se repiten al calcular mezclas de resina epoxi, controlar el curado y fijar precios rentables para artesanías.
            </p>
            <div className="pt-2">
              <Link href="/sobre-nosotros/" className="more text-[#100d0c]">
                Cómo investigamos y evaluamos productos
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {HOME_FAQS.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-3xl border border-[#d6c5b8] bg-white p-6"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-base font-black text-[#100d0c] list-none">
                  <span>{faq.q}</span>
                  <span className="text-xl font-black text-[#c8101a] group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#3d332e]">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
