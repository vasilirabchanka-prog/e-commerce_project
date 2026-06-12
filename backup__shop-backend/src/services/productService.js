import { prisma } from "../db/prisma.js";
import { getCategoryById } from "./categoryService.js";
import { parseBrands } from "./searchService.js";
import {
  indexProduct,
  removeProductFromIndex,
  searchProducts as osSearchProducts,
  isOpenSearchReady,
} from "../search/opensearch.js";
import { listProductsFromPostgres } from "./productSearchPostgres.js";
import { toApiProduct } from "../utils/serializers.js";

const productInclude = {
  category: true,
  offers: { include: { seller: true } },
};

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeListFilters(input = {}) {
  const brands = parseBrands(input.brands || input.brand);
  return {
    q: input.q || input.query,
    categoryId: input.categoryId,
    brands: brands.length ? brands : undefined,
    brand: brands.length === 1 ? brands[0] : input.brand,
    minPrice: input.minPrice,
    maxPrice: input.maxPrice,
    minRating: input.minRating,
    maxRating: input.maxRating,
    inStock: input.inStock,
    isActive: input.isActive,
    sortBy: input.sortBy,
    sortOrder: input.sortOrder,
    page: input.page,
    limit: input.limit,
    color: input.color || input.attr_color,
    size: input.size || input.attr_size,
    material: input.material || input.attr_material,
  };
}

export async function listProducts(filters = {}) {
  const normalized = normalizeListFilters(filters);
  if (isOpenSearchReady()) {
    try {
      return await osSearchProducts(normalized);
    } catch {
      /* fallback */
    }
  }
  const result = await listProductsFromPostgres(normalized);
  return { ...result, searchEngine: "postgres" };
}

export async function searchProducts(body = {}) {
  return listProducts({
    ...body,
    q: body.query ?? body.q,
    isActive: body.isActive ?? true,
  });
}

export async function getProductById(id) {
  const row = await prisma.product.findUnique({
    where: { id: Number(id) },
    include: productInclude,
  });
  if (!row) return null;
  return toApiProduct(row, row.category);
}

export async function getProductBySlug(slug) {
  const row = await prisma.product.findUnique({
    where: { slug },
    include: productInclude,
  });
  if (!row) return null;
  return toApiProduct(row, row.category);
}

export async function createProduct(payload) {
  const {
    name,
    description,
    price,
    stock,
    categoryId,
    brand,
    tags,
    rating,
    sku,
    isActive = true,
    attributes = {},
    popularity = 0,
    imageUrl,
    offers = [],
    slug: presetSlug,
  } = payload;

  if (!name?.trim()) throw new Error("Product name is required");
  if (price == null || Number.isNaN(Number(price))) {
    throw new Error("Valid price is required");
  }
  if (stock == null || Number.isNaN(Number(stock))) {
    throw new Error("Valid stock is required");
  }
  if (!categoryId) throw new Error("categoryId is required");

  const category = await getCategoryById(categoryId);
  if (!category) throw new Error("Category not found");

  const slug = presetSlug ? slugify(String(presetSlug)) : slugify(name);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw new Error("Product with this name already exists");

  const resolvedImageUrl =
    imageUrl?.trim() ||
    (await import("../utils/productImages.js")).generateProductImage(
      slug,
      name.trim(),
      brand?.trim() ?? ""
    );

  if (sku) {
    const skuExists = await prisma.product.findUnique({ where: { sku } });
    if (skuExists) throw new Error("Product with this SKU already exists");
  }

  const row = await prisma.product.create({
    data: {
      name: name.trim(),
      slug,
      sku: sku?.trim() || null,
      description: description?.trim() ?? "",
      price: Number(price),
      stock: Number(stock),
      categoryId: Number(categoryId),
      brand: brand?.trim() ?? "",
      tags: Array.isArray(tags) ? tags : [],
      rating: rating != null ? Number(rating) : 0,
      popularity: Number(popularity) || 0,
      attributes: attributes && typeof attributes === "object" ? attributes : {},
      imageUrl: resolvedImageUrl,
      isActive: Boolean(isActive),
      offers: offers.length
        ? {
            create: offers.map((o) => ({
              sellerId: Number(o.sellerId),
              price: Number(o.price),
              stock: Number(o.stock),
            })),
          }
        : undefined,
    },
    include: productInclude,
  });

  await indexProduct(row, row.category);
  return toApiProduct(row, row.category);
}

export async function deleteProduct(id) {
  const product = await getProductById(id);
  if (!product) throw new Error("Product not found");

  await prisma.product.delete({ where: { id: Number(id) } });
  await removeProductFromIndex(id);
  return { id: Number(id), deleted: true };
}

export async function countProducts() {
  return prisma.product.count();
}
