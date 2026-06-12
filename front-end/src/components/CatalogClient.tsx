"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  fetchCategoryTree,
  fetchFacets,
  fetchProducts,
  fetchSavedSearches,
} from "@/lib/api";
import {
  apiQueryFromFilters,
  filtersFromSearchParams,
  searchParamsFromFilters,
} from "@/lib/filters";
import type { CatalogFilters, Category, Facets, Pagination, Product, SavedSearch } from "@/lib/types";
import FilterPanel from "./FilterPanel";
import ProductCard from "./ProductCard";
import QuickViewModal from "./QuickViewModal";
import SavedSearchesPanel from "./SavedSearchesPanel";
import SearchBar from "./SearchBar";
import { useI18n } from "./I18nProvider";

const PAGE_SIZES = ["24", "48", "96"];

export default function CatalogClient() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<CatalogFilters>(() =>
    filtersFromSearchParams(searchParams)
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [facets, setFacets] = useState<Facets | null>(null);
  const [categoryTree, setCategoryTree] = useState<Category[]>([]);
  const [saved, setSaved] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(true);
  const [infinite, setInfinite] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [searchEngine, setSearchEngine] = useState<string>("");
  const [qInput, setQInput] = useState(filters.q || "");
  const sentinelRef = useRef<HTMLDivElement>(null);

  const sortOptions = [
    { value: "relevance", label: t.sort.relevance },
    { value: "price", label: t.sort.price },
    { value: "rating", label: t.sort.rating },
    { value: "popularity", label: t.sort.popularity },
    { value: "createdAt", label: t.sort.newArrivals },
  ];

  const syncUrl = useCallback(
    (f: CatalogFilters) => {
      const qs = searchParamsFromFilters(f).toString();
      router.replace(qs ? `/catalog?${qs}` : "/catalog", { scroll: false });
    },
    [router]
  );

  const loadSaved = useCallback(async () => {
    const { getGuestId } = await import("@/lib/filters");
    const gid = getGuestId();
    if (!gid) return;
    const r = await fetchSavedSearches(gid);
    setSaved(r.data);
  }, []);

  const loadData = useCallback(async (f: CatalogFilters, append = false) => {
    setLoading(true);
    try {
      const query = apiQueryFromFilters(f);
      const prodRes = await fetchProducts(query);
      setProducts((prev) => (append ? [...prev, ...prodRes.data] : prodRes.data));
      setPagination(prodRes.pagination);
      setSearchEngine(prodRes.searchEngine || "");

      if (!append) {
        const facetRes = await fetchFacets(query);
        setFacets(facetRes.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategoryTree().then((r) => setCategoryTree(r.data));
    loadSaved();
  }, [loadSaved]);

  useEffect(() => {
    const f = filtersFromSearchParams(searchParams);
    setFilters(f);
    setQInput(f.q || "");
    loadData(f, false);
  }, [searchParams, loadData]);

  const applyFilters = (patch: Partial<CatalogFilters>) => {
    const next = { ...filters, ...patch };
    if (patch.page === undefined && !patch.limit) next.page = "1";
    setFilters(next);
    syncUrl(next);
  };

  const submitSearch = () => {
    applyFilters({ q: qInput || undefined, page: "1" });
  };

  const resetFilters = () => {
    const next: CatalogFilters = {
      page: "1",
      limit: filters.limit || "24",
      sortBy: "relevance",
      sortOrder: "desc",
    };
    setQInput("");
    setFilters(next);
    syncUrl(next);
  };

  useEffect(() => {
    if (!infinite || !sentinelRef.current) return;
    const el = sentinelRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          pagination &&
          pagination.page < pagination.totalPages &&
          !loading
        ) {
          loadData({ ...filters, page: String(pagination.page + 1) }, true);
        }
      },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [infinite, pagination, loading, filters, loadData]);

  const total = pagination?.total ?? 0;

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <SearchBar value={qInput} onChange={setQInput} onSubmit={submitSearch} />
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3">
          <span className="text-sm font-medium text-slate-700">{t.sort.label}</span>
          <select
            className="input w-auto"
            value={filters.sortBy || "relevance"}
            onChange={(e) => applyFilters({ sortBy: e.target.value, page: "1" })}
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            className="input w-auto"
            value={filters.sortOrder || "desc"}
            onChange={(e) => applyFilters({ sortOrder: e.target.value, page: "1" })}
          >
            <option value="desc">{t.sort.descending}</option>
            <option value="asc">{t.sort.ascending}</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="space-y-4">
          <FilterPanel
            filters={filters}
            facets={facets}
            categoryTree={categoryTree}
            onChange={applyFilters}
            onReset={resetFilters}
          />
          <SavedSearchesPanel
            filters={filters}
            items={saved}
            onLoad={(f) => {
              setQInput(f.q || "");
              setFilters(f);
              syncUrl(f);
            }}
            onRefresh={loadSaved}
          />
        </div>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {t.results.found}: <strong>{total}</strong>
              {searchEngine && (
                <span className="ml-2 text-xs text-slate-400">({searchEngine})</span>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={infinite}
                  onChange={(e) => setInfinite(e.target.checked)}
                />
                {t.results.infiniteScroll}
              </label>
              <select
                className="input w-auto py-1"
                value={filters.limit || "24"}
                onChange={(e) => applyFilters({ limit: e.target.value, page: "1" })}
              >
                {PAGE_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s} {t.results.perPage}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading && products.length === 0 ? (
            <p className="py-12 text-center text-slate-500">{t.results.loading}</p>
          ) : products.length === 0 ? (
            <p className="py-12 text-center text-slate-500">{t.results.noProducts}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          )}

          {!infinite && pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-2">
              <button
                type="button"
                className="btn-ghost"
                disabled={pagination.page <= 1}
                onClick={() => applyFilters({ page: String(pagination.page - 1) })}
              >
                {t.results.previous}
              </button>
              <span className="flex items-center px-3 text-sm">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn-ghost"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => applyFilters({ page: String(pagination.page + 1) })}
              >
                {t.results.next}
              </button>
            </div>
          )}

          {infinite && <div ref={sentinelRef} className="h-8" />}
          {infinite && loading && products.length > 0 && (
            <p className="py-4 text-center text-sm text-slate-500">{t.results.loading}</p>
          )}
        </div>
      </div>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
