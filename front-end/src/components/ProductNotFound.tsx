"use client";

import Link from "next/link";
import { useI18n } from "./I18nProvider";

export default function ProductNotFound() {
  const { t } = useI18n();

  return (
    <div className="py-12 text-center">
      <h1 className="text-xl font-bold">{t.product.notFound}</h1>
      <Link href="/catalog" className="mt-4 inline-block text-blue-600 hover:underline">
        {t.product.backToCatalog}
      </Link>
    </div>
  );
}
