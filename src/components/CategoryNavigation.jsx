import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";

export default function CategoryNavigation({
  categories, language, languages, languageNames, onLanguageChange, activeCategory, onCategoryClick, onQrClick,
}) {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const active = track?.querySelector("[aria-current='true']");
    if (active && track) {
      const left = active.offsetLeft - track.clientWidth / 2 + active.clientWidth / 2;
      track.scrollTo({ left, behavior: "smooth" });
    }
  }, [activeCategory]);

  return (
    <div className="menu-navigation">
      <div className="menu-navigation__top content-width">
        <LanguageSwitcher
          languages={languages}
          names={languageNames}
          value={language}
          onChange={onLanguageChange}
        />
        <button type="button" className="qr-trigger" onClick={onQrClick}>
          <span className="qr-trigger__icon"><span /><span /><span /><span /></span>
          <span>Table QR</span>
        </button>
      </div>
      <div className="category-strip">
        <div className="category-strip__inner content-width" ref={trackRef}>
          {categories.map((category, index) => (
            <button
              type="button"
              className={`category-pill ${activeCategory === category.id ? "is-active" : ""}`}
              key={category.id}
              onClick={() => onCategoryClick(category.id)}
              aria-current={activeCategory === category.id ? "true" : undefined}
            >
              <span className="category-pill__index">{String(index + 1).padStart(2, "0")}</span>
              <span>{category.name[language] || category.name.en}</span>
              <ArrowDown className="category-pill__arrow" size={13} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}