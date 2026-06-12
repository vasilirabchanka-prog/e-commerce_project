"use client";

import { useState } from "react";
import { deleteSavedSearch, saveSearch } from "@/lib/api";
import { getGuestId } from "@/lib/filters";
import type { CatalogFilters, SavedSearch } from "@/lib/types";
import { useI18n } from "./I18nProvider";

type Props = {
  filters: CatalogFilters;
  items: SavedSearch[];
  onLoad: (filters: CatalogFilters) => void;
  onRefresh: () => void;
};

export default function SavedSearchesPanel({ filters, items, onLoad, onRefresh }: Props) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await saveSearch(getGuestId(), name.trim(), filters);
      setName("");
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await deleteSavedSearch(id, getGuestId());
    onRefresh();
  };

  return (
    <div className="card p-4">
      <h3 className="mb-3 font-semibold">{t.saved.saveCurrent}</h3>
      <div className="mb-4 flex gap-2">
        <input
          className="input"
          placeholder={t.saved.namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="button" className="btn-primary shrink-0" disabled={saving} onClick={handleSave}>
          {t.saved.save}
        </button>
      </div>
      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <button type="button" className="text-left hover:text-blue-600" onClick={() => onLoad(s.filters)}>
                {s.name}
              </button>
              <button
                type="button"
                className="text-xs text-red-500 hover:underline"
                onClick={() => handleDelete(s.id)}
              >
                {t.saved.delete}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
