export const SITE_DOMAIN = "CuantaResinaNecesito.com";
export const SITE_NAME = "Cuánta Resina Necesito";
export const SITE_URL = "https://cuantaresinanecesito.com";
export const SITE_TAGLINE =
  "Calculadora Exacta de Resina Epoxi, Catalizador, Costos y Comparativas en Amazon";
export const LAUNCH_DATE_ISO = "2026-12-28";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  alias: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  description: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "resinas-epoxi-transparentes-colada",
    name: "Resinas Epoxi, Colada Profunda y Suelos",
    shortName: "Resinas Epoxi",
    icon: "🧪",
    badge: "Resin Pro · Epodex · Nazza · ArtResin · TotalBoat",
    description:
      "Resinas cristalinas 1:1 y 2:1, coladas de alto espesor para mesas río, recubrimientos de madera, porcelanato líquido y fórmulas con filtro UV HALS.",
  },
  {
    id: "resina-uv-joyeria-accesorios",
    name: "Resina UV, Lámparas LED y Joyería",
    shortName: "Resina UV y Joyería",
    icon: "💎",
    badge: "Let's Resin · JDiction · SUNUV · Dremel Stylo+",
    description:
      "Resinas monocomponente de curado UV LED, cabinas 365+405 nm, microtaladros Pin Vise, biseles y joyería botánica encapsulada sin pegajosidad.",
  },
  {
    id: "moldes-silicona-desmoldantes",
    name: "Moldes de Silicona y Caucho de Moldeo",
    shortName: "Moldes y Silicona",
    icon: "🧊",
    badge: "Let's Resin · Smooth-On · Rubosil · Ease Release",
    description:
      "Moldes de silicona para posavasos, geodas, bandejas, ramos de novia y mesas río, además de siliconas de platino 1:1 y desmoldantes profesionales.",
  },
  {
    id: "pigmentos-micas-efectos-color",
    name: "Pigmentos, Micas, Tintas e Inclusiones",
    shortName: "Pigmentos y Color",
    icon: "🎨",
    badge: "Meyspring · Jacquard Piñata · Black Diamond",
    description:
      "Polvos de mica minerales, tintas al alcohol para efecto Petri, pastas opacas para olas oceánicas, polvo luminiscente, pan de oro y flores prensadas.",
  },
  {
    id: "eliminar-burbujas-camaras-curado",
    name: "Burbujas, Vacío, Pistolas de Calor y Curado",
    shortName: "Vacío y Curado",
    icon: "🔥",
    badge: "Resiners Airless · Vevor · Wagner · Bosch",
    description:
      "Eliminadores automáticos de burbujas, cámaras de vacío con bomba CFM, ollas de presión, máquinas de curado térmico, pistolas de calor y sopletes.",
  },
  {
    id: "basculas-mezcladores-medicion",
    name: "Básculas de Precisión, Mezcla y Nivelación",
    shortName: "Medición y Mezcla",
    icon: "⚖️",
    badge: "Bonvoisin · My Weigh · Resiners · ThermoPro",
    description:
      "Básculas grameras 0.01g y 0.1g, mezcladores eléctricos anti-burbujas, mesas de nivelación micrométrica, tapetes XL y termohigrómetros de taller.",
  },
  {
    id: "lijado-pulido-carpinteria-epoxi",
    name: "Lijado, Pulido Espejo y Carpintería Epoxi",
    shortName: "Lijado y Pulido",
    icon: "✨",
    badge: "Makita · Bosch · Mirka · 3M Perfect-It",
    description:
      "Lijadoras roto-orbitales con velocidad variable, fresadoras para mesas río, abrasivos al agua hasta grano 5000, pulimentos y aceites para madera.",
  },
  {
    id: "seguridad-epi-mascaras-guantes",
    name: "Seguridad EPI: Máscaras, Filtros y Guantes",
    shortName: "Seguridad EPI",
    icon: "🛡️",
    badge: "3M 6200/7502 · Cartuchos 6055/6001 · Nitrilo",
    description:
      "Respiradores homologados para vapores orgánicos, cartuchos A2/OV+P100, guantes de nitrilo 6–8 mil, gafas herméticas y purificadores con carbón activo.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
