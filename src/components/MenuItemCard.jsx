import { Award, Clock3 } from "lucide-react";
import FoodImage from "./FoodImage";
import { getUiTranslations } from "../data/ui-translations";

function DietaryMark({ type, label }) {
  const vegetarian = type === "veg";
  return (
    <span
      className={`dietary-mark ${vegetarian ? "dietary-mark--veg" : "dietary-mark--nonveg"}`}
      title={vegetarian ? label.vegetarian : label.nonVegetarian}
      aria-label={vegetarian ? label.vegetarian : label.nonVegetarian}
    >
      <span />
    </span>
  );
}

export default function MenuItemCard({ item, language }) {
  const unavailable = item.available === false;
  const copy = getUiTranslations(language);
  const labels = copy.items;
  const price = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(item.price);
  return (
    <article className={`menu-item ${unavailable ? "menu-item--unavailable" : ""}`}>
      <div className="menu-item__copy">
        <div className="menu-item__badges">
          <DietaryMark type={item.type} label={copy.menu} />
          {item.bestseller && <span className="bestseller-badge"><Award size={12} /> {labels.favourite}</span>}
          {unavailable && <span className="unavailable-badge"><Clock3 size={12} /> {labels.unavailable}</span>}
        </div>
        <h3>{item.name[language] || item.name.en}</h3>
        <p>{item.description?.[language] || item.description?.en}</p>
        <div className="menu-item__bottom">
          <span className="menu-item__price"><span className="currency-symbol">₹</span>{price}</span>
          {unavailable && <span className="menu-item__status">{labels.status}</span>}
        </div>
      </div>
      {item.image && (
        <FoodImage
          src={item.image}
          alt={item.name[language] || item.name.en}
          className="menu-item__photo"
        />
      )}
    </article>
  );
}