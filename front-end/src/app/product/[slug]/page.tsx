import type { Metadata } from "next";
import { fetchProductBySlug } from "@/lib/api";
import { productImageSrc } from "@/lib/images";
import type { Product } from "@/lib/types";
import ProductDetail from "@/components/ProductDetail";
import ProductNotFound from "@/components/ProductNotFound";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { slug } = await params;
    const { data } = await fetchProductBySlug(slug);
    return {
      title: data.name,
      description: data.description.slice(0, 160),
      openGraph: {
        title: data.name,
        description: data.description.slice(0, 160),
        type: "website",
        images: data.imageUrl ? [{ url: productImageSrc(data.imageUrl) || "" }] : undefined,
      },
    };
  } catch {
    return { title: "Product not found" };
  }
}

function ProductJsonLd({ product }: { product: Product }) {
  const json = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: product.brand,
    sku: product.sku,
    image: productImageSrc(product.imageUrl) || undefined,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      bestRating: 5,
    },
    offers: (product.offers || []).map((o) => ({
      "@type": "Offer",
      price: o.price,
      priceCurrency: "USD",
      availability:
        o.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: o.sellerName },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  let product: Product;
  try {
    const res = await fetchProductBySlug(slug);
    product = res.data;
  } catch {
    return <ProductNotFound />;
  }

  return (
    <>
      <ProductJsonLd product={product} />
      <ProductDetail product={product} />
    </>
  );
}
