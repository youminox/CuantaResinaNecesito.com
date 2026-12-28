import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio — ${SITE_DOMAIN}`,
  description:
    "Índice HTML rastreable con todas las páginas principales, categorías especializadas y guías activas de resina epoxi en CuantaResinaNecesito.com.",
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-5xl space-y-10">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Arquitectura HTML Rastreable
          </p>
          <h1 className="ravel-h mt-2 text-4xl sm:text-5xl text-[#100d0c]">
            Mapa del sitio.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#3d332e]">
            Acceso directo a todas las herramientas, categorías y {published.length} publicaciones activas e indexables de <strong>{SITE_DOMAIN}</strong>.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Páginas Principales</h2>
            <ul className="mt-4 space-y-2 text-sm text-[#2c2420]">
              <li><Link href="/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">Inicio — {SITE_DOMAIN}</Link></li>
              <li><Link href="/calculadora/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">Calculadora Interactiva de Resina y Precio</Link></li>
              <li><Link href="/guias/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">Índice Completo de Guías y Rankings</Link></li>
              <li><Link href="/sobre-nosotros/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">Sobre Nosotros y Metodología Editorial</Link></li>
              <li><Link href="/carlos-eden-lingan-borja/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">CARLOS EDEN LINGAN BORJA — Propietario Legal</Link></li>
              <li><Link href="/aviso-afiliados-amazon/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">Aviso de Afiliados de Amazon</Link></li>
              <li><Link href="/politica-de-privacidad/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">Política de Privacidad</Link></li>
              <li><Link href="/terminos-y-condiciones/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">Términos y Condiciones</Link></li>
              <li><Link href="/aviso-legal/" className="hover:text-[#c8101a] underline-offset-4 hover:underline">Aviso Legal y Contacto</Link></li>
            </ul>
          </div>

          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">8 Categorías Especializadas</h2>
            <ul className="mt-4 space-y-2 text-sm text-[#2c2420]">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/categoria/${c.id}/`}
                    className="hover:text-[#c8101a] underline-offset-4 hover:underline"
                  >
                    {c.icon} {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-8">
          {CLUSTERS.map((c) => {
            const list = published.filter((a) => a.cluster === c.id);
            if (list.length === 0) return null;
            return (
              <div key={c.id} className="rounded-3xl border border-[#d6c5b8] bg-white p-6">
                <h2 className="text-lg font-black text-[#100d0c]">
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                    {c.icon} {c.name} ({list.length})
                  </Link>
                </h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-xs sm:text-sm text-[#352d29]">
                  {list.map((art) => (
                    <li key={art.slug}>
                      <Link
                        href={`/${art.slug}/`}
                        className="hover:text-[#c8101a] underline-offset-4 hover:underline"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
