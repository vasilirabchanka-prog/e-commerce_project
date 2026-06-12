export interface Offer {
  id: number;
  sellerId: number;
  sellerName: string;
  sellerSlug: string;
  price: number;
  stock: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parentId?: number | null;
  children?: Category[];
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku?: string | null;
  description: string;
  price: number;
  minPrice: number;
  stock: number;
  totalStock: number;
  brand: string;
  rating: number;
  popularity: number;
  attributes: Record<string, string>;
  imageUrl?: string;
  tags: string[];
  offers: Offer[];
  category?: Category | null;
  categoryId: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CatalogFilters {
  q?: string;
  categoryId?: string;
  brands?: string[];
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  maxRating?: string;
  inStock?: boolean;
  color?: string;
  size?: string;
  material?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: string;
  limit?: string;
}

export interface Facets {
  brands: { name: string; count: number }[];
  categories: Category[];
  priceRange: { min: number; max: number };
  attributes: {
    color: { value: string; count: number }[];
    size: { value: string; count: number }[];
    material: { value: string; count: number }[];
  };
}

export interface SuggestItem {
  type: string;
  id: number;
  label: string;
  slug: string;
  brand: string;
  price: number;
}

export interface SavedSearch {
  id: number;
  guestId: string;
  name: string;
  filters: CatalogFilters;
  createdAt: string;
}
