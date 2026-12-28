import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description:
    "Datos identificativos del titular legal y canal oficial de contacto de CuantaResinaNecesito.com.",
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <h1 className="ravel-h text-3xl sm:text-5xl text-[#100d0c]">
            Aviso legal y contacto.
          </h1>
        </div>

        <div className="rounded-3xl border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-4 text-[15px] leading-relaxed text-[#251f1c]">
          <p>
            En cumplimiento de las obligaciones de transparencia editorial e identificación del prestador de servicios digitales, se informa que el dominio <strong>{SITE_DOMAIN}</strong> pertenece a:
          </p>
          <ul className="space-y-2 rounded-2xl border border-[#d6c5b8] bg-[#f5ede7] p-5 text-sm">
            <li>
              <strong>Propietario Legal y Responsable Editorial:</strong>{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
                {LEGAL_OWNER.name}
              </Link>
            </li>
            <li><strong>Domicilio:</strong> {LEGAL_OWNER.address}</li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
            <li><strong>Dominio:</strong> {SITE_URL}</li>
          </ul>
          <p>
            Para consultas editoriales, sugerencias sobre la calculadora de resina epoxi, corrección de fichas técnicas o solicitudes legales, escribe directamente a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
