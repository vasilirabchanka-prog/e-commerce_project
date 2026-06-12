"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { productImageSrc } from "@/lib/images";
import { useI18n } from "./I18nProvider";

export default function ProductDetail({ product }: { product: Product }) {
  const { t } = useI18n();
  const img = productImageSrc(product.imageUrl);

  return (
    <article>
      <Link href="/catalog" className="mb-4 inline-block text-sm text-blue-600 hover:underline">
        {t.product.backToCatalog}
      </Link>
      <div className="card grid gap-8 p-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-slate-100">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={product.name} className="h-64 w-full object-cover lg:h-80" />
          ) : (
            <div className="flex h-64 items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-6xl lg:h-80">
              🛍️
            </div>
          )}
        </div>
        <div>
          <p className="text-sm text-slate-500">{product.brand}</p>
          <h1 className="mb-2 text-3xl font-bold">{product.name}</h1>
          <p className="mb-4 text-yellow-600">★ {product.rating.toFixed(1)}</p>
          <p className="mb-4 text-slate-600">{product.description}</p>
          <p className="mb-4 text-3xl font-bold text-blue-600">
            {t.product.from} ${(product.minPrice ?? product.price).toFixed(2)}
          </p>
          {Object.keys(product.attributes || {}).length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {Object.entries(product.attributes).map(([k, v]) => (
                <span key={k} className="badge">
                  {k}: {v}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <section className="card mt-6 p-6">
        <h2 className="mb-4 text-xl font-semibold">{t.product.sellerOffers}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2 pr-4">{t.product.seller}</th>
                <th className="pb-2 pr-4">{t.product.price}</th>
                <th className="pb-2">{t.product.availability}</th>
              </tr>
            </thead>
            <tbody>
              {(product.offers || []).map((o, i) => (
                <tr key={o.sellerId ?? o.sellerSlug ?? i} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-medium">{o.sellerName}</td>
                  <td className="py-3 pr-4">${o.price.toFixed(2)}</td>
                  <td className={`py-3 ${o.stock > 0 ? "text-green-600" : "text-red-500"}`}>
                    {o.stock > 0 ? `${o.stock} ${t.product.pcs}` : t.product.outOfStock}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
