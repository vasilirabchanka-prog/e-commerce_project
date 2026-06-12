const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export function productImageSrc(imageUrl?: string | null): string | null {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  return `${API}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}
