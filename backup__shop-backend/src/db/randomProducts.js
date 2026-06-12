const ADJECTIVES = [
  "Premium", "Compact", "Ultra", "Classic", "Pro", "Smart", "Eco", "Deluxe",
  "Portable", "Wireless", "Digital", "Vintage", "Modern", "Lightweight", "Heavy-Duty",
  "Adjustable", "Rechargeable", "Waterproof", "Foldable", "Ergonomic",
];

const NOUNS = [
  "Headphones", "Speaker", "Keyboard", "Monitor", "Backpack", "Jacket", "Sneakers",
  "Watch", "Tablet", "Camera", "Lamp", "Chair", "Desk", "Bottle", "Blender",
  "Router", "Mouse", "Webcam", "Helmet", "Gloves", "Kettle", "Pillow", "Rug",
  "Sunglasses", "Wallet", "Umbrella", "Scooter", "Dumbbell", "Yoga Block",
  "Plant Pot", "Tool Set", "Power Bank", "SSD Drive", "Graphics Card", "Microphone",
];

const BRANDS = [
  "NovaTech", "BluePeak", "UrbanLine", "ZenWorks", "PulseGear", "SilverFox",
  "GreenLeaf", "IronCore", "SkyBound", "BrightPath", "TrueForm", "VeloCity",
  "NorthStar", "PixelCraft", "SoundMax", "EcoWear", "RunFast", "TechTime",
  "PowerLink", "GreenHome", "UrbanStyle", "ZenFit", "ApexLab", "CloudNine",
];

const COLORS = ["Black", "White", "Blue", "Red", "Green", "Gray", "Silver", "Beige", "Navy", "Orange"];
const SIZES = ["XS", "S", "M", "L", "XL", "One Size", "42mm", "65W", "6mm"];
const MATERIALS = ["Plastic", "Metal", "Cotton", "Leather", "Wood", "Glass", "Aluminum", "Rubber", "Denim"];

const TAG_POOL = [
  "sale", "new", "bestseller", "limited", "gift", "outdoor", "home", "office",
  "fitness", "travel", "gaming", "kitchen", "audio", "tech", "casual",
];

function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[rnd(0, arr.length - 1)];
}

function rndFloat(min, max, decimals = 2) {
  const v = Math.random() * (max - min) + min;
  return Number(v.toFixed(decimals));
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueSlug(base, used) {
  let slug = slugify(base);
  let n = 1;
  while (used.has(slug)) {
    slug = `${slugify(base)}-${n++}`;
  }
  used.add(slug);
  return slug;
}

function randomTags() {
  const count = rnd(2, 4);
  const tags = new Set();
  while (tags.size < count) tags.add(pick(TAG_POOL));
  return [...tags];
}

export function buildRandomProduct(index, categoryIds, sellerIds, usedSlugs, usedSkus) {
  const name = `${pick(ADJECTIVES)} ${pick(NOUNS)} ${rnd(100, 999)}`;
  const slug = uniqueSlug(name, usedSlugs);
  let sku = `RND-${String(index + 1).padStart(5, "0")}`;
  while (usedSkus.has(sku)) {
    sku = `RND-${rnd(10000, 99999)}`;
  }
  usedSkus.add(sku);

  const price = rndFloat(9.99, 899.99);
  const stock = rnd(5, 250);
  const brand = pick(BRANDS);
  const categoryId = pick(categoryIds);

  const offerCount = rnd(1, Math.min(3, sellerIds.length));
  const shuffledSellers = [...sellerIds].sort(() => Math.random() - 0.5).slice(0, offerCount);
  const offers = shuffledSellers.map((sellerId, i) => ({
    sellerId,
    price: +(price * (0.92 + i * 0.05 + Math.random() * 0.06)).toFixed(2),
    stock: Math.max(1, Math.ceil(stock * (0.25 + Math.random() * 0.35))),
  }));

  return {
    name,
    slug,
    sku,
    description: `${name} by ${brand}. High-quality item with reliable performance and modern design.`,
    price,
    stock,
    categoryId,
    brand,
    tags: randomTags(),
    rating: rndFloat(2.0, 5.0, 1),
    popularity: rnd(20, 5000),
    attributes: {
      color: pick(COLORS),
      size: pick(SIZES),
      material: pick(MATERIALS),
    },
    offers,
  };
}

export function buildRandomProducts(count, categoryIds, sellerIds) {
  const usedSlugs = new Set();
  const usedSkus = new Set();
  return Array.from({ length: count }, (_, i) =>
    buildRandomProduct(i, categoryIds, sellerIds, usedSlugs, usedSkus)
  );
}
