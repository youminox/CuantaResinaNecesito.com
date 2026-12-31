"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface ResolvedProductState {
  liveItem: AmazonLiveItem | null;
  alternatives: AmazonLiveItem[];
  variations: AmazonLiveVariation[];
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
}: {
  products: ArticleProduct[];
  heading: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [resolved, setResolved] = useState<Record<number, ResolvedProductState>>({});

  useEffect(() => {
    const r = detectUserAmazonRegion();
    setRegion(r);
    if (r !== "ES" || products.length === 0) return;

    let cancelled = false;

    const asins = products
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a && a.trim()));
    const searchQueries = products
      .map((p) => p.queryES?.trim())
      .filter((q): q is string => Boolean(q));

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: asins[0],
      country: "ES",
    })
      .then(async (bundle) => {
        if (cancelled) return;
        const next: Record<number, ResolvedProductState> = {};
        const primaryAsinsForVar: { idx: number; asin: string }[] = [];

        products.forEach((p, idx) => {
          const direct = p.asinES ? bundle.items[p.asinES.toUpperCase()] || null : null;
          const searchHits = p.queryES ? bundle.searches[p.queryES.trim()] || [] : [];
          const primary =
            direct ||
            searchHits.find((h) => h.in_stock && !h.is_out_of_stock) ||
            searchHits[0] ||
            null;

          const alternatives = searchHits.filter(
            (h) => h.asin !== primary?.asin && h.in_stock && !h.is_out_of_stock
          );

          const initialVariations =
            idx === 0 && primary?.asin && bundle.variations.length > 1
              ? bundle.variations
              : [];

          next[idx] = {
            liveItem: primary,
            alternatives,
            variations: initialVariations,
          };

          if (
            primary?.asin &&
            initialVariations.length === 0 &&
            primaryAsinsForVar.length < 2
          ) {
            primaryAsinsForVar.push({ idx, asin: primary.asin });
          }
        });

        setResolved(next);

        if (primaryAsinsForVar.length > 0) {
          const varResults = await Promise.all(
            primaryAsinsForVar.map(async ({ idx, asin }) => {
              const vRes = await fetchAmazonVariations(asin, "ES");
              return { idx, variations: vRes.variations };
            })
          );
          if (cancelled) return;
          setResolved((prev) => {
            const updated = { ...prev };
            for (const vr of varResults) {
              if (vr.variations.length > 1 && updated[vr.idx]) {
                updated[vr.idx] = { ...updated[vr.idx], variations: vr.variations };
              }
            }
            return updated;
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [products]);

  const anyLivePriceInEs = useMemo(() => {
    if (region !== "ES") return false;
    return Object.values(resolved).some(
      (r) => r.liveItem && !r.liveItem.is_out_of_stock && Boolean(r.liveItem.price_display)
    );
  }, [region, resolved]);

  const latestFetchedAt = useMemo(() => {
    if (!anyLivePriceInEs) return null;
    for (const r of Object.values(resolved)) {
      if (r.liveItem?.fetched_at) return r.liveItem.fetched_at;
    }
    return null;
  }, [anyLivePriceInEs, resolved]);

  const fetchedNote = anyLivePriceInEs ? formatAmazonFetchedAt(latestFetchedAt) : null;

  return (
    <section id="modelos-analizados" className="scroll-mt-24 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">{heading}</h2>

        {products.length > 1 && (
          <div
            role="tablist"
            aria-label="Cambiar vista de comparativa"
            className="inline-flex self-start rounded-full border border-[#d6c5b8] bg-[#f5ede7] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#4f433c] hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#4f433c] hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-5">
          {products.map((prod, idx) => (
            <AmazonProductCard
              key={`${prod.name}-${idx}`}
              product={prod}
              rank={products.length > 1 ? idx + 1 : undefined}
              liveItem={resolved[idx]?.liveItem || null}
              alternatives={resolved[idx]?.alternatives || []}
              variations={resolved[idx]?.variations || []}
              regionOverride={region}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-3xl border border-[#d6c5b8] bg-white shadow-xs">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#100d0c] text-[#ece0d8]">
                  <th className="px-4 py-3 font-bold">Modelo</th>
                  <th className="px-4 py-3 font-bold">Proporción / Spec</th>
                  <th className="px-4 py-3 font-bold">Espesor / Cap.</th>
                  <th className="px-4 py-3 font-bold">Ideal para</th>
                  {anyLivePriceInEs && (
                    <th className="px-4 py-3 font-bold">Precio Amazon.es</th>
                  )}
                  <th className="px-4 py-3 font-bold text-right">Enlace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece0d8]">
                {products.map((prod, idx) => {
                  const state = resolved[idx];
                  const item = region === "ES" ? state?.liveItem || null : null;
                  const img = item?.image_medium_url || item?.image_large_url || null;
                  const showPrice = Boolean(
                    region === "ES" && item && !item.is_out_of_stock && item.price_display
                  );

                  return (
                    <tr key={`${prod.name}-${idx}`} className="hover:bg-[#f5ede7]/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {img && (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d6c5b8] bg-white p-1">
                              <img
                                src={img}
                                alt={item?.title || prod.name}
                                loading="lazy"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          )}
                          <div>
                            {prod.badge && (
                              <span className="inline-block rounded-full bg-[#c8101a]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                                #{idx + 1} · {prod.badge}
                              </span>
                            )}
                            <p className="mt-0.5 font-extrabold text-[#100d0c]">{prod.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#352d29]">
                        {prod.mixRatio || prod.keySpecs[0] || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-[#352d29]">
                        {prod.maxPour || prod.cureTime || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-[#352d29]">{prod.bestFor}</td>
                      {anyLivePriceInEs && (
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {showPrice ? (
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-[#100d0c]">
                                  {item!.price_display}
                                </span>
                                {typeof item!.savings_percentage === "number" &&
                                  item!.savings_percentage > 0 && (
                                    <span className="rounded-full bg-emerald-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                      -{item!.savings_percentage}%
                                    </span>
                                  )}
                              </div>
                              {item!.list_price_display &&
                                item!.list_price_display !== item!.price_display && (
                                  <p className="text-[11px] text-[#6a5b52] line-through">
                                    {item!.list_price_display}
                                  </p>
                                )}
                              {item!.in_stock && (
                                <p className="font-mono text-[10px] font-bold text-emerald-700">
                                  ✓ En stock
                                </p>
                              )}
                            </div>
                          ) : item?.is_out_of_stock ? (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                              Sin stock
                            </span>
                          ) : (
                            <span className="text-xs text-[#6a5b52]">Ver en Amazon</span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <AmazonButton
                          target={{
                            asinES: item?.asin || prod.asinES,
                            asinUS: prod.asinUS,
                            queryES: prod.queryES,
                            queryUS: prod.queryUS,
                          }}
                          liveUrl={item?.detail_page_url || null}
                          regionOverride={region}
                          label="Ver"
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-bold text-white hover:bg-[#a90c15] transition-colors"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {fetchedNote && (
            <p className="text-[11px] text-[#5d4f47]">{fetchedNote}</p>
          )}
        </div>
      )}
    </section>
  );
}
