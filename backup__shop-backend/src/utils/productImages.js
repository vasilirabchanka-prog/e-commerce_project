import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PRODUCTS_IMAGE_DIR = path.join(__dirname, "../../public/products");

function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[rnd(0, arr.length - 1)];
}

function escapeXml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function generateProductImage(slug, name, brand = "") {
  fs.mkdirSync(PRODUCTS_IMAGE_DIR, { recursive: true });

  const fileName = `${slug}.svg`;
  const filePath = path.join(PRODUCTS_IMAGE_DIR, fileName);

  const h1 = rnd(0, 359);
  const h2 = (h1 + rnd(40, 160)) % 360;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  const patterns = [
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

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="hsl(${h1}, 72%, 42%)"/>
      <stop offset="100%" stop-color="hsl(${h2}, 68%, 32%)"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" fill="url(#bg)"/>
  ${pick(patterns)()}
  <text x="200" y="158" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="700" fill="white" fill-opacity="0.92">${escapeXml(initials || "?")}</text>
  <text x="200" y="238" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" fill="white" fill-opacity="0.75">${escapeXml(brand || name.slice(0, 28))}</text>
</svg>`;

  fs.writeFileSync(filePath, svg, "utf8");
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
