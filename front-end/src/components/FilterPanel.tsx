"use client";

import { useEffect, useState } from "react";
import type { CatalogFilters, Category, Facets } from "@/lib/types";
import { useI18n } from "./I18nProvider";

type Props = {
  filters: CatalogFilters;
  facets: Facets | null;
  categoryTree: Category[];
  onChange: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
};

function CategoryNode({
  cat,
  selected,
  onSelect,
  depth = 0,
}: {
  cat: Category;
  selected?: string;
  onSelect: (id: string) => void;
  depth?: number;
}) {
  return (
    <li>
      <button
        type="button"
        className={`block w-full rounded px-2 py-1 text-left text-sm hover:bg-slate-100 ${
          selected === String(cat.id) ? "bg-blue-50 font-medium text-blue-700" : ""
        }`}
        style={{ paddingLeft: `${8 + depth * 12}px` }}
        onClick={() => onSelect(String(cat.id))}
      >
        {cat.name}
      </button>
      {cat.children && cat.children.length > 0 && (
        <ul className="space-y-0.5">
          {cat.children.map((c) => (
            <CategoryNode
              key={c.id}
              cat={c}
              selected={selected}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function FilterPanel({
  filters,
  facets,
  categoryTree,
  onChange,
  onReset,
}: Props) {
  const { t } = useI18n();
  const facetMin = facets?.priceRange.min ?? 0;
  const facetMax = facets?.priceRange.max ?? 1000;

  const [priceFrom, setPriceFrom] = useState(filters.minPrice ?? "");
  const [priceTo, setPriceTo] = useState(filters.maxPrice ?? "");
  const [ratingFrom, setRatingFrom] = useState(filters.minRating ?? "");
  const [ratingTo, setRatingTo] = useState(filters.maxRating ?? "");

  useEffect(() => {
    setPriceFrom(filters.minPrice ?? "");
    setPriceTo(filters.maxPrice ?? "");
    setRatingFrom(filters.minRating ?? "");
    setRatingTo(filters.maxRating ?? "");
  }, [filters.minPrice, filters.maxPrice, filters.minRating, filters.maxRating]);

  const toggleBrand = (brand: string) => {
    const set = new Set(filters.brands || []);
    if (set.has(brand)) set.delete(brand);
    else set.add(brand);
    onChange({ brands: [...set], page: "1" });
  };

  const applyPrice = () => {
    onChange({
      minPrice: priceFrom !== "" ? priceFrom : undefined,
      maxPrice: priceTo !== "" ? priceTo : undefined,
      page: "1",
    });
  };

  const applyRating = () => {
    onChange({
      minRating: ratingFrom !== "" ? ratingFrom : undefined,
      maxRating: ratingTo !== "" ? ratingTo : undefined,
      page: "1",
    });
  };

  const attrLabels: Record<"color" | "size" | "material", string> = {
    color: t.filters.color,
    size: t.filters.size,
    material: t.filters.material,
  };

  return (
    <aside className="card space-y-6 p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{t.filters.title}</h2>
        <button type="button" className="text-xs text-blue-600 hover:underline" onClick={onReset}>
          {t.filters.reset}
        </button>
      </div>

      <section>
        <h3 className="mb-2 text-sm font-medium text-slate-700">{t.filters.categories}</h3>
        <ul className="space-y-0.5">
          <li>
            <button
              type="button"
              className={`block w-full rounded px-2 py-1 text-left text-sm hover:bg-slate-100 ${
                !filters.categoryId ? "bg-blue-50 font-medium text-blue-700" : ""
              }`}
              onClick={() => onChange({ categoryId: undefined, page: "1" })}
            >
              {t.filters.allCategories}
            </button>
          </li>
          {categoryTree.map((c) => (
            <CategoryNode
              key={c.id}
              cat={c}
              selected={filters.categoryId}
              onSelect={(id) => onChange({ categoryId: id, page: "1" })}
            />
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-medium text-slate-700">{t.filters.price}</h3>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs text-slate-500">{t.filters.priceFrom}</label>
              <input
                type="number"
                className="input"
                min={facetMin}
                max={facetMax}
                step="0.01"
                placeholder={String(facetMin)}
                value={priceFrom}
                onChange={(e) => setPriceFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-500">{t.filters.priceTo}</label>
              <input
                type="number"
                className="input"
                min={facetMin}
                max={facetMax}
                step="0.01"
                placeholder={String(facetMax)}
                value={priceTo}
                onChange={(e) => setPriceTo(e.target.value)}
              />
            </div>
          </div>
          <button type="button" className="btn-ghost w-full text-sm" onClick={applyPrice}>
            {t.filters.apply}
          </button>
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-medium text-slate-700">{t.filters.brands}</h3>
        <ul className="max-h-40 space-y-1 overflow-y-auto">
          {(facets?.brands || []).map((b) => (
            <li key={b.name}>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={(filters.brands || []).includes(b.name)}
                  onChange={() => toggleBrand(b.name)}
                />
                <span>{b.name}</span>
                <span className="ml-auto text-xs text-slate-400">({b.count})</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-medium text-slate-700">{t.filters.rating}</h3>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs text-slate-500">{t.filters.ratingFrom}</label>
              <input
                type="number"
                className="input"
                min={0}
                max={5}
                step="0.1"
                placeholder="0"
                value={ratingFrom}
                onChange={(e) => setRatingFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-500">{t.filters.ratingTo}</label>
              <input
                type="number"
                className="input"
                min={0}
                max={5}
                step="0.1"
                placeholder="5"
                value={ratingTo}
                onChange={(e) => setRatingTo(e.target.value)}
              />
            </div>
          </div>
          <button type="button" className="btn-ghost w-full text-sm" onClick={applyRating}>
            {t.filters.apply}
          </button>
        </div>
      </section>

      {(["color", "size", "material"] as const).map((attr) => {
        const opts = facets?.attributes[attr] || [];
        if (!opts.length) return null;
        return (
          <section key={attr}>
            <h3 className="mb-2 text-sm font-medium text-slate-700">{attrLabels[attr]}</h3>
            <select
              className="input"
              value={filters[attr] || ""}
              onChange={(e) =>
                onChange({ [attr]: e.target.value || undefined, page: "1" } as Partial<CatalogFilters>)
              }
            >
              <option value="">{t.filters.any}</option>
              {opts.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value} ({o.count})
                </option>
              ))}
            </select>
          </section>
        );
      })}

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!filters.inStock}
          onChange={(e) => onChange({ inStock: e.target.checked || undefined, page: "1" })}
        />
        {t.filters.inStockOnly}
      </label>
    </aside>
  );
}
