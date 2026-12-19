import { Star } from "lucide-react";

export default function Rating({ rating }: { rating: number }) {
  const safeRating = Math.max(0, Math.min(5, rating));
  return (
    <span
      className="inline-flex items-center gap-[3px] whitespace-nowrap"
      aria-label={`Rating ${safeRating.toFixed(1)} out of 5`}
    >
      <span className="inline-flex items-center" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => (
          <span className="relative inline-flex size-[15px]" key={index}>
            <Star size={15} fill="#d9dce0" stroke="#d9dce0" />
            <span
              className="absolute inset-y-0 left-0 overflow-hidden [&_svg]:block [&_svg]:max-w-none"
              style={{
                width: `${Math.min(1, Math.max(0, safeRating - index)) * 100}%`,
              }}
            >
              <Star size={15} fill="#f4b522" stroke="#f4b522" />
            </span>
          </span>
        ))}
      </span>
      <span className="text-[11px] text-[#69717b]" aria-hidden="true">
        ({safeRating.toFixed(1)})
      </span>
    </span>
  );
}
