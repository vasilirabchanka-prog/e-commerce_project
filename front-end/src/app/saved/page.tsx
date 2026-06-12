"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchSavedSearches } from "@/lib/api";
import { getGuestId, searchParamsFromFilters } from "@/lib/filters";
import type { SavedSearch } from "@/lib/types";
import { useI18n } from "@/components/I18nProvider";

const LOCALE_DATE: Record<string, string> = {
  en: "en-US",
  de: "de-DE",
  ru: "ru-RU",
  it: "it-IT",
  es: "es-ES",
};

export default function SavedPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [items, setItems] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const gid = getGuestId();
    fetchSavedSearches(gid)
      .then((r) => setItems(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">{t.saved.title}</h1>
      {loading ? (
        <p className="text-slate-500">{t.saved.loading}</p>
      ) : items.length === 0 ? (
        <p className="text-slate-500">{t.saved.empty}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((s) => (
            <li key={s.id} className="card flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{s.name}</p>
                <p className="text-xs text-slate-500">
                  {new Date(s.createdAt).toLocaleString(LOCALE_DATE[locale] || "en-US")}
                </p>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  const qs = searchParamsFromFilters(s.filters).toString();
                  router.push(qs ? `/catalog?${qs}` : "/catalog");
                }}
              >
                {t.saved.open}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
