"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { productImageSrc } from "@/lib/images";
import { useI18n } from "./I18nProvider";

type Props = {
  product: Product | null;
  onClose: () => void;
};

export default function QuickViewModal({ product, onClose }: Props) {
  const { t } = useI18n();
  if (!product) return null;
  const img = productImageSrc(product.imageUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 overflow-hidden rounded-xl bg-slate-100">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={product.name} className="h-48 w-full object-cover" />
          ) : (
            <div className="flex h-48 items-center justify-center text-5xl">🛍️</div>
          )}
        </div>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">{product.name}</h2>
            <p className="text-sm text-slate-500">
              {product.brand} · ★ {product.rating.toFixed(1)}
            </p>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>
        <p className="mb-4 text-sm text-slate-600">{product.description}</p>
        <p className="mb-4 text-2xl font-bold text-blue-600">
          {t.product.from} ${(product.minPrice ?? product.price).toFixed(2)}
        </p>

        {Object.keys(product.attributes || {}).length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {Object.entries(product.attributes).map(([k, v]) => (
              <span key={k} className="badge">
                {k}: {v}
              </span>
            ))}
          </div>
        )}

        <h3 className="mb-2 font-semibold">{t.product.sellerOffers}</h3>
        <ul className="mb-4 divide-y divide-slate-100 rounded-lg border border-slate-200">
          {(product.offers || []).map((o, i) => (
            <li key={o.sellerId ?? o.sellerSlug ?? i} className="flex items-center justify-between px-3 py-2 text-sm">
              <span>{o.sellerName}</span>
              <span className="font-medium">${o.price.toFixed(2)}</span>
              <span className={o.stock > 0 ? "text-green-600" : "text-red-500"}>
                {o.stock > 0 ? `${o.stock} ${t.product.pcs}` : t.product.outOfStock}
              </span>
            </li>
          ))}
        </ul>

        <Link href={`/product/${product.slug}`} className="btn-primary">
          {t.product.openProductPage}
        </Link>
      </div>
    </div>
  );
}
