"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { productImageSrc } from "@/lib/images";
import { useI18n } from "./I18nProvider";

type Props = {
  product: Product;
  onQuickView: (p: Product) => void;
};

export default function ProductCard({ product, onQuickView }: Props) {
  const { t, fmt } = useI18n();
  const price = product.minPrice ?? product.price;
  const stock = product.totalStock ?? product.stock;
  const img = productImageSrc(product.imageUrl);

  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="relative h-36 overflow-hidden bg-slate-100">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={product.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-4xl">
            🛍️
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 font-semibold leading-snug">
            <Link href={`/product/${product.slug}`} className="hover:text-blue-600">
              {product.name}
            </Link>
          </h3>
          <span className="badge shrink-0">★ {product.rating.toFixed(1)}</span>
        </div>
        <p className="text-xs text-slate-500">{product.brand}</p>
        <p className="text-lg font-bold text-blue-600">${price.toFixed(2)}</p>
        <p className="text-xs text-slate-500">
          {fmt(t.product.sellersInStock, {
            sellers: product.offers?.length || 0,
            stock,
          })}
        </p>
        <div className="mt-auto flex gap-2 pt-2">
          <Link href={`/product/${product.slug}`} className="btn-primary flex-1 text-center">
            {t.product.details}
          </Link>
          <button type="button" className="btn-ghost" onClick={() => onQuickView(product)}>
            {t.product.quickView}
          </button>
        </div>
      </div>
    </article>
  );
}
