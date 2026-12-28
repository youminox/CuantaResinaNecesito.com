import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description:
    "Política de privacidad, cookies, Google AdSense, Amazon Afiliados y chat online de CuantaResinaNecesito.com.",
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <h1 className="ravel-h text-3xl sm:text-5xl text-[#100d0c]">
            Política de privacidad.
          </h1>
        </div>

        <div className="rounded-3xl border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-4 text-[15px] leading-relaxed text-[#251f1c]">
          <p>
            El presente sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}, con correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">1. Datos que recopilamos</h2>
          <p>
            La navegación por {SITE_DOMAIN} y el uso de la Calculadora Interactiva de Resina Epoxi son anónimos y se ejecutan localmente en tu navegador sin exigir registro. Únicamente si utilizas voluntariamente el chat técnico online se almacenan los mensajes de consulta y un identificador anónimo de sesión para ofrecerte soporte y mejorar nuestras guías.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">2. Publicidad (Google AdSense) y Cookies</h2>
          <p>
            Este sitio web utiliza <strong>Google AdSense</strong> para mostrar anuncios relevantes. Proveedores externos, incluido Google, utilizan cookies para mostrar anuncios en función de las visitas anteriores del usuario a este sitio web o a otros sitios web. Los usuarios pueden inhabilitar la publicidad personalizada en la configuración de anuncios de Google.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">3. Enlaces de Afiliados de Amazon</h2>
          <p>
            Al hacer clic en un botón hacia Amazon.es o Amazon.com, Amazon puede establecer una cookie de atribución de afiliado regida por la política de privacidad de Amazon.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">4. Derechos del usuario</h2>
          <p>
            Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada por correo o chat escribiendo a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
