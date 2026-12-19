import { ImageOff } from "lucide-react";
import { useState } from "react";

export default function ProductImage({
  src,
  alt,
  eager = false,
}: {
  src?: string;
  alt: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed)
    return (
      <div
        role="img"
        aria-label={`${alt} — image unavailable`}
        className="absolute inset-0 grid size-full place-items-center content-center gap-2 bg-[#f7f8fa] text-xs text-[#9ca4b0]"
      >
        <ImageOff size={30} />
        <span>Image unavailable</span>
      </div>
    );
  return (
    <img
      className="absolute inset-0 block size-full object-contain p-3"
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}
