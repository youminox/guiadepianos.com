"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AmazonProductRecommendation,
  AmazonStoreRegion,
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import {
  type AmazonBundleResponse,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
  fetchAmazonCreatorsBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonUpdatedAt,
} from "@/lib/amazon-creators-client";
import { trackClick } from "@/lib/client-constants";

interface AmazonAffiliateBoxProps {
  variant: "verdict" | "vs" | "inline" | "showcase" | "sidebar";
  sectionTitle: string;
  sectionSubtitle: string;
  products: [
    AmazonProductRecommendation,
    AmazonProductRecommendation,
    AmazonProductRecommendation,
  ];
  vsCompetitor?: AmazonProductRecommendation;
  source?: string;
}

interface ResolvedDisplayItem {
  product: AmazonProductRecommendation;
  liveItem: AmazonLiveProduct | null;
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean;
  isOutOfStock: boolean;
  href: string;
  fetchedAt: string | null;
  alternatives: AmazonLiveProduct[];
}

function CategoryIcon({
  type,
  size = "md",
}: {
  type: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
}) {
  const boxCls =
    size === "lg"
      ? "h-16 w-16 rounded-2xl"
      : size === "sm"
        ? "h-10 w-10 rounded-lg"
        : "h-12 w-12 rounded-xl";
  const iconCls = size === "lg" ? "h-8 w-8" : size === "sm" ? "h-5 w-5" : "h-6 w-6";

  if (type === "pedal") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-rose-500/15 text-rose-900 border border-rose-300/60`}
      >
        <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 18h14M7 18l3-11h5l-2 11M15 7l4 4" />
        </svg>
      </div>
    );
  }
  if (type === "stand-bench") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-teal-500/15 text-teal-900 border border-teal-300/60`}
      >
        <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M6 7l12 12M18 7L6 19M4 19h16" />
        </svg>
      </div>
    );
  }
  if (type === "headphones") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-indigo-500/15 text-indigo-900 border border-indigo-300/60`}
      >
        <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 14v-2a8 8 0 0116 0v2M4 14a2 2 0 002 2h1v-4H6a2 2 0 00-2 2zm16 0a2 2 0 01-2 2h-1v-4h1a2 2 0 012 2z"
          />
        </svg>
      </div>
    );
  }
  if (type === "midi-accessory") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-amber-500/15 text-amber-900 border border-amber-300/60`}
      >
        <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="5" y="4" width="14" height="16" rx="2" />
          <path strokeLinecap="round" d="M12 17h.01" />
        </svg>
      </div>
    );
  }
  return (
    <div
      className={`flex ${boxCls} shrink-0 items-center justify-center bg-[#141312] text-[#e5a93c] border border-[#b87a28]/40 shadow-2xs`}
    >
      <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path strokeLinecap="round" d="M8 5v9M12 5v9M16 5v9M9 19v-5M15 19v-5" />
      </svg>
    </div>
  );
}

function ProductMedia({
  imageUrl,
  alt,
  categoryType,
  size = "md",
  onImageError,
}: {
  imageUrl: string | null;
  alt: string;
  categoryType: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg" | "banner";
  onImageError: (url: string) => void;
}) {
  if (!imageUrl) {
    if (size === "banner") {
      return null;
    }
    return <CategoryIcon type={categoryType} size={size} />;
  }

  if (size === "banner") {
    return (
      <div className="mb-3.5 flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          onError={() => onImageError(imageUrl)}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }

  const dims =
    size === "lg"
      ? "h-24 w-24 sm:h-28 sm:w-28 rounded-2xl p-2"
      : size === "sm"
        ? "h-14 w-14 rounded-xl p-1.5"
        : "h-20 w-20 rounded-xl p-1.5";

  return (
    <div
      className={`flex ${dims} shrink-0 items-center justify-center overflow-hidden border border-slate-200/80 bg-white shadow-2xs`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        onError={() => onImageError(imageUrl)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

function LivePriceStrip({
  item,
  region,
  dark = false,
}: {
  item: ResolvedDisplayItem;
  region: AmazonStoreRegion;
  dark?: boolean;
}) {
  if (region !== "ES") return null;
  if (!item.priceDisplay && !item.isOutOfStock) return null;

  return (
    <div
      className={`mt-3 flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 border ${
        dark
          ? "border-white/15 bg-black/35"
          : "border-amber-200/80 bg-amber-50/60"
      }`}
    >
      {item.priceDisplay && (
        <>
          <span
            className={`font-display text-lg sm:text-xl font-extrabold ${
              dark ? "text-amber-300" : "text-slate-950"
            }`}
          >
            {item.priceDisplay}
          </span>
          {item.listPriceDisplay && (
            <span
              className={`text-xs line-through ${
                dark ? "text-white/50" : "text-slate-400"
              }`}
            >
              {item.listPriceDisplay}
            </span>
          )}
          {item.savingsPercentage !== null && item.savingsPercentage > 0 && (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
              -{item.savingsPercentage}%
            </span>
          )}
        </>
      )}

      {item.isOutOfStock ? (
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/50 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700 dark:text-amber-200">
          <span className={dark ? "text-amber-300" : "text-amber-900"}>
            ⚠ Temporalmente sin stock
          </span>
        </span>
      ) : item.inStock && item.priceDisplay ? (
        <span
          className={`ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
            dark
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
              : "bg-emerald-100 text-emerald-900 border border-emerald-300/60"
          }`}
        >
          ✓ En stock
        </span>
      ) : null}
    </div>
  );
}

function OutOfStockAlternatives({
  item,
  region,
  dark = false,
  onAltClick,
}: {
  item: ResolvedDisplayItem;
  region: AmazonStoreRegion;
  dark?: boolean;
  onAltClick: (alt: AmazonLiveProduct) => void;
}) {
  if (region !== "ES" || !item.isOutOfStock) return null;

  return (
    <div
      className={`mt-3 rounded-xl border p-3 text-xs ${
        dark
          ? "border-amber-400/45 bg-amber-500/15 text-amber-100"
          : "border-amber-400/70 bg-amber-50 text-amber-950"
      }`}
    >
      <p className="font-extrabold flex items-center gap-1.5">
        <span>⚠</span>
        <span>Temporalmente sin stock en Amazon.es</span>
      </p>
      {item.alternatives.length > 0 ? (
        <div className="mt-2 space-y-2">
          <p className={dark ? "text-[11px] text-amber-200/90" : "text-[11px] text-amber-900/90"}>
            Alternativas disponibles en stock ahora mismo:
          </p>
          {item.alternatives.map((alt) => {
            const altUrl =
              alt.detail_page_url ||
              `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
            const altImg = alt.image_medium_url || alt.image_large_url;
            return (
              <a
                key={alt.asin}
                href={altUrl}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                onClick={() => onAltClick(alt)}
                className={`flex items-center gap-2.5 rounded-lg border p-2 transition ${
                  dark
                    ? "border-white/15 bg-black/30 hover:border-amber-400/60"
                    : "border-amber-200 bg-white hover:border-amber-400"
                }`}
              >
                {altImg && (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white p-1 border border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={altImg}
                      alt={alt.title || "Alternativa en stock"}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate font-bold ${
                      dark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {alt.title || alt.asin}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                    {alt.price_display && (
                      <span
                        className={`font-extrabold ${
                          dark ? "text-amber-300" : "text-slate-950"
                        }`}
                      >
                        {alt.price_display}
                      </span>
                    )}
                    <span
                      className={
                        dark
                          ? "font-bold text-emerald-300"
                          : "font-bold text-emerald-700"
                      }
                    >
                      ✓ En stock
                    </span>
                  </div>
                </div>
                <span
                  className={`shrink-0 font-extrabold ${
                    dark ? "text-amber-300" : "text-amber-800"
                  }`}
                >
                  Ver ↗
                </span>
              </a>
            );
          })}
        </div>
      ) : (
        <p className="mt-1 text-[11px] opacity-85">
          Puedes comprobar otras opciones o vendedores disponibles directamente en Amazon.es.
        </p>
      )}
    </div>
  );
}

function VariationSelector({
  variations,
  dimensions,
  selectedAsin,
  onSelect,
  region,
  dark = false,
}: {
  variations: AmazonLiveVariation[];
  dimensions: string[];
  selectedAsin: string | null;
  onSelect: (asin: string) => void;
  region: AmazonStoreRegion;
  dark?: boolean;
}) {
  if (region !== "ES" || variations.length <= 1) return null;

  const title =
    dimensions.length > 0
      ? `Opciones (${dimensions.join(" / ")}):`
      : "Colores, acabados o packs disponibles:";

  return (
    <div className="mt-3.5">
      <p
        className={`text-[11px] font-bold uppercase tracking-wider mb-1.5 ${
          dark ? "text-white/70" : "text-slate-600"
        }`}
      >
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {variations.map((v) => {
          const active = selectedAsin === v.asin;
          return (
            <button
              key={v.asin}
              type="button"
              onClick={() => onSelect(v.asin)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                active
                  ? dark
                    ? "border-amber-400 bg-amber-400 text-slate-950 shadow-2xs"
                    : "border-[#b87a28] bg-[#b87a28] text-white shadow-2xs"
                  : dark
                    ? "border-white/20 bg-white/10 text-white/90 hover:border-amber-300/60"
                    : "border-slate-200 bg-white text-slate-800 hover:border-[#b87a28]/60"
              }`}
            >
              <span className="truncate max-w-[140px]">{v.label}</span>
              {v.price_display && (
                <span className="opacity-85">· {v.price_display}</span>
              )}
              {v.is_out_of_stock && <span className="text-[10px]">(Sin stock)</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ViewModeToggle({
  viewMode,
  onChange,
  dark = false,
}: {
  viewMode: "cards" | "table";
  onChange: (mode: "cards" | "table") => void;
  dark?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1 rounded-xl p-1 border text-xs ${
        dark
          ? "bg-white/10 border-white/15"
          : "bg-white border-[var(--line)]"
      }`}
      role="group"
      aria-label="Modo de visualización"
    >
      <button
        type="button"
        onClick={() => onChange("cards")}
        className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
          viewMode === "cards"
            ? dark
              ? "bg-amber-400 text-slate-950 shadow-2xs"
              : "bg-[#141312] text-white shadow-2xs"
            : dark
              ? "text-white/75 hover:text-white"
              : "text-slate-600 hover:text-slate-950"
        }`}
      >
        Tarjetas
      </button>
      <button
        type="button"
        onClick={() => onChange("table")}
        className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
          viewMode === "table"
            ? dark
              ? "bg-amber-400 text-slate-950 shadow-2xs"
              : "bg-[#141312] text-white shadow-2xs"
            : dark
              ? "text-white/75 hover:text-white"
              : "text-slate-600 hover:text-slate-950"
        }`}
      >
        Tabla Comparativa
      </button>
    </div>
  );
}

function ComparisonTableView({
  items,
  region,
  shortStore,
  dark = false,
  onImageError,
  onItemClick,
}: {
  items: ResolvedDisplayItem[];
  region: AmazonStoreRegion;
  shortStore: string;
  dark?: boolean;
  onImageError: (url: string) => void;
  onItemClick: (item: ResolvedDisplayItem, index: number) => void;
}) {
  return (
    <div
      className={`mt-6 overflow-x-auto rounded-2xl border ${
        dark
          ? "border-white/15 bg-black/30"
          : "border-[var(--line)] bg-white shadow-sm"
      }`}
    >
      <table className="w-full min-w-[640px] text-left text-xs border-collapse">
        <thead>
          <tr
            className={`border-b font-display uppercase tracking-wider text-[11px] ${
              dark
                ? "border-white/15 bg-white/10 text-amber-300"
                : "border-[var(--line)] bg-fxsky text-fxink"
            }`}
          >
            <th className="p-3.5">Modelo</th>
            <th className="p-3.5">Teclas, Espacio y Compatibilidad</th>
            <th className="p-3.5">Precio y Stock ({shortStore})</th>
            <th className="p-3.5 text-right">Oferta</th>
          </tr>
        </thead>
        <tbody
          className={
            dark ? "divide-y divide-white/10" : "divide-y divide-[var(--line)]"
          }
        >
          {items.map((item, idx) => (
            <tr
              key={`${item.product.id}-tbl-${idx}`}
              className={
                dark
                  ? "hover:bg-white/[0.04] transition"
                  : "hover:bg-amber-50/40 transition"
              }
            >
              <td className="p-3.5 align-top">
                <div className="flex items-start gap-3">
                  <ProductMedia
                    imageUrl={item.imageUrl}
                    alt={item.product.title}
                    categoryType={item.product.categoryType}
                    size="sm"
                    onImageError={onImageError}
                  />
                  <div className="min-w-0 max-w-[240px]">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        dark
                          ? "bg-amber-400/20 text-amber-300"
                          : "bg-amber-100 text-amber-950"
                      }`}
                    >
                      {item.product.badge}
                    </span>
                    <p
                      className={`mt-1 font-display text-xs font-extrabold leading-snug ${
                        dark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {item.product.title}
                    </p>
                  </div>
                </div>
              </td>
              <td className="p-3.5 align-top">
                {item.product.specs ? (
                  <div className="space-y-1 max-w-[260px]">
                    <p className={dark ? "text-white font-semibold" : "text-slate-900 font-semibold"}>
                      {item.product.specs.keyFeel}
                    </p>
                    <p className={dark ? "text-white/75" : "text-slate-600"}>
                      📐 {item.product.specs.spaceSize}
                    </p>
                    <p className={dark ? "text-amber-200/90" : "text-[#855216] font-medium"}>
                      🔌 {item.product.specs.compatibility}
                    </p>
                  </div>
                ) : (
                  <p className={dark ? "text-white/75" : "text-slate-600"}>
                    {item.product.subtitle}
                  </p>
                )}
              </td>
              <td className="p-3.5 align-top whitespace-nowrap">
                {region === "ES" && item.priceDisplay ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-display text-base font-extrabold ${
                          dark ? "text-amber-300" : "text-slate-950"
                        }`}
                      >
                        {item.priceDisplay}
                      </span>
                      {item.savingsPercentage !== null &&
                        item.savingsPercentage > 0 && (
                          <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                            -{item.savingsPercentage}%
                          </span>
                        )}
                    </div>
                    {item.listPriceDisplay && (
                      <p
                        className={`text-[11px] line-through ${
                          dark ? "text-white/50" : "text-slate-400"
                        }`}
                      >
                        {item.listPriceDisplay}
                      </p>
                    )}
                    {item.isOutOfStock ? (
                      <span className="inline-block rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                        ⚠ Temporalmente sin stock
                      </span>
                    ) : item.inStock ? (
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          dark
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        ✓ En stock
                      </span>
                    ) : null}
                  </div>
                ) : region === "ES" && item.isOutOfStock ? (
                  <span className="inline-block rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                    ⚠ Temporalmente sin stock
                  </span>
                ) : (
                  <span className={dark ? "text-white/70" : "text-slate-500"}>
                    Consultar en {shortStore}
                  </span>
                )}
              </td>
              <td className="p-3.5 align-top text-right">
                <a
                  href={item.href}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() => onItemClick(item, idx)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3.5 py-2.5 text-xs font-extrabold text-slate-950 transition hover:from-amber-300 hover:to-amber-400 whitespace-nowrap"
                >
                  <span>Ver en {shortStore}</span>
                  <span aria-hidden>↗</span>
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle,
  sectionSubtitle,
  products,
  vsCompetitor,
  source = "article",
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [extraVariations, setExtraVariations] = useState<AmazonLiveVariation[]>([]);
  const [extraDimensions, setExtraDimensions] = useState<string[]>([]);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(
    null
  );
  const [oosAlternatives, setOosAlternatives] = useState<
    Record<string, AmazonLiveProduct[]>
  >({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const primaryProduct = products[0];

  const allProducts = useMemo(() => {
    const list: AmazonProductRecommendation[] = [...products];
    if (vsCompetitor && !list.some((p) => p.id === vsCompetitor.id)) {
      list.push(vsCompetitor);
    }
    return list;
  }, [products, vsCompetitor]);

  const requestKey = useMemo(() => {
    return allProducts
      .map((p) => `${p.id}:${p.asinES || ""}:${p.queryES}`)
      .join("|");
  }, [allProducts]);

  // Carga deduplicada de Amazon Creators API (ES) para fotos HD, precios en vivo, stock y variaciones
  useEffect(() => {
    let cancelled = false;
    const asins = allProducts
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const searchQueries = allProducts
      .filter((p) => !p.asinES && Boolean(p.queryES))
      .map((p) => p.queryES);
    const variationAsin = primaryProduct?.asinES || undefined;

    fetchAmazonCreatorsBundle({
      asins,
      searchQueries,
      variationAsin,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    }).then((res) => {
      if (cancelled) return;
      setBundle(res);

      // Si el producto principal no tenía asinES pero SearchItems devolvió un ASIN,
      // consultamos automáticamente GetVariations para colores/acabados/packs.
      if (res.live && !variationAsin && primaryProduct?.queryES) {
        const firstHit = res.searches[primaryProduct.queryES]?.[0];
        if (firstHit?.asin) {
          fetchAmazonVariations(firstHit.asin, AMAZON_TAG_ES).then((vRes) => {
            if (cancelled) return;
            if (vRes.variations.length > 1) {
              setExtraVariations(vRes.variations);
              setExtraDimensions(vRes.dimensions);
            }
          });
        }
      }

      // Si algún producto con asinES está sin stock, buscamos alternativas en stock vía SearchItems
      if (res.live) {
        for (const prod of allProducts) {
          if (prod.asinES && prod.queryES) {
            const hit = res.items[prod.asinES.toUpperCase()];
            if (hit?.is_out_of_stock) {
              fetchAmazonSearch(prod.queryES, 3, AMAZON_TAG_ES).then((sRes) => {
                if (cancelled) return;
                const inStockAlts = sRes.results
                  .filter(
                    (r) =>
                      r.in_stock &&
                      !r.is_out_of_stock &&
                      r.asin !== hit.asin
                  )
                  .slice(0, 2);
                if (inStockAlts.length > 0) {
                  setOosAlternatives((prev) => ({
                    ...prev,
                    [prod.id]: inStockAlts,
                  }));
                }
              });
            }
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const activeVariations = useMemo(() => {
    if (bundle?.variations && bundle.variations.length > 1) {
      return bundle.variations;
    }
    return extraVariations;
  }, [bundle, extraVariations]);

  const activeDimensions = useMemo(() => {
    if (bundle?.dimensions && bundle.dimensions.length > 0) {
      return bundle.dimensions;
    }
    return extraDimensions;
  }, [bundle, extraDimensions]);

  const selectedVariation = useMemo(() => {
    if (!selectedVariationAsin) return null;
    return activeVariations.find((v) => v.asin === selectedVariationAsin) || null;
  }, [activeVariations, selectedVariationAsin]);

  const changeRegion = (next: AmazonStoreRegion) => {
    setRegion(next);
    try {
      window.localStorage.setItem("gdp_amazon_region_v2", next);
    } catch {
      // ignore
    }
  };

  const handleImageError = (url: string) => {
    setFailedImages((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const resolveItem = (
    prod: AmazonProductRecommendation,
    isPrimary: boolean
  ): ResolvedDisplayItem => {
    const liveItem: AmazonLiveProduct | null =
      (prod.asinES ? bundle?.items[prod.asinES.toUpperCase()] : null) ||
      (prod.queryES ? bundle?.searches[prod.queryES]?.[0] : null) ||
      null;

    const searchPool = prod.queryES ? bundle?.searches[prod.queryES] || [] : [];
    const computedAlts = (oosAlternatives[prod.id] || searchPool)
      .filter(
        (alt) =>
          alt.in_stock &&
          !alt.is_out_of_stock &&
          alt.asin !== liveItem?.asin
      )
      .slice(0, 2);

    const activeVar = isPrimary && region === "ES" ? selectedVariation : null;

    const rawImg =
      activeVar?.image_url ||
      liveItem?.image_large_url ||
      liveItem?.image_medium_url ||
      null;
    const imageUrl = rawImg && !failedImages[rawImg] ? rawImg : null;

    const isEsLive = region === "ES" && Boolean(bundle?.live);

    if (activeVar) {
      const priceDisplay = activeVar.price_display || null;
      const listPriceDisplay =
        priceDisplay &&
        activeVar.list_price_display &&
        activeVar.list_price_display !== priceDisplay
          ? activeVar.list_price_display
          : null;
      const savingsPercentage =
        priceDisplay &&
        typeof activeVar.savings_percentage === "number" &&
        activeVar.savings_percentage > 0
          ? activeVar.savings_percentage
          : null;
      return {
        product: prod,
        liveItem,
        imageUrl,
        priceDisplay,
        listPriceDisplay,
        savingsPercentage,
        inStock: activeVar.in_stock,
        isOutOfStock: activeVar.is_out_of_stock,
        href: activeVar.detail_page_url || buildAmazonUrl(prod, "ES"),
        fetchedAt: liveItem?.fetched_at || null,
        alternatives: computedAlts,
      };
    }

    const priceDisplay =
      isEsLive && liveItem?.price_display ? liveItem.price_display : null;
    const listPriceDisplay =
      priceDisplay &&
      liveItem?.list_price_display &&
      liveItem.list_price_display !== priceDisplay
        ? liveItem.list_price_display
        : null;
    const savingsPercentage =
      priceDisplay &&
      typeof liveItem?.savings_percentage === "number" &&
      liveItem.savings_percentage > 0
        ? liveItem.savings_percentage
        : null;

    return {
      product: prod,
      liveItem,
      imageUrl,
      priceDisplay,
      listPriceDisplay,
      savingsPercentage,
      inStock: isEsLive ? Boolean(liveItem?.in_stock) : false,
      isOutOfStock: isEsLive ? Boolean(liveItem?.is_out_of_stock) : false,
      href:
        region === "ES" && liveItem?.detail_page_url
          ? liveItem.detail_page_url
          : buildAmazonUrl(prod, region),
      fetchedAt: isEsLive ? liveItem?.fetched_at || null : null,
      alternatives: computedAlts,
    };
  };

  const resolvedProducts = products.map((p, idx) => resolveItem(p, idx === 0));
  const primaryResolved = resolvedProducts[0];

  const storeName =
    region === "US" ? "Amazon.com (EE. UU.)" : "Amazon.es (España)";
  const shortStore = region === "US" ? "Amazon.com" : "Amazon.es";
  const activeTag = region === "US" ? AMAZON_TAG_US : AMAZON_TAG_ES;

  const latestLiveTimestamp = useMemo(() => {
    if (region !== "ES") return null;
    const anyWithPrice = resolvedProducts.find((r) => Boolean(r.priceDisplay));
    if (!anyWithPrice?.fetchedAt) return null;
    return formatAmazonUpdatedAt(anyWithPrice.fetchedAt);
  }, [region, resolvedProducts]);

  const onAmazonClick = (
    prod: AmazonProductRecommendation,
    pos: string,
    resolvedUrl?: string
  ) => {
    const url = resolvedUrl || buildAmazonUrl(prod, region);
    trackClick(`${source}-${variant}-${pos}`, {
      article_slug: prod.id,
      article_title: prod.title,
      category: "amazon",
      target_url: url,
    });
  };

  const onAlternativeClick = (alt: AmazonLiveProduct, pos: string) => {
    const url =
      alt.detail_page_url ||
      `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
    trackClick(`${source}-${variant}-alt-${pos}`, {
      article_slug: alt.asin,
      article_title: alt.title || alt.asin,
      category: "amazon",
      target_url: url,
    });
  };

  // 1. VERDICT VARIANT (Top box on single review pages)
  if (variant === "verdict") {
    return (
      <section
        aria-label="Veredicto de estudio y oferta en Amazon"
        className="my-8 rounded-3xl border-2 border-[#b87a28]/45 bg-gradient-to-br from-[#faf8f4] via-white to-[#fef3c7]/60 p-5 sm:p-7 shadow-[0_20px_50px_-28px_rgba(120,75,20,0.35)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#b87a28]/12 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#9a631b]">
            {primaryProduct.badge}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
            <div className="inline-flex items-center gap-1 rounded-full bg-white border border-[var(--line)] px-2.5 py-1 text-[11px] font-bold text-slate-600">
              <span>Tienda Amazon:</span>
              <button
                type="button"
                onClick={() => changeRegion("US")}
                className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
                  region === "US"
                    ? "bg-[#b87a28] text-white font-extrabold"
                    : "hover:text-slate-900"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
              <button
                type="button"
                onClick={() => changeRegion("ES")}
                className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
                  region === "ES"
                    ? "bg-[#b87a28] text-white font-extrabold"
                    : "hover:text-slate-900"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
            </div>
          </div>
        </div>

        {viewMode === "table" ? (
          <ComparisonTableView
            items={resolvedProducts}
            region={region}
            shortStore={shortStore}
            onImageError={handleImageError}
            onItemClick={(item, idx) =>
              onAmazonClick(item.product, `verdict-table-${idx}`, item.href)
            }
          />
        ) : (
          <div className="mt-5 grid items-center gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <div className="flex items-start gap-3.5">
                <ProductMedia
                  imageUrl={primaryResolved.imageUrl}
                  alt={primaryProduct.title}
                  categoryType={primaryProduct.categoryType}
                  size="lg"
                  onImageError={handleImageError}
                />
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-fxink leading-tight">
                    {primaryProduct.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
                    {primaryProduct.subtitle}
                  </p>
                </div>
              </div>

              <VariationSelector
                variations={activeVariations}
                dimensions={activeDimensions}
                selectedAsin={selectedVariationAsin}
                onSelect={setSelectedVariationAsin}
                region={region}
              />

              <ul className="mt-4 space-y-2 text-sm text-fxink">
                {primaryProduct.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#e5a93c]/30 text-xs font-extrabold text-[#5c3b0e]">
                      ✓
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm">
              {primaryProduct.specs && (
                <dl className="grid grid-cols-2 gap-2.5 text-xs mb-3">
                  <div className="rounded-xl bg-fxsky p-2.5">
                    <dt className="text-[var(--muted)] font-semibold">
                      Presupuesto Est.
                    </dt>
                    <dd className="font-display font-extrabold text-fxink mt-0.5">
                      {region === "ES" && primaryResolved.priceDisplay
                        ? primaryResolved.priceDisplay
                        : primaryProduct.specs.budget}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-fxsky p-2.5">
                    <dt className="text-[var(--muted)] font-semibold">
                      Espacio y Peso
                    </dt>
                    <dd className="font-display font-extrabold text-fxink mt-0.5">
                      {primaryProduct.specs.spaceSize}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-fxsky p-2.5 col-span-2">
                    <dt className="text-[var(--muted)] font-semibold">
                      Teclas y Sensación al Tocar
                    </dt>
                    <dd className="font-display font-extrabold text-fxink mt-0.5">
                      {primaryProduct.specs.keyFeel}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-fxsky p-2.5 col-span-2">
                    <dt className="text-[var(--muted)] font-semibold">
                      Pedal, Soporte y Audífonos Compatibles
                    </dt>
                    <dd className="font-display font-extrabold text-[#855216] mt-0.5">
                      {primaryProduct.specs.compatibility}
                    </dd>
                  </div>
                </dl>
              )}

              <LivePriceStrip item={primaryResolved} region={region} />
              <OutOfStockAlternatives
                item={primaryResolved}
                region={region}
                onAltClick={(alt) => onAlternativeClick(alt, "verdict")}
              />

              <a
                href={primaryResolved.href}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                onClick={() =>
                  onAmazonClick(primaryProduct, "verdict", primaryResolved.href)
                }
                className="btn btn-buy shine mt-4 w-full text-sm !py-3.5"
              >
                <span>🛒 {primaryProduct.ctaLabel}</span>
                <span aria-hidden>↗</span>
              </a>
              <p className="mt-2 text-center text-[11px] text-[var(--muted)]">
                Envío Prime y garantía oficial en {storeName} ({activeTag})
              </p>
            </div>
          </div>
        )}

        {latestLiveTimestamp && (
          <p className="mt-4 text-center text-[11px] text-[var(--muted)]">
            Precio y disponibilidad en Amazon.es actualizados el{" "}
            {latestLiveTimestamp}. Sujetos a cambios en Amazon.
          </p>
        )}
      </section>
    );
  }

  // 2. VS VARIANT (Side-by-side duel on comparison articles)
  if (variant === "vs") {
    const rival = vsCompetitor || products[1];
    const contenders = [
      primaryResolved,
      resolveItem(rival, false),
    ];

    return (
      <section
        aria-label="Comparativa rápida en Amazon"
        className="my-8 rounded-3xl border-2 border-[#b87a28]/45 bg-gradient-to-br from-[#141312] via-[#221910] to-[#36220b] p-5 sm:p-7 text-white shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e5a93c]/20 px-3 py-1 text-xs font-extrabold text-[#fef08a]">
              ⚖️ Comparativa por Teclas, Presupuesto, Espacio y Tacto ·{" "}
              {storeName}
            </span>
            <h2 className="mt-1.5 font-display text-lg sm:text-xl font-extrabold">
              Duelo Directo en Amazon: ¿Cuál Elegir según tu Espacio y Nivel?
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ViewModeToggle viewMode={viewMode} onChange={setViewMode} dark />
            <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 p-1 border border-white/15 text-xs">
              <button
                type="button"
                onClick={() => changeRegion("US")}
                className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
                  region === "US"
                    ? "bg-amber-400 text-slate-950"
                    : "text-white/75 hover:text-white"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
              <button
                type="button"
                onClick={() => changeRegion("ES")}
                className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
                  region === "ES"
                    ? "bg-amber-400 text-slate-950"
                    : "text-white/75 hover:text-white"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
            </div>
          </div>
        </div>

        {viewMode === "table" ? (
          <ComparisonTableView
            items={contenders}
            region={region}
            shortStore={shortStore}
            dark
            onImageError={handleImageError}
            onItemClick={(item, idx) =>
              onAmazonClick(item.product, `vs-table-${idx}`, item.href)
            }
          />
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {contenders.map((item, idx) => {
              const prod = item.product;
              return (
                <div
                  key={`${prod.id}-${idx}`}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.06] p-5"
                >
                  <div>
                    <ProductMedia
                      imageUrl={item.imageUrl}
                      alt={prod.title}
                      categoryType={prod.categoryType}
                      size="banner"
                      onImageError={handleImageError}
                    />
                    <span className="inline-block rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                      {prod.badge}
                    </span>
                    <h3 className="mt-3 font-display text-lg font-extrabold text-white leading-snug">
                      {prod.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-white/75 leading-relaxed">
                      {prod.subtitle}
                    </p>

                    <LivePriceStrip item={item} region={region} dark />
                    {idx === 0 && (
                      <VariationSelector
                        variations={activeVariations}
                        dimensions={activeDimensions}
                        selectedAsin={selectedVariationAsin}
                        onSelect={setSelectedVariationAsin}
                        region={region}
                        dark
                      />
                    )}
                    <OutOfStockAlternatives
                      item={item}
                      region={region}
                      dark
                      onAltClick={(alt) => onAlternativeClick(alt, `vs-${idx}`)}
                    />

                    {prod.specs && (
                      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-black/25 p-2.5 text-[11px]">
                        <div>
                          <span className="text-white/60 block">
                            Presupuesto:
                          </span>
                          <strong className="text-amber-300">
                            {region === "ES" && item.priceDisplay
                              ? item.priceDisplay
                              : prod.specs.budget}
                          </strong>
                        </div>
                        <div>
                          <span className="text-white/60 block">
                            Espacio / Tamaño:
                          </span>
                          <strong className="text-white">
                            {prod.specs.spaceSize}
                          </strong>
                        </div>
                        <div className="col-span-2">
                          <span className="text-white/60 block">
                            Sensación y Compatibilidad:
                          </span>
                          <strong className="text-white/90">
                            {prod.specs.keyFeel} · {prod.specs.compatibility}
                          </strong>
                        </div>
                      </div>
                    )}
                    <ul className="mt-3.5 space-y-1.5 text-xs text-white/85">
                      {prod.features.slice(0, 3).map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#e5a93c] font-extrabold">
                            ✓
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => onAmazonClick(prod, `vs-${idx}`, item.href)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-3 text-xs sm:text-sm font-extrabold text-slate-950 transition hover:from-amber-300 hover:to-amber-400"
                  >
                    <span>
                      {prod.ctaLabel} en {shortStore}
                    </span>
                    <span aria-hidden>↗</span>
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {latestLiveTimestamp && (
          <p className="mt-4 text-center text-[11px] text-white/60">
            Precio y disponibilidad en Amazon.es actualizados el{" "}
            {latestLiveTimestamp}. Sujetos a cambios en Amazon.
          </p>
        )}
      </section>
    );
  }

  // 3. INLINE VARIANT (Mid-article high CTR card)
  if (variant === "inline") {
    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-9 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-[#fffdf9] via-[#faf8f4] to-[#fef3c7]/45 p-5 sm:p-6 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-950 border border-amber-400/50">
            {primaryProduct.badge}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => changeRegion("US")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "US"
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title={`Ver en Amazon Estados Unidos (${AMAZON_TAG_US})`}
            >
              🇺🇸 US
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => changeRegion("ES")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "ES"
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title={`Ver en Amazon España (${AMAZON_TAG_ES})`}
            >
              🇪🇸 ES
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <ProductMedia
              imageUrl={primaryResolved.imageUrl}
              alt={primaryProduct.title}
              categoryType={primaryProduct.categoryType}
              size="md"
              onImageError={handleImageError}
            />
            <div>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-fxink leading-snug">
                {primaryProduct.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                {primaryProduct.subtitle}
              </p>
              <LivePriceStrip item={primaryResolved} region={region} />
              <VariationSelector
                variations={activeVariations}
                dimensions={activeDimensions}
                selectedAsin={selectedVariationAsin}
                onSelect={setSelectedVariationAsin}
                region={region}
              />
              <OutOfStockAlternatives
                item={primaryResolved}
                region={region}
                onAltClick={(alt) => onAlternativeClick(alt, "inline")}
              />
            </div>
          </div>

          <div className="sm:shrink-0">
            <a
              href={primaryResolved.href}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              onClick={() =>
                onAmazonClick(primaryProduct, "inline", primaryResolved.href)
              }
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-sm transition hover:from-amber-400 hover:to-amber-500 hover:shadow-md"
            >
              <span>{primaryProduct.ctaLabel}</span>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                />
              </svg>
            </a>
          </div>
        </div>

        {latestLiveTimestamp && (
          <p className="mt-3 text-[11px] text-[var(--muted)]">
            Precio y disponibilidad en Amazon.es actualizados el{" "}
            {latestLiveTimestamp}. Sujetos a cambios en Amazon.
          </p>
        )}
      </aside>
    );
  }

  // 4. SIDEBAR VARIANT (Sticky right column on desktop)
  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-[#fffdf8] to-[#faf8f4] p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            🛒 Top Pianos en {shortStore}
          </span>
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white/90 px-2 py-0.5 rounded-full border border-slate-200">
            <button
              type="button"
              onClick={() => changeRegion("US")}
              className={`cursor-pointer ${
                region === "US" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇺🇸 US
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => changeRegion("ES")}
              className={`cursor-pointer ${
                region === "ES" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇪🇸 ES
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {resolvedProducts.map((item, idx) => {
            const prod = item.product;
            return (
              <div
                key={`${prod.id}-${idx}`}
                className="rounded-xl border border-[var(--line)] bg-white p-3 shadow-2xs"
              >
                <div className="flex items-start gap-2.5">
                  {item.imageUrl && (
                    <ProductMedia
                      imageUrl={item.imageUrl}
                      alt={prod.title}
                      categoryType={prod.categoryType}
                      size="sm"
                      onImageError={handleImageError}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                      {prod.badge}
                    </span>
                    <p className="mt-1.5 font-display text-xs font-extrabold text-slate-900 leading-snug">
                      {prod.title}
                    </p>
                  </div>
                </div>

                {region === "ES" && item.priceDisplay && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-display font-extrabold text-slate-950">
                      {item.priceDisplay}
                    </span>
                    {item.listPriceDisplay && (
                      <span className="text-[10px] text-slate-400 line-through">
                        {item.listPriceDisplay}
                      </span>
                    )}
                    {item.savingsPercentage !== null &&
                      item.savingsPercentage > 0 && (
                        <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                          -{item.savingsPercentage}%
                        </span>
                      )}
                    {item.isOutOfStock ? (
                      <span className="ml-auto text-[10px] font-bold text-amber-800">
                        ⚠ Sin stock
                      </span>
                    ) : item.inStock ? (
                      <span className="ml-auto text-[10px] font-bold text-emerald-700">
                        ✓ En stock
                      </span>
                    ) : null}
                  </div>
                )}

                {region === "ES" && !item.priceDisplay && item.isOutOfStock && (
                  <p className="mt-1.5 text-[10px] font-bold text-amber-800">
                    ⚠ Temporalmente sin stock
                  </p>
                )}

                <a
                  href={item.href}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() =>
                    onAmazonClick(prod, `sidebar-${idx}`, item.href)
                  }
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400"
                >
                  <span>Ver en {shortStore}</span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[10px] text-slate-500 leading-tight text-center">
          Afiliado oficial Amazon ({activeTag}).
          {latestLiveTimestamp
            ? ` Actualizado ${latestLiveTimestamp}.`
            : ""}
        </p>
      </div>
    );
  }

  // 5. SHOWCASE VARIANT (Full 3-product comparison grid + Table toggle)
  return (
    <section
      aria-label="Selección de pianos digitales, teclados y accesorios compatibles recomendados en Amazon"
      className="my-12 rounded-3xl border-2 border-amber-400/80 bg-gradient-to-br from-[#0e0d0c] via-[#171411] to-[#2c1b08] p-6 sm:p-8 text-white shadow-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
            🎹 Selección Estudio GuiaDePianos.com · Disponible en {storeName}
          </span>
          <h2 className="mt-2.5 font-display text-xl sm:text-2xl font-extrabold text-white">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-white/75">
            {sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
          <ViewModeToggle viewMode={viewMode} onChange={setViewMode} dark />
          <div className="rounded-xl bg-white/10 p-1.5 border border-white/15 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => changeRegion("US")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  region === "US"
                    ? "bg-amber-400 text-slate-950 shadow-2xs"
                    : "text-white/75 hover:text-white"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
              <button
                type="button"
                onClick={() => changeRegion("ES")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  region === "ES"
                    ? "bg-amber-400 text-slate-950 shadow-2xs"
                    : "text-white/75 hover:text-white"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
            </div>
          </div>
        </div>
      </div>

      {viewMode === "table" ? (
        <ComparisonTableView
          items={resolvedProducts}
          region={region}
          shortStore={shortStore}
          dark
          onImageError={handleImageError}
          onItemClick={(item, idx) =>
            onAmazonClick(item.product, `showcase-table-${idx}`, item.href)
          }
        />
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {resolvedProducts.map((item, index) => {
            const product = item.product;
            const isFeatured = index === 0;

            return (
              <div
                key={product.id + index}
                className={`flex flex-col justify-between rounded-2xl p-5 transition ${
                  isFeatured
                    ? "border-2 border-amber-400 bg-gradient-to-b from-amber-500/15 via-white/[0.06] to-white/[0.04] shadow-lg"
                    : "border border-white/15 bg-white/[0.05] hover:border-amber-400/50"
                }`}
              >
                <div>
                  <ProductMedia
                    imageUrl={item.imageUrl}
                    alt={product.title}
                    categoryType={product.categoryType}
                    size="banner"
                    onImageError={handleImageError}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                        isFeatured
                          ? "bg-amber-400 text-slate-950"
                          : "bg-white/10 text-amber-300"
                      }`}
                    >
                      {product.badge}
                    </span>
                  </div>

                  <h3 className="mt-3.5 font-display text-base sm:text-lg font-extrabold text-white leading-snug">
                    {product.title}
                  </h3>

                  <p className="mt-2 text-xs text-white/75 leading-relaxed">
                    {product.subtitle}
                  </p>

                  <LivePriceStrip item={item} region={region} dark />
                  {isFeatured && (
                    <VariationSelector
                      variations={activeVariations}
                      dimensions={activeDimensions}
                      selectedAsin={selectedVariationAsin}
                      onSelect={setSelectedVariationAsin}
                      region={region}
                      dark
                    />
                  )}
                  <OutOfStockAlternatives
                    item={item}
                    region={region}
                    dark
                    onAltClick={(alt) =>
                      onAlternativeClick(alt, `showcase-${index}`)
                    }
                  />

                  {product.specs && (
                    <div className="mt-3 rounded-xl bg-black/30 p-2.5 text-[11px] border border-white/10">
                      <div className="flex justify-between">
                        <span className="text-white/60">Presupuesto:</span>
                        <strong className="text-amber-300">
                          {region === "ES" && item.priceDisplay
                            ? item.priceDisplay
                            : product.specs.budget}
                        </strong>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-white/60">Espacio:</span>
                        <strong className="text-white">
                          {product.specs.spaceSize}
                        </strong>
                      </div>
                      <div className="mt-1 pt-1 border-t border-white/10 text-white/85">
                        <span className="text-amber-300 font-bold">
                          Sensación y Compatibilidad:{" "}
                        </span>
                        {product.specs.keyFeel} · {product.specs.compatibility}
                      </div>
                    </div>
                  )}

                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs text-white/85">
                    {product.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5 text-amber-400 font-bold">
                          ✓
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-4 border-t border-white/10">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() =>
                      onAmazonClick(product, `showcase-${index}`, item.href)
                    }
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold transition ${
                      isFeatured
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400 shadow-md"
                        : "bg-white/15 text-white hover:bg-amber-400 hover:text-slate-950"
                    }`}
                  >
                    <span>{product.ctaLabel}</span>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-5 text-center text-[11px] text-white/55">
        En calidad de Afiliado de Amazon ({activeTag}), GuiaDePianos.com obtiene
        ingresos por las compras adscritas que cumplen los requisitos aplicables
        sin ningún sobrecoste para ti.
        {latestLiveTimestamp
          ? ` Precio y disponibilidad en Amazon.es actualizados el ${latestLiveTimestamp}.`
          : ""}
      </p>
    </section>
  );
}
