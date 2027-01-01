import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import { getClusterById, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO, type ArticleData, type ArticleTable } from "@/lib/types";

const STATIC_PRICE_HEADER_RE =
  /^(precio\s*(orientativo|aprox|aproximado|relativo)|rango de precio|coste aproximado\s*\/\s*100\s*g|relación precio)/i;

function sanitizeTransactionalTable(
  table: ArticleTable | undefined,
  isTransactional: boolean
): ArticleTable | undefined {
  if (!table || !table.headers?.length || !table.rows?.length) return table;
  if (!isTransactional) return table;
  const keepIndices = table.headers
    .map((h, i) => (!STATIC_PRICE_HEADER_RE.test(h.trim()) ? i : -1))
    .filter((i) => i >= 0);
  if (keepIndices.length === table.headers.length || keepIndices.length === 0) return table;
  return {
    ...table,
    headers: keepIndices.map((i) => table.headers[i]),
    rows: table.rows.map((row) => keepIndices.map((i) => row[i] ?? "")),
  };
}

function slugifyId(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const showImage = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );
  const cleanComparisonTable = sanitizeTransactionalTable(
    article.comparisonTable,
    article.type === "transactional"
  );

  const tocItems: { id: string; label: string }[] = [];
  if (article.comparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa técnica" });
  }
  if (article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-analizados",
      label:
        article.type === "transactional"
          ? article.transactionalSubtype === "single-product"
            ? "Análisis del modelo y alternativas en Amazon"
            : "Modelos recomendados en Amazon"
          : "Producto recomendado en Amazon",
    });
  }
  article.sections.forEach((sec, idx) => {
    tocItems.push({ id: sec.id || slugifyId(sec.heading, idx), label: sec.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      mainEntityOfPage: canonicalUrl,
      ...(showImage && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: "Charlie Lingan",
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (
    article.type === "transactional" &&
    article.products &&
    article.products.length > 1 &&
    (article.transactionalSubtype === "top-ranking" ||
      article.transactionalSubtype === "product-type" ||
      article.transactionalSubtype === "brand" ||
      article.transactionalSubtype === "vs-comparison")
  ) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@graph": schemaGraph }),
        }}
      />

      <article className="pb-16">
        <header className="border-b border-[#100d0c]/12 bg-[#e0d4ce]/70 pt-8 pb-10 sm:pt-12 sm:pb-14">
          <div className="wrap">
            <nav
              aria-label="Migas de pan"
              className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5d4f47]"
            >
              <Link href="/" className="hover:text-[#c8101a]">
                Inicio
              </Link>
              <span>/</span>
              {cluster && (
                <>
                  <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                    {cluster.shortName}
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="text-[#100d0c] line-clamp-1">{article.title}</span>
            </nav>

            {showImage ? (
              <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white">
                      {article.transactionalSubtype
                        ? SUBTYPE_LABELS[article.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                    {cluster && (
                      <span className="rounded-full border border-[#100d0c]/20 bg-[#ece0d8] px-3 py-1 text-xs font-bold text-[#100d0c]">
                        {cluster.shortName}
                      </span>
                    )}
                    <span className="font-mono text-xs text-[#5d4f47]">{article.readTime}</span>
                  </div>
                  <h1 className="ravel-h text-3xl sm:text-5xl text-[#100d0c]">{article.title}</h1>
                  <p className="text-base leading-relaxed text-[#2c2420]">{article.metaDescription}</p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#5d4f47]">
                    <span>
                      Por{" "}
                      <Link
                        href="/carlos-eden-lingan-borja/"
                        className="font-bold text-[#100d0c] underline decoration-[#c8101a]"
                      >
                        {LEGAL_OWNER.alias}
                      </Link>
                    </span>
                    <span>·</span>
                    <time dateTime={article.updatedAt || article.releaseAt}>
                      Actualizado: {article.updatedAt || article.releaseAt}
                    </time>
                    {!isPublished && (
                      <span className="rounded-full bg-[#7a4a00] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        Programado ({article.releaseAt})
                      </span>
                    )}
                  </div>
                </div>
                <div className="min-w-0 lg:col-span-5">
                  <div className="overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-[#ece0d8] shadow-lg">
                    <img
                      src={article.image!}
                      alt={article.imageAlt || article.title}
                      width={article.imageWidth || 840}
                      height={article.imageHeight || 560}
                      className="aspect-[3/2] w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 max-w-4xl space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#100d0c] px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#ece0d8]">
                    {article.type === "transactional" && article.transactionalSubtype
                      ? SUBTYPE_LABELS[article.transactionalSubtype]
                      : "Guía Técnica"}
                  </span>
                  {cluster && (
                    <span className="rounded-full border border-[#100d0c]/20 bg-[#f5ede7] px-3 py-1 text-xs font-bold text-[#100d0c]">
                      {cluster.icon} {cluster.shortName}
                    </span>
                  )}
                  <span className="font-mono text-xs text-[#5d4f47]">{article.readTime}</span>
                </div>
                <h1 className="ravel-h text-3xl sm:text-5xl text-[#100d0c]">{article.title}</h1>
                <p className="text-base leading-relaxed text-[#2c2420]">{article.metaDescription}</p>

                {article.resinSpecBadge && (
                  <div className="grid gap-2.5 pt-2 sm:grid-cols-3">
                    {article.resinSpecBadge.mixRatio && (
                      <div className="rounded-2xl border border-[#d6c5b8] bg-[#f5ede7] px-4 py-3">
                        <p className="font-mono text-[10px] uppercase text-[#7a4a00]">Proporción / Dato Clave</p>
                        <p className="text-xs font-extrabold text-[#100d0c]">
                          {article.resinSpecBadge.mixRatio}
                        </p>
                      </div>
                    )}
                    {article.resinSpecBadge.maxPourThickness && (
                      <div className="rounded-2xl border border-[#d6c5b8] bg-[#f5ede7] px-4 py-3">
                        <p className="font-mono text-[10px] uppercase text-[#0a2a9c]">Espesor / Rango</p>
                        <p className="text-xs font-extrabold text-[#100d0c]">
                          {article.resinSpecBadge.maxPourThickness}
                        </p>
                      </div>
                    )}
                    {article.resinSpecBadge.cureTime && (
                      <div className="rounded-2xl border border-[#d6c5b8] bg-[#f5ede7] px-4 py-3">
                        <p className="font-mono text-[10px] uppercase text-[#c8101a]">Curado / Aplicación</p>
                        <p className="text-xs font-extrabold text-[#100d0c]">
                          {article.resinSpecBadge.cureTime}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#5d4f47]">
                  <span>
                    Equipo editorial ·{" "}
                    <Link
                      href="/carlos-eden-lingan-borja/"
                      className="font-bold text-[#100d0c] underline decoration-[#c8101a]"
                    >
                      {LEGAL_OWNER.alias}
                    </Link>
                  </span>
                  <span>·</span>
                  <time dateTime={article.updatedAt || article.releaseAt}>
                    Actualizado: {article.updatedAt || article.releaseAt}
                  </time>
                  {!isPublished && (
                    <span className="rounded-full bg-[#7a4a00] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                      Programado ({article.releaseAt})
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="wrap mt-8 grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8 space-y-10">
            {/* Affiliate Disclosure */}
            <div className="rounded-2xl border border-[#d6c5b8] bg-[#f5ede7] px-4 py-3 text-xs text-[#4f433c]">
              <strong>Transparencia de afiliados:</strong> Como Afiliado de Amazon España y USA/Latinoamérica, podemos recibir una pequeña comisión si compras a través de nuestros enlaces, sin coste extra para ti.{" "}
              <Link href="/aviso-afiliados-amazon/" className="font-bold text-[#c8101a] underline">
                Más información
              </Link>
              .
            </div>

            {/* Direct Answer / Quick Verdict Box */}
            <section className="rounded-3xl border-2 border-[#100d0c] bg-white p-6 sm:p-7 shadow-sm">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                {article.type === "transactional" ? "Veredicto Rápido" : "Respuesta Directa"}
              </p>
              <p className="mt-2.5 text-base sm:text-[17px] leading-relaxed text-[#100d0c]">
                {article.directAnswer}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/calculadora/"
                  className="inline-flex items-center gap-2 rounded-full bg-[#100d0c] px-4 py-2 text-xs font-bold text-[#ece0d8] hover:bg-[#c8101a] transition-colors"
                >
                  Calcular gramos exactos de tu molde →
                </Link>
              </div>
            </section>

            {/* Mobile TOC */}
            {tocItems.length > 0 && (
              <nav
                aria-label="Índice de contenidos"
                className="lg:hidden rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-5"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]">
                  Contenido del artículo
                </p>
                <ol className="mt-3 space-y-2 text-sm">
                  {tocItems.map((item, idx) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="text-[#352d29] hover:text-[#c8101a] hover:underline"
                      >
                        {idx + 1}. {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Comparison Table Above the Fold */}
            {cleanComparisonTable && cleanComparisonTable.rows.length > 0 && (
              <section id="tabla-comparativa" className="scroll-mt-24 space-y-3">
                <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
                  {cleanComparisonTable.caption || "Tabla Comparativa Técnica"}
                </h2>
                <div className="overflow-x-auto rounded-3xl border border-[#d6c5b8] bg-white">
                  <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[#100d0c] text-[#ece0d8]">
                        {cleanComparisonTable.headers.map((h, i) => (
                          <th key={i} className="px-4 py-3 font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece0d8]">
                      {cleanComparisonTable.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#f5ede7]/70">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-3 ${cIdx === 0 ? "font-extrabold text-[#100d0c]" : "text-[#352d29]"}`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Real Amazon Products Live Cards + Comparison Toggle */}
            {article.products && article.products.length > 0 && (
              <AmazonLiveComparisonBlock
                products={article.products}
                heading={
                  article.type === "transactional"
                    ? article.transactionalSubtype === "single-product"
                      ? "Análisis Técnico del Modelo y Alternativas Directas"
                      : "Análisis de Modelos Recomendados en Amazon"
                    : "Equipamiento Recomendado en Amazon para Este Proyecto"
                }
              />
            )}

            {/* Main Structured Sections */}
            {article.sections.map((sec, idx) => {
              const secId = sec.id || slugifyId(sec.heading, idx);
              return (
                <section key={secId} id={secId} className="scroll-mt-24 space-y-4">
                  {sec.level === 3 ? (
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#100d0c]">
                      {sec.heading}
                    </h3>
                  ) : (
                    <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
                      {sec.heading}
                    </h2>
                  )}

                  {sec.paragraphs?.map((p, pIdx) => (
                    <p key={pIdx} className="text-base leading-relaxed text-[#251f1c]">
                      {p}
                    </p>
                  ))}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2 rounded-2xl border border-[#d6c5b8] bg-[#f5ede7]/70 p-5 text-sm sm:text-base text-[#251f1c]">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex gap-2.5">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#c8101a]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.callout && (
                    <div className="rounded-2xl border-l-4 border-[#0a2a9c] bg-white p-5 shadow-sm">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                        {sec.callout.label}
                      </p>
                      <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[#100d0c]">
                        {sec.callout.text}
                      </p>
                    </div>
                  )}

                  {sec.table && sec.table.rows.length > 0 && (
                    <div className="overflow-x-auto rounded-2xl border border-[#d6c5b8] bg-white">
                      <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-[#100d0c] text-[#ece0d8]">
                            {sec.table.headers.map((h, hIdx) => (
                              <th key={hIdx} className="px-4 py-2.5 font-bold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ece0d8]">
                          {sec.table.rows.map((r, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[#f5ede7]/60">
                              {r.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-2.5 ${cIdx === 0 ? "font-bold text-[#100d0c]" : "text-[#352d29]"}`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              );
            })}

            {/* Buyer's Guide */}
            {article.buyersGuide && (
              <section
                id="guia-de-compra"
                className="scroll-mt-24 rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-6 sm:p-8 space-y-4"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                  Criterios Técnicos de Compra
                </p>
                <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
                  {article.buyersGuide.heading}
                </h2>
                {article.buyersGuide.paragraphs.map((p, i) => (
                  <p key={i} className="text-base leading-relaxed text-[#251f1c]">
                    {p}
                  </p>
                ))}
              </section>
            )}

            {/* FAQs Accordion */}
            {article.faqs && article.faqs.length > 0 && (
              <section id="preguntas-frecuentes" className="scroll-mt-24 space-y-4">
                <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
                  Preguntas frecuentes.
                </h2>
                <div className="space-y-3">
                  {article.faqs.map((faq, idx) => (
                    <details
                      key={idx}
                      open={idx === 0}
                      className="group rounded-2xl border border-[#d6c5b8] bg-white p-5"
                    >
                      <summary className="flex cursor-pointer items-center justify-between gap-4 font-extrabold text-base text-[#100d0c] list-none">
                        <span>{faq.question}</span>
                        <span className="text-xl font-black text-[#c8101a] group-open:rotate-45 transition-transform">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#352d29]">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* E-E-A-T Author & Methodology Box */}
            <section className="rounded-3xl border border-[#100d0c]/15 bg-[#100d0c] p-6 sm:p-8 text-[#ece0d8]">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Verificación Editorial y E-E-A-T
              </p>
              <p className="mt-2 text-base font-bold text-white">
                Escrito y revisado bajo la dirección de {LEGAL_OWNER.name} ({LEGAL_OWNER.alias})
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#cbbab0]">
                Cada comparativa y cálculo en {SITE_NAME} se elabora contrastando fichas técnicas oficiales de fabricantes (proporción peso/volumen, viscosidad en mPa·s, espesor máximo de colada, filtro UV HALS y dureza Shore D) para ayudarte a evitar mezclas pegajosas, burbujas o sobrecostes.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/sobre-nosotros/"
                  className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-[#c8101a] transition-colors"
                >
                  Cómo evaluamos productos
                </Link>
                <Link
                  href="/carlos-eden-lingan-borja/"
                  className="rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-[#ece0d8] hover:bg-white/10 transition-colors"
                >
                  Perfil del propietario
                </Link>
              </div>
            </section>
          </div>

          {/* Sticky Sidebar (TOC + Calculator CTA + Related Published Articles) */}
          <aside className="min-w-0 lg:col-span-4 space-y-6">
            <div className="sticky top-24 space-y-6">
              {tocItems.length > 0 && (
                <nav
                  aria-label="Tabla de contenidos"
                  className="hidden lg:block rounded-3xl border border-[#d6c5b8] bg-white p-6"
                >
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                    En esta guía
                  </p>
                  <ol className="mt-3 space-y-2.5 text-sm">
                    {tocItems.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="text-[#352d29] hover:text-[#c8101a] transition-colors"
                        >
                          {idx + 1}. {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              <div className="rounded-3xl bg-[#0a2a9c] p-6 text-white">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-white/75">
                  Herramienta Gratuita
                </p>
                <p className="ravel-h mt-2 text-2xl">Calcula tu mezcla al gramo.</p>
                <p className="mt-2 text-xs leading-relaxed text-white/85">
                  Introduce las medidas de tu molde, densidad y proporción del fabricante para saber gramos de Parte A, Parte B, costo real y precio de venta.
                </p>
                <Link
                  href="/calculadora/"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#c8101a] px-5 py-3 text-sm font-bold text-white hover:bg-[#a90c15] transition-colors"
                >
                  Abrir Calculadora →
                </Link>
              </div>

              {related.length > 0 && (
                <div className="rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-6">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]">
                    Guías Relacionadas
                  </p>
                  <ul className="mt-4 space-y-3">
                    {related.map((rel) => (
                      <li key={rel.slug} className="border-b border-[#d6c5b8]/70 pb-3 last:border-0 last:pb-0">
                        <Link
                          href={`/${rel.slug}/`}
                          className="group block text-sm font-bold leading-snug text-[#100d0c] hover:text-[#c8101a]"
                        >
                          {rel.title}
                        </Link>
                        <span className="mt-1 block font-mono text-[10px] text-[#6a5b52]">
                          {rel.type === "transactional" && rel.transactionalSubtype
                            ? SUBTYPE_LABELS[rel.transactionalSubtype]
                            : "Guía Técnica"}{" "}
                          · {rel.readTime}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
