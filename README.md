# CuantaResinaNecesito.com

Plataforma en español dirigida a emprendedores, artesanos, carpinteros y aficionados a la fabricación de objetos decorativos, joyería y mesas río con resina epoxi.

## Características Principales
- **Home Cinemática Estilo Ravel Adaptada a Resina Epoxi:** Escenario full-screen fijado por scroll (`700svh`, `<canvas>` a 60 fps gobernado por spline cúbico monótono de Hermite), tipografía cinética `Hanken Grotesk` (`600`/`900`), rail de progreso con gota de resina y trazo SVG continuo (`svg#resin-thread`) que se dibuja por delante del lector.
- **Calculadora Interactiva de Resina, Catalizador, Costos y Precio de Venta (`/calculadora/` y Home):**
  - 5 geometrías (Rectangular/Mesa Río con `% de canal`, Cilíndrico, Esférico/Cúpula, Superficie `m² × mm` para porcelanato líquido y Volumen directo en `ml`).
  - Presets reales de fabricantes de Amazon (Resin Pro, Epodex, Nazza, Dipoxy, ArtResin, Let's Resin, Superclear, TotalBoat, Resina UV) + modo personalizado por Peso o Volumen, densidad, merma y alerta térmica de exotermia.
  - Escandallo emprendedor en `€ EUR` o `$ USD` con costo real de resina consumida, insumos, mano de obra y precio de venta sugerido (mayorista y venta directa).
- **300 Guías SEO Verificadas (0% Canibalización):**
  - **160 artículos transaccionales** (14 top-ranking, 74 single-product, 34 product-type, 16 brand, 22 vs-comparison; mínimo estricto 1,100 palabras).
  - **140 artículos informativos** basados en tendencias de búsqueda en español (mínimo estricto 850 palabras, 0 imágenes).
  - Exactamente **20 fotografías WebP `< 100 KB`** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`) exclusivamente en 20 artículos transaccionales destacados del Día 1.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo $0):** 60 artículos activos el Día 1 (`20%`) y 240 en bóveda (`80%`) liberándose automáticamente a 2 artículos/día durante 120 días (`20% mensual`).
- **Monetización Amazon Afiliados + AdSense:** Enlaces geolocalizados con `rel="nofollow sponsored"` (`charlielingan-21` España / `charlielingan-20` USA y Latinoamérica) y Google AdSense Auto Ads (`ca-pub-1070738569472471`).
- **Chat Online Técnico en Español (`gpt-4o-mini`):** Conectado a Supabase (`cuantaresinanecesito-chat`) y gestionable desde `charlielingan.com/admin`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario ISR
- `node scripts/validate-articles.mjs` — Validación SEO, palabras y enlaces de los 300 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa de archivos, imágenes, legal y bundle cliente
- `node scripts/manage_vault.mjs status` — Estado en tiempo real de la bóveda ISR

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
