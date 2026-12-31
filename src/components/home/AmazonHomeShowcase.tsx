"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

interface HomeShowcaseItem {
  id: string;
  badge: string;
  name: string;
  subtitle: string;
  highlight: string;
  queryES: string;
  queryUS: string;
  ctaLabel: string;
}

const HOME_SHOWCASE_PRODUCTS: HomeShowcaseItem[] = [
  {
    id: "resin-pro-transparente",
    badge: "Resina Epoxi Cristal",
    name: "Resin Pro Transparente Multiusos (100:60)",
    subtitle:
      "Autonivelante con filtro UV para joyería, posavasos, bandejas y coladas hasta 2 cm por capa.",
    highlight: "100:60 peso · 1.12 g/cm³",
    queryES: "Resin Pro resina epoxi transparente 100 60",
    queryUS: "ArtResin crystal clear epoxy resin kit 1 1",
    ctaLabel: "Ver en Amazon",
  },
  {
    id: "epodex-pro-plus",
    badge: "Colada Profunda 5–10 cm",
    name: "Epodex PRO+ Alto Espesor Mesas Río (2:1)",
    subtitle:
      "Baja exotermia y viscosidad fluida para mesas río, encapsulado de ramos y bloques profundos.",
    highlight: "2:1 peso · Anti-amarilleo",
    queryES: "Epodex PRO plus resina epoxi alto espesor",
    queryUS: "Superclear Liquid Glass deep pour epoxy resin 2 1",
    ctaLabel: "Ver en Amazon",
  },
  {
    id: "meyspring-mica-pigments",
    badge: "Pigmentos Mica Mineral",
    name: "Meyspring Polvos de Mica Profesionales (Efecto Geoda)",
    subtitle:
      "Pigmentos minerales ultrafinos (10–60 micras) de alta saturación para efectos océano, mármol y geoda.",
    highlight: "10–60 μm · Alta dispersión",
    queryES: "Meyspring pigmentos polvo mica resina epoxi",
    queryUS: "Meyspring mica powder pigments epoxy resin",
    ctaLabel: "Ver en Amazon",
  },
  {
    id: "bonvoisin-scale",
    badge: "Precisión Cero Fallos",
    name: "Bonvoisin Báscula Digital de Precisión 0.01g / 0.1g",
    subtitle:
      "Imprescindible para pesar Parte A y Parte B al décimo de gramo y evitar resinas blandas o pegajosas.",
    highlight: "Tara instantánea · Acero inox",
    queryES: "Bonvoisin bascula precision 5000g 0.01g",
    queryUS: "Bonvoisin lab scale 5000g 0.01g digital precision",
    ctaLabel: "Ver en Amazon",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveById, setLiveById] = useState<Record<string, AmazonLiveItem | null>>({});
  const [altById, setAltById] = useState<Record<string, AmazonLiveItem | null>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const r = detectUserAmazonRegion();
    setRegion(r);
    if (r !== "ES") return;

    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: HOME_SHOWCASE_PRODUCTS.map((p) => p.queryES),
      country: "ES",
    })
      .then((bundle) => {
        if (cancelled) return;
        const nextLive: Record<string, AmazonLiveItem | null> = {};
        const nextAlt: Record<string, AmazonLiveItem | null> = {};

        for (const prod of HOME_SHOWCASE_PRODUCTS) {
          const hits = bundle.searches[prod.queryES] || [];
          const primary =
            hits.find((h) => h.in_stock && !h.is_out_of_stock) || hits[0] || null;
          nextLive[prod.id] = primary;
          nextAlt[prod.id] =
            hits.find((h) => h.asin !== primary?.asin && h.in_stock && !h.is_out_of_stock) ||
            null;
        }
        setLiveById(nextLive);
        setAltById(nextAlt);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const fetchedNote = useMemo(() => {
    if (region !== "ES") return null;
    for (const item of Object.values(liveById)) {
      if (item && !item.is_out_of_stock && item.price_display && item.fetched_at) {
        return formatAmazonFetchedAt(item.fetched_at);
      }
    }
    return null;
  }, [region, liveById]);

  return (
    <section
      id="vitrina-amazon"
      className="scroll-mt-24 border-t border-[#d6c5b8] bg-[#ece0d8] py-16 sm:py-20"
    >
      <div className="wrap">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Equipamiento Esencial de Taller en Amazon
            </p>
            <h2 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
              4 imprescindibles verificados.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#3d332e]">
              Selección directa de resina epoxi cristalina, colada profunda, pigmentos minerales de mica y báscula de precisión para ejecutar tus cálculos sin errores de curado.
            </p>
          </div>
          <span className="self-start rounded-full border border-[#100d0c]/20 bg-[#f5ede7] px-3.5 py-1.5 font-mono text-[11px] font-bold text-[#100d0c]">
            {region === "ES" ? "Tienda activa: Amazon.es" : "Tienda activa: Amazon.com"}
          </span>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_SHOWCASE_PRODUCTS.map((prod) => {
            const live = region === "ES" ? liveById[prod.id] || null : null;
            const alt = region === "ES" ? altById[prod.id] || null : null;
            const imgUrl = live?.image_large_url || live?.image_medium_url || null;
            const showPrice = Boolean(
              region === "ES" && live && !live.is_out_of_stock && live.price_display
            );

            return (
              <div
                key={prod.id}
                className="crn-card flex flex-col justify-between overflow-hidden rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#c8101a]/12 px-2.5 py-1 font-mono text-[10px] font-bold text-[#c8101a]">
                      {prod.badge}
                    </span>
                    {region === "ES" && live?.in_stock && !live.is_out_of_stock && (
                      <span className="font-mono text-[10px] font-bold text-emerald-800">
                        ✓ En stock
                      </span>
                    )}
                    {region === "ES" && live?.is_out_of_stock && (
                      <span className="font-mono text-[10px] font-bold text-amber-800">
                        Sin stock
                      </span>
                    )}
                  </div>

                  {imgUrl && !failedImages[prod.id] && (
                    <a
                      href={live?.detail_page_url || "#"}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="mt-3.5 flex h-44 w-full items-center justify-center rounded-2xl border border-[#d6c5b8] bg-white p-3"
                    >
                      <img
                        src={imgUrl}
                        alt={live?.title || prod.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [prod.id]: true }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    </a>
                  )}

                  <h3 className="mt-3.5 text-base font-black leading-snug tracking-tight text-[#100d0c]">
                    {prod.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4f433c]">
                    {prod.subtitle}
                  </p>
                  <p className="mt-2.5 font-mono text-[10px] font-bold text-[#7a4a00]">
                    {prod.highlight}
                  </p>
                </div>

                <div className="mt-4 space-y-2.5 border-t border-[#d6c5b8] pt-3.5">
                  {showPrice && (
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-black text-[#100d0c]">
                        {live!.price_display}
                      </span>
                      {live!.list_price_display &&
                        live!.list_price_display !== live!.price_display && (
                          <span className="text-xs text-[#6a5b52] line-through">
                            {live!.list_price_display}
                          </span>
                        )}
                      {typeof live!.savings_percentage === "number" &&
                        live!.savings_percentage > 0 && (
                          <span className="rounded-full bg-emerald-700 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                            -{live!.savings_percentage}%
                          </span>
                        )}
                    </div>
                  )}

                  {region === "ES" && live?.is_out_of_stock && alt?.detail_page_url && (
                    <a
                      href={alt.detail_page_url}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="block rounded-xl border border-amber-400/60 bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-950 hover:border-[#c8101a]"
                    >
                      Alternativa en stock → {alt.price_display || "Ver"}
                    </a>
                  )}

                  <AmazonButton
                    target={{
                      asinES: live?.asin,
                      queryES: prod.queryES,
                      queryUS: prod.queryUS,
                    }}
                    liveUrl={live?.detail_page_url || null}
                    regionOverride={region}
                    label={showPrice ? "Ver oferta" : prod.ctaLabel}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#a90c15] transition-colors"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {fetchedNote && (
          <p className="mt-4 text-[11px] text-[#5d4f47]">{fetchedNote}</p>
        )}
      </div>
    </section>
  );
}
