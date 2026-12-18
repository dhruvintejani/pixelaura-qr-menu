import { ImageOff, UtensilsCrossed } from "lucide-react";
import { useState } from "react";

export default function FoodImage({ src, alt, className = "" }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`food-image ${loaded ? "is-loaded" : ""} ${failed ? "is-failed" : ""} ${className}`}>
      {!failed && src ? (
        <img
          src={src}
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