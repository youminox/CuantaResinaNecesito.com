import Link from "next/link";
import { SUBTYPE_LABELS, type ArticleCardDTO } from "@/lib/types";
import type { ClusterMeta } from "@/lib/site";

export const PAGE_SIZE = 24;

export default function ClusterHubView({
  title,
  description,
  badge,
  articles,
  currentPage,
  basePath,
  cluster,
}: {
  title: string;
  description: string;
  badge: string;
  articles: ArticleCardDTO[];
  currentPage: number;
  basePath: string;
  cluster?: ClusterMeta;
}) {
  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = articles.slice(start, start + PAGE_SIZE);

  const pageHref = (p: number) => (p === 1 ? `${basePath}/` : `${basePath}/pagina/${p}/`);

  return (
    <section className="py-12 sm:py-16">
      <div className="wrap space-y-10">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-11">
          <nav aria-label="Migas de pan" className="flex flex-wrap items-center gap-2 text-xs text-[#6a5b52]">
            <Link href="/" className="hover:text-[#c8101a]">Inicio</Link>
            <span>/</span>
            {cluster ? (
              <>
                <Link href="/guias/" className="hover:text-[#c8101a]">Guías</Link>
                <span>/</span>
                <span className="text-[#100d0c]">{cluster.shortName}</span>
              </>
            ) : (
              <span className="text-[#100d0c]">Guías y Rankings</span>
            )}
          </nav>

          <p className="mt-4 font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            {badge}
          </p>
          <h1 className="ravel-h mt-2 text-4xl sm:text-6xl text-[#100d0c]">{title}</h1>
          <p className="mt-4 max-w-3xl text-base sm:text-lg text-[#352d29]">{description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-mono text-[#5d4f47]">
            <span className="rounded-full bg-[#100d0c] px-3 py-1 font-bold text-[#ece0d8]">
              {articles.length} publicaciones activas
            </span>
            <Link
              href="/calculadora/"
              className="rounded-full border border-[#100d0c]/25 bg-white px-3.5 py-1 font-bold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
            >
              Abrir Calculadora de Resina →
            </Link>
          </div>
        </div>

        {pageItems.length === 0 ? (
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-10 text-center text-sm text-[#5d4f47]">
            Pronto se activarán nuevas guías en esta categoría.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}/`}
                className="crn-card group flex flex-col overflow-hidden rounded-3xl border border-[#d6c5b8] bg-white"
              >
                {item.type === "transactional" && item.requiresImage && item.image ? (
                  <div className="relative overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image}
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
                ) : (
                  <div className="flex items-center justify-between border-b border-[#ece0d8] bg-[#f5ede7] px-5 py-3">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.type === "transactional" && item.transactionalSubtype
                        ? SUBTYPE_LABELS[item.transactionalSubtype]
                        : "Guía Técnica"}
                    </span>
                    <span className="font-mono text-[10px] text-[#6a5b52]">{item.readTime}</span>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="text-lg font-black leading-snug tracking-tight text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#4f433c] line-clamp-3">
                      {item.metaDescription}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#ece0d8] pt-3 text-xs font-bold text-[#100d0c]">
                    <span>{item.readTime}</span>
                    <span className="text-[#c8101a] group-hover:translate-x-0.5 transition-transform">
                      Leer guía →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Paginación de guías"
            className="flex flex-wrap items-center justify-center gap-2 pt-4"
          >
            {safePage > 1 && (
              <Link
                href={pageHref(safePage - 1)}
                className="rounded-full border border-[#100d0c]/20 bg-white px-4 py-2 text-xs font-bold text-[#100d0c] hover:border-[#c8101a]"
              >
                ← Anterior
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={pageHref(p)}
                aria-current={p === safePage ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-xs font-bold ${
                  p === safePage
                    ? "bg-[#c8101a] text-white"
                    : "border border-[#100d0c]/20 bg-white text-[#100d0c] hover:border-[#c8101a]"
                }`}
              >
                {p}
              </Link>
            ))}
            {safePage < totalPages && (
              <Link
                href={pageHref(safePage + 1)}
                className="rounded-full border border-[#100d0c]/20 bg-white px-4 py-2 text-xs font-bold text-[#100d0c] hover:border-[#c8101a]"
              >
                Siguiente →
              </Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
