import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Propietario de ${SITE_DOMAIN}`,
  description:
    "Conoce a CARLOS EDEN LINGAN BORJA (Charlie Lingan), propietario legal, fundador y responsable editorial de CuantaResinaNecesito.com, nuestra misión y contacto directo.",
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function CarlosEdenLinganBorjaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: LEGAL_OWNER.alias,
      jobTitle: "Fundador, Propietario Legal y Responsable Editorial",
      email: LEGAL_OWNER.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lima",
        addressCountry: "PE",
      },
      sameAs: ["https://charlielingan.com"],
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="py-12 sm:py-16">
        <div className="wrap max-w-4xl space-y-8">
          <div className="rounded-[2.25rem] border border-[#d6c5b8] bg-[#e0d4ce] p-7 sm:p-11">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Transparencia Editorial · Propietario Legal
            </span>
            <h1 className="ravel-h mt-4 text-3xl sm:text-5xl text-[#100d0c]">
              {LEGAL_OWNER.name}.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#2c2420]">
              Fundador, propietario legal y responsable editorial de <strong>{SITE_DOMAIN}</strong>, domiciliado en {LEGAL_OWNER.address}. Esta página acredita con total claridad la titularidad del proyecto cumpliendo las directrices de calidad E-E-A-T de Google, los requisitos de revisión de Google AdSense y el Acuerdo Operativo de Amazon Afiliados.
            </p>
          </div>

          <div className="crn-card rounded-[2rem] border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-5">
            <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
              Por qué Charlie Lingan creó {SITE_DOMAIN}.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#251f1c]">
              Soy <strong>{LEGAL_OWNER.name}</strong> (conocido profesionalmente como <strong>Charlie Lingan</strong>) y creé <strong>{SITE_DOMAIN}</strong> con un propósito práctico y honesto: ayudar a emprendedores, artesanos y aficionados a la resina epoxi a resolver el problema que más material y dinero desperdicia en el taller —no saber exactamente cuántos gramos de Parte A y Parte B preparar para cada molde, cómo calcular el costo real por pieza ni qué resinas, moldes o equipos de seguridad responden de verdad en Amazon.
            </p>
            <p className="text-[15px] leading-relaxed text-[#251f1c]">
              Cuando empiezas a fabricar mesas río, joyería botánica, posavasos o suelos de porcelanato líquido, un pequeño error entre proporciones por peso y por volumen arruina el curado completo. Por eso unimos una calculadora técnica al gramo —con presets de fabricantes reales, alertas de exotermia y escandallo de precio de venta— con comparativas transparentes de marcas como Resin Pro, Epodex, Nazza, Dipoxy, ArtResin, Let&apos;s Resin, TotalBoat, Smooth-On, Meyspring y 3M en Amazon España y USA/Latinoamérica.
            </p>
            <p className="text-[15px] leading-relaxed text-[#251f1c]">
              Si deseas conocer más sobre mi trabajo digital, proyectos editoriales y trayectoria profesional, puedes visitar mi sitio web oficial{" "}
              <a
                href="https://charlielingan.com"
                className="font-extrabold text-[#c8101a] underline decoration-[#c8101a]/60 underline-offset-4 hover:text-[#100d0c]"
              >
                charlielingan.com
              </a>
              .
            </p>
          </div>

          <div className="crn-card rounded-[2rem] border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-5">
            <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
              Trayectoria y respaldo empresarial.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#251f1c]">
              Respaldo la dirección editorial de este portal con experiencia directa en comercio electrónico, evaluación de producto y gestión de proyectos empresariales propios:
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-5">
                <p className="text-lg font-black text-[#100d0c]">You Minox</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4f433c]">
                  Proyecto especializado en comercio electrónico, desarrollo de marca y atención directa al cliente.
                </p>
              </div>
              <div className="rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-5">
                <p className="text-lg font-black text-[#100d0c]">Venzzio</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4f433c]">
                  Iniciativa comercial enfocada en experiencia de compra digital, curación de catálogo y crecimiento orgánico.
                </p>
              </div>
              <div className="rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-5">
                <p className="text-lg font-black text-[#100d0c]">Proflimsa</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4f433c]">
                  Respaldo empresarial orientado a estándares operativos, suministro confiable y calidad de servicio en Perú.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-[#100d0c] p-7 sm:p-9 text-[#ece0d8] space-y-4">
            <h2 className="ravel-h text-2xl sm:text-3xl text-white">
              Contacto directo y responsabilidad editorial.
            </h2>
            <p className="text-sm leading-relaxed text-[#cbbab0]">
              Si tienes dudas sobre el cálculo de tu proyecto en resina epoxi, sugerencias para la calculadora o cualquier consulta editorial o legal sobre <strong>{SITE_DOMAIN}</strong>, puedes escribirme directamente a:
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#c8101a] px-6 py-3 text-sm font-bold text-white hover:bg-[#a90c15] transition-colors"
              >
                ✉ {LEGAL_OWNER.email}
              </a>
              <Link
                href="/sobre-nosotros/"
                className="rounded-full border border-white/25 px-5 py-3 text-xs font-bold text-white hover:bg-white/10 transition-colors"
              >
                Ver Metodología Editorial
              </Link>
              <Link
                href="/aviso-afiliados-amazon/"
                className="rounded-full border border-white/25 px-5 py-3 text-xs font-bold text-white hover:bg-white/10 transition-colors"
              >
                Aviso de Afiliados Amazon
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
