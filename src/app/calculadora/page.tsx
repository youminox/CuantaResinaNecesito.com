import type { Metadata } from "next";
import Link from "next/link";
import EpoxyResinCalculator from "@/components/EpoxyResinCalculator";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Resina Epoxi, Catalizador, Costos y Precio de Venta`,
  description:
    "Calcula gramos y mililitros exactos de resina epoxi (Parte A) y endurecedor (Parte B) según tu molde, densidad y proporción del fabricante, además del costo real y precio de venta sugerido.",
  alternates: { canonical: `${SITE_URL}/calculadora/` },
};

const REFERENCE_TABLE = [
  ["Posavasos redondo 10 cm × 0.8 cm", "63 cm³", "78 g (con +10%)", "49 g A / 29 g B (100:60)"],
  ["Bandeja rectangular 30 × 20 × 1.2 cm", "720 cm³", "887 g (con +10%)", "554 g A / 333 g B (100:60)"],
  ["Pirámide encapsulado 10 × 10 × 10 cm", "333 cm³", "410 g (con +10%)", "273 g A / 137 g B (100:50)"],
  ["Mesa río 140 × 70 × 4 cm (35% río)", "13.720 cm³", "17.05 kg (con +10%)", "11.37 kg A / 5.68 kg B (2:1)"],
  ["Encimera 2 m² × 2 mm recubrimiento", "4.000 cm³", "4.93 kg (con +10%)", "3.08 kg A / 1.85 kg B (100:60)"],
  ["Porcelanato líquido 10 m² × 2.5 mm", "25.000 cm³", "30.80 kg (con +10%)", "20.53 kg A / 10.27 kg B (2:1)"],
];

export default function CalculadoraPage() {
  return (
    <section className="py-10 sm:py-16">
      <div className="wrap space-y-12">
        <nav aria-label="Migas de pan" className="flex items-center gap-2 text-xs text-[#5d4f47]">
          <Link href="/" className="hover:text-[#c8101a]">Inicio</Link>
          <span>/</span>
          <span className="text-[#100d0c]">Calculadora de Resina Epoxi</span>
        </nav>

        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Herramienta Profesional · {SITE_DOMAIN}
          </p>
          <h1 className="ravel-h text-4xl sm:text-6xl text-[#100d0c]">
            Calculadora de resina epoxi y precio de venta.
          </h1>
          <p className="text-base text-[#3d332e]">
            Evita mezclas pegajosas, falta de resina a mitad del vertido o vender tus piezas por debajo del costo real. Selecciona la geometría de tu molde, el fabricante y calcula en segundos.
          </p>
        </div>

        <EpoxyResinCalculator embedded={false} />

        <div className="rounded-3xl border border-[#d6c5b8] bg-white p-6 sm:p-8 space-y-4">
          <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
            Tabla rápida de referencia por proyecto.
          </h2>
          <p className="text-sm text-[#4f433c]">
            Valores orientativos calculados con densidad media de 1,12 g/cm³ e incluyendo el 10% de margen de seguridad por adherencia en vaso y espátula.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#100d0c] text-[#ece0d8]">
                  <th className="px-4 py-3 font-bold">Proyecto típico</th>
                  <th className="px-4 py-3 font-bold">Volumen neto</th>
                  <th className="px-4 py-3 font-bold">Masa total (+10%)</th>
                  <th className="px-4 py-3 font-bold">Reparto Parte A / Parte B</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece0d8]">
                {REFERENCE_TABLE.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#f5ede7]/70">
                    {row.map((cell, i) => (
                      <td key={i} className={`px-4 py-3 ${i === 0 ? "font-bold text-[#100d0c]" : "text-[#3d332e]"}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
