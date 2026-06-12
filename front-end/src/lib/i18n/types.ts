export const LOCALES = ["en", "de", "ru", "it", "es"] as const;
export type Locale = (typeof LOCALES)[number];

export type Dictionary = {
  nav: {
    siteTitle: string;
    catalog: string;
    savedSearches: string;
  };
  catalog: {
    title: string;
    loadingCatalog: string;
  };
  search: {
    placeholder: string;
    button: string;
  };
  sort: {
    label: string;
    relevance: string;
    price: string;
    rating: string;
    popularity: string;
    newArrivals: string;
    descending: string;
    ascending: string;
  };
  filters: {
    title: string;
    reset: string;
    categories: string;
    allCategories: string;
    price: string;
    priceFrom: string;
    priceTo: string;
    apply: string;
    brands: string;
    rating: string;
    ratingFrom: string;
    ratingTo: string;
    any: string;
    inStockOnly: string;
    color: string;
    size: string;
    material: string;
  };
  results: {
    found: string;
    infiniteScroll: string;
    perPage: string;
    loading: string;
    noProducts: string;
    previous: string;
    next: string;
  };
  product: {
    notFound: string;
    backToCatalog: string;
    sellerOffers: string;
    seller: string;
    price: string;
    availability: string;
    outOfStock: string;
    pcs: string;
    from: string;
    details: string;
    quickView: string;
    sellersInStock: string;
    openProductPage: string;
  };
  saved: {
    title: string;
    loading: string;
    empty: string;
    open: string;
    saveCurrent: string;
    namePlaceholder: string;
    save: string;
    delete: string;
  };
  language: {
    label: string;
  };
};
