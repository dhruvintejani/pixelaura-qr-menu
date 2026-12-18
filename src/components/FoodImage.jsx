import { ImageOff, UtensilsCrossed } from "lucide-react";
import { useMemo, useState } from "react";

function buildUnsplashSrcSet(src) {
  try {
    const original = new URL(src);
    if (!original.hostname.endsWith("images.unsplash.com")) return undefined;
    return [320, 480, 640, 960]
      .map((width) => {
        const candidate = new URL(original);
        candidate.searchParams.set("w", String(width));
        return `${candidate.toString()} ${width}w`;
      })
      .join(", ");
  } catch {
    return undefined;
  }
}

export default function FoodImage({ src, alt, className = "", sizes = "(max-width: 640px) 112px, 130px" }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const srcSet = useMemo(() => (src ? buildUnsplashSrcSet(src) : undefined), [src]);

  return (
    <div className={`food-image ${loaded ? "is-loaded" : ""} ${failed ? "is-failed" : ""} ${className}`}>
      {!failed && src ? (
        <img
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="food-image__fallback" aria-label="Food image unavailable">
          {failed ? <ImageOff size={22} strokeWidth={1.5} /> : <UtensilsCrossed size={25} strokeWidth={1.5} />}
          <span>Freshly prepared</span>
        </div>
      )}
      {!loaded && !failed && src && <span className="food-image__shine" />}
    </div>
  );
}