import type { CatalogFilters } from "./types";

export function getGuestId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("shop_guest_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("shop_guest_id", id);
  }
  return id;
}

export function filtersFromSearchParams(
  params: URLSearchParams
): CatalogFilters {
  const brands = params.get("brands");
  return {
    q: params.get("q") || undefined,
    categoryId: params.get("categoryId") || undefined,
    brands: brands ? brands.split(",").filter(Boolean) : [],
    minPrice: params.get("minPrice") || undefined,
    maxPrice: params.get("maxPrice") || undefined,
    minRating: params.get("minRating") || undefined,
    maxRating: params.get("maxRating") || undefined,
    inStock: params.get("inStock") === "true",
    color: params.get("color") || undefined,
    size: params.get("size") || undefined,
    material: params.get("material") || undefined,
    sortBy: params.get("sortBy") || "relevance",
    sortOrder: params.get("sortOrder") || "desc",
    page: params.get("page") || "1",
    limit: params.get("limit") || "24",
  };
}

export function searchParamsFromFilters(filters: CatalogFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (filters.q) p.set("q", filters.q);
  if (filters.categoryId) p.set("categoryId", filters.categoryId);
  if (filters.brands?.length) p.set("brands", filters.brands.join(","));
  if (filters.minPrice) p.set("minPrice", filters.minPrice);
  if (filters.maxPrice) p.set("maxPrice", filters.maxPrice);
  if (filters.minRating) p.set("minRating", filters.minRating);
  if (filters.maxRating) p.set("maxRating", filters.maxRating);
  if (filters.inStock) p.set("inStock", "true");
  if (filters.color) p.set("color", filters.color);
  if (filters.size) p.set("size", filters.size);
  if (filters.material) p.set("material", filters.material);
  if (filters.sortBy) p.set("sortBy", filters.sortBy);
  if (filters.sortOrder) p.set("sortOrder", filters.sortOrder);
  if (filters.page) p.set("page", filters.page);
  if (filters.limit) p.set("limit", filters.limit);
  return p;
}

export function apiQueryFromFilters(filters: CatalogFilters) {
  return {
    q: filters.q,
    categoryId: filters.categoryId,
    brands: filters.brands?.join(","),
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    minRating: filters.minRating,
    maxRating: filters.maxRating,
    inStock: filters.inStock || undefined,
    color: filters.color,
    size: filters.size,
    material: filters.material,
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
    page: filters.page,
    limit: filters.limit,
  };
}
