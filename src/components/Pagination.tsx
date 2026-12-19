import { ArrowLeft, ArrowRight } from "lucide-react";

function visiblePages(page: number, total: number): (number | string)[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(1, Math.min(page - 2, total - 4));
  return Array.from({ length: 5 }, (_, i) => start + i);
}

export default function Pagination({
  page,
  totalPages,
  onChange,
  label = "Product pagination",
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  label?: string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav
      className="mt-[23px] mb-1.5 flex flex-wrap items-center justify-center gap-[5px] [&_button]:inline-flex [&_button]:min-h-8 [&_button]:min-w-8 [&_button]:items-center [&_button]:justify-center [&_button]:gap-1 [&_button]:rounded-sm [&_button]:border [&_button]:border-[#e3e5e8] [&_button]:bg-white [&_button]:px-2 [&_button]:py-1.5 [&_button]:text-xs [&_button]:text-[#454d58] [&_button:enabled:hover]:border-[#9bc5ee] [&_button:enabled:hover]:bg-[#e9f4ff] [&_button[aria-current=page]]:border-brand-blue! [&_button[aria-current=page]]:bg-brand-blue! [&_button[aria-current=page]]:text-white! max-[370px]:[&_button]:min-w-[27px] max-[370px]:[&_button]:px-1.5 max-[370px]:[&_button_span]:hidden"
      aria-label={label}
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <ArrowLeft size={14} />
        <span>Previous</span>
      </button>
      {visiblePages(page, totalPages).map((value) => (
        <button
          type="button"
          key={value}
          aria-label={`Page ${value}`}
          aria-current={page === value ? "page" : undefined}
          onClick={() => onChange(Number(value))}
        >
          {value}
        </button>
      ))}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <span>Next</span>
        <ArrowRight size={14} />
      </button>
    </nav>
  );
}
