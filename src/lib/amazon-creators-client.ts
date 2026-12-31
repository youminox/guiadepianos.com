"use client";

import { AMAZON_TAG_ES, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MEMORY_CACHE_TTL_MS = 10 * 60 * 1000;

export interface AmazonLiveProduct {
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

export interface AmazonBundleResponse {
  ok: boolean;
  action: "bundle";
  country: AmazonStoreRegion;
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  action: "variations";
  country: AmazonStoreRegion;
  partner_tag: string;
  asin: string;
  live: boolean;
  cached?: boolean;
  reason?: string;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

export interface AmazonSearchResponse {
  ok: boolean;
  action: "search";
  country: AmazonStoreRegion;
  partner_tag: string;
  live: boolean;
  cached?: boolean;
  reason?: string;
  results: AmazonLiveProduct[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResponse>>();
const bundleInFlight = new Map<string, Promise<AmazonBundleResponse>>();

const variationsCache = new Map<string, CacheEntry<AmazonVariationsResponse>>();
const variationsInFlight = new Map<string, Promise<AmazonVariationsResponse>>();

const searchCache = new Map<string, CacheEntry<AmazonSearchResponse>>();
const searchInFlight = new Map<string, Promise<AmazonSearchResponse>>();

function emptyBundle(
  country: AmazonStoreRegion,
  partnerTag: string,
  reason?: string
): AmazonBundleResponse {
  return {
    ok: false,
    action: "bundle",
    country,
    partner_tag: partnerTag,
    live: false,
    reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

function normalizeAsins(asins?: string[]): string[] {
  if (!Array.isArray(asins)) return [];
  return Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);
}

function normalizeQueries(queries?: string[]): string[] {
  if (!Array.isArray(queries)) return [];
  return Array.from(
    new Set(
      queries
        .map((q) => String(q || "").trim())
        .filter((q) => q.length > 0)
    )
  ).slice(0, 6);
}

/**
 * Cliente deduplicado para la Edge Function `amazon-products` (Amazon Creators API ES).
 * Soporta `asins` (GetItems), `search_queries` (SearchItems) y `variation_asin` (GetVariations).
 */
export async function fetchAmazonCreatorsBundle(
  params: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country: AmazonStoreRegion = params.country === "US" ? "US" : "ES";
  const partnerTag = params.partnerTag || AMAZON_TAG_ES;
  const asins = normalizeAsins(params.asins);
  const searchQueries = normalizeQueries(params.searchQueries);
  const variationAsin =
    params.variationAsin && ASIN_RE.test(params.variationAsin.trim().toUpperCase())
      ? params.variationAsin.trim().toUpperCase()
      : "";

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return emptyBundle(country, partnerTag, "empty_request");
  }

  const cacheKey = JSON.stringify({
    c: country,
    t: partnerTag,
    a: asins,
    q: [...searchQueries].sort(),
    v: variationAsin,
  });

  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const inFlight = bundleInFlight.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const promise = (async (): Promise<AmazonBundleResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country,
          partner_tag: partnerTag,
          asins,
          search_queries: searchQueries,
          variation_asin: variationAsin || undefined,
        }),
      });

      if (!res.ok) {
        return emptyBundle(country, partnerTag, `http_${res.status}`);
      }

      const data = (await res.json()) as Partial<AmazonBundleResponse>;
      const normalized: AmazonBundleResponse = {
        ok: Boolean(data?.ok),
        action: "bundle",
        country,
        partner_tag: data?.partner_tag || partnerTag,
        live: Boolean(data?.live),
        reason: data?.reason,
        items: data?.items && typeof data.items === "object" ? data.items : {},
        searches:
          data?.searches && typeof data.searches === "object"
            ? data.searches
            : {},
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };

      bundleCache.set(cacheKey, {
        value: normalized,
        expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
      });
      return normalized;
    } catch {
      return emptyBundle(country, partnerTag, "network_error");
    } finally {
      bundleInFlight.delete(cacheKey);
    }
  })();

  bundleInFlight.set(cacheKey, promise);
  return promise;
}

/**
 * Obtiene variaciones de color/acabado/pack (`GetVariations`) para un ASIN concreto en Amazon ES.
 */
export async function fetchAmazonVariations(
  asin: string,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonVariationsResponse> {
  const cleanAsin = String(asin || "").trim().toUpperCase();
  const fallback: AmazonVariationsResponse = {
    ok: false,
    action: "variations",
    country: "ES",
    partner_tag: partnerTag,
    asin: cleanAsin,
    live: false,
    dimensions: [],
    variations: [],
  };

  if (!ASIN_RE.test(cleanAsin)) {
    return fallback;
  }

  const cacheKey = `ES:${partnerTag}:${cleanAsin}`;
  const now = Date.now();
  const cached = variationsCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const inFlight = variationsInFlight.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const promise = (async (): Promise<AmazonVariationsResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: partnerTag,
          asin: cleanAsin,
        }),
      });
      if (!res.ok) return fallback;
      const data = (await res.json()) as Partial<AmazonVariationsResponse>;
      const normalized: AmazonVariationsResponse = {
        ok: Boolean(data?.ok),
        action: "variations",
        country: "ES",
        partner_tag: data?.partner_tag || partnerTag,
        asin: cleanAsin,
        live: Boolean(data?.live),
        cached: data?.cached,
        reason: data?.reason,
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };
      variationsCache.set(cacheKey, {
        value: normalized,
        expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
      });
      return normalized;
    } catch {
      return fallback;
    } finally {
      variationsInFlight.delete(cacheKey);
    }
  })();

  variationsInFlight.set(cacheKey, promise);
  return promise;
}

/**
 * Busca productos o alternativas en stock (`SearchItems`) en Amazon ES.
 */
export async function fetchAmazonSearch(
  keywords: string,
  limit = 3,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonSearchResponse> {
  const cleanKeywords = String(keywords || "").trim().slice(0, 140);
  const fallback: AmazonSearchResponse = {
    ok: false,
    action: "search",
    country: "ES",
    partner_tag: partnerTag,
    live: false,
    results: [],
  };

  if (!cleanKeywords) {
    return fallback;
  }

  const safeLimit = Math.min(Math.max(limit, 1), 6);
  const cacheKey = `ES:${partnerTag}:${safeLimit}:${cleanKeywords.toLowerCase()}`;
  const now = Date.now();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const inFlight = searchInFlight.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const promise = (async (): Promise<AmazonSearchResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: partnerTag,
          keywords: cleanKeywords,
          limit: safeLimit,
        }),
      });
      if (!res.ok) return fallback;
      const data = (await res.json()) as Partial<AmazonSearchResponse>;
      const normalized: AmazonSearchResponse = {
        ok: Boolean(data?.ok),
        action: "search",
        country: "ES",
        partner_tag: data?.partner_tag || partnerTag,
        live: Boolean(data?.live),
        cached: data?.cached,
        reason: data?.reason,
        results: Array.isArray(data?.results) ? data.results : [],
      };
      searchCache.set(cacheKey, {
        value: normalized,
        expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
      });
      return normalized;
    } catch {
      return fallback;
    } finally {
      searchInFlight.delete(cacheKey);
    }
  })();

  searchInFlight.set(cacheKey, promise);
  return promise;
}

/**
 * Formatea la fecha/hora de actualización devuelta por Amazon Creators API
 * para cumplir con el requisito legal de mostrar el momento del precio.
 */
export function formatAmazonUpdatedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return null;
  }
}
