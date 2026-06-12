const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || res.statusText);
  return body as T;
}

export function buildProductQuery(filters: Record<string, unknown>) {
  const q = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) return;
    if (Array.isArray(v)) q.set(k, v.join(","));
    else if (typeof v === "boolean") q.set(k, v ? "true" : "false");
    else q.set(k, String(v));
  });
  return q.toString();
}

export async function fetchProducts(filters: Record<string, unknown>) {
  const qs = buildProductQuery(filters);
  return request<{
    success: boolean;
    data: import("./types").Product[];
    pagination: import("./types").Pagination;
    searchEngine?: string;
  }>(`/api/products${qs ? `?${qs}` : ""}`);
}

export async function fetchProductBySlug(slug: string) {
  return request<{ success: boolean; data: import("./types").Product }>(
    `/api/products/slug/${slug}`
  );
}

export async function fetchFacets(filters: Record<string, unknown>) {
  const qs = buildProductQuery(filters);
  return request<{ success: boolean; data: import("./types").Facets }>(
    `/api/search/facets${qs ? `?${qs}` : ""}`
  );
}

export async function fetchSuggest(q: string) {
  return request<{ success: boolean; data: import("./types").SuggestItem[] }>(
    `/api/search/suggest?q=${encodeURIComponent(q)}`
  );
}

export async function fetchCategoryTree() {
  return request<{ success: boolean; data: import("./types").Category[] }>(
    "/api/categories/tree"
  );
}

export async function fetchSavedSearches(guestId: string) {
  return request<{ success: boolean; data: import("./types").SavedSearch[] }>(
    `/api/saved-searches?guestId=${encodeURIComponent(guestId)}`
  );
}

export async function saveSearch(
  guestId: string,
  name: string,
  filters: import("./types").CatalogFilters
) {
  return request<{ success: boolean; data: import("./types").SavedSearch }>(
    "/api/saved-searches",
    {
      method: "POST",
      body: JSON.stringify({ guestId, name, filters }),
    }
  );
}

export async function deleteSavedSearch(id: number, guestId: string) {
  return request(`/api/saved-searches/${id}?guestId=${encodeURIComponent(guestId)}`, {
    method: "DELETE",
  });
}
