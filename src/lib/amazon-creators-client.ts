"use client";

import { AMAZON_TAG_ES, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonStoreRegion;
  partnerTag?: string;
}

export interface AmazonBundleResult {
  live: boolean;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

const ASIN_RE = /^[A-Z0-9]{10}$/;

const itemCache = new Map<string, AmazonLiveItem>();
const searchCache = new Map<string, AmazonLiveItem[]>();
const variationCache = new Map<
  string,
  { dimensions: string[]; variations: AmazonLiveVariation[] }
>();
const inflightRequests = new Map<string, Promise<AmazonBundleResult>>();

function normQuery(q: string): string {
  return q.trim().replace(/\s+/g, " ");
}

function searchCacheKey(country: string, q: string): string {
  return `${country}:${normQuery(q).toLowerCase()}`;
}

function itemCacheKey(country: string, asin: string): string {
  return `${country}:${asin.toUpperCase()}`;
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function postBundleChunk(payload: {
  asins: string[];
  search_queries: string[];
  variation_asin?: string;
  country: AmazonStoreRegion;
  partner_tag: string;
}): Promise<AmazonBundleResult> {
  const key = JSON.stringify(payload);
  const existing = inflightRequests.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResult> => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8500);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: payload.country,
          partner_tag: payload.partner_tag,
          asins: payload.asins,
          search_queries: payload.search_queries,
          variation_asin: payload.variation_asin || undefined,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        return { live: false, items: {}, searches: {}, dimensions: [], variations: [] };
      }

      const data = await res.json();
      const items: Record<string, AmazonLiveItem> =
        data?.items && typeof data.items === "object" ? data.items : {};
      const searches: Record<string, AmazonLiveItem[]> =
        data?.searches && typeof data.searches === "object" ? data.searches : {};
      const dimensions: string[] = Array.isArray(data?.dimensions) ? data.dimensions : [];
      const variations: AmazonLiveVariation[] = Array.isArray(data?.variations)
        ? data.variations
        : [];

      for (const [asin, item] of Object.entries(items)) {
        if (item?.asin) {
          itemCache.set(itemCacheKey(payload.country, asin), item);
        }
      }
      for (const [q, list] of Object.entries(searches)) {
        if (Array.isArray(list)) {
          searchCache.set(searchCacheKey(payload.country, q), list);
          for (const item of list) {
            if (item?.asin) {
              itemCache.set(itemCacheKey(payload.country, item.asin), item);
            }
          }
        }
      }
      if (payload.variation_asin) {
        variationCache.set(itemCacheKey(payload.country, payload.variation_asin), {
          dimensions,
          variations,
        });
      }

      return {
        live: Boolean(data?.live),
        items,
        searches,
        dimensions,
        variations,
      };
    } catch {
      return { live: false, items: {}, searches: {}, dimensions: [], variations: [] };
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, promise);
  return promise;
}

export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const country: AmazonStoreRegion = req.country === "US" ? "US" : "ES";
  if (country !== "ES") {
    return { live: false, items: {}, searches: {}, dimensions: [], variations: [] };
  }

  const partnerTag = req.partnerTag || AMAZON_TAG_ES;
  const uniqueAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const uniqueQueries = Array.from(
    new Set((req.searchQueries || []).map(normQuery).filter(Boolean))
  );
  const varAsin =
    req.variationAsin && ASIN_RE.test(req.variationAsin.trim().toUpperCase())
      ? req.variationAsin.trim().toUpperCase()
      : undefined;

  const items: Record<string, AmazonLiveItem> = {};
  const searches: Record<string, AmazonLiveItem[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonLiveVariation[] = [];

  const missingAsins: string[] = [];
  for (const a of uniqueAsins) {
    const cached = itemCache.get(itemCacheKey(country, a));
    if (cached) items[a] = cached;
    else missingAsins.push(a);
  }

  const missingQueries: string[] = [];
  for (const q of uniqueQueries) {
    const cached = searchCache.get(searchCacheKey(country, q));
    if (cached) searches[q] = cached;
    else missingQueries.push(q);
  }

  let needVarAsin: string | undefined = varAsin;
  if (varAsin) {
    const cachedVar = variationCache.get(itemCacheKey(country, varAsin));
    if (cachedVar) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
      needVarAsin = undefined;
    }
  }

  if (missingAsins.length === 0 && missingQueries.length === 0 && !needVarAsin) {
    const hasAny =
      Object.keys(items).length > 0 ||
      Object.values(searches).some((list) => list.length > 0) ||
      variations.length > 0;
    return { live: hasAny, items, searches, dimensions, variations };
  }

  const asinChunks = chunkArray(missingAsins, 10);
  const queryChunks = chunkArray(missingQueries, 6);
  const chunkCount = Math.max(asinChunks.length, queryChunks.length, needVarAsin ? 1 : 0);

  const chunkCalls: Promise<AmazonBundleResult>[] = [];
  for (let i = 0; i < chunkCount; i++) {
    chunkCalls.push(
      postBundleChunk({
        asins: asinChunks[i] || [],
        search_queries: queryChunks[i] || [],
        variation_asin: i === 0 ? needVarAsin : undefined,
        country,
        partner_tag: partnerTag,
      })
    );
  }

  const chunkResults = await Promise.all(chunkCalls);
  for (const res of chunkResults) {
    Object.assign(items, res.items);
    Object.assign(searches, res.searches);
    if (res.variations.length > 0) {
      variations = res.variations;
      dimensions = res.dimensions;
    }
  }

  const hasAny =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return { live: hasAny, items, searches, dimensions, variations };
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonStoreRegion = "ES"
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[] }> {
  const clean = String(asin || "").trim().toUpperCase();
  if (country !== "ES" || !ASIN_RE.test(clean)) {
    return { dimensions: [], variations: [] };
  }
  const res = await fetchAmazonBundle({
    variationAsin: clean,
    country: "ES",
    partnerTag: AMAZON_TAG_ES,
  });
  return { dimensions: res.dimensions, variations: res.variations };
}

export async function fetchAmazonSearchAlternatives(
  query: string,
  country: AmazonStoreRegion = "ES"
): Promise<AmazonLiveItem[]> {
  const clean = normQuery(query);
  if (country !== "ES" || !clean) return [];
  const res = await fetchAmazonBundle({
    searchQueries: [clean],
    country: "ES",
    partnerTag: AMAZON_TAG_ES,
  });
  return res.searches[clean] || [];
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return null;
    const formatted = new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dt);
    return `Precio y disponibilidad a fecha ${formatted} (Amazon.es). Sujetos a cambios.`;
  } catch {
    return null;
  }
}
