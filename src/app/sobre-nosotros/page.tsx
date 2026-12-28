import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description:
    "Conoce cómo investigamos, calculamos y evaluamos resinas epoxi, moldes de silicona, pigmentos, básculas y equipos de protección en CuantaResinaNecesito.com.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-8">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Metodología y Estándar E-E-A-T
          </p>
          <h1 className="ravel-h mt-2 text-4xl sm:text-5xl text-[#100d0c]">
            Sobre nosotros.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#2c2420]">
            <strong>{SITE_NAME}</strong> ({SITE_DOMAIN}) es una publicación técnica independiente en español fundada por{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), dedicada a ayudar a artesanos, carpinteros, emprendedores y aficionados a dominar el cálculo, curado y selección de equipamiento de resina epoxi.
          </p>
        </div>

        <div className="rounded-3xl border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-5">
          <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
            Cómo investigamos y evaluamos los productos.
          </h2>
          <p className="text-[15px] leading-relaxed text-[#251f1c]">
            Nuestras comparativas y análisis de productos de Amazon no se basan en notas de prensa ni en afirmaciones comerciales sin verificar. Cada resina, molde, máquina de vacío, báscula o respirador se evalúa bajo cinco criterios técnicos reproducibles:
          </p>
          <ul className="space-y-3 text-sm sm:text-base text-[#251f1c]">
            <li><strong>1. Ficha técnica real (TDS y SDS):</strong> comprobamos proporción exacta (peso vs volumen), densidad en g/cm³, viscosidad (mPa·s), espesor máximo sin reacción exotérmica y dureza final Shore D.</li>
            <li><strong>2. Estabilidad óptica y resistencia UV:</strong> diferenciamos entre resinas industriales básicas y formulaciones con absorbentes UV + estabilizadores HALS diseñadas para frenar el amarilleamiento.</li>
            <li><strong>3. Seguridad ocupacional (EPI):</strong> priorizamos certificaciones reales (normas EN 14387 A2 / NIOSH OV-P100 para cartuchos 3M, grosor en milésimas de pulgada en guantes de nitrilo y certificaciones ASTM D-4236 / FDA 21 CFR 175.300).</li>
            <li><strong>4. Costo real por gramo y rentabilidad:</strong> comparamos el precio efectivo por kilogramo curado y el desgaste de consumibles para emprendedores que venden sus piezas.</li>
            <li><strong>5. Transparencia total:</strong> ninguna marca paga por aparecer en nuestros rankings. Los ingresos por enlaces de afiliado de Amazon nunca alteran nuestras conclusiones técnicas ni nuestros contras honestos.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
