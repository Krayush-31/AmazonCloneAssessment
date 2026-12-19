import { X } from "lucide-react";

import type { Filters } from "../types/product";
import { categoryLabel, formatPrice } from "../utils/products";

interface Props {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
  onClear: () => void;
}

interface FilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

export default function ActiveFilters({ filters, onChange, onClear }: Props) {
  const chips: FilterChip[] = [];

  if (filters.category) {
    chips.push({
      id: "category",
      label: categoryLabel(filters.category),
      onRemove: () => onChange({ category: "" }),
    });
  }

  filters.brands.forEach((brand) => {
    chips.push({
      id: `brand-${brand}`,
      label: brand,
      onRemove: () =>
        onChange({
          brands: filters.brands.filter((value) => value !== brand),
        }),
    });
  });

  if (filters.min || filters.max) {
    let priceLabel = "";

    if (filters.min && filters.max) {
      priceLabel = `${formatPrice(Number(filters.min))} - ${formatPrice(Number(filters.max))}`;
    } else if (filters.min) {
      priceLabel = `Min: ${formatPrice(Number(filters.min))}`;
    } else {
      priceLabel = `Max: ${formatPrice(Number(filters.max))}`;
    }

    chips.push({
      id: "price",
      label: priceLabel,
      onRemove: () =>
        onChange({
          min: "",
          max: "",
        }),
    });
  }

  if (filters.minRating > 0) {
    chips.push({
      id: "rating",
      label: `${filters.minRating} ★ & Up`,
      onRemove: () => onChange({ minRating: 0 }),
    });
  }

  if (filters.query.trim()) {
    chips.push({
      id: "search",
      label: `Search: ${filters.query}`,
      onRemove: () => onChange({ query: "" }),
    });
  }

  if (!chips.length) return null;

  return (
    <section
      className="mb-4 flex flex-wrap items-center gap-2"
      aria-label="Active filters"
    >
      {chips.map(({ id, label, onRemove }) => (
        <button
          key={id}
          type="button"
          onClick={onRemove}
          aria-label={`Remove filter: ${label}`}
          className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#dce2e8] bg-[#f1f5f9] px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-brand-blue hover:bg-[#e2e8f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
        >
          <span className="min-w-0 truncate">{label}</span>

          <X size={13} className="shrink-0" aria-hidden="true" />
        </button>
      ))}

      <button
        type="button"
        onClick={onClear}
        className="rounded px-2 py-1.5 text-xs font-medium text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-brand-blue"
        aria-label="Clear all active filters"
      >
        Clear all
      </button>
    </section>
  );
}
