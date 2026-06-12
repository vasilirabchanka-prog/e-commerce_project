import { prisma } from "../db/prisma.js";
import {
  isOpenSearchReady,
  suggest as osSuggest,
  getFacets as osGetFacets,
} from "../search/opensearch.js";

function parseBrands(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input.filter(Boolean);
  return String(input)
    .split(",")
    .map((b) => b.trim())
    .filter(Boolean);
}

async function suggestFromPostgres(q) {
  if (!q?.trim()) return [];
  const needle = q.trim().toLowerCase();
  const products = await prisma.product.findMany({
    where: { isActive: true },
    take: 50,
    select: { id: true, name: true, slug: true, brand: true, sku: true, price: true },
  });
  return products
    .filter((p) => {
      const hay = [p.name, p.brand, p.sku].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(needle);
    })
    .slice(0, 8)
    .map((p) => ({
      type: "product",
      id: p.id,
      label: p.name,
      slug: p.slug,
      brand: p.brand,
      price: Number(p.price),
    }));
}

async function facetsFromPostgres(filters = {}) {
  const where = { isActive: true };
  if (filters.categoryId) where.categoryId = Number(filters.categoryId);

  const products = await prisma.product.findMany({
    where,
    select: {
      brand: true,
      rating: true,
      price: true,
      stock: true,
      attributes: true,
      categoryId: true,
    },
  });

  const brands = {};
  const colors = {};
  const sizes = {};
  const materials = {};
  let minPrice = Infinity;
  let maxPrice = 0;

  for (const p of products) {
    if (p.brand) brands[p.brand] = (brands[p.brand] || 0) + 1;
    const price = Number(p.price);
    if (price < minPrice) minPrice = price;
    if (price > maxPrice) maxPrice = price;
    const attrs = p.attributes || {};
    if (attrs.color) colors[attrs.color] = (colors[attrs.color] || 0) + 1;
    if (attrs.size) sizes[attrs.size] = (sizes[attrs.size] || 0) + 1;
    if (attrs.material) materials[attrs.material] = (materials[attrs.material] || 0) + 1;
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, parentId: true },
  });

  return {
    brands: Object.entries(brands).map(([name, count]) => ({ name, count })),
    categories,
    priceRange: {
      min: minPrice === Infinity ? 0 : minPrice,
      max: maxPrice || 0,
    },
    attributes: {
      color: Object.entries(colors).map(([value, count]) => ({ value, count })),
      size: Object.entries(sizes).map(([value, count]) => ({ value, count })),
      material: Object.entries(materials).map(([value, count]) => ({ value, count })),
    },
  };
}

export async function suggest(q) {
  if (isOpenSearchReady()) {
    try {
      return await osSuggest(q);
    } catch {
      /* fallback */
    }
  }
  return suggestFromPostgres(q);
}

export async function getFacets(filters = {}) {
  if (isOpenSearchReady()) {
    try {
      return await osGetFacets(filters);
    } catch {
      /* fallback */
    }
  }
  return facetsFromPostgres(filters);
}

export { parseBrands };
