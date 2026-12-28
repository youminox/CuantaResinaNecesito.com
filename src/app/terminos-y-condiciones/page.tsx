import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description:
    "Condiciones de uso, exención de responsabilidad técnica y propiedad intelectual de CuantaResinaNecesito.com.",
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <h1 className="ravel-h text-3xl sm:text-5xl text-[#100d0c]">
            Términos y condiciones.
          </h1>
        </div>

        <div className="rounded-3xl border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-4 text-[15px] leading-relaxed text-[#251f1c]">
          <p>
            El acceso y uso de <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address} · {LEGAL_OWNER.email}), implica la aceptación de los presentes Términos y Condiciones.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">1. Carácter informativo y seguridad en taller</h2>
          <p>
            Los cálculos de volumen, gramaje, densidad y precios proporcionados por nuestra calculadora y guías tienen carácter orientativo. Antes de manipular resinas epoxi, resinas UV, endurecedores o pigmentos, debes verificar siempre la ficha técnica (TDS) y la hoja de seguridad (SDS) del fabricante específico y utilizar el equipo de protección individual (EPI) apropiado en un espacio ventilado.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">2. Propiedad intelectual</h2>
          <p>
            Todos los textos, tablas comparativas, código de la calculadora e imágenes originales publicados en {SITE_DOMAIN} están protegidos por derechos de autor pertenecientes a {LEGAL_OWNER.name}. Queda prohibida su reproducción total o parcial sin autorización previa por escrito.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">3. Enlaces externos</h2>
          <p>
            {SITE_DOMAIN} enlaza a fichas de productos en Amazon España y Amazon Estados Unidos. La compra, garantía, envío y devoluciones se realizan exclusivamente con Amazon y el vendedor correspondiente.
          </p>
        </div>
      </div>
    </section>
  );
}
