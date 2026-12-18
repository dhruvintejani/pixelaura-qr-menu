import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";

export default function CategoryNavigation({
  categories, language, languages, languageNames, onLanguageChange, activeCategory, onCategoryClick, onQrClick, labels, allLabel,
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
          labels={labels}
        />
        <button type="button" className="qr-trigger" onClick={onQrClick}>
          <span className="qr-trigger__icon" aria-hidden="true"><span /><span /><span /><span /></span>
          <span>{labels.tableQr}</span>
        </button>
      </div>
      <nav className="category-strip" aria-label={labels.categories}>
        <div className="category-strip__inner content-width" ref={trackRef}>
          <button
            type="button"
            className={`category-pill category-pill--all ${activeCategory === "all" ? "is-active" : ""}`}
            onClick={() => onCategoryClick("all")}
            aria-current={activeCategory === "all" ? "true" : undefined}
          >
            <span>{allLabel}</span>
          </button>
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
              <ArrowDown className="category-pill__arrow" size={13} aria-hidden="true" />
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}