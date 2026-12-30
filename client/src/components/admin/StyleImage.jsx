import { useState } from "react";
import { LuImageOff, LuShirt } from "react-icons/lu";

// Drawing of a style, always shown whole. Uses the next image when one is
// missing from storage. The parent sets the size.
const StyleImage = ({ images, alt = "", compact = false }) => {
  const [failed, setFailed] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const image = images[failed];

  if (!image) {
    const Icon = images.length ? LuImageOff : LuShirt;
    const label = images.length ? "Image unavailable" : "No image yet";
    return (
      <span
        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gray-50 text-gray-400"
        title={compact ? label : undefined}
      >
        <Icon size={compact ? 18 : 36} strokeWidth={compact ? 2 : 1.25} />
        <span
          className={
            compact ? "sr-only" : "text-[13px] font-medium text-gray-500"
          }
        >
          {label}
        </span>
      </span>
    );
  }

  return (
    <span className="relative block h-full w-full bg-paper">
      {!isLoaded && (
        <span className="skeleton absolute inset-0 rounded-none" />
      )}
      <img
        key={image.id}
        src={image.url}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={() => setFailed(failed + 1)}
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-200 ${
          compact ? "p-0.5" : "p-3"
        } ${isLoaded ? "opacity-100" : "opacity-0"}`}
      />
    </span>
  );
};

export default StyleImage;
