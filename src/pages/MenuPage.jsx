import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, AtSign, MapPin, QrCode, Utensils } from "lucide-react";
import BrandMark from "../components/BrandMark";
import CategoryNavigation from "../components/CategoryNavigation";
import MenuItemCard from "../components/MenuItemCard";
import QrModal from "../components/QrModal";

const menuCopy = {
  en: {
    menuOverline: "MADE FRESH, JUST FOR YOU", explore: "Explore the menu",
    instruction: "Take your time, find your favourite. Please share your order with your server.",
    categoryOverline: "FROM OUR KITCHEN", littleSomething: "A LITTLE SOMETHING",
    noteOverline: "A SMALL NOTE", note: "Everything tastes better when shared. Please let our team know your order.",
    thankYou: "THANK YOU FOR BEING HERE", vegetarian: "Vegetarian", nonVegetarian: "Non-vegetarian",
  },
  hi: {
    menuOverline: "आपके लिए ताज़ा तैयार", explore: "मेन्यू देखें",
    instruction: "आराम से चुनें और अपना पसंदीदा व्यंजन वेटर को बताएं।",
    categoryOverline: "हमारी रसोई से", littleSomething: "कुछ खास",
    noteOverline: "एक छोटी सी बात", note: "मिल-बाँटकर खाने का स्वाद और बढ़ जाता है। कृपया अपना ऑर्डर हमारी टीम को बताएं।",
    thankYou: "यहाँ आने के लिए धन्यवाद", vegetarian: "शाकाहारी", nonVegetarian: "मांसाहारी",
  },
  gu: {
    menuOverline: "તમારા માટે તાજું તૈયાર", explore: "મેનૂ જુઓ",
    instruction: "આરામથી પસંદ કરો અને તમારો ઓર્ડર વેઇટરને જણાવો.",
    categoryOverline: "અમારા રસોડામાંથી", littleSomething: "કંઈક ખાસ",
    noteOverline: "એક નાની વાત", note: "સાથે મળીને ખાવાનો આનંદ જ અલગ છે. કૃપા કરીને તમારો ઓર્ડર અમારી ટીમને જણાવો.",
    thankYou: "અહીં આવવા બદલ આભાર", vegetarian: "શાકાહારી", nonVegetarian: "માંસાહારી",
  },
  mr: {
    menuOverline: "तुमच्यासाठी ताजे तयार", explore: "मेन्यू पाहा",
    instruction: "निवांतपणे निवडा आणि तुमची ऑर्डर वेटरला सांगा.",
    categoryOverline: "आमच्या स्वयंपाकघरातून", littleSomething: "काहीतरी खास",
    noteOverline: "एक छोटीशी सूचना", note: "एकत्र खाण्याची मजा काही औरच. कृपया तुमची ऑर्डर आमच्या टीमला सांगा.",
    thankYou: "भेट दिल्याबद्दल धन्यवाद", vegetarian: "शाकाहारी", nonVegetarian: "मांसाहारी",
  },
};

export default function MenuPage({ restaurant }) {
  const initialLanguage = restaurant.languages.includes(restaurant.regionalLanguage)
    ? restaurant.regionalLanguage
    : "en";
  const [language, setLanguage] = useState(initialLanguage);
  const [activeCategory, setActiveCategory] = useState(restaurant.categories[0]?.id ?? "");
  const [qrOpen, setQrOpen] = useState(false);
  const copy = menuCopy[language] || menuCopy.en;

  const itemGroups = useMemo(() => {
    return restaurant.categories.reduce((groups, category) => {
      groups[category.id] = restaurant.items.filter((item) => item.categoryId === category.id);
      return groups;
    }, {});
  }, [restaurant]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${restaurant.name} · Digital Menu`;
    const description = document.querySelector('meta[name="description"]');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (description) description.setAttribute("content", restaurant.tagline);
    if (themeColor) themeColor.setAttribute("content", restaurant.theme === "royal" ? "#f4f0e7" : "#f7f5ef");
    return () => {
      document.documentElement.lang = "en";
      document.title = "PixelAura Menu";
      if (themeColor) themeColor.setAttribute("content", "#f5f3ed");
    };
  }, [language, restaurant]);

  useEffect(() => {
    const sections = restaurant.categories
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
  }, [restaurant]);

  const scrollToCategory = useCallback((categoryId) => {
    setActiveCategory(categoryId);
    document.getElementById(`menu-${categoryId}`)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  return (
    <main className={`menu-app theme-${restaurant.theme}`}>
      <a className="back-to-samples" href="/"><ArrowLeft size={15} /> Sample menus</a>
      <header className="menu-hero">
        <img className="menu-hero__image" src={restaurant.coverImage} alt="" fetchPriority="high" onError={(event) => { event.currentTarget.style.display = "none"; }} />
        <div className="menu-hero__veil" />
        <div className="menu-hero__content content-width">
          <div className="menu-hero__topline">
            <span className="sample-pill">{restaurant.sampleLabel || "Sample menu"}</span>
          </div>
          <div className="menu-hero__main">
            <span className="menu-hero__eyebrow">{restaurant.descriptor}</span>
            <h1>{restaurant.name}</h1>
            <p>{restaurant.tagline}</p>
            <div className="menu-hero__details">
              <span><MapPin size={15} />{restaurant.city}</span>
              <span className="menu-hero__detail-divider" />
              <span><Utensils size={15} />Digital menu</span>
            </div>
          </div>
          <div className="menu-hero__bottom">
            <span>GOOD FOOD. GOOD COMPANY.</span>
            <span>01 <i /> MENU</span>
          </div>
        </div>
      </header>

      <CategoryNavigation
        categories={restaurant.categories}
        languages={restaurant.languages}
        languageNames={restaurant.languageNames}
        language={language}
        onLanguageChange={setLanguage}
        activeCategory={activeCategory}
        onCategoryClick={scrollToCategory}
        onQrClick={() => setQrOpen(true)}
      />

      <div className="menu-content content-width">
        <section className="menu-intro">
          <div>
            <span className="eyebrow">{copy.menuOverline}</span>
            <h2>{copy.explore}<span>.</span></h2>
          </div>
          <div className="menu-intro__aside">
            <p>{copy.instruction}</p>
            <div className="dietary-legend" aria-label="Dietary indicators">
              <span className="dietary-legend__item"><span className="dietary-mark dietary-mark--veg"><span /></span>{copy.vegetarian}</span>
              <span className="dietary-legend__item"><span className="dietary-mark dietary-mark--nonveg"><span /></span>{copy.nonVegetarian}</span>
            </div>
          </div>
        </section>

        <div className="menu-sections">
          {restaurant.categories.map((category, index) => {
            const items = itemGroups[category.id] || [];
            return (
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
                      <span className="eyebrow">{restaurant.theme === "royal" ? copy.categoryOverline : copy.littleSomething}</span>
                      <h2>{category.name[language] || category.name.en}</h2>
                    </div>
                  </div>
                  <p>{category.description?.[language] || category.description?.en}</p>
                </div>
                {items.length ? (
                  <div className="menu-item-grid">
                    {items.map((item) => <MenuItemCard item={item} language={language} key={item.id} />)}
                  </div>
                ) : (
                  <p className="empty-category">Our team is refreshing this section. Please check back shortly.</p>
                )}
              </section>
            );
          })}
        </div>

        <section className="menu-note">
          <span className="menu-note__ornament">✳</span>
          <div><span className="eyebrow">{copy.noteOverline}</span><p>{copy.note}</p></div>
          <span className="menu-note__side">{copy.thankYou}</span>
        </section>
      </div>

      <footer className="menu-footer">
        <div className="content-width menu-footer__inner">
          <div className="menu-footer__brand"><BrandMark restaurant compact /><div><strong>{restaurant.name}</strong><span>{restaurant.address}</span></div></div>
          <div className="menu-footer__contact">
            {restaurant.email && <a href={`mailto:${restaurant.email}`}><AtSign size={15} />{restaurant.email}</a>}
            <button type="button" onClick={() => setQrOpen(true)}><QrCode size={15} />View table QR</button>
          </div>
          <div className="menu-footer__bottom"><span>Digital menu · Sample experience</span><span>Crafted by <b>PixelAura Technologies</b></span></div>
        </div>
      </footer>

      {qrOpen && <QrModal restaurant={restaurant} onClose={() => setQrOpen(false)} />}
    </main>
  );
}