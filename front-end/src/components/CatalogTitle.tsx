"use client";

import { useI18n } from "./I18nProvider";

export default function CatalogTitle() {
  const { t } = useI18n();
  return <h1 className="mb-6 text-2xl font-bold">{t.catalog.title}</h1>;
}
