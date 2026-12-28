import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description:
    "Declaración de transparencia y cumplimiento del Programa de Afiliados de Amazon España y Amazon Estados Unidos en CuantaResinaNecesito.com.",
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Transparencia Comercial
          </p>
          <h1 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
            Aviso de afiliados de Amazon.
          </h1>
        </div>

        <div className="rounded-3xl border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-4 text-[15px] leading-relaxed text-[#251f1c]">
          <p>
            <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            (domiciliado en {LEGAL_OWNER.address}, correo electrónico{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
            ), participa en el <strong>Programa de Afiliados de Amazon EU</strong> (Amazon.es) y en el{" "}
            <strong>Amazon Services LLC Associates Program</strong> (Amazon.com), programas de publicidad para afiliados diseñados para ofrecer a los sitios web un modo de obtener comisiones por publicidad mediante enlaces hacia Amazon.es y Amazon.com.
          </p>
          <p>
            <strong>En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            El uso de estos enlaces de afiliado <strong>no supone ningún coste adicional</strong> para el comprador: el precio que ves en Amazon es exactamente el mismo que si accedieras directamente. Todos nuestros enlaces comerciales hacia Amazon incorporan los atributos técnicos <code>rel=&quot;nofollow sponsored&quot;</code> siguiendo las directrices oficiales de Google.
          </p>
          <p>
            Amazon y el logotipo de Amazon son marcas registradas de Amazon.com, Inc. o de sus filiales. Los precios y la disponibilidad de los productos pueden variar en cualquier momento directamente en las tiendas de Amazon.
          </p>
        </div>
      </div>
    </section>
  );
}
