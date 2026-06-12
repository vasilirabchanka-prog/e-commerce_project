import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PRODUCTS_IMAGE_DIR = path.join(__dirname, "../../public/products");

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function escapeXml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const PATTERNS = [
  () =>
    `<circle cx="320" cy="80" r="90" fill="white" fill-opacity="0.12"/>
     <circle cx="80" cy="220" r="60" fill="white" fill-opacity="0.08"/>
     <rect x="140" y="90" width="120" height="120" rx="24" fill="white" fill-opacity="0.18"/>`,
  () =>
    `<polygon points="200,40 320,120 280,240 120,240 80,120" fill="white" fill-opacity="0.14"/>
     <circle cx="200" cy="150" r="55" fill="white" fill-opacity="0.1"/>`,
  () =>
    `<rect x="40" y="60" width="320" height="180" rx="32" fill="white" fill-opacity="0.1"/>
     <rect x="90" y="110" width="220" height="80" rx="16" fill="white" fill-opacity="0.16"/>`,
  () =>
    `<ellipse cx="200" cy="150" rx="130" ry="85" fill="white" fill-opacity="0.12"/>
     <ellipse cx="260" cy="90" rx="70" ry="45" fill="white" fill-opacity="0.08"/>`,
];

/** Deterministic SVG from slug — same product always gets the same image. */
export function buildProductSvg(slug, name, brand = "") {
  const h = hashString(slug);
  const h1 = h % 360;
  const h2 = (h1 + 40 + (hashString(`${slug}-bg`) % 120)) % 360;
  const pattern = PATTERNS[hashString(`${slug}-pat`) % PATTERNS.length];
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="hsl(${h1}, 72%, 42%)"/>
      <stop offset="100%" stop-color="hsl(${h2}, 68%, 32%)"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" fill="url(#bg)"/>
  ${pattern()}
  <text x="200" y="158" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="700" fill="white" fill-opacity="0.92">${escapeXml(initials || "?")}</text>
  <text x="200" y="238" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" fill="white" fill-opacity="0.75">${escapeXml(brand || name.slice(0, 28))}</text>
</svg>`;
}

export function generateProductImage(slug, name, brand = "") {
  fs.mkdirSync(PRODUCTS_IMAGE_DIR, { recursive: true });
  const fileName = `${slug}.svg`;
  const filePath = path.join(PRODUCTS_IMAGE_DIR, fileName);
  fs.writeFileSync(filePath, buildProductSvg(slug, name, brand), "utf8");
  return `/products/${fileName}`;
}

export function clearProductImages() {
  if (!fs.existsSync(PRODUCTS_IMAGE_DIR)) return;
  for (const file of fs.readdirSync(PRODUCTS_IMAGE_DIR)) {
    if (file.endsWith(".svg")) {
      fs.unlinkSync(path.join(PRODUCTS_IMAGE_DIR, file));
    }
  }
}
