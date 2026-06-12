import { Client } from "@opensearch-project/opensearch";

export const PRODUCTS_INDEX = "products";

const PRODUCTS_INDEX_BODY = {
  settings: { number_of_shards: 1, number_of_replicas: 0 },
  mappings: {
    properties: {
      id: { type: "integer" },
      name: {
        type: "text",
        fields: { keyword: { type: "keyword" } },
      },
      slug: { type: "keyword" },
      sku: { type: "keyword" },
      description: { type: "text" },
      brand: { type: "keyword" },
      tags: { type: "keyword" },
      price: { type: "float" },
      stock: { type: "integer" },
      rating: { type: "float" },
      categoryId: { type: "integer" },
      categoryName: { type: "keyword" },
      isActive: { type: "boolean" },
      popularity: { type: "integer" },
      imageUrl: { type: "keyword" },
      minPrice: { type: "float" },
      totalStock: { type: "integer" },
      attributes: {
        type: "object",
        properties: {
          color: { type: "keyword" },
          size: { type: "keyword" },
          material: { type: "keyword" },
        },
      },
      offers: {
        type: "nested",
        properties: {
          sellerId: { type: "integer" },
          sellerName: { type: "keyword" },
          price: { type: "float" },
          stock: { type: "integer" },
        },
      },
      createdAt: { type: "date" },
    },
  },
};

let client = null;
let available = false;

function isConnectionError(err) {
  return (
    err?.name === "ConnectionError" ||
    err?.meta?.statusCode == null ||
    err?.code === "ECONNREFUSED"
  );
}

export function getOpenSearchClient() {
  if (client) return client;

  const node = process.env.OPENSEARCH_URL || "http://localhost:9200";
  const config = { node };

  if (process.env.OPENSEARCH_USERNAME && process.env.OPENSEARCH_PASSWORD) {
    config.auth = {
      username: process.env.OPENSEARCH_USERNAME,
      password: process.env.OPENSEARCH_PASSWORD,
    };
  }

  if (process.env.OPENSEARCH_SSL_VERIFY === "false") {
    config.ssl = { rejectUnauthorized: false };
  }

  client = new Client(config);
  return client;
}

export function isOpenSearchReady() {
  return available;
}

export async function pingOpenSearch() {
  const os = getOpenSearchClient();
  await os.ping();
  return true;
}

function isIndexBlockedError(err) {
  const type = err.meta?.body?.error?.type || err.body?.error?.type;
  return (
    type === "index_create_block_exception" ||
    type === "cluster_block_exception"
  );
}

/** Clears read-only / create-index blocks (common after low disk or JVM pressure). */
export async function unblockCluster(os = getOpenSearchClient()) {
  await os.cluster.putSettings({
    body: {
      transient: {
        "cluster.blocks.read_only": null,
        "cluster.blocks.read_only_allow_delete": null,
        "cluster.blocks.create_index": null,
        "cluster.routing.allocation.disk.threshold_enabled": false,
      },
      persistent: {
        "cluster.blocks.read_only": null,
        "cluster.blocks.create_index": null,
      },
    },
  });
}

export async function logClusterBlocks(os = getOpenSearchClient()) {
  const { body } = await os.cluster.getSettings({
    include_defaults: true,
    filter_path: "**.blocks*,**.disk.threshold*",
  });
  console.log("Cluster blocks / disk settings:", JSON.stringify(body, null, 2));
}

export async function ensureProductIndex(os = getOpenSearchClient()) {
  const exists = await os.indices.exists({ index: PRODUCTS_INDEX });
  if (exists.body === true) return;

  await unblockCluster(os);

  try {
    await os.indices.create({
      index: PRODUCTS_INDEX,
      body: PRODUCTS_INDEX_BODY,
    });
  } catch (err) {
    if (isConnectionError(err)) throw err;
    const type = err.meta?.body?.error?.type || err.body?.error?.type;
    if (
      type === "resource_already_exists_exception" ||
      type === "index_already_exists_exception"
    ) {
      return;
    }
    if (isIndexBlockedError(err)) {
      await unblockCluster(os);
      await os.indices.create({
        index: PRODUCTS_INDEX,
        body: PRODUCTS_INDEX_BODY,
      });
      return;
    }
    throw err;
  }
}

/** Returns true if OpenSearch is reachable and index exists. */
export async function initOpenSearch() {
  try {
    await pingOpenSearch();
    await ensureProductIndex();
    available = true;
    return true;
  } catch (err) {
    available = false;
    if (isConnectionError(err)) {
      return false;
    }
    throw err;
  }
}

export function productToDocument(product, category) {
  const offers = (product.offers || []).map((o) => ({
    sellerId: o.sellerId,
    sellerName: o.seller?.name || "",
    price: Number(o.price),
    stock: o.stock,
  }));
  const minPrice =
    offers.length > 0
      ? Math.min(...offers.map((o) => o.price))
      : Number(product.price);
  const totalStock =
    offers.length > 0
      ? offers.reduce((s, o) => s + o.stock, 0)
      : product.stock;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku || "",
    description: product.description,
    brand: product.brand,
    tags: product.tags || [],
    price: Number(product.price),
    minPrice,
    stock: product.stock,
    totalStock,
    rating: product.rating,
    popularity: product.popularity ?? 0,
    imageUrl: product.imageUrl || "",
    attributes: product.attributes || {},
    categoryId: product.categoryId,
    categoryName: category?.name || "",
    isActive: product.isActive,
    offers,
    createdAt: product.createdAt,
  };
}

export async function indexProduct(product, category) {
  if (!available) return;
  const os = getOpenSearchClient();
  const doc = productToDocument(product, category);
  try {
    await os.index({
      index: PRODUCTS_INDEX,
      id: String(product.id),
      body: doc,
      refresh: true,
    });
  } catch (err) {
    if (isConnectionError(err)) {
      available = false;
      return;
    }
    throw err;
  }
}

export async function removeProductFromIndex(id) {
  if (!available) return;
  const os = getOpenSearchClient();
  try {
    await os.delete({
      index: PRODUCTS_INDEX,
      id: String(id),
      refresh: true,
    });
  } catch (err) {
    if (err.meta?.statusCode === 404 || isConnectionError(err)) {
      if (isConnectionError(err)) available = false;
      return;
    }
    throw err;
  }
}

export async function bulkIndexProducts(items) {
  if (!items.length || !available) return;
  const os = getOpenSearchClient();
  const body = items.flatMap(({ product, category }) => {
    const doc = productToDocument(product, category);
    return [{ index: { _index: PRODUCTS_INDEX, _id: String(product.id) } }, doc];
  });

  try {
    await os.bulk({ refresh: true, body });
  } catch (err) {
    if (isConnectionError(err)) {
      available = false;
      return;
    }
    throw err;
  }
}

function sortClause(sortBy, sortOrder, hasQuery) {
  const order = sortOrder === "desc" ? "desc" : "asc";
  const field = sortBy || (hasQuery ? "relevance" : "name");
  if (field === "relevance" && hasQuery) return ["_score"];
  if (field === "name") return [{ "name.keyword": { order } }];
  if (field === "popularity") return [{ popularity: { order } }];
  if (field === "price") return [{ minPrice: { order } }];
  if (field === "rating" || field === "stock" || field === "createdAt") {
    return [{ [field]: { order } }];
  }
  return [{ "name.keyword": { order: "asc" } }];
}

function parseBrands(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input.filter(Boolean);
  return String(input)
    .split(",")
    .map((b) => b.trim())
    .filter(Boolean);
}

export async function searchProducts(filters = {}) {
  if (!available) {
    throw new Error("OpenSearch is not available");
  }

  const os = getOpenSearchClient();
  const must = [];
  const filter = [];

  const q = filters.q || filters.query;
  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ["name^3", "description", "brand^2", "sku^2", "tags"],
        fuzziness: "AUTO",
      },
    });
  }

  if (filters.categoryId != null && filters.categoryId !== "") {
    filter.push({ term: { categoryId: Number(filters.categoryId) } });
  }
  const brands = parseBrands(filters.brands || filters.brand);
  if (brands.length === 1) filter.push({ term: { brand: brands[0] } });
  else if (brands.length > 1) filter.push({ terms: { brand: brands } });
  if (filters.color) filter.push({ term: { "attributes.color": filters.color } });
  if (filters.size) filter.push({ term: { "attributes.size": filters.size } });
  if (filters.material) {
    filter.push({ term: { "attributes.material": filters.material } });
  }
  if (filters.isActive != null && filters.isActive !== "") {
    const active =
      filters.isActive === true || filters.isActive === "true";
    filter.push({ term: { isActive: active } });
  }
  if (filters.minPrice != null || filters.maxPrice != null) {
    const range = {};
    if (filters.minPrice != null && filters.minPrice !== "") {
      range.gte = Number(filters.minPrice);
    }
    if (filters.maxPrice != null && filters.maxPrice !== "") {
      range.lte = Number(filters.maxPrice);
    }
    filter.push({ range: { minPrice: range } });
  }
  if (filters.minRating != null || filters.maxRating != null) {
    const ratingRange = {};
    if (filters.minRating != null && filters.minRating !== "") {
      ratingRange.gte = Number(filters.minRating);
    }
    if (filters.maxRating != null && filters.maxRating !== "") {
      ratingRange.lte = Number(filters.maxRating);
    }
    if (Object.keys(ratingRange).length) {
      filter.push({ range: { rating: ratingRange } });
    }
  }
  if (filters.inStock === true || filters.inStock === "true") {
    filter.push({ range: { stock: { gt: 0 } } });
  }

  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 20));
  const from = (page - 1) * limit;

  const bool = {};
  if (must.length) bool.must = must;
  if (filter.length) bool.filter = filter;

  const response = await os.search({
    index: PRODUCTS_INDEX,
    body: {
      query: Object.keys(bool).length ? { bool } : { match_all: {} },
      sort: sortClause(filters.sortBy, filters.sortOrder, Boolean(q)),
      from,
      size: limit,
    },
  });

  const hits = response.body.hits;
  const total =
    typeof hits.total === "object" ? hits.total.value : hits.total ?? 0;
  const data = hits.hits.map((h) => h._source);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
    searchEngine: "opensearch",
  };
}

export async function suggest(q) {
  if (!available || !q?.trim()) return [];
  const os = getOpenSearchClient();
  const response = await os.search({
    index: PRODUCTS_INDEX,
    body: {
      query: {
        multi_match: {
          query: q.trim(),
          type: "bool_prefix",
          fields: ["name^3", "brand^2", "sku^2"],
        },
      },
      size: 8,
      _source: ["id", "name", "slug", "brand", "minPrice", "price"],
    },
  });
  return response.body.hits.hits.map((h) => ({
    type: "product",
    id: h._source.id,
    label: h._source.name,
    slug: h._source.slug,
    brand: h._source.brand,
    price: h._source.minPrice ?? h._source.price,
  }));
}

export async function getFacets(filters = {}) {
  if (!available) throw new Error("OpenSearch is not available");
  const os = getOpenSearchClient();
  const must = [];
  const filter = [];
  const q = filters.q || filters.query;
  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ["name^3", "description", "brand^2", "sku^2", "tags"],
      },
    });
  }
  if (filters.categoryId) {
    filter.push({ term: { categoryId: Number(filters.categoryId) } });
  }
  const bool = {};
  if (must.length) bool.must = must;
  if (filter.length) bool.filter = filter;

  const response = await os.search({
    index: PRODUCTS_INDEX,
    body: {
      size: 0,
      query: Object.keys(bool).length ? { bool } : { match_all: {} },
      aggs: {
        brands: { terms: { field: "brand", size: 50 } },
        colors: { terms: { field: "attributes.color", size: 20 } },
        sizes: { terms: { field: "attributes.size", size: 20 } },
        materials: { terms: { field: "attributes.material", size: 20 } },
        priceStats: { stats: { field: "minPrice" } },
      },
    },
  });

  const aggs = response.body.aggregations;
  const categories = await import("../db/prisma.js").then((m) =>
    m.prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, parentId: true },
    })
  );

  return {
    brands: (aggs.brands?.buckets || []).map((b) => ({
      name: b.key,
      count: b.doc_count,
    })),
    categories,
    priceRange: {
      min: aggs.priceStats?.min ?? 0,
      max: aggs.priceStats?.max ?? 0,
    },
    attributes: {
      color: (aggs.colors?.buckets || []).map((b) => ({
        value: b.key,
        count: b.doc_count,
      })),
      size: (aggs.sizes?.buckets || []).map((b) => ({
        value: b.key,
        count: b.doc_count,
      })),
      material: (aggs.materials?.buckets || []).map((b) => ({
        value: b.key,
        count: b.doc_count,
      })),
    },
  };
}
