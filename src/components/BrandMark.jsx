import { useState } from "react";

export default function BrandMark({ restaurant, compact = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const className = `brand-mark ${compact ? "brand-mark--compact" : ""}`;

  if (restaurant.logoImage && !imageFailed) {
    return (
      <span className={className} role="img" aria-label={`${restaurant.name} logo`}>
        <img
          className="brand-mark__image"
          src={restaurant.logoImage}
          alt=""
          loading={compact ? "lazy" : "eager"}
          onError={() => setImageFailed(true)}
        />
      </span>
    );
  }

  return (
    <span className={className} aria-hidden="true">
      <span>{restaurant.logoText}</span>
      <i />
    </span>
  );
}