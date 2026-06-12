"use client";

import { LOCALE_LABELS } from "@/lib/i18n/dictionaries";
import { LOCALES } from "@/lib/i18n/types";
import { useI18n } from "./I18nProvider";

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <label className="flex items-center gap-2 text-sm text-slate-600">
      <span className="hidden sm:inline">{t.language.label}:</span>
      <select
        className="input w-auto py-1 text-sm"
        value={locale}
        onChange={(e) => setLocale(e.target.value as typeof locale)}
        aria-label={t.language.label}
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_LABELS[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
