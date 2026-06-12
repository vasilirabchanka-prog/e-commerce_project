"use client";

import { useEffect, useRef, useState } from "react";
import { fetchSuggest } from "@/lib/api";
import type { SuggestItem } from "@/lib/types";
import { useI18n } from "./I18nProvider";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
};

export default function SearchBar({ value, onChange, onSubmit }: Props) {
  const { t } = useI18n();
  const [items, setItems] = useState<SuggestItem[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value.trim().length < 2) {
      setItems([]);
      return;
    }
    const timer = setTimeout(() => {
      fetchSuggest(value.trim())
        .then((r) => setItems(r.data))
        .catch(() => setItems([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [value]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative flex-1">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setOpen(false);
          onSubmit();
        }}
        className="flex gap-2"
      >
        <input
          className="input"
          placeholder={t.search.placeholder}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
        <button type="submit" className="btn-primary">
          {t.search.button}
        </button>
      </form>
      {open && items.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg">
          {items.map((item) => (
            <li key={`${item.type}-${item.id}`}>
              <button
                type="button"
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50"
                onClick={() => {
                  onChange(item.label);
                  setOpen(false);
                  onSubmit();
                }}
              >
                <span>{item.label}</span>
                <span className="text-xs text-slate-500">
                  {item.brand} · ${item.price.toFixed(2)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
