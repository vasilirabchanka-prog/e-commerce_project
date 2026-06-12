"use client";

import Link from "next/link";
import LanguageSwitcher from "./LanguageSwitcher";
import { useI18n } from "./I18nProvider";

export default function Header() {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/catalog" className="text-lg font-bold text-blue-600">
          {t.nav.siteTitle}
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <nav className="flex gap-4 text-sm text-slate-600">
            <Link href="/catalog" className="hover:text-blue-600">
              {t.nav.catalog}
            </Link>
            <Link href="/saved" className="hover:text-blue-600">
              {t.nav.savedSearches}
            </Link>
          </nav>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
