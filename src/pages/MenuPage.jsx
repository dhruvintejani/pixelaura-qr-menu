import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { ArrowLeft, AtSign, MapPin, QrCode, Search, Utensils, X } from "lucide-react";
import BrandMark from "../components/BrandMark";
import CategoryNavigation from "../components/CategoryNavigation";
import MenuItemCard from "../components/MenuItemCard";
import QrModal from "../components/QrModal";
import { getUiTranslations } from "../data/ui-translations";
import { Link } from "react-router-dom";

const THEME_COLORS = { cafe: "#f7f5ef", royal: "#f4f0e7", tiffin: "#f5f2e8" };
const normalizeSearchText = (value) => String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();

export default function MenuPage({ restaurant }) {
  const initialLanguage = restaurant.languages.includes("en") ? "en" : restaurant.languages[0];
  const [language, setLanguage] = useState(initialLanguage);
  const [activeCategory, setActiveCategory] = useState("all");
  const [qrOpen, setQrOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dietaryFilter, setDietaryFilter] = useState("all");
  const hasDietaryOptions = restaurant.items.some((item) => item.type === "nonveg");
  const normalizedSearchQuery = normalizeSearchText(searchQuery);
  const copy = getUiTranslations(language);

  const itemGroups = useMemo(() => {
    return restaurant.categories.reduce((groups, category) => {
      groups[category.id] = restaurant.items.filter((item) => item.categoryId === category.id);
      return groups;
    }, {});
  }, [restaurant]);

  const filteredCategories = useMemo(() => restaurant.categories.reduce((matches, category) => {
    const categoryItems = (itemGroups[category.id] || []).filter((item) => (
      dietaryFilter === "all" || item.type === dietaryFilter
    ));
    if (!normalizedSearchQuery) {
      if (categoryItems.length || dietaryFilter === "all") matches.push({ category, items: categoryItems });
      return matches;
    }

    const categoryText = normalizeSearchText([
      category.name?.[language], category.name?.en,
      category.description?.[language], category.description?.en,
    ].filter(Boolean).join(" "));
    const categoryMatches = categoryText.includes(normalizedSearchQuery);
    const matchingItems = categoryMatches ? categoryItems : categoryItems.filter((item) => {
      const itemText = normalizeSearchText([
        item.name?.[language], item.name?.en,
        item.description?.[language], item.description?.en,
      ].filter(Boolean).join(" "));
      return itemText.includes(normalizedSearchQuery);
    });

    if (matchingItems.length) matches.push({ category, items: matchingItems });
    return matches;
  }, []), [restaurant.categories, itemGroups, language, normalizedSearchQuery, dietaryFilter]);

  const visibleCategories = useMemo(
    () => filteredCategories.map(({ category }) => category),
    [filteredCategories],
  );
  const resultCount = useMemo(
    () => filteredCategories.reduce((count, section) => count + section.items.length, 0),
    [filteredCategories],
  );

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [restaurant.slug]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${restaurant.name} · Digital Menu`;
    const description = document.querySelector('meta[name="description"]');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (description) description.setAttribute("content", restaurant.tagline);
    if (themeColor) themeColor.setAttribute("content", THEME_COLORS[restaurant.theme] || THEME_COLORS.cafe);
    return () => {
      document.documentElement.lang = "en";
      document.title = "PixelAura Menu";
      if (themeColor) themeColor.setAttribute("content", "#f5f3ed");
    };
  }, [language, restaurant]);

  useEffect(() => {
    const sections = visibleCategories
      .map((category) => document.getElementById(`menu-${category.id}`))
      .filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActiveCategory(visible[0].target.dataset.categoryId);
    }, { rootMargin: "-150px 0px -62% 0px", threshold: [0, 0.1, 0.35] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [visibleCategories]);

  useEffect(() => {
    if (activeCategory !== "all" && visibleCategories.length && !visibleCategories.some((category) => category.id === activeCategory)) {
      setActiveCategory(visibleCategories[0].id);
    }
  }, [visibleCategories, activeCategory]);

  const scrollToCategory = useCallback((categoryId) => {
    setActiveCategory(categoryId);
    const target = categoryId === "all"
      ? document.getElementById("menu-intro")
      : document.getElementById(`menu-${categoryId}`);
    target?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }, []);
  const openQr = useCallback(() => setQrOpen(true), []);
  const closeQr = useCallback(() => setQrOpen(false), []);

  return (
    <main className={`menu-app theme-${restaurant.theme}`}>
      <Link className="back-to-samples" to="/"><ArrowLeft size={15} /> {copy.navigation.back}</Link>
      <header className="menu-hero">
        <img className="menu-hero__image" src={restaurant.coverImage} alt="" fetchPriority="high" onError={(event) => { event.currentTarget.style.display = "none"; }} />
        <div className="menu-hero__veil" />
        <div className="menu-hero__content content-width">
          <div className="menu-hero__topline">
            <div className="menu-hero__identity"><BrandMark restaurant={restaurant} /><span>TABLE MENU</span></div>
            {restaurant.sampleLabel && <span className="sample-pill">{restaurant.sampleLabel}</span>}
          </div>
          <div className="menu-hero__main">
            <span className="menu-hero__eyebrow">{restaurant.descriptor}</span>
            <h1>{restaurant.name}</h1>
            <p>{restaurant.tagline}</p>
            <div className="menu-hero__details">
              <span><MapPin size={15} />{restaurant.city}</span>
              <span className="menu-hero__detail-divider" />
              <span><Utensils size={15} />{copy.menu.digital}</span>
            </div>
          </div>
          <div className="menu-hero__bottom">
            <span>{copy.menu.goodFood}</span>
            <span>01 <i /> MENU</span>
          </div>
        </div>
      </header>

      <CategoryNavigation
        categories={visibleCategories}
        languages={restaurant.languages}
        languageNames={restaurant.languageNames}
        language={language}
        onLanguageChange={setLanguage}
        activeCategory={activeCategory}
        onCategoryClick={scrollToCategory}
        onQrClick={openQr}
        labels={copy.navigation}
        allLabel={copy.menu.allDishes}
      />

      <div className="menu-content content-width">
        <section className="menu-intro" id="menu-intro">
          <div>
            <span className="eyebrow">{copy.menu.menuOverline}</span>
            <h2>{copy.menu.explore}<span>.</span></h2>
          </div>
          <div className="menu-intro__aside">
            <p>{copy.menu.instruction}</p>
            <div className="dietary-legend" aria-label={copy.navigation.categories}>
              <span className="dietary-legend__item"><span className="dietary-mark dietary-mark--veg"><span /></span>{copy.menu.vegetarian}</span>
              <span className="dietary-legend__item"><span className="dietary-mark dietary-mark--nonveg"><span /></span>{copy.menu.nonVegetarian}</span>
            </div>
          </div>
        </section>

        <div className="menu-search">
          <div className="menu-search__field">
            <Search className="menu-search__icon" size={18} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label={copy.menu.searchLabel}
              placeholder={copy.menu.searchPlaceholder}
              autoComplete="off"
            />
            {searchQuery && (
              <button
                type="button"
                className="menu-search__clear"
                aria-label={copy.menu.clearSearch}
                onClick={() => setSearchQuery("")}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          {hasDietaryOptions && (
            <div className="dietary-filter" role="group" aria-label={copy.menu.dietaryFilter}>
              <button type="button" className={dietaryFilter === "all" ? "is-active" : ""} aria-pressed={dietaryFilter === "all"} onClick={() => setDietaryFilter("all")}>{copy.menu.allDishes}</button>
              <button type="button" className={dietaryFilter === "veg" ? "is-active" : ""} aria-pressed={dietaryFilter === "veg"} onClick={() => setDietaryFilter("veg")}>{copy.menu.vegetarianOnly}</button>
              <button type="button" className={dietaryFilter === "nonveg" ? "is-active" : ""} aria-pressed={dietaryFilter === "nonveg"} onClick={() => setDietaryFilter("nonveg")}>{copy.menu.nonVegetarianOnly}</button>
            </div>
          )}
          {normalizedSearchQuery && (
            <span className="menu-search__status" aria-live="polite">
              {copy.menu.searchCount.replace("{count}", String(resultCount))}
            </span>
          )}
        </div>

        {filteredCategories.length ? (
          <div className="menu-sections" key={`${language}-${dietaryFilter}`}>
            {filteredCategories.map(({ category, items }, index) => (
              <section
                className="menu-category"
                id={`menu-${category.id}`}
                data-category-id={category.id}
                key={category.id}
              >
                <div className="menu-category__heading">
                  <div className="menu-category__title">
                    <span className="menu-category__number">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <span className="eyebrow">{restaurant.theme === "royal" ? copy.menu.categoryOverline : copy.menu.littleSomething}</span>
                      <h2>{category.name[language] || category.name.en}</h2>
                    </div>
                  </div>
                  <p>{category.description?.[language] || category.description?.en}</p>
                </div>
                <div className="menu-item-grid">
                  {items.map((item) => <MenuItemCard item={item} language={language} key={item.id} />)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <p className="menu-search__empty" role="status">{copy.menu.searchEmpty}</p>
        )}

        <section className="menu-note">
          <span className="menu-note__ornament">✳</span>
          <div><span className="eyebrow">{copy.menu.noteOverline}</span><p>{copy.menu.note}</p></div>
          <span className="menu-note__side">{copy.menu.thankYou}</span>
        </section>
      </div>

      <footer className="menu-footer">
        <div className="content-width menu-footer__inner">
          <div className="menu-footer__brand"><BrandMark restaurant={restaurant} compact /><div><strong>{restaurant.name}</strong><span>{restaurant.address}</span></div></div>
          <div className="menu-footer__contact">
            {restaurant.email && <a href={`mailto:${restaurant.email}`}><AtSign size={15} />{restaurant.email}</a>}
            <button type="button" onClick={openQr}><QrCode size={15} />{copy.menu.viewTableQr}</button>
          </div>
          <div className="menu-footer__bottom"><span>{restaurant.sampleLabel ? copy.menu.sampleExperience : copy.menu.digital}</span><span>Crafted by <b>PixelAura Technologies</b></span></div>
        </div>
      </footer>

      {qrOpen && <QrModal restaurant={restaurant} language={language} onClose={closeQr} />}
    </main>
  );
}