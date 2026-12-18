import { ArrowUpRight, Coffee, Sparkles } from "lucide-react";
import { restaurants } from "../data/restaurants";
import BrandMark from "../components/BrandMark";
import FoodImage from "../components/FoodImage";
import { RouteLink } from "../routing";

export default function ShowcasePage() {
  const samples = Object.values(restaurants);
  return (
    <main className="showcase-page">
      <nav className="showcase-nav">
        <RouteLink href="/" className="showcase-brand" aria-label="PixelAura Menu home">
          <span className="showcase-brand__symbol">P<span>.</span></span>
          <span>PIXELAURA <b>MENU</b></span>
        </RouteLink>
        <span className="showcase-nav__note"><Sparkles size={14} /> A more considered way to browse</span>
      </nav>

      <section className="showcase-hero">
        <div className="showcase-hero__copy">
          <span className="eyebrow showcase-hero__eyebrow"><span /> DIGITAL MENUS, BEAUTIFULLY DONE</span>
          <h1>Good food deserves<br /><em>a beautiful menu.</em></h1>
          <p>Thoughtful digital menus for the places we love to return to. Explore three sample experiences, made for the table.</p>
          <a href="#sample-menus" className="showcase-hero__link">Explore the menus <span><ArrowUpRight size={17} /></span></a>
        </div>
        <div className="showcase-hero__visual">
          <div className="showcase-hero__image showcase-hero__image--one">
            <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1100&q=85" alt="A carefully prepared coffee on a café table" />
          </div>
          <div className="showcase-hero__image showcase-hero__image--two">
            <img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=85" alt="Beautifully plated food" />
          </div>
          <div className="showcase-stamp"><Coffee size={19} /><span>MADE FOR<br />GOOD TASTE</span></div>
        </div>
        <div className="showcase-hero__index"><span>01</span> / {String(samples.length).padStart(2, "0")}</div>
      </section>

      <section id="sample-menus" className="sample-section">
        <div className="sample-section__heading">
          <div><span className="eyebrow">THE SAMPLE COLLECTION</span><h2>Choose your table.</h2></div>
          <p>Three distinct styles. Three languages each.<br />One simple, beautiful menu experience.</p>
        </div>
        <div className="sample-grid">
          {samples.map((restaurant, index) => (
            <RouteLink href={`/${restaurant.slug}`} className={`sample-card sample-card--${restaurant.theme}`} key={restaurant.slug}>
              <div className="sample-card__image">
                <FoodImage src={restaurant.coverImage} alt={restaurant.name} sizes="(max-width: 640px) calc(100vw - 36px), (max-width: 900px) 42vw, 620px" />
                <span className="sample-card__number">0{index + 1}</span>
                <span className="sample-card__open"><ArrowUpRight size={19} /></span>
              </div>
              <div className="sample-card__body">
                <div className="sample-card__title">
                  <div><span className="eyebrow">{restaurant.sampleLabel}</span><h3>{restaurant.name}</h3></div>
                  <BrandMark restaurant={restaurant} compact />
                </div>
                <p>{restaurant.tagline}</p>
                <div className="sample-card__meta"><span>{restaurant.items.length} dishes · {restaurant.languages.map((lang) => restaurant.languageNames[lang]).join(" · ")}</span><span>Explore menu <ArrowUpRight size={13} /></span></div>
              </div>
            </RouteLink>
          ))}
        </div>
      </section>

      <footer className="showcase-footer">
        <div className="showcase-brand"><span className="showcase-brand__symbol">P<span>.</span></span><span>PIXELAURA <b>TECHNOLOGIES</b></span></div>
        <p>Digital menus that leave more room for the good stuff.</p>
        <span className="showcase-footer__legal">© {new Date().getFullYear()} PixelAura Technologies</span>
      </footer>
    </main>
  );
}