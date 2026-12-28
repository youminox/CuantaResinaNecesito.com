import Link from "next/link";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-[#100d0c]/12 bg-[#100d0c] text-[#ece0d8]">
      <div className="wrap py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <Link
              href="/"
              className="ravel-h inline-block text-3xl text-[#ece0d8] hover:text-[#c8101a] transition-colors"
            >
              CuantaResina<span className="text-[#c8101a]">.</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#d6c5b8]">
              Guía independiente en español y calculadora técnica de resina epoxi, endurecedor, costos de producción y comparativas honestas de marcas y equipos reales en Amazon España y USA/Latinoamérica.
            </p>
            <p className="text-xs leading-relaxed text-[#b7a598]">
              En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables, sin coste adicional para el comprador.
            </p>
          </div>

          <div className="md:col-span-5">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Categorías Especializadas
            </p>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/categoria/${c.id}/`}
                    className="text-[#ece0d8]/85 hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Herramientas y Legal
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/calculadora/" className="text-[#ece0d8]/85 hover:text-white">
                  Calculadora de Resina y Precio
                </Link>
              </li>
              <li>
                <Link href="/guias/" className="text-[#ece0d8]/85 hover:text-white">
                  Índice de Guías y Rankings
                </Link>
              </li>
              <li>
                <Link href="/mapa-del-sitio/" className="text-[#ece0d8]/85 hover:text-white">
                  Mapa del Sitio
                </Link>
              </li>
              <li>
                <Link href="/sobre-nosotros/" className="text-[#ece0d8]/85 hover:text-white">
                  Sobre Nosotros y Metodología
                </Link>
              </li>
              <li>
                <Link href="/aviso-afiliados-amazon/" className="text-[#ece0d8]/85 hover:text-white">
                  Aviso de Afiliados Amazon
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidad/" className="text-[#ece0d8]/85 hover:text-white">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/terminos-y-condiciones/" className="text-[#ece0d8]/85 hover:text-white">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/aviso-legal/" className="text-[#ece0d8]/85 hover:text-white">
                  Aviso Legal y Contacto
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/12 pt-8 text-xs text-[#cbbab0] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-extrabold text-white underline decoration-[#c8101a] underline-offset-4 hover:text-[#f5c2c5] transition-colors"
            >
              {LEGAL_OWNER.name}
            </Link>
            .
          </p>
          <p className="text-[#a89588]">
            © {new Date().getFullYear()} {SITE_DOMAIN} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
          </p>
        </div>
      </div>
    </footer>
  );
}
