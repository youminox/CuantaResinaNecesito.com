"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  formatAmazonFetchedAt,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

export default function AmazonProductCard({
  product,
  rank,
  liveItem,
  alternatives = [],
  variations = [],
  regionOverride,
}: {
  product: ArticleProduct;
  rank?: number;
  liveItem?: AmazonLiveItem | null;
  alternatives?: AmazonLiveItem[];
  variations?: AmazonLiveVariation[];
  regionOverride?: AmazonStoreRegion;
}) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonStoreRegion>("ES");
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!regionOverride) {
      setDetectedRegion(detectUserAmazonRegion());
    }
  }, [regionOverride]);

  const region = regionOverride || detectedRegion;
  const isEsLive = region === "ES" && Boolean(liveItem);

  const activeVariation =
    isEsLive && variations.length > 1 && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  const activeImageUrl = isEsLive
    ? activeVariation?.image_url ||
      liveItem?.image_large_url ||
      liveItem?.image_medium_url ||
      null
    : null;

  const activeOutOfStock = isEsLive
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;

  const activeInStock = isEsLive
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;

  const activePriceDisplay =
    isEsLive && !activeOutOfStock
      ? activeVariation
        ? activeVariation.price_display
        : liveItem?.price_display || null
      : null;

  const activeListPriceDisplay =
    isEsLive && !activeOutOfStock
      ? activeVariation
        ? activeVariation.list_price_display
        : liveItem?.list_price_display || null
      : null;

  const activeSavingsPct =
    isEsLive && !activeOutOfStock
      ? activeVariation
        ? activeVariation.savings_percentage
        : liveItem?.savings_percentage || null
      : null;

  const activeDetailUrl = isEsLive
    ? activeVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;

  const showLivePrice = Boolean(region === "ES" && activePriceDisplay);
  const fetchedNote = showLivePrice ? formatAmazonFetchedAt(liveItem?.fetched_at) : null;

  const inStockAlternatives = isEsLive
    ? alternatives
        .filter((alt) => alt.in_stock && !alt.is_out_of_stock && alt.asin !== liveItem?.asin)
        .slice(0, 3)
    : [];

  useEffect(() => {
    setImgError(false);
  }, [activeImageUrl]);

  return (
    <div className="crn-card rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-6 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* HD Product Photo in crisp white frame (ES Live only, clean fallback on error) */}
        {activeImageUrl && !imgError && (
          <div className="shrink-0 self-center sm:self-start">
            <a
              href={activeDetailUrl || "#"}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex h-36 w-36 sm:h-40 sm:w-40 items-center justify-center overflow-hidden rounded-2xl border border-[#d6c5b8] bg-white p-3 shadow-xs hover:border-[#c8101a] transition-colors"
            >
              <img
                src={activeImageUrl}
                alt={liveItem?.title || product.name}
                loading="lazy"
                onError={() => setImgError(true)}
                className="max-h-full max-w-full object-contain"
              />
            </a>
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof rank === "number" && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                    #{rank}
                  </span>
                )}
                {product.badge && (
                  <span className="rounded-full bg-[#c8101a]/12 px-3 py-1 font-mono text-[11px] font-bold text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {isEsLive && activeInStock && !activeOutOfStock && (
                  <span className="rounded-full bg-emerald-700/12 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
                {isEsLive && activeOutOfStock && (
                  <span className="rounded-full bg-amber-600/15 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-900">
                    Temporalmente sin stock
                  </span>
                )}
              </div>

              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#100d0c]">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#7a4a00]">
                Ideal para: {product.bestFor}
              </p>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-2">
              {/* Strict Hybrid Live Pricing (ES + live + price_display ONLY) */}
              {showLivePrice && (
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                    {activePriceDisplay}
                  </span>
                  {activeListPriceDisplay && activeListPriceDisplay !== activePriceDisplay && (
                    <span className="text-xs font-semibold text-[#6a5b52] line-through">
                      {activeListPriceDisplay}
                    </span>
                  )}
                  {typeof activeSavingsPct === "number" && activeSavingsPct > 0 && (
                    <span className="rounded-full bg-emerald-700 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      -{activeSavingsPct}%
                    </span>
                  )}
                </div>
              )}

              <AmazonButton
                target={{
                  asinES: liveItem?.asin || product.asinES,
                  asinUS: product.asinUS,
                  queryES: product.queryES,
                  queryUS: product.queryUS,
                }}
                liveUrl={activeDetailUrl}
                regionOverride={region}
                label={showLivePrice ? "Ver oferta en Amazon" : "Ver en Amazon"}
              />
            </div>
          </div>

          {/* Interactive GetVariations Selector (when variations.length > 1 in ES live) */}
          {isEsLive && variations.length > 1 && (
            <div className="pt-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5d4f47]">
                Formatos y variantes disponibles en Amazon.es:
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {variations.slice(0, 6).map((v) => {
                  const isSelected = (activeVariation?.asin || liveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer border ${
                        isSelected
                          ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8]"
                          : v.is_out_of_stock
                          ? "border-[#d6c5b8] bg-white/50 text-[#7c6d63] line-through"
                          : "border-[#d6c5b8] bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      {v.label}
                      {v.price_display && !v.is_out_of_stock ? ` · ${v.price_display}` : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Out of stock amber alert + automatic in-stock alternatives via SearchItems */}
      {isEsLive && activeOutOfStock && (
        <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-xs text-amber-950">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-900">
            ⚠ Temporalmente sin stock en Amazon.es
          </p>
          <p className="mt-1 leading-relaxed">
            Esta referencia aparece sin disponibilidad inmediata en este momento.
            {inStockAlternatives.length > 0
              ? " Aquí tienes alternativas verificadas en stock en Amazon.es:"
              : " Puedes revisar formatos equivalentes o volver a comprobar disponibilidad en Amazon."}
          </p>
          {inStockAlternatives.length > 0 && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {inStockAlternatives.map((alt) => (
                <a
                  key={alt.asin}
                  href={alt.detail_page_url || "#"}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-amber-300/70 bg-white p-2.5 hover:border-[#c8101a] transition-colors"
                >
                  {(alt.image_medium_url || alt.image_large_url) && (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1 border border-[#ece0d8]">
                      <img
                        src={alt.image_medium_url || alt.image_large_url || ""}
                        alt={alt.title || "Alternativa en stock"}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[11px] font-bold text-[#100d0c]">
                      {alt.title || "Alternativa disponible"}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      {alt.price_display && (
                        <span className="text-xs font-black text-[#100d0c]">
                          {alt.price_display}
                        </span>
                      )}
                      <span className="font-mono text-[10px] font-bold text-emerald-700">
                        ✓ En stock
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {(product.mixRatio || product.maxPour || product.cureTime) && (
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {product.mixRatio && (
            <div className="rounded-2xl bg-white/80 px-3.5 py-2.5 border border-[#d6c5b8]/70">
              <p className="font-mono text-[10px] uppercase text-[#6a5b52]">Proporción / Spec</p>
              <p className="text-xs font-extrabold text-[#100d0c]">{product.mixRatio}</p>
            </div>
          )}
          {product.maxPour && (
            <div className="rounded-2xl bg-white/80 px-3.5 py-2.5 border border-[#d6c5b8]/70">
              <p className="font-mono text-[10px] uppercase text-[#6a5b52]">Espesor / Capacidad</p>
              <p className="text-xs font-extrabold text-[#100d0c]">{product.maxPour}</p>
            </div>
          )}
          {product.cureTime && (
            <div className="rounded-2xl bg-white/80 px-3.5 py-2.5 border border-[#d6c5b8]/70">
              <p className="font-mono text-[10px] uppercase text-[#6a5b52]">Curado / Rendimiento</p>
              <p className="text-xs font-extrabold text-[#100d0c]">{product.cureTime}</p>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-[15px] leading-relaxed text-[#251f1c]">{product.analysis}</p>

      {product.keySpecs.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec, idx) => (
            <li
              key={idx}
              className="rounded-full border border-[#d6c5b8] bg-white px-3 py-1 text-xs font-semibold text-[#332a25]"
            >
              {spec}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-[#0a2a9c]/[0.06] border border-[#0a2a9c]/15 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0a2a9c]">
            Puntos Fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-xs sm:text-[13px] text-[#1a1614]">
            {product.pros.map((pro, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-black text-[#0a2a9c]">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-[#c8101a]/[0.05] border border-[#c8101a]/15 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
            A Tener en Cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-xs sm:text-[13px] text-[#1a1614]">
            {product.cons.map((con, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#d6c5b8] pt-4">
        <span className="text-[11px] text-[#5d4f47]">
          {fetchedNote ||
            "Disponibilidad y precio actualizados directamente en la tienda oficial de Amazon."}
        </span>
        <AmazonButton
          target={{
            asinES: liveItem?.asin || product.asinES,
            asinUS: product.asinUS,
            queryES: product.queryES,
            queryUS: product.queryUS,
          }}
          liveUrl={activeDetailUrl}
          regionOverride={region}
          label="Comprobar disponibilidad en Amazon"
        />
      </div>
    </div>
  );
}
