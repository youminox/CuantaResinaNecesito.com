export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonLinkTarget {
  asinES?: string;
  asinUS?: string;
  queryES: string;
  queryUS: string;
}

export interface ResinAffiliateProduct extends AmazonLinkTarget {
  id: string;
  badge: string;
  name: string;
  subtitle: string;
  specs: string[];
  ctaLabel: string;
}

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") return "ES";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export function buildAmazonUrl(target: AmazonLinkTarget, region: AmazonStoreRegion): string {
  if (region === "ES") {
    if (target.asinES) {
      return `https://www.amazon.es/dp/${target.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(target.queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  if (target.asinUS) {
    return `https://www.amazon.com/dp/${target.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(target.queryUS)}&tag=${AMAZON_TAG_US}`;
}

export const RESIN_CATALOG: Record<string, ResinAffiliateProduct> = {
  RESIN_PRO_TRANSPARENTE: {
    id: "resin-pro-transparente",
    badge: "Favorita Calidad-Precio",
    name: "Resin Pro Transparente Multiusos (100:60 en peso)",
    subtitle: "Alta transparencia efecto cristal con filtro UV para recubrimientos, bandejas y coladas hasta 2 cm.",
    specs: ["Ratio exacto 100:60 por peso", "Densidad ~1.12 g/cm³ · Autonivelante", "Formatos desde 800 g hasta 8 kg"],
    queryES: "Resin Pro resina epoxi transparente 100 60",
    queryUS: "ArtResin crystal clear epoxy resin kit 1 1",
    ctaLabel: "Ver precio en Amazon",
  },
  EPODEX_PRO_PLUS: {
    id: "epodex-pro-plus",
    badge: "Colada Profunda Mesas Río",
    name: "Epodex PRO+ Alto Espesor (hasta 5–10 cm por capa)",
    subtitle: "Baja exotermia y viscosidad fluida para mesas río, encapsulado de ramos y bloques profundos sin grietas.",
    specs: ["Proporción 2:1 en peso (100:50)", "Hasta 5 cm en coladas amplias / 10 cm en moldes", "Estabilizador UV anti-amarilleo"],
    queryES: "Epodex PRO plus resina epoxi alto espesor",
    queryUS: "Superclear Liquid Glass deep pour epoxy resin 2 1",
    ctaLabel: "Ver colada profunda en Amazon",
  },
  ARTRESIN_NON_TOXIC: {
    id: "artresin-non-toxic",
    badge: "Sin Olor · Certificada",
    name: "ArtResin Resina Epoxi No Tóxica 1:1 (HALS + UV)",
    subtitle: "Fórmula sin COV ni humos, certificada ASTM D-4236 y líder contra el amarilleamiento en interiores.",
    specs: ["Mezcla sencilla 1:1 por volumen", "Protección doble UV + HALS", "Apta para arte, cuadros y bandejas"],
    queryES: "ArtResin resina epoxi transparente no toxica",
    queryUS: "ArtResin epoxy resin clear non toxic kit",
    ctaLabel: "Ver ArtResin en Amazon",
  },
  LETS_RESIN_UV: {
    id: "lets-resin-uv",
    badge: "Joyería Rápida UV LED",
    name: "Let's Resin UV Hard Type + Lámpara Doble Cara 365+405nm",
    subtitle: "Curado cristalino en 60–120 segundos sin mezclar catalizador, ideal para bisutería y cúpulas.",
    specs: ["Monocomponente lista para usar", "Dureza 85D sin superficie pegajosa", "Bajo olor y curado uniforme"],
    queryES: "Lets Resin resina UV transparente lampara",
    queryUS: "Lets Resin UV resin crystal clear hard type",
    ctaLabel: "Ver kit UV en Amazon",
  },
  BONVOISIN_SCALE: {
    id: "bonvoisin-scale",
    badge: "Precisión Cero Fallos",
    name: "Bonvoisin Báscula Digital de Precisión 5000g × 0.01g / 0.1g",
    subtitle: "Imprescindible para respetar ratios 100:60 y 100:50 al décimo de gramo sin dejar resina pegajosa.",
    specs: ["Resolución de 0.01 g / 0.1 g con tara instantánea", "Plato de acero inoxidable fácil de limpiar", "Evita errores de curado en lotes pequeños y medianos"],
    queryES: "Bonvoisin bascula precision 5000g 0.01g resina",
    queryUS: "Bonvoisin lab scale 5000g 0.01g digital precision",
    ctaLabel: "Ver báscula en Amazon",
  },
  RESPIRATOR_3M_6200: {
    id: "respirator-3m-6200",
    badge: "Protección Obligatoria",
    name: "3M 6200 Respirador Media Cara + Filtros Vapores Orgánicos",
    subtitle: "Protección real frente a vapores orgánicos (cartuchos 6055 A2 / 6001 OV) y polvo de lijado epoxi.",
    specs: ["Compatible con cartuchos 3M 6055 (ES) / 6001 (US)", "Ajuste hermético ligero para sesiones largas", "Previene sensibilización alérgica acumulativa"],
    queryES: "3M 6200 mascara filtros 6055 vapores organicos",
    queryUS: "3M 6200 half facepiece respirator 6001 organic vapor",
    ctaLabel: "Ver equipo 3M en Amazon",
  },
  RESINERS_AIRLESS: {
    id: "resiners-airless",
    badge: "Cero Burbujas en 5 min",
    name: "Resiners Airless Pro Eliminador Automático de Burbujas",
    subtitle: "Cámara de vacío compacta de sobremesa (95 kPa) que extrae microburbujas de la mezcla antes del vertido.",
    specs: ["Vacío automático en ciclos de 5 a 9 minutos", "Capacidad para vasos de mezcla hasta 500 ml", "Ideal para moldes complejos y joyería cristal"],
    queryES: "Resiners Airless eliminador burbujas resina epoxi",
    queryUS: "Resiners Airless bubble removal machine epoxy resin",
    ctaLabel: "Ver desgasificador en Amazon",
  },
};
