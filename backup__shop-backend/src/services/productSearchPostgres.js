import { prisma } from "../db/prisma.js";
import { toApiProduct } from "../utils/serializers.js";

function paginate(items, page, limit) {
  const p = Math.max(1, Number(page) || 1);
  const l = Math.min(100, Math.max(1, Number(limit) || 24));
  const total = items.length;
  const start = (p - 1) * l;
  return {
    data: items.slice(start, start + l),
    pagination: {
      page: p,
      limit: l,
      total,
      totalPages: Math.ceil(total / l) || 1,
    },
  };
}

function parseBrands(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input.filter(Boolean);
  return String(input).split(",").map((b) => b.trim()).filter(Boolean);
}

function matchesQuery(product, q) {
  if (!q) return true;
  const needle = q.toLowerCase();
  const haystack = [
    product.name,
    product.description,
    product.brand,
    product.sku,
    ...(product.tags || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}

function matchesAttributes(product, filters) {
  const attrs = product.attributes || {};
  if (filters.color && attrs.color !== filters.color) return false;
  if (filters.size && attrs.size !== filters.size) return false;
  if (filters.material && attrs.material !== filters.material) return false;
  return true;
}

export async function listProductsFromPostgres(filters = {}) {
  const where = {};
  const brands = parseBrands(filters.brands || filters.brand);

  if (filters.categoryId != null && filters.categoryId !== "") {
    where.categoryId = Number(filters.categoryId);
  }
  if (brands.length === 1) where.brand = brands[0];
  else if (brands.length > 1) where.brand = { in: brands };
  if (filters.isActive != null && filters.isActive !== "") {
    where.isActive =
      filters.isActive === true || filters.isActive === "true";
  }
  if (filters.minPrice != null && filters.minPrice !== "") {
    where.price = { ...where.price, gte: Number(filters.minPrice) };
  }
  if (filters.maxPrice != null && filters.maxPrice !== "") {
    where.price = { ...where.price, lte: Number(filters.maxPrice) };
  }
  if (filters.minRating != null || filters.maxRating != null) {
    where.rating = { ...where.rating };
    if (filters.minRating != null && filters.minRating !== "") {
      where.rating.gte = Number(filters.minRating);
    }
    if (filters.maxRating != null && filters.maxRating !== "") {
      where.rating.lte = Number(filters.maxRating);
    }
  }
  if (filters.inStock === true || filters.inStock === "true") {
    where.stock = { gt: 0 };
  }

  const sortField = filters.sortBy || "name";
  const sortOrder = filters.sortOrder === "desc" ? "desc" : "asc";
  const allowedSort = ["name", "price", "rating", "stock", "createdAt", "popularity"];
  const orderBy = allowedSort.includes(sortField)
    ? { [sortField]: sortOrder }
    : { name: "asc" };

  let rows = await prisma.product.findMany({
    where,
    include: { category: true, offers: { include: { seller: true } } },
    orderBy,
  });

  const q = filters.q || filters.query;
  if (q) rows = rows.filter((row) => matchesQuery(row, q));
  rows = rows.filter((row) => matchesAttributes(row, filters));

  const products = rows.map((row) => toApiProduct(row, row.category));
  return paginate(products, filters.page, filters.limit);
}
