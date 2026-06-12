import "dotenv/config";
import { prisma, connectDb, disconnectDb } from "./prisma.js";
import * as categoryService from "../services/categoryService.js";
import * as productService from "../services/productService.js";
import {
  initOpenSearch,
  ensureProductIndex,
  getOpenSearchClient,
  PRODUCTS_INDEX,
  isOpenSearchReady,
} from "../search/opensearch.js";
import { reindexAll } from "../search/reindex.js";
import { buildRandomProducts } from "./randomProducts.js";
import { clearProductImages, generateProductImage } from "../utils/productImages.js";

const sampleCategories = [
  { name: "Electronics", description: "Gadgets and devices" },
  { name: "Clothing", description: "Apparel and accessories" },
  { name: "Home & Garden", description: "Furniture and decor" },
  { name: "Sports", description: "Sports equipment and gear" },
];

const subCategories = [
  { name: "Audio", parentName: "Electronics", description: "Headphones and speakers" },
  { name: "Wearables", parentName: "Electronics", description: "Watches and bands" },
  { name: "Men", parentName: "Clothing", description: "Men's apparel" },
];

const sampleSellers = [
  { name: "MegaStore", slug: "megastore" },
  { name: "QuickShop", slug: "quickshop" },
  { name: "BestDeals", slug: "bestdeals" },
];

const sampleProducts = [
  {
    name: "Wireless Bluetooth Headphones",
    sku: "WH-100",
    description: "Noise-cancelling over-ear headphones with 30h battery",
    price: 89.99,
    stock: 45,
    categoryName: "Audio",
    brand: "SoundMax",
    tags: ["audio", "wireless", "bluetooth"],
    rating: 4.5,
    popularity: 980,
    attributes: { color: "Black", size: "One Size", material: "Plastic" },
  },
  {
    name: "USB-C Laptop Charger 65W",
    sku: "CHG-65W",
    description: "Fast charging adapter compatible with most laptops",
    price: 34.99,
    stock: 120,
    categoryName: "Electronics",
    brand: "PowerLink",
    tags: ["charger", "usb-c"],
    rating: 4.2,
  },
  {
    name: "Organic Cotton T-Shirt",
    sku: "TEE-ORG-M",
    description: "Soft unisex tee available in multiple colors",
    price: 24.99,
    stock: 200,
    categoryName: "Clothing",
    brand: "EcoWear",
    tags: ["cotton", "organic", "casual"],
    rating: 4.7,
  },
  {
    name: "Running Shoes Pro",
    sku: "RUN-PRO-42",
    description: "Lightweight running shoes with cushioned sole",
    price: 119.99,
    stock: 35,
    categoryName: "Sports",
    brand: "RunFast",
    tags: ["running", "shoes", "fitness"],
    rating: 4.6,
  },
  {
    name: "Ceramic Plant Pot Set",
    sku: "POT-SET-3",
    description: "Set of 3 decorative pots for indoor plants",
    price: 29.99,
    stock: 80,
    categoryName: "Home & Garden",
    brand: "GreenHome",
    tags: ["plants", "decor", "ceramic"],
    rating: 4.3,
  },
  {
    name: "Smart Watch Series X",
    sku: "SW-X-001",
    description: "Fitness tracking, heart rate, GPS enabled smartwatch",
    price: 199.99,
    stock: 25,
    categoryName: "Wearables",
    brand: "TechTime",
    tags: ["watch", "fitness", "smart"],
    rating: 4.4,
    popularity: 760,
    attributes: { color: "Silver", size: "42mm", material: "Aluminum" },
  },
  {
    name: "Yoga Mat Premium",
    sku: "YOGA-MAT-6",
    description: "Non-slip 6mm thick yoga mat with carrying strap",
    price: 39.99,
    stock: 60,
    categoryName: "Sports",
    brand: "ZenFit",
    tags: ["yoga", "fitness", "mat"],
    rating: 4.8,
  },
  {
    name: "Denim Jacket Classic",
    sku: "DJ-CLASS-L",
    description: "Vintage-style denim jacket for all seasons",
    price: 79.99,
    stock: 15,
    categoryName: "Men",
    brand: "UrbanStyle",
    tags: ["denim", "jacket", "casual"],
    rating: 4.1,
    popularity: 410,
    attributes: { color: "Blue", size: "L", material: "Denim" },
  },
];

function parseSeedArgs(argv = process.argv.slice(2)) {
  const force = argv.includes("--force");
  const randomArg = argv.find((a) => a.startsWith("--random="));
  const randomCount = randomArg ? Number(randomArg.split("=")[1]) : 0;
  return { force, randomCount: Number.isFinite(randomCount) ? randomCount : 0 };
}

async function seedProduct(payload, categoryMap) {
  const { categoryName, slug: presetSlug, ...productData } = payload;
  const categoryId = payload.categoryId ?? categoryMap[categoryName];
  const slug =
    presetSlug ||
    productData.name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const imageUrl = generateProductImage(slug, productData.name, productData.brand || "");
  const created = await productService.createProduct({
    ...productData,
    categoryId,
    imageUrl,
  });
  console.log(`Created product: ${created.name}`);
  return created;
}

export async function runSeed({ force = false, randomCount = 0 } = {}) {
  await connectDb();
  const osOk = await initOpenSearch();
  if (!osOk) {
    console.warn("OpenSearch unavailable — seed will write to Postgres only.");
  }

  const count = await prisma.product.count();
  if (count > 0 && !force) {
    console.log("Database already has products. Skipping seed.");
    console.log("Use: npm run db:seed:random  (or --force --random=150)");
    if (osOk) {
      await reindexAll();
    }
    return { skipped: true, created: 0 };
  }

  if (force && count > 0) {
    await prisma.savedSearch.deleteMany();
    await prisma.product.deleteMany();
    await prisma.seller.deleteMany();
    await prisma.category.deleteMany();
    clearProductImages();
    const os = getOpenSearchClient();
    try {
      await os.indices.delete({ index: PRODUCTS_INDEX });
    } catch {
      /* index may not exist */
    }
    if (isOpenSearchReady()) {
      await ensureProductIndex(os);
    }
  }

  const sellerMap = {};
  for (const s of sampleSellers) {
    const row = await prisma.seller.create({ data: s });
    sellerMap[s.slug] = row.id;
    console.log(`Created seller: ${row.name}`);
  }

  const categoryMap = {};
  for (const cat of sampleCategories) {
    const created = await categoryService.createCategory(cat);
    categoryMap[cat.name] = created.id;
    console.log(`Created category: ${created.name}`);
  }

  for (const sub of subCategories) {
    const created = await categoryService.createCategory({
      name: sub.name,
      description: sub.description,
      parentId: categoryMap[sub.parentName],
    });
    categoryMap[sub.name] = created.id;
    console.log(`Created subcategory: ${created.name}`);
  }

  const sellerIds = Object.values(sellerMap);
  const categoryIds = Object.values(categoryMap);
  let created = 0;

  if (randomCount > 0) {
    console.log(`Generating ${randomCount} random products with images...`);
    const products = buildRandomProducts(randomCount, categoryIds, sellerIds);
    for (const p of products) {
      await seedProduct(p, categoryMap);
      created += 1;
      if (created % 25 === 0) {
        console.log(`  ... ${created}/${randomCount}`);
      }
    }
  } else {
    for (const p of sampleProducts) {
      await seedProduct(p, categoryMap);
      created += 1;
    }
  }

  if (osOk) await reindexAll();

  console.log(`Seed completed: ${created} product(s).`);
  return { skipped: false, created };
}

const isMain = process.argv[1]?.endsWith("seed.js");
if (isMain) {
  const args = parseSeedArgs();
  runSeed({ force: args.force, randomCount: args.randomCount || 0 })
    .then(() => disconnectDb())
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
