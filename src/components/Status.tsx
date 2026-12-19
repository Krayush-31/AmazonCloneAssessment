import {
  cardBase,
  cardContent,
  detailColumns,
  primaryButton,
  productGrid,
  skeleton,
  statusPanel,
} from "../styles/ui";
import { AlertCircle, PackageSearch } from "lucide-react";

export function ProductSkeleton() {
  return (
    <div
      className={productGrid}
      role="status"
      aria-label="Loading products"
      aria-busy="true"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div className={cardBase} key={index}>
          <div className={`${skeleton} aspect-[1.28] rounded-none`} />
          <div className={cardContent}>
            <div className={`${skeleton} mb-2.5 h-[15px] w-full`} />
            <div className={`${skeleton} mb-2.5 h-[15px] w-[62%]`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div
      className={detailColumns}
      role="status"
      aria-label="Loading product"
      aria-busy="true"
    >
      <div className={`${skeleton} h-[390px] max-[760px]:h-[290px]`} />
      <div>
        <div className={`${skeleton} mb-2.5 h-[15px] w-full`} />
        <div className={`${skeleton} mb-2.5 h-[15px] w-[62%]`} />
        <div className={`${skeleton} mt-[30px] h-[180px]`} />
      </div>
    </div>
  );
}

export function ErrorMessage({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className={statusPanel} role="alert">
      <AlertCircle size={28} className="text-[#b34646]" />
      <strong>Something went wrong</strong>
      <p>{message}</p>
      {onRetry && (
        <button className={primaryButton} type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  message,
  onClear,
}: {
  message: string;
  onClear: () => void;
}) {
  return (
    <div className={statusPanel}>
      <PackageSearch size={42} />
      <strong>No products found</strong>
      <p>{message}</p>
      <button className={primaryButton} type="button" onClick={onClear}>
        Clear filters
      </button>
    </div>
  );
}
