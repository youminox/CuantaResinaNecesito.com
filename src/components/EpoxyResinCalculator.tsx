"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  RESIN_CATALOG,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

type ShapeType = "rectangular" | "cylindrical" | "spherical" | "surface" | "direct-ml";
type RatioBasis = "weight" | "volume";
type CurrencyCode = "EUR" | "USD";

interface ResinPreset {
  id: string;
  label: string;
  brand: string;
  basis: RatioBasis;
  partA: number;
  partB: number;
  density: number; // g/cm3
  maxThicknessCm: number;
  defaultKitPriceEur: number;
  defaultKitGrams: number;
  catalogKey: keyof typeof RESIN_CATALOG;
  note: string;
}

const RESIN_PRESETS: ResinPreset[] = [
  {
    id: "resin-pro-transparente",
    label: "Resin Pro Transparente (100:60 peso)",
    brand: "Resin Pro",
    basis: "weight",
    partA: 100,
    partB: 60,
    density: 1.12,
    maxThicknessCm: 2.0,
    defaultKitPriceEur: 26,
    defaultKitGrams: 1600,
    catalogKey: "RESIN_PRO_TRANSPARENTE",
    note: "Multiusos autonivelante ideal hasta 2 cm por capa.",
  },
  {
    id: "resin-pro-icrystal",
    label: "Resin Pro iCrystal (100:50 peso)",
    brand: "Resin Pro",
    basis: "weight",
    partA: 100,
    partB: 50,
    density: 1.10,
    maxThicknessCm: 2.0,
    defaultKitPriceEur: 29,
    defaultKitGrams: 1500,
    catalogKey: "RESIN_PRO_TRANSPARENTE",
    note: "Ultra cristalina con filtro UV para joyería y manualidades.",
  },
  {
    id: "epodex-pro-plus",
    label: "Epodex PRO+ Alto Espesor (2:1 peso)",
    brand: "Epodex",
    basis: "weight",
    partA: 100,
    partB: 50,
    density: 1.13,
    maxThicknessCm: 5.0,
    defaultKitPriceEur: 58,
    defaultKitGrams: 3000,
    catalogKey: "EPODEX_PRO_PLUS",
    note: "Colada profunda hasta 5 cm en mesas río (hasta 10 cm en moldes estrechos).",
  },
  {
    id: "nazza-alto-espesor",
    label: "Nazza Alto Espesor Mesas Río (100:50 peso)",
    brand: "Nazza",
    basis: "weight",
    partA: 100,
    partB: 50,
    density: 1.12,
    maxThicknessCm: 5.0,
    defaultKitPriceEur: 49,
    defaultKitGrams: 3000,
    catalogKey: "EPODEX_PRO_PLUS",
    note: "Fórmula española de curado lento y baja exotermia para mesas río.",
  },
  {
    id: "dipoxy-2k-700",
    label: "Dipoxy 2K-700 / PRO (2:1 peso)",
    brand: "Dipoxy",
    basis: "weight",
    partA: 100,
    partB: 50,
    density: 1.11,
    maxThicknessCm: 2.5,
    defaultKitPriceEur: 34,
    defaultKitGrams: 1500,
    catalogKey: "RESIN_PRO_TRANSPARENTE",
    note: "Baja viscosidad alemana para madera, recubrimientos y laminados.",
  },
  {
    id: "artresin-1-1",
    label: "ArtResin No Tóxica (1:1 volumen)",
    brand: "ArtResin",
    basis: "volume",
    partA: 100,
    partB: 100,
    density: 1.08,
    maxThicknessCm: 0.6,
    defaultKitPriceEur: 45,
    defaultKitGrams: 1020,
    catalogKey: "ARTRESIN_NON_TOXIC",
    note: "Sin COV ni olor, doble filtro UV + HALS; óptima para capas finas de recubrimiento.",
  },
  {
    id: "lets-resin-1-1",
    label: "Let's Resin Crystal Clear (1:1 volumen)",
    brand: "Let's Resin",
    basis: "volume",
    partA: 100,
    partB: 100,
    density: 1.10,
    maxThicknessCm: 1.5,
    defaultKitPriceEur: 32,
    defaultKitGrams: 1900,
    catalogKey: "RESIN_PRO_TRANSPARENTE",
    note: "Estándar 1:1 por volumen (equivale aprox. a 100:88 si se pesa en báscula).",
  },
  {
    id: "superclear-deep-pour",
    label: "Superclear Liquid Glass Deep Pour (2:1 volumen)",
    brand: "Superclear",
    basis: "volume",
    partA: 200,
    partB: 100,
    density: 1.13,
    maxThicknessCm: 10.0,
    defaultKitPriceEur: 85,
    defaultKitGrams: 4200,
    catalogKey: "EPODEX_PRO_PLUS",
    note: "Colada profunda de 5 a 10 cm para mesas río y bloques grandes.",
  },
  {
    id: "uv-resin-mono",
    label: "Resina UV Monocomponente (100:0 sin endurecedor)",
    brand: "Let's Resin / JDiction",
    basis: "weight",
    partA: 100,
    partB: 0,
    density: 1.11,
    maxThicknessCm: 0.5,
    defaultKitPriceEur: 18,
    defaultKitGrams: 250,
    catalogKey: "LETS_RESIN_UV",
    note: "Cura con lámpara UV LED 365+405nm en capas finas de 2 a 4 mm.",
  },
  {
    id: "custom",
    label: "Personalizada (Introduce tu ficha técnica)",
    brand: "Fabricante propio",
    basis: "weight",
    partA: 100,
    partB: 50,
    density: 1.12,
    maxThicknessCm: 2.0,
    defaultKitPriceEur: 28,
    defaultKitGrams: 1500,
    catalogKey: "RESIN_PRO_TRANSPARENTE",
    note: "Ajusta manualmente proporción Parte A : Parte B, base (peso o volumen) y densidad.",
  },
];

export default function EpoxyResinCalculator({
  embedded = true,
}: {
  embedded?: boolean;
}) {
  // Geometry state
  const [shape, setShape] = useState<ShapeType>("rectangular");
  const [lengthCm, setLengthCm] = useState(40);
  const [widthCm, setWidthCm] = useState(25);
  const [thicknessCm, setThicknessCm] = useState(1.2);
  const [riverPct, setRiverPct] = useState(100); // 100% solid pour; <100% for wood+resin river tables
  const [diameterCm, setDiameterCm] = useState(10);
  const [isHalfSphere, setIsHalfSphere] = useState(true);
  const [areaM2, setAreaM2] = useState(2.5);
  const [coatMm, setCoatMm] = useState(2.0);
  const [directMl, setDirectMl] = useState(120);
  const [pieces, setPieces] = useState(1);

  // Resin formula state
  const [presetId, setPresetId] = useState<string>("resin-pro-transparente");
  const [basis, setBasis] = useState<RatioBasis>("weight");
  const [ratioA, setRatioA] = useState(100);
  const [ratioB, setRatioB] = useState(60);
  const [density, setDensity] = useState(1.12);
  const [wastePct, setWastePct] = useState(10);

  // Business cost & pricing state
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");
  const [kitPrice, setKitPrice] = useState(26);
  const [kitGrams, setKitGrams] = useState(1600);
  const [extrasCost, setExtrasCost] = useState(3.5);
  const [moldWearCost, setMoldWearCost] = useState(1.5);
  const [laborHours, setLaborHours] = useState(1.0);
  const [hourlyRate, setHourlyRate] = useState(12);
  const [retailMultiplier, setRetailMultiplier] = useState(2.5);

  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveRecItem, setLiveRecItem] = useState<AmazonLiveItem | null>(null);
  const [liveScaleItem, setLiveScaleItem] = useState<AmazonLiveItem | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const selectedPreset = useMemo(
    () => RESIN_PRESETS.find((p) => p.id === presetId) || RESIN_PRESETS[0],
    [presetId]
  );

  const handlePresetChange = (id: string) => {
    setPresetId(id);
    const found = RESIN_PRESETS.find((p) => p.id === id);
    if (found && id !== "custom") {
      setBasis(found.basis);
      setRatioA(found.partA);
      setRatioB(found.partB);
      setDensity(found.density);
      setKitPrice(found.defaultKitPriceEur);
      setKitGrams(found.defaultKitGrams);
    }
  };

  const results = useMemo(() => {
    const qty = Math.max(1, Number(pieces) || 1);
    let singleVolCm3 = 0;
    let activeThicknessCm = thicknessCm;

    if (shape === "rectangular") {
      singleVolCm3 =
        Math.max(0, lengthCm) *
        Math.max(0, widthCm) *
        Math.max(0, thicknessCm) *
        (clampPct(riverPct) / 100);
      activeThicknessCm = thicknessCm;
    } else if (shape === "cylindrical") {
      const r = Math.max(0, diameterCm) / 2;
      singleVolCm3 = Math.PI * r * r * Math.max(0, thicknessCm);
      activeThicknessCm = thicknessCm;
    } else if (shape === "spherical") {
      const r = Math.max(0, diameterCm) / 2;
      const fullSphere = (4 / 3) * Math.PI * r * r * r;
      singleVolCm3 = isHalfSphere ? fullSphere / 2 : fullSphere;
      activeThicknessCm = isHalfSphere ? r : diameterCm;
    } else if (shape === "surface") {
      // 1 m² × 1 mm = 1,000 cm³ (1 liter)
      singleVolCm3 = Math.max(0, areaM2) * Math.max(0, coatMm) * 1000;
      activeThicknessCm = coatMm / 10;
    } else {
      singleVolCm3 = Math.max(0, directMl);
      activeThicknessCm = 1.5;
    }

    const netVolMl = singleVolCm3 * qty;
    const totalVolMl = netVolMl * (1 + Math.max(0, wastePct) / 100);
    const totalGrams = totalVolMl * Math.max(0.8, density);

    const safeA = Math.max(1, ratioA);
    const safeB = Math.max(0, ratioB);
    const ratioSum = safeA + safeB;

    // Typical component densities: Component A ~ 1.15 g/ml, Hardener B ~ 1.00 g/ml
    const densA = Math.min(1.22, density + 0.04);
    const densB = Math.max(0.94, density - 0.10);

    let gramsA = 0;
    let gramsB = 0;
    let mlA = 0;
    let mlB = 0;

    if (safeB === 0) {
      gramsA = totalGrams;
      mlA = totalVolMl;
    } else if (basis === "weight") {
      gramsA = (totalGrams * safeA) / ratioSum;
      gramsB = (totalGrams * safeB) / ratioSum;
      mlA = gramsA / densA;
      mlB = gramsB / densB;
    } else {
      mlA = (totalVolMl * safeA) / ratioSum;
      mlB = (totalVolMl * safeB) / ratioSum;
      gramsA = mlA * densA;
      gramsB = mlB * densB;
    }

    const costPerGram = kitGrams > 0 ? kitPrice / kitGrams : 0;
    const resinCostTotal = totalGrams * costPerGram;
    const laborCostTotal = Math.max(0, laborHours) * Math.max(0, hourlyRate);
    const materialsTotal = resinCostTotal + Math.max(0, extrasCost) + Math.max(0, moldWearCost);
    const productionCostTotal = materialsTotal + laborCostTotal;
    const productionCostUnit = productionCostTotal / qty;

    const wholesalePriceUnit = productionCostUnit * 2.0;
    const retailPriceUnit = productionCostUnit * Math.max(1.2, retailMultiplier);
    const netProfitUnit = retailPriceUnit - productionCostUnit;
    const grossMarginPct = retailPriceUnit > 0 ? (netProfitUnit / retailPriceUnit) * 100 : 0;

    const exothermWarning = activeThicknessCm > selectedPreset.maxThicknessCm;
    const suggestedLayers = exothermWarning
      ? Math.ceil(activeThicknessCm / Math.max(0.3, selectedPreset.maxThicknessCm))
      : 1;

    const recommendedKitFormat =
      totalGrams <= 400
        ? "Kit de 500 g – 800 g"
        : totalGrams <= 1400
        ? "Kit de 1.5 kg – 1.6 kg"
        : totalGrams <= 2900
        ? "Kit de 3 kg – 3.2 kg"
        : totalGrams <= 4800
        ? "Kit de 5 kg"
        : "Formato Profesional 10 kg o Garrafa 2 Galones";

    const recommendedProduct = exothermWarning
      ? RESIN_CATALOG.EPODEX_PRO_PLUS
      : RESIN_CATALOG[selectedPreset.catalogKey];

    return {
      netVolMl,
      totalVolMl,
      totalLiters: totalVolMl / 1000,
      totalGrams,
      totalKg: totalGrams / 1000,
      gramsA,
      gramsB,
      mlA,
      mlB,
      resinCostTotal,
      materialsTotal,
      laborCostTotal,
      productionCostTotal,
      productionCostUnit,
      wholesalePriceUnit,
      retailPriceUnit,
      netProfitUnit,
      grossMarginPct,
      exothermWarning,
      suggestedLayers,
      activeThicknessCm,
      recommendedKitFormat,
      recommendedProduct,
      qty,
    };
  }, [
    shape,
    lengthCm,
    widthCm,
    thicknessCm,
    riverPct,
    diameterCm,
    isHalfSphere,
    areaM2,
    coatMm,
    directMl,
    pieces,
    basis,
    ratioA,
    ratioB,
    density,
    wastePct,
    kitPrice,
    kitGrams,
    extrasCost,
    moldWearCost,
    laborHours,
    hourlyRate,
    retailMultiplier,
    selectedPreset,
  ]);

  const sym = currency === "EUR" ? "€" : "$";
  const fmtMoney = (n: number) => `${sym}${n.toFixed(2)}`;
  const fmtNum = (n: number, dec = 1) =>
    n.toLocaleString("es-ES", { maximumFractionDigits: dec, minimumFractionDigits: dec });

  useEffect(() => {
    if (region !== "ES") {
      setLiveRecItem(null);
      setLiveScaleItem(null);
      return;
    }
    let cancelled = false;
    const recQ = results.recommendedProduct.queryES;
    const scaleQ = RESIN_CATALOG.BONVOISIN_SCALE.queryES;
    fetchAmazonBundle({ searchQueries: [recQ, scaleQ], country: "ES" })
      .then((bundle) => {
        if (cancelled) return;
        const recHits = bundle.searches[recQ] || [];
        const scaleHits = bundle.searches[scaleQ] || [];
        setLiveRecItem(
          recHits.find((h) => h.in_stock && !h.is_out_of_stock) || recHits[0] || null
        );
        setLiveScaleItem(
          scaleHits.find((h) => h.in_stock && !h.is_out_of_stock) || scaleHits[0] || null
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [region, results.recommendedProduct.queryES]);

  const showLiveRecPrice = Boolean(
    region === "ES" && liveRecItem && !liveRecItem.is_out_of_stock && liveRecItem.price_display
  );
  const liveRecFetchedNote = showLiveRecPrice
    ? formatAmazonFetchedAt(liveRecItem?.fetched_at)
    : null;

  return (
    <div
      id="calculadora"
      className="scroll-mt-24 rounded-[2.25rem] border-2 border-[#100d0c] bg-[#f5ede7] p-5 sm:p-9 lg:p-11 shadow-xl"
    >
      <div className="flex flex-col gap-4 border-b border-[#d6c5b8] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Calculadora Técnica + Escandallo Emprendedor
          </span>
          <h2 className="ravel-h mt-3 text-3xl sm:text-5xl text-[#100d0c]">
            ¿Cuánta resina necesitas?
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#3d332e]">
            Calcula gramos y mililitros exactos de <strong>Resina (Parte A)</strong> y{" "}
            <strong>Endurecedor (Parte B)</strong> según la geometría del molde, densidad y ficha técnica del fabricante, más el <strong>costo de producción y precio de venta sugerido</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => setCurrency("EUR")}
            className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-bold cursor-pointer ${
              currency === "EUR"
                ? "bg-[#100d0c] text-[#ece0d8]"
                : "border border-[#100d0c]/25 bg-white text-[#100d0c]"
            }`}
          >
            € EUR (España)
          </button>
          <button
            type="button"
            onClick={() => setCurrency("USD")}
            className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-bold cursor-pointer ${
              currency === "USD"
                ? "bg-[#100d0c] text-[#ece0d8]"
                : "border border-[#100d0c]/25 bg-white text-[#100d0c]"
            }`}
          >
            $ USD (USA/Latam)
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Inputs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Shape / Geometry */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5 sm:p-6 space-y-4">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              1. Geometría del molde o superficie
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["rectangular", "Rectangular / Mesa Río"],
                  ["cylindrical", "Redondo / Posavasos"],
                  ["spherical", "Esfera / Cúpula"],
                  ["surface", "Suelo / Encimera (m²)"],
                  ["direct-ml", "Volumen en ml"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setShape(key)}
                  className={`rounded-full px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    shape === key
                      ? "bg-[#100d0c] text-[#ece0d8]"
                      : "border border-[#d6c5b8] bg-[#f5ede7] text-[#100d0c] hover:border-[#c8101a]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3 pt-1">
              {shape === "rectangular" && (
                <>
                  <NumField label="Largo (cm)" value={lengthCm} onChange={setLengthCm} step={0.5} />
                  <NumField label="Ancho (cm)" value={widthCm} onChange={setWidthCm} step={0.5} />
                  <NumField
                    label="Espesor / Altura (cm)"
                    value={thicknessCm}
                    onChange={setThicknessCm}
                    step={0.1}
                  />
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#3d332e]">
                      % del molde ocupado por resina ({riverPct}% — baja a 30–50% en mesas río con tablones de madera)
                    </label>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      step={5}
                      value={riverPct}
                      onChange={(e) => setRiverPct(Number(e.target.value))}
                      className="mt-2 w-full accent-[#c8101a]"
                    />
                  </div>
                  <NumField label="Nº de piezas" value={pieces} onChange={setPieces} step={1} min={1} />
                </>
              )}

              {shape === "cylindrical" && (
                <>
                  <NumField label="Diámetro (cm)" value={diameterCm} onChange={setDiameterCm} step={0.5} />
                  <NumField
                    label="Espesor / Altura (cm)"
                    value={thicknessCm}
                    onChange={setThicknessCm}
                    step={0.1}
                  />
                  <NumField label="Nº de piezas" value={pieces} onChange={setPieces} step={1} min={1} />
                </>
              )}

              {shape === "spherical" && (
                <>
                  <NumField label="Diámetro (cm)" value={diameterCm} onChange={setDiameterCm} step={0.5} />
                  <div>
                    <label className="block text-xs font-bold text-[#3d332e]">Tipo de molde</label>
                    <select
                      value={isHalfSphere ? "half" : "full"}
                      onChange={(e) => setIsHalfSphere(e.target.value === "half")}
                      className="mt-1.5 w-full rounded-xl border border-[#d6c5b8] bg-[#f5ede7] px-3 py-2 text-sm font-bold text-[#100d0c]"
                    >
                      <option value="half">Semiesfera / Cúpula</option>
                      <option value="full">Esfera completa</option>
                    </select>
                  </div>
                  <NumField label="Nº de piezas" value={pieces} onChange={setPieces} step={1} min={1} />
                </>
              )}

              {shape === "surface" && (
                <>
                  <NumField label="Superficie (m²)" value={areaM2} onChange={setAreaM2} step={0.25} />
                  <NumField label="Espesor capa (mm)" value={coatMm} onChange={setCoatMm} step={0.5} />
                  <NumField label="Nº de capas" value={pieces} onChange={setPieces} step={1} min={1} />
                </>
              )}

              {shape === "direct-ml" && (
                <>
                  <NumField
                    label="Volumen por cavidad (ml / cm³)"
                    value={directMl}
                    onChange={setDirectMl}
                    step={5}
                  />
                  <NumField label="Nº de cavidades / piezas" value={pieces} onChange={setPieces} step={1} min={1} />
                </>
              )}
            </div>
          </div>

          {/* Step 2: Resin Manufacturer & Ratio */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5 sm:p-6 space-y-4">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
              2. Fabricante, proporción (Peso vs Volumen) y densidad
            </p>

            <div>
              <label htmlFor="preset-select" className="block text-xs font-bold text-[#3d332e]">
                Ficha técnica preconfigurada de Amazon
              </label>
              <select
                id="preset-select"
                value={presetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#d6c5b8] bg-[#f5ede7] px-3.5 py-2.5 text-sm font-bold text-[#100d0c]"
              >
                {RESIN_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-[#6a5b52]">{selectedPreset.note}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#3d332e]">Base de mezcla</label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPresetId("custom");
                      setBasis("weight");
                    }}
                    className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
                      basis === "weight"
                        ? "bg-[#0a2a9c] text-white"
                        : "border border-[#d6c5b8] bg-[#f5ede7] text-[#100d0c]"
                    }`}
                  >
                    Por Peso (g)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPresetId("custom");
                      setBasis("volume");
                    }}
                    className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
                      basis === "volume"
                        ? "bg-[#0a2a9c] text-white"
                        : "border border-[#d6c5b8] bg-[#f5ede7] text-[#100d0c]"
                    }`}
                  >
                    Por Volumen (ml)
                  </button>
                </div>
              </div>

              <NumField
                label="Parte A"
                value={ratioA}
                onChange={(v) => {
                  setPresetId("custom");
                  setRatioA(v);
                }}
                step={5}
                min={1}
              />
              <NumField
                label="Parte B"
                value={ratioB}
                onChange={(v) => {
                  setPresetId("custom");
                  setRatioB(v);
                }}
                step={5}
                min={0}
              />
              <NumField
                label="Densidad g/cm³"
                value={density}
                onChange={(v) => {
                  setPresetId("custom");
                  setDensity(v);
                }}
                step={0.01}
                min={0.95}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-[#3d332e]">Margen extra por merma en vaso:</span>
              {[0, 5, 10, 15].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setWastePct(pct)}
                  className={`rounded-full px-3 py-1 font-mono text-xs font-bold cursor-pointer ${
                    wastePct === pct
                      ? "bg-[#c8101a] text-white"
                      : "border border-[#d6c5b8] bg-[#f5ede7] text-[#100d0c]"
                  }`}
                >
                  +{pct}%{pct === 10 ? " rec." : ""}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Production Cost & Suggested Sale Price */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5 sm:p-6 space-y-4">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
              3. Costo de producción y precio de venta sugerido
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <NumField
                label={`Precio del kit (${sym})`}
                value={kitPrice}
                onChange={setKitPrice}
                step={1}
                min={0}
              />
              <NumField
                label="Peso total del kit (g)"
                value={kitGrams}
                onChange={setKitGrams}
                step={100}
                min={50}
              />
              <NumField
                label={`Pigmentos/madera/extras (${sym})`}
                value={extrasCost}
                onChange={setExtrasCost}
                step={0.5}
                min={0}
              />
              <NumField
                label={`Desgaste molde/lijas (${sym})`}
                value={moldWearCost}
                onChange={setMoldWearCost}
                step={0.5}
                min={0}
              />
              <NumField
                label="Tiempo taller (horas)"
                value={laborHours}
                onChange={setLaborHours}
                step={0.25}
                min={0}
              />
              <NumField
                label={`Tu tarifa/hora (${sym})`}
                value={hourlyRate}
                onChange={setHourlyRate}
                step={1}
                min={0}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3d332e]">
                Multiplicador de precio venta directa / Etsy / Ferias: ×{retailMultiplier.toFixed(1)}
              </label>
              <input
                type="range"
                min={1.8}
                max={3.5}
                step={0.1}
                value={retailMultiplier}
                onChange={(e) => setRetailMultiplier(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#7a4a00]"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Results + Exotherm Alert + Pricing + Amazon Kit */}
        <div className="lg:col-span-5 space-y-5">
          {/* Mix Summary Dark Panel */}
          <div className="rounded-3xl bg-[#100d0c] p-6 text-[#ece0d8] space-y-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Mezcla Exacta (con +{wastePct}% merma)
              </p>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px]">
                {basis === "weight" ? "Medir en Báscula (g)" : "Medir en Vaso (ml)"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/8 p-4">
                <p className="font-mono text-[10px] uppercase text-[#cbbab0]">Peso Total Mezcla</p>
                <p className="ravel-h mt-1 text-3xl text-white">
                  {results.totalGrams >= 1000
                    ? `${fmtNum(results.totalKg, 2)} kg`
                    : `${fmtNum(results.totalGrams, 0)} g`}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#cbbab0]">
                  {fmtNum(results.totalGrams, 1)} gramos totales
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 p-4">
                <p className="font-mono text-[10px] uppercase text-[#cbbab0]">Volumen Total</p>
                <p className="ravel-h mt-1 text-3xl text-white">
                  {results.totalVolMl >= 1000
                    ? `${fmtNum(results.totalLiters, 2)} L`
                    : `${fmtNum(results.totalVolMl, 0)} ml`}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#cbbab0]">
                  Neto molde: {fmtNum(results.netVolMl, 0)} cm³
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-white/12 pt-4">
              <div className="rounded-2xl border border-[#0a2a9c]/50 bg-[#0a2a9c]/25 p-4">
                <p className="font-mono text-[10px] font-bold uppercase text-[#9db9ff]">
                  Parte A · Resina
                </p>
                <p className="mt-1 text-2xl font-black text-white">{fmtNum(results.gramsA, 1)} g</p>
                <p className="font-mono text-xs text-white/75">≈ {fmtNum(results.mlA, 0)} ml</p>
              </div>

              <div className="rounded-2xl border border-[#c8101a]/50 bg-[#c8101a]/25 p-4">
                <p className="font-mono text-[10px] font-bold uppercase text-[#ffb5b9]">
                  Parte B · Endurecedor
                </p>
                <p className="mt-1 text-2xl font-black text-white">{fmtNum(results.gramsB, 1)} g</p>
                <p className="font-mono text-xs text-white/75">≈ {fmtNum(results.mlB, 0)} ml</p>
              </div>
            </div>

            {results.exothermWarning && (
              <div className="rounded-2xl border border-[#f5b942]/60 bg-[#7a4a00]/45 p-4 text-xs leading-relaxed text-[#fff3d6]">
                <p className="font-mono text-[11px] font-bold uppercase text-[#ffd77a]">
                  Alerta Térmica de Exotermia ({fmtNum(results.activeThicknessCm, 1)} cm)
                </p>
                <p className="mt-1">
                  Supera el espesor máximo por capa de {selectedPreset.brand} ({selectedPreset.maxThicknessCm} cm). Divide el vertido en{" "}
                  <strong>{results.suggestedLayers} capas sucesivas</strong> o cambia a una resina de{" "}
                  <strong>Alto Espesor / Deep Pour</strong> para evitar sobrecalentamiento (<em>flash cure</em>) y grietas.
                </p>
              </div>
            )}
          </div>

          {/* Production Cost & Suggested Sale Price Card */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                Rentabilidad y Precio Sugerido {results.qty > 1 ? "(por pieza)" : ""}
              </p>
              <span className="rounded-full bg-[#ece0d8] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#100d0c]">
                Margen {fmtNum(results.grossMarginPct, 0)}%
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#4f433c]">
                <span>Resina consumida ({fmtNum(results.totalGrams, 0)} g):</span>
                <strong className="text-[#100d0c]">{fmtMoney(results.resinCostTotal)}</strong>
              </div>
              <div className="flex justify-between text-[#4f433c]">
                <span>Extras + desgaste molde + mano de obra:</span>
                <strong className="text-[#100d0c]">
                  {fmtMoney(results.productionCostTotal - results.resinCostTotal)}
                </strong>
              </div>
              <div className="flex justify-between border-t border-[#ece0d8] pt-2 text-base">
                <span className="font-bold text-[#100d0c]">Costo real por pieza:</span>
                <strong className="font-black text-[#100d0c]">{fmtMoney(results.productionCostUnit)}</strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-2xl border border-[#d6c5b8] bg-[#f5ede7] p-3.5">
                <p className="font-mono text-[10px] uppercase text-[#5d4f47]">Mayorista (×2.0)</p>
                <p className="mt-1 text-xl font-black text-[#100d0c]">
                  {fmtMoney(results.wholesalePriceUnit)}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#c8101a] bg-[#c8101a]/8 p-3.5">
                <p className="font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                  Venta Directa (×{retailMultiplier.toFixed(1)})
                </p>
                <p className="mt-1 text-xl font-black text-[#c8101a]">
                  {fmtMoney(results.retailPriceUnit)}
                </p>
                <p className="font-mono text-[10px] text-[#3d332e]">
                  Beneficio neto: {fmtMoney(results.netProfitUnit)}
                </p>
              </div>
            </div>
          </div>

          {/* Recommended Kit & Scale on Amazon */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-[#ece0d8] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                Envase óptimo: {results.recommendedKitFormat}
              </span>
              {region === "ES" && liveRecItem?.in_stock && !liveRecItem.is_out_of_stock && (
                <span className="font-mono text-[10px] font-bold text-emerald-800">
                  ✓ En stock
                </span>
              )}
            </div>
            <div className="flex items-start gap-3">
              {region === "ES" &&
                (liveRecItem?.image_medium_url || liveRecItem?.image_large_url) && (
                  <a
                    href={liveRecItem.detail_page_url || "#"}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#d6c5b8] bg-white p-1.5"
                  >
                    <img
                      src={liveRecItem.image_medium_url || liveRecItem.image_large_url || ""}
                      alt={liveRecItem.title || results.recommendedProduct.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  </a>
                )}
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-black text-[#100d0c]">
                  {results.recommendedProduct.name}
                </p>
                <p className="text-xs leading-relaxed text-[#4f433c]">
                  {results.recommendedProduct.subtitle}
                </p>
                {showLiveRecPrice && (
                  <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
                    <span className="text-base font-black text-[#100d0c]">
                      {liveRecItem!.price_display}
                    </span>
                    {liveRecItem!.list_price_display &&
                      liveRecItem!.list_price_display !== liveRecItem!.price_display && (
                        <span className="text-[11px] text-[#6a5b52] line-through">
                          {liveRecItem!.list_price_display}
                        </span>
                      )}
                    {typeof liveRecItem!.savings_percentage === "number" &&
                      liveRecItem!.savings_percentage > 0 && (
                        <span className="rounded-full bg-emerald-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          -{liveRecItem!.savings_percentage}%
                        </span>
                      )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <AmazonButton
                target={results.recommendedProduct}
                liveUrl={region === "ES" ? liveRecItem?.detail_page_url : null}
                regionOverride={region}
                label={showLiveRecPrice ? "Ver oferta en Amazon" : results.recommendedProduct.ctaLabel}
              />
              <AmazonButton
                target={RESIN_CATALOG.BONVOISIN_SCALE}
                liveUrl={region === "ES" ? liveScaleItem?.detail_page_url : null}
                regionOverride={region}
                label="Báscula 0.01g"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#100d0c]/25 bg-white px-4 py-2.5 text-xs font-bold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a] transition-colors"
              />
            </div>
            {liveRecFetchedNote && (
              <p className="text-[10px] text-[#5d4f47]">{liveRecFetchedNote}</p>
            )}
            {embedded && (
              <div className="pt-1">
                <Link
                  href="/calculadora/"
                  className="text-xs font-bold text-[#0a2a9c] underline underline-offset-4 hover:text-[#c8101a]"
                >
                  Ver tabla completa de fórmulas y densidades por fabricante →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function clampPct(v: number): number {
  return Math.max(5, Math.min(100, Number(v) || 100));
}

function NumField({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#3d332e]">{label}</label>
      <input
        type="number"
        value={Number.isNaN(value) ? "" : value}
        min={min}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="mt-1.5 w-full rounded-xl border border-[#d6c5b8] bg-[#f5ede7] px-3 py-2 text-sm font-bold text-[#100d0c]"
      />
    </div>
  );
}
