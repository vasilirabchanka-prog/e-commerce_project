"use client";

import { useI18n } from "./I18nProvider";

export default function CatalogLoading() {
  const { t } = useI18n();
  return <p className="text-slate-500">{t.catalog.loadingCatalog}</p>;
}
