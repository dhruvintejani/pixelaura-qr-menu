export default function BrandMark({ restaurant, compact = false }) {
  return (
    <span className={`brand-mark ${compact ? "brand-mark--compact" : ""}`} aria-hidden="true">
      <span>{restaurant.logoText}</span>
      <i />
    </span>
  );
}