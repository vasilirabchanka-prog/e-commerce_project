export function toApiCategory(row, children = undefined) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    parentId: row.parentId ?? null,
    createdAt: row.createdAt,
    ...(children !== undefined ? { children } : {}),
  };
}

export function toApiOffer(row) {
  if (!row) return null;
  return {
    id: row.id,
    sellerId: row.sellerId,
    sellerName: row.seller?.name ?? "",
    sellerSlug: row.seller?.slug ?? "",
    price: Number(row.price),
    stock: row.stock,
  };
}

export function toApiProduct(row, category = null, offers = undefined) {
  if (!row) return null;
  const offerList = offers ?? row.offers ?? [];
  const mappedOffers = offerList.map(toApiOffer).filter(Boolean);
  const minOfferPrice =
    mappedOffers.length > 0
      ? Math.min(...mappedOffers.map((o) => o.price))
      : Number(row.price);
  const totalOfferStock =
    mappedOffers.length > 0
      ? mappedOffers.reduce((s, o) => s + o.stock, 0)
      : row.stock;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    description: row.description,
    price: Number(row.price),
    minPrice: minOfferPrice,
    stock: row.stock,
    totalStock: totalOfferStock,
    categoryId: row.categoryId,
    brand: row.brand,
    tags: row.tags ?? [],
    rating: row.rating,
    popularity: row.popularity ?? 0,
    attributes: row.attributes ?? {},
    imageUrl: row.imageUrl ?? "",
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    offers: mappedOffers,
    ...(category ? { category: toApiCategory(category) } : {}),
  };
}
