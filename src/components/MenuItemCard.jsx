import { Award, Clock3 } from "lucide-react";
import FoodImage from "./FoodImage";

function DietaryMark({ type }) {
  const vegetarian = type === "veg";
  return (
    <span className={`dietary-mark ${vegetarian ? "dietary-mark--veg" : "dietary-mark--nonveg"}`} title={vegetarian ? "Vegetarian" : "Non-vegetarian"} aria-label={vegetarian ? "Vegetarian" : "Non-vegetarian"}>
      <span />
    </span>
  );
}

export default function MenuItemCard({ item, language, currency = "INR" }) {
  const unavailable = item.available === false;
  const price = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(item.price);
  return (
    <article className={`menu-item ${unavailable ? "menu-item--unavailable" : ""}`}>
      <div className="menu-item__copy">
        <div className="menu-item__badges">
          <DietaryMark type={item.type} />
          {item.bestseller && <span className="bestseller-badge"><Award size={12} /> Guest favourite</span>}
          {unavailable && <span className="unavailable-badge"><Clock3 size={12} /> Currently unavailable</span>}
        </div>
        <h3>{item.name[language] || item.name.en}</h3>
        <p>{item.description?.[language] || item.description?.en}</p>
        <div className="menu-item__bottom">
          <span className="menu-item__price"><span className="currency-symbol">₹</span>{price}</span>
          {unavailable && <span className="menu-item__status">Not available today</span>}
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